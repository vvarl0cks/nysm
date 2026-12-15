let trackerDb = null;
let geoIpDb = null;
let cachedGeoMap = {};

const tabReports = new Map();

async function ensureDatabasesLoaded() {
    if (!trackerDb) {
        try {
            const res = await fetch(chrome.runtime.getURL("data/trackers.json"));
            trackerDb = await res.json();
        } catch {
            trackerDb = { trackers: {} };
        }
    }
    if (!geoIpDb) {
        try {
            const res = await fetch(chrome.runtime.getURL("data/geoip-lite.json"));
            geoIpDb = await res.json();
        } catch {
            geoIpDb = { cidrs: [] };
        }
    }
    if (Object.keys(cachedGeoMap).length === 0) {
        try {
            const stored = await chrome.storage.local.get(["nysm_geo_cache"]);
            cachedGeoMap = stored.nysm_geo_cache || {};
        } catch {
            cachedGeoMap = {};
        }
    }
}

function getRootDomain(hostname) {
    const clean = (hostname || "").toLowerCase().replace(/^www\./, "");
    const parts = clean.split(".");
    if (parts.length <= 2) return clean;
    const sld = parts[parts.length - 2];
    if (["co", "go", "or", "ac", "sch", "net", "web", "my"].includes(sld) && parts.length >= 3) {
        return parts.slice(-3).join(".");
    }
    return parts.slice(-2).join(".");
}

function classifyHost(hostname, mainRoot) {
    const host = (hostname || "").toLowerCase();
    const root = getRootDomain(host);
    const isFirstParty = Boolean(mainRoot && (root === mainRoot || host === mainRoot));

    const trackers = trackerDb?.trackers || {};
    const match = trackers[root] || trackers[host];
    if (match) {
        return {
            isFirstParty,
            isTracker: match.category !== "CDN / Infra",
            owner: match.owner,
            category: match.category,
            rootDomain: root
        };
    }

    return {
        isFirstParty,
        isTracker: false,
        owner: isFirstParty ? "1st-Party" : "3rd-Party",
        category: isFirstParty ? "First-Party" : "External Resource",
        rootDomain: root
    };
}

function ipToLong(ip) {
    const parts = ip.split(".").map((n) => parseInt(n, 10));
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
        return null;
    }
    return (((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + (parts[3] >>> 0)) >>> 0;
}

function lookupOfflineGeo(ip) {
    const target = ipToLong(ip);
    if (target === null) return null;

    const cidrs = geoIpDb?.cidrs || [];
    for (const entry of cidrs) {
        const [baseIp, prefixStr] = entry.cidr.split("/");
        const baseLong = ipToLong(baseIp);
        const prefix = parseInt(prefixStr, 10);
        if (baseLong === null || Number.isNaN(prefix)) continue;
        const mask = prefix === 0 ? 0 : (~((1 << (32 - prefix)) - 1)) >>> 0;
        if ((target & mask) === (baseLong & mask)) {
            return {
                countryCode: entry.cc,
                countryName: entry.country,
                asnOrg: entry.org
            };
        }
    }
    return null;
}

async function resolveIpGeo(ip) {
    if (!ip) {
        return { countryCode: "GLB", countryName: "Global / Cache", asnOrg: "Browser Cache" };
    }
    if (cachedGeoMap[ip]) {
        return cachedGeoMap[ip];
    }

    const offline = lookupOfflineGeo(ip);
    if (offline) {
        cachedGeoMap[ip] = offline;
        chrome.storage.local.set({ nysm_geo_cache: cachedGeoMap }).catch(() => { });
        return offline;
    }

    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2200);
        const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
            signal: controller.signal
        });
        clearTimeout(timer);
        if (res.ok) {
            const data = await res.json();
            if (data && data.success) {
                const geo = {
                    countryCode: data.country_code || "GLB",
                    countryName: data.country || "Unknown",
                    asnOrg: data.connection?.org || data.connection?.isp || "Cloud / ISP"
                };
                cachedGeoMap[ip] = geo;
                chrome.storage.local.set({ nysm_geo_cache: cachedGeoMap }).catch(() => { });
                return geo;
            }
        }
    } catch { }

    return { countryCode: "GLB", countryName: "Global Network", asnOrg: "Unresolved Route" };
}

