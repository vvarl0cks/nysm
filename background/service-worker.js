// Enable opening Side Panel immediately on toolbar icon click
if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel
        .setPanelBehavior({ openPanelOnActionClick: true })
        .catch((err) => console.error("SidePanel behavior error:", err));
}

let trackerDB = { categories: {}, domains: {} };
let geoDB = { prefixes: [] };
let geoCache = {}; // Persistent IP -> { country, flag, org }
const pendingGeoLookups = new Set();

async function initDatabases() {
    try {
        const [tRes, gRes, stored] = await Promise.all([
            fetch(chrome.runtime.getURL("data/trackers.json")),
            fetch(chrome.runtime.getURL("data/geoip-lite.json")),
            chrome.storage.local.get("geoCache")
        ]);
        trackerDB = await tRes.json();
        geoDB = await gRes.json();
        geoCache = stored.geoCache || {};
    } catch (err) {
        console.error("NYSM DB Load Error:", err);
    }
}

initDatabases();

function getRootDomain(hostname) {
    if (!hostname) return "";
    const parts = hostname.split(".");
    if (parts.length <= 2) return hostname;
    return parts.slice(-2).join(".");
}

function classifyDomain(hostname) {
    const root = getRootDomain(hostname);
    return trackerDB.domains[hostname] || trackerDB.domains[root] || null;
}