function createEmptyTabState(url = "") {
    let host = "";
    let isHttps = false;
    try {
        if (url.startsWith("http://") || url.startsWith("https://")) {
            const u = new URL(url);
            host = u.hostname;
            isHttps = u.protocol === "https:";
        }
    } catch { }

    return {
        mainUrl: url,
        mainHost: host,
        requests: {},
        headers: {
            isHttps,
            hsts: false,
            csp: false,
            xFrame: false
        },
        domSignals: {
            hiddenPixels: 0,
            localStorageKeys: 0,
            sessionStorageKeys: 0,
            fingerprinting: { canvas: 0, webgl: 0, audio: 0, totalVectors: 0 },
            darkPatterns: { preTickedCheckboxes: 0, formSniffRisk: false },
            phishing: { level: "safe", riskScore: 0, impersonatedBrand: "", reasons: [] }
        }
    };
}

function ensureTabState(tabId, url = "") {
    if (!tabReports.has(tabId)) {
        tabReports.set(tabId, createEmptyTabState(url));
    }
    const state = tabReports.get(tabId);
    if (url && (url.startsWith("http://") || url.startsWith("https://"))) {
        state.mainUrl = url;
        try {
            const u = new URL(url);
            state.mainHost = u.hostname;
            state.headers.isHttps = u.protocol === "https:";
        } catch { }
    }
    return state;
}

function updatePhishingBadge(tabId, phishing) {
    const level = phishing?.level || "safe";
    if (level === "danger") {
        chrome.action.setBadgeText({ tabId, text: "!" }).catch(() => { });
        chrome.action.setBadgeBackgroundColor({ tabId, color: "#D9383A" }).catch(() => { });
    } else if (level === "caution") {
        chrome.action.setBadgeText({ tabId, text: "?" }).catch(() => { });
        chrome.action.setBadgeBackgroundColor({ tabId, color: "#D9822B" }).catch(() => { });
    } else {
        chrome.action.setBadgeText({ tabId, text: "" }).catch(() => { });
    }
}

chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => { });

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "loading" && changeInfo.url) {
        tabReports.set(tabId, createEmptyTabState(changeInfo.url));
        chrome.action.setBadgeText({ tabId, text: "" }).catch(() => { });
    } else if (tab?.url && !tabReports.has(tabId)) {
        ensureTabState(tabId, tab.url);
    }
});

chrome.tabs.onRemoved.addListener((tabId) => {
    tabReports.delete(tabId);
});

chrome.webRequest.onHeadersReceived.addListener(
    (details) => {
        if (details.tabId < 0 || details.type !== "main_frame") return;
        const state = ensureTabState(details.tabId, details.url);
        const headers = details.responseHeaders || [];
        for (const h of headers) {
            const name = (h.name || "").toLowerCase();
            if (name === "strict-transport-security") state.headers.hsts = true;
            if (name === "content-security-policy") state.headers.csp = true;
            if (name === "x-frame-options") state.headers.xFrame = true;
            if (name === "content-security-policy" && /frame-ancestors/i.test(h.value || "")) {
                state.headers.xFrame = true;
            }
        }
    },
    { urls: ["<all_urls>"] },
    ["responseHeaders"]
);

chrome.webRequest.onResponseStarted.addListener(
    async (details) => {
        if (details.tabId < 0) return;
        await ensureDatabasesLoaded();

        let reqHost = "";
        try {
            reqHost = new URL(details.url).hostname;
        } catch {
            return;
        }
        if (!reqHost) return;

        const state = ensureTabState(details.tabId, details.type === "main_frame" ? details.url : "");
        const mainRoot = getRootDomain(state.mainHost);
        const info = classifyHost(reqHost, mainRoot);
        const geo = await resolveIpGeo(details.ip || "");

        const existing = state.requests[reqHost] || {
            host: reqHost,
            rootDomain: info.rootDomain,
            isFirstParty: info.isFirstParty,
            isTracker: info.isTracker,
            owner: info.owner,
            category: info.category,
            ip: details.ip || "",
            countryCode: geo.countryCode,
            countryName: geo.countryName,
            asnOrg: geo.asnOrg,
            count: 0,
            types: []
        };

        existing.count += 1;
        if (details.ip && !existing.ip) {
            existing.ip = details.ip;
            existing.countryCode = geo.countryCode;
            existing.countryName = geo.countryName;
            existing.asnOrg = geo.asnOrg;
        }
        if (details.type && !existing.types.includes(details.type)) {
            existing.types.push(details.type);
        }

        state.requests[reqHost] = existing;
    },
    { urls: ["<all_urls>"] }
);

async function syncBlockingRules() {
    const stored = await chrome.storage.local.get(["nysm_blocked_domains", "nysm_whitelisted_sites"]);
    const blockedDomains = Array.isArray(stored.nysm_blocked_domains) ? stored.nysm_blocked_domains : [];
    const whitelistedSites = Array.isArray(stored.nysm_whitelisted_sites) ? stored.nysm_whitelisted_sites : [];

    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const removeRuleIds = existingRules.map((r) => r.id);

    const addRules = blockedDomains.map((domain, index) => {
        const condition = {
            urlFilter: `||${domain}^`,
            resourceTypes: [
                "script",
                "image",
                "xmlhttprequest",
                "sub_frame",
                "ping",
                "font",
                "media",
                "other"
            ]
        };
        if (whitelistedSites.length > 0) {
            condition.excludedInitiatorDomains = whitelistedSites;
        }
        return {
            id: index + 1,
            priority: 1,
            action: { type: "block" },
            condition
        };
    });

    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds,
        addRules
    });

    return { blockedDomains, whitelistedSites };
}

chrome.runtime.onInstalled.addListener(() => {
    ensureDatabasesLoaded();
    syncBlockingRules().catch(() => { });
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === "DOM_SIGNALS" && sender.tab?.id) {
        const tabId = sender.tab.id;
        const state = ensureTabState(tabId, sender.tab.url || "");
        state.domSignals = { ...state.domSignals, ...msg.signals };
        updatePhishingBadge(tabId, state.domSignals.phishing);
        sendResponse({ ok: true });
        return true;
    }

    if (msg.type === "GET_TAB_REPORT") {
        (async () => {
            await ensureDatabasesLoaded();
            const state = ensureTabState(msg.tabId, msg.tabUrl || "");
            const stored = await chrome.storage.local.get(["nysm_blocked_domains", "nysm_whitelisted_sites"]);
            sendResponse({
                state,
                blockedDomains: stored.nysm_blocked_domains || [],
                whitelistedSites: stored.nysm_whitelisted_sites || []
            });
        })();
        return true;
    }

    if (msg.type === "TOGGLE_BLOCK_DOMAIN") {
        (async () => {
            const domain = (msg.domain || "").toLowerCase().trim();
            const stored = await chrome.storage.local.get(["nysm_blocked_domains"]);
            const set = new Set(stored.nysm_blocked_domains || []);
            if (set.has(domain)) {
                set.delete(domain);
            } else if (domain) {
                set.add(domain);
            }
            await chrome.storage.local.set({ nysm_blocked_domains: Array.from(set) });
            const synced = await syncBlockingRules();
            sendResponse(synced);
        })();
        return true;
    }

    if (msg.type === "BLOCK_MULTIPLE_DOMAINS") {
        (async () => {
            const stored = await chrome.storage.local.get(["nysm_blocked_domains"]);
            const set = new Set(stored.nysm_blocked_domains || []);
            for (const d of msg.domains || []) {
                if (d) set.add(d.toLowerCase().trim());
            }
            await chrome.storage.local.set({ nysm_blocked_domains: Array.from(set) });
            const synced = await syncBlockingRules();
            sendResponse(synced);
        })();
        return true;
    }

    if (msg.type === "TOGGLE_WHITELIST_SITE") {
        (async () => {
            const site = getRootDomain(msg.site || "");
            const stored = await chrome.storage.local.get(["nysm_whitelisted_sites"]);
            const set = new Set(stored.nysm_whitelisted_sites || []);
            if (set.has(site)) {
                set.delete(site);
            } else if (site) {
                set.add(site);
            }
            await chrome.storage.local.set({ nysm_whitelisted_sites: Array.from(set) });
            const synced = await syncBlockingRules();
            sendResponse(synced);
        })();
        return true;
    }

    if (msg.type === "NUKE_SITE_DATA") {
        (async () => {
            const url = msg.url || "";
            const tabId = msg.tabId;
            let removedCookies = 0;

            try {
                const u = new URL(url);
                const cookies = await chrome.cookies.getAll({ url });
                for (const c of cookies) {
                    const protocol = c.secure ? "https:" : "http:";
                    const cookieUrl = `${protocol}//${c.domain.replace(/^\./, "")}${c.path || "/"}`;
                    await chrome.cookies.remove({ url: cookieUrl, name: c.name });
                    removedCookies += 1;
                }
                if (tabId && (u.protocol === "http:" || u.protocol === "https:")) {
                    await chrome.scripting.executeScript({
                        target: { tabId },
                        func: () => {
                            try { localStorage.clear(); } catch { }
                            try { sessionStorage.clear(); } catch { }
                        }
                    });
                }
            } catch { }

            sendResponse({ ok: true, removedCookies });
        })();
        return true;
    }
});