// Convert ISO 2-letter country code (e.g., "ID", "SG") to Flag Emoji
function countryToFlag(code) {
    if (!code || code.length !== 2) return "🌍";
    return code
        .toUpperCase()
        .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

function lookupGeoIPSync(ip) {
    if (!ip) return { country: "??", flag: "🌐", org: "Pending / Cached" };
    if (geoCache[ip]) return geoCache[ip];
    if (ip.includes(":")) return { country: "IPv6", flag: "🌐", org: "IPv6 Network" };

    // Ignore private/local IPs
    if (/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) {
        return { country: "LOC", flag: "🏠", org: "Local Network" };
    }

    const match = geoDB.prefixes.find((item) => ip.startsWith(item.prefix));
    return match || { country: "GLB", flag: "🌍", org: "Resolving ASN..." };
}

// Async Live GeoIP Fallback with Local Cache
async function resolveLiveGeoIP(ip, tabId, host) {
    if (!ip || ip.includes(":") || geoCache[ip] || pendingGeoLookups.has(ip)) return;
    if (/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) return;

    pendingGeoLookups.add(ip);
    try {
        const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`);
        const data = await res.json();
        if (data && data.success) {
            const resolved = {
                country: data.country_code || "GLB",
                flag: countryToFlag(data.country_code),
                org: data.connection?.isp || data.connection?.org || data.country || "External Host"
            };
            geoCache[ip] = resolved;
            await chrome.storage.local.set({ geoCache });

            // Patch active tab state if still open
            const state = await getTabState(tabId);
            if (state.requests[host]) {
                state.requests[host].geo = resolved;
                await chrome.storage.session.set({ [`tab_${tabId}`]: state });
            }
        }
    } catch (_) {
        // Offline fallback stays intact
    } finally {
        pendingGeoLookups.delete(ip);
    }
}

async function getTabState(tabId, mainUrl = "") {
    const key = `tab_${tabId}`;
    const stored = await chrome.storage.session.get(key);
    if (stored[key]) return stored[key];

    let mainHost = "";
    try {
        mainHost = mainUrl ? new URL(mainUrl).hostname : "";
    } catch (_) { }

    const freshState = {
        tabId,
        mainUrl,
        mainHost,
        requests: {},
        headers: {
            hsts: false,
            csp: false,
            xFrame: false,
            xContentType: false,
            isHttps: mainUrl.startsWith("https://")
        },
        domSignals: {
            hiddenPixels: 0,
            localStorageKeys: 0,
            sessionStorageKeys: 0
        },
        score: 100,
        grade: "A",
        updatedAt: Date.now()
    };

    await chrome.storage.session.set({ [key]: freshState });
    return freshState;
}

function calculatePrivacyScore(state) {
    let score = 100;

    if (!state.headers.isHttps) score -= 20;
    if (!state.headers.hsts) score -= 3;
    if (!state.headers.csp) score -= 4;
    if (!state.headers.xFrame) score -= 2;

    Object.values(state.requests).forEach((req) => {
        if (!req.isThirdParty) return;
        if (req.tracker) {
            const catInfo = trackerDB.categories[req.tracker.category];
            score -= catInfo ? catInfo.weight : 4;
        } else {
            score -= 1;
        }
    });

    if (state.domSignals.hiddenPixels > 0) {
        score -= Math.min(state.domSignals.hiddenPixels * 3, 9);
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    let grade = "A";
    if (score >= 85) grade = "A";
    else if (score >= 70) grade = "B";
    else if (score >= 55) grade = "C";
    else if (score >= 40) grade = "D";
    else grade = "F";

    state.score = score;
    state.grade = grade;
    return state;
}

function updateBadge(tabId, grade) {
    const colors = {
        A: "#16a34a",
        B: "#65a30d",
        C: "#d97706",
        D: "#ea580c",
        F: "#dc2626"
    };
    chrome.action.setBadgeText({ tabId, text: grade }).catch(() => { });
    chrome.action.setBadgeBackgroundColor({ tabId, color: colors[grade] || "#475569" }).catch(() => { });
}

// Re-apply Whitelist (excludedInitiatorDomains) across all active DNR block rules
async function syncWhitelistWithRules() {
    const { whitelist = [] } = await chrome.storage.local.get("whitelist");
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    if (existingRules.length === 0) return;

    const updatedRules = existingRules.map((rule) => {
        const condition = { ...rule.condition };
        if (whitelist.length > 0) {
            condition.excludedInitiatorDomains = whitelist;
        } else {
            delete condition.excludedInitiatorDomains;
        }
        return {
            id: rule.id,
            priority: rule.priority,
            action: rule.action,
            condition
        };
    });

    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: existingRules.map((r) => r.id),
        addRules: updatedRules
    });
}

chrome.webRequest.onBeforeRequest.addListener(
    async (details) => {
        if (details.tabId < 0) return;
        if (details.type === "main_frame") {
            const key = `tab_${details.tabId}`;
            await chrome.storage.session.remove(key);
            const state = await getTabState(details.tabId, details.url);
            updateBadge(details.tabId, state.grade);
        }
    },
    { urls: ["<all_urls>"] }
);

chrome.webRequest.onHeadersReceived.addListener(
    async (details) => {
        if (details.tabId < 0 || details.type !== "main_frame") return;
        const state = await getTabState(details.tabId, details.url);
        const headers = details.responseHeaders || [];

        headers.forEach((h) => {
            const name = h.name.toLowerCase();
            if (name === "strict-transport-security") state.headers.hsts = true;
            if (name === "content-security-policy") state.headers.csp = true;
            if (name === "x-frame-options") state.headers.xFrame = true;
            if (name === "x-content-type-options") state.headers.xContentType = true;
        });

        calculatePrivacyScore(state);
        await chrome.storage.session.set({ [`tab_${details.tabId}`]: state });
        updateBadge(details.tabId, state.grade);
    },
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
);

chrome.webRequest.onCompleted.addListener(
    async (details) => {
        if (details.tabId < 0) return;
        let reqUrl;
        try {
            reqUrl = new URL(details.url);
        } catch (_) {
            return;
        }

        if (!reqUrl.protocol.startsWith("http")) return;

        const state = await getTabState(details.tabId);
        if (!state.mainHost && details.type === "main_frame") {
            state.mainHost = reqUrl.hostname;
            state.mainUrl = details.url;
        }

        const host = reqUrl.hostname;
        const mainRoot = getRootDomain(state.mainHost);
        const reqRoot = getRootDomain(host);
        const isThirdParty = mainRoot && reqRoot && mainRoot !== reqRoot;

        if (!state.requests[host]) {
            state.requests[host] = {
                host,
                rootDomain: reqRoot,
                isThirdParty,
                ip: details.ip || null,
                geo: lookupGeoIPSync(details.ip),
                tracker: classifyDomain(host),
                types: [details.type],
                count: 1
            };
        } else {
            state.requests[host].count += 1;
            if (details.ip && !state.requests[host].ip) {
                state.requests[host].ip = details.ip;
                state.requests[host].geo = lookupGeoIPSync(details.ip);
            }
            if (!state.requests[host].types.includes(details.type)) {
                state.requests[host].types.push(details.type);
            }
        }

        // Trigger live GeoIP lookup in background if not yet cached
        if (details.ip && state.requests[host].geo.country === "GLB") {
            resolveLiveGeoIP(details.ip, details.tabId, host);
        }

        calculatePrivacyScore(state);
        state.updatedAt = Date.now();
        await chrome.storage.session.set({ [`tab_${details.tabId}`]: state });
        updateBadge(details.tabId, state.grade);
    },
    { urls: ["<all_urls>"] }
);

chrome.tabs.onRemoved.addListener((tabId) => {
    chrome.storage.session.remove(`tab_${tabId}`);
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    (async () => {
        if (msg.type === "DOM_SIGNALS" && sender.tab) {
            const state = await getTabState(sender.tab.id, sender.tab.url);
            state.domSignals = { ...state.domSignals, ...msg.payload };
            calculatePrivacyScore(state);
            await chrome.storage.session.set({ [`tab_${sender.tab.id}`]: state });
            updateBadge(sender.tab.id, state.grade);
            sendResponse({ ok: true });
            return;
        }

        if (msg.type === "GET_TAB_REPORT") {
            const state = await getTabState(msg.tabId, msg.url);
            const cookies = msg.url ? await chrome.cookies.getAll({ url: msg.url }) : [];
            const blockedRules = await chrome.declarativeNetRequest.getDynamicRules();
            const { whitelist = [] } = await chrome.storage.local.get("whitelist");
            sendResponse({
                state,
                cookiesCount: cookies.length,
                cookies,
                blockedDomains: blockedRules.map((r) => r.condition.urlFilter),
                whitelist
            });
            return;
        }

        if (msg.type === "SYNC_WHITELIST") {
            await syncWhitelistWithRules();
            sendResponse({ ok: true });
            return;
        }
    })();

    return true;
});