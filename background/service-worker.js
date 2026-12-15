let trackerDb = null;
let geoipDb = null;
const tabReports = new Map();
const ipCache = new Map();

// In-memory Threat Intel Feed state (Default OFF for 100% zero external requests)
let phishuntConfig = {
    enabled: false,
    lastSync: 0,
    count: 0,
    status: "Off"
};
let phishuntHostSet = new Set();
let phishuntUrlSet = new Set();

const PHISHUNT_ALARM_NAME = "nysm_phishunt_sync";
const PHISHUNT_ENDPOINTS = [
    "https://phishunt.io/feed.txt",
    "https://phishunt.io/api/v1/feed"
];

const FREE_SHARED_HOST_ROOTS = new Set([
    "blogspot.com", "wordpress.com", "weebly.com", "wixsite.com",
    "sites.google.com", "github.io", "vercel.app", "netlify.app",
    "pages.dev", "web.app", "firebaseapp.com", "herokuapp.com", "ngrok-free.app"
]);

chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => { });

async function ensureDatabasesLoaded() {
    if (!trackerDb) {
        const res = await fetch(chrome.runtime.getURL("data/trackers.json"));
        trackerDb = await res.json();
    }
    if (!geoipDb) {
        const res = await fetch(chrome.runtime.getURL("data/geoip-lite.json"));
        geoipDb = await res.json();
    }
}

async function loadPhishuntFromStorage() {
    const stored = await chrome.storage.local.get([
        "phishuntEnabled",
        "phishuntHosts",
        "phishuntUrls",
        "phishuntLastSync",
        "phishuntCount",
        "phishuntStatus"
    ]);

    phishuntConfig = {
        enabled: Boolean(stored.phishuntEnabled),
        lastSync: stored.phishuntLastSync || 0,
        count: stored.phishuntCount || 0,
        status: stored.phishuntStatus || (stored.phishuntEnabled ? "Ready" : "Off")
    };

    phishuntHostSet = new Set(stored.phishuntHosts || []);
    phishuntUrlSet = new Set(stored.phishuntUrls || []);
}

function normalizeIndicator(rawLine) {
    const line = (rawLine || "").trim();
    if (!line || line.startsWith("#") || line.startsWith("//")) return null;
    try {
        const withProto = /^https?:\/\//i.test(line) ? line : `http://${line}`;
        const u = new URL(withProto);
        const host = u.hostname.toLowerCase().replace(/^www\./, "");
        if (!host || !host.includes(".")) return null;
        const cleanPath = u.pathname.replace(/\/+$/, "");
        const normalizedUrl = `${host}${cleanPath}`;
        return { host, normalizedUrl };
    } catch {
        return null;
    }
}

async function syncPhishuntFeed(force = false) {
    await loadPhishuntFromStorage();
    if (!phishuntConfig.enabled && !force) {
        return phishuntConfig;
    }

    let rawLines = [];
    let fetched = false;

    for (const endpoint of PHISHUNT_ENDPOINTS) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 12000);
            const res = await fetch(endpoint, {
                signal: controller.signal,
                cache: "no-store"
            });
            clearTimeout(timeoutId);

            if (!res.ok) continue;
            const contentType = res.headers.get("content-type") || "";
            if (contentType.includes("application/json")) {
                const json = await res.json();
                const arr = Array.isArray(json) ? json : json.urls || json.data || [];
                rawLines = arr.map((item) => (typeof item === "string" ? item : item?.url || item?.domain || ""));
            } else {
                const text = await res.text();
                rawLines = text.split(/\r?\n/);
            }

            if (rawLines.length > 0) {
                fetched = true;
                break;
            }
        } catch { }
    }

    if (!fetched) {
        phishuntConfig.status = "Sync Error (Using Cache)";
        await chrome.storage.local.set({ phishuntStatus: phishuntConfig.status });
        return phishuntConfig;
    }

    const nextHosts = new Set();
    const nextUrls = new Set();

    for (const line of rawLines) {
        const parsed = normalizeIndicator(line);
        if (!parsed) continue;
        nextUrls.add(parsed.normalizedUrl);
        // Hanya masukkan ke host-level set jika bukan domain root shared hosting umum
        if (!FREE_SHARED_HOST_ROOTS.has(parsed.host)) {
            nextHosts.add(parsed.host);
        }
        if (nextUrls.size >= 25000) break;
    }

    const now = Date.now();
    phishuntHostSet = nextHosts;
    phishuntUrlSet = nextUrls;
    phishuntConfig = {
        enabled: true,
        lastSync: now,
        count: nextUrls.size,
        status: "Synced"
    };

    await chrome.storage.local.set({
        phishuntEnabled: true,
        phishuntHosts: Array.from(nextHosts),
        phishuntUrls: Array.from(nextUrls),
        phishuntLastSync: now,
        phishuntCount: nextUrls.size,
        phishuntStatus: "Synced"
    });

    return phishuntConfig;
}

function checkPhishuntMatch(targetUrl) {
    if (!phishuntConfig.enabled || !targetUrl) return null;
    const parsed = normalizeIndicator(targetUrl);
    if (!parsed) return null;

    if (phishuntUrlSet.has(parsed.normalizedUrl)) {
        return `Matched Phishunt.io active phishing URL (${parsed.host})`;
    }
    if (phishuntHostSet.has(parsed.host)) {
        return `Matched Phishunt.io flagged phishing host (${parsed.host})`;
    }
    return null;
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

function ipToLong(ip) {
    const parts = ip.split(".").map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
        return null;
    }
    return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
}

function lookupOfflineGeoIp(ip) {
    if (!ip) {
        return { countryCode: "GLB", countryName: "Cached / Local", asnOrg: "Browser Cache" };
    }
    if (ipCache.has(ip)) return ipCache.get(ip);

    if (ip.includes(":")) {
        const info = { countryCode: "US", countryName: "Global IPv6", asnOrg: "IPv6 Cloud Edge" };
        ipCache.set(ip, info);
        return info;
    }

    const ipLong = ipToLong(ip);
    if (ipLong !== null && geoipDb?.ranges) {
        for (const entry of geoipDb.ranges) {
            const [network, prefixStr] = entry.cidr.split("/");
            const prefix = parseInt(prefixStr, 10);
            const netLong = ipToLong(network);
            if (netLong === null) continue;
            const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
            if ((ipLong & mask) === (netLong & mask)) {
                const info = {
                    countryCode: entry.countryCode,
                    countryName: entry.countryName,
                    asnOrg: entry.asnOrg
                };
                ipCache.set(ip, info);
                return info;
            }
        }
    }

    const fallback = { countryCode: "US", countryName: "Global Anycast", asnOrg: "Cloud Infrastructure" };
    ipCache.set(ip, fallback);
    return fallback;
}

function classifyDomain(hostname) {
    const root = getRootDomain(hostname);
    const trackerInfo = trackerDb?.domains?.[root] || trackerDb?.domains?.[hostname];
    if (trackerInfo) {
        return {
            isTracker: true,
            owner: trackerInfo.owner,
            category: trackerInfo.category
        };
    }
    return {
        isTracker: false,
        owner: "3rd-Party",
        category: "Functional / CDN"
    };
}

function createEmptyTabState(mainUrl = "") {
    let mainHost = "";
    try {
        mainHost = mainUrl ? new URL(mainUrl).hostname : "";
    } catch { }
    return {
        mainUrl,
        mainHost,
        requests: {},
        headers: {
            isHttps: mainUrl.startsWith("https://"),
            hsts: false,
            csp: false,
            xFrame: false
        },
        domSignals: {
            hiddenPixels: 0,
            localStorageKeys: 0,
            sessionStorageKeys: 0,
            fingerprinting: {
                canvas: 0,
                webgl: 0,
                audio: 0,
                totalVectors: 0
            },
            darkPatterns: {
                preTickedCheckboxes: 0,
                formSniffRisk: false
            },
            phishing: {
                level: "safe",
                riskScore: 0,
                impersonatedBrand: "",
                reasons: []
            }
        },
        updatedAt: Date.now()
    };
}

function getOrCreateTabState(tabId, fallbackUrl = "") {
    if (!tabReports.has(tabId)) {
        tabReports.set(tabId, createEmptyTabState(fallbackUrl));
    }
    return tabReports.get(tabId);
}

function updateTabBadge(tabId, state) {
    if (!tabId || tabId < 0 || !state) return;
    const phishing = state.domSignals?.phishing || { level: "safe" };
    if (phishing.level === "danger") {
        chrome.action.setBadgeText({ tabId, text: "!" }).catch(() => { });
        chrome.action.setBadgeBackgroundColor({ tabId, color: "#d9383a" }).catch(() => { });
    } else if (phishing.level === "caution") {
        chrome.action.setBadgeText({ tabId, text: "?" }).catch(() => { });
        chrome.action.setBadgeBackgroundColor({ tabId, color: "#e08e0b" }).catch(() => { });
    } else {
        chrome.action.setBadgeText({ tabId, text: "" }).catch(() => { });
    }
}

function applyFeedPhishingToTab(tabId, tabUrl) {
    const matchReason = checkPhishuntMatch(tabUrl);
    if (!matchReason) return;

    const state = getOrCreateTabState(tabId, tabUrl);
    const currentPhishing = state.domSignals?.phishing || {
        level: "safe",
        riskScore: 0,
        impersonatedBrand: "",
        reasons: []
    };

    const mergedReasons = Array.from(new Set([matchReason, ...(currentPhishing.reasons || [])])).slice(0, 3);
    state.domSignals.phishing = {
        level: "danger",
        riskScore: 100,
        impersonatedBrand: currentPhishing.impersonatedBrand || "Phishunt Threat Intel",
        reasons: mergedReasons
    };

    updateTabBadge(tabId, state);

    chrome.tabs.sendMessage(tabId, {
        type: "SHOW_EXTERNAL_PHISHING_BANNER",
        phishing: state.domSignals.phishing
    }).catch(() => { });
}

async function applyBlockingRules() {
    const { blockedDomains = [], whitelistedSites = [] } = await chrome.storage.local.get([
        "blockedDomains",
        "whitelistedSites"
    ]);

    const existing = await chrome.declarativeNetRequest.getDynamicRules();
    const removeRuleIds = existing.map((r) => r.id);

    const addRules = blockedDomains.map((domain, index) => {
        const rule = {
            id: index + 1,
            priority: 1,
            action: { type: "block" },
            condition: {
                urlFilter: `||${domain}^`,
                resourceTypes: [
                    "script",
                    "xmlhttprequest",
                    "image",
                    "sub_frame",
                    "ping",
                    "other"
                ]
            }
        };
        if (whitelistedSites.length > 0) {
            rule.condition.excludedInitiatorDomains = whitelistedSites;
        }
        return rule;
    });

    await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds,
        addRules
    });
}

chrome.runtime.onInstalled.addListener(async () => {
    await ensureDatabasesLoaded();
    await loadPhishuntFromStorage();
    await applyBlockingRules();
    if (phishuntConfig.enabled) {
        chrome.alarms.create(PHISHUNT_ALARM_NAME, { periodInMinutes: 720 });
    }
});

chrome.runtime.onStartup.addListener(async () => {
    await ensureDatabasesLoaded();
    await loadPhishuntFromStorage();
    await applyBlockingRules();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
    if (alarm.name === PHISHUNT_ALARM_NAME) {
        await syncPhishuntFeed(false);
    }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === "loading" && changeInfo.url) {
        await ensureDatabasesLoaded();
        await loadPhishuntFromStorage();
        const fresh = createEmptyTabState(changeInfo.url);
        tabReports.set(tabId, fresh);
        updateTabBadge(tabId, fresh);
        applyFeedPhishingToTab(tabId, changeInfo.url);
    } else if (changeInfo.status === "complete" && tab?.url) {
        await loadPhishuntFromStorage();
        applyFeedPhishingToTab(tabId, tab.url);
    }
});

chrome.tabs.onRemoved.addListener((tabId) => {
    tabReports.delete(tabId);
});

chrome.webRequest.onHeadersReceived.addListener(
    (details) => {
        if (details.tabId < 0 || details.type !== "main_frame") return;
        const state = getOrCreateTabState(details.tabId, details.url);
        state.mainUrl = details.url;
        try {
            state.mainHost = new URL(details.url).hostname;
        } catch { }
        state.headers.isHttps = details.url.startsWith("https://");

        for (const h of details.responseHeaders || []) {
            const name = h.name.toLowerCase();
            if (name === "strict-transport-security") state.headers.hsts = true;
            if (name === "content-security-policy") state.headers.csp = true;
            if (name === "x-frame-options") state.headers.xFrame = true;
            if (name === "content-security-policy" && (h.value || "").toLowerCase().includes("frame-ancestors")) {
                state.headers.xFrame = true;
            }
        }
    },
    { urls: ["http://*/*", "https://*/*"] },
    ["responseHeaders"]
);

chrome.webRequest.onResponseStarted.addListener(
    async (details) => {
        if (details.tabId < 0) return;
        await ensureDatabasesLoaded();

        let reqUrl;
        try {
            reqUrl = new URL(details.url);
        } catch {
            return;
        }
        if (reqUrl.protocol !== "http:" && reqUrl.protocol !== "https:") return;

        const state = getOrCreateTabState(details.tabId);
        if (details.type === "main_frame") {
            state.mainUrl = details.url;
            state.mainHost = reqUrl.hostname;
        }

        const host = reqUrl.hostname;
        const rootDomain = getRootDomain(host);
        const mainRoot = getRootDomain(state.mainHost || host);
        const isFirstParty = rootDomain === mainRoot;
        const classification = isFirstParty
            ? { isTracker: false, owner: "1st-Party", category: "First-Party" }
            : classifyDomain(host);

        const geo = lookupOfflineGeoIp(details.ip || "");

        if (!state.requests[host]) {
            state.requests[host] = {
                host,
                rootDomain,
                isFirstParty,
                isTracker: classification.isTracker,
                owner: classification.owner,
                category: classification.category,
                ip: details.ip || "",
                countryCode: geo.countryCode,
                countryName: geo.countryName,
                asnOrg: geo.asnOrg,
                count: 1
            };
        } else {
            state.requests[host].count += 1;
            if (details.ip && !state.requests[host].ip) {
                state.requests[host].ip = details.ip;
                state.requests[host].countryCode = geo.countryCode;
                state.requests[host].countryName = geo.countryName;
                state.requests[host].asnOrg = geo.asnOrg;
            }
        }
        state.updatedAt = Date.now();
    },
    { urls: ["http://*/*", "https://*/*"] }
);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    (async () => {
        await ensureDatabasesLoaded();
        await loadPhishuntFromStorage();

        if (message.type === "DOM_SIGNALS" && sender.tab?.id >= 0) {
            const state = getOrCreateTabState(sender.tab.id, sender.tab.url || "");
            const incoming = message.signals || {};
            const feedMatch = checkPhishuntMatch(sender.tab.url || state.mainUrl);

            if (feedMatch) {
                const prevPhishing = incoming.phishing || { level: "safe", riskScore: 0, impersonatedBrand: "", reasons: [] };
                incoming.phishing = {
                    level: "danger",
                    riskScore: 100,
                    impersonatedBrand: prevPhishing.impersonatedBrand || "Phishunt Threat Intel",
                    reasons: Array.from(new Set([feedMatch, ...(prevPhishing.reasons || [])])).slice(0, 3)
                };
            }

            state.domSignals = {
                ...state.domSignals,
                ...incoming
            };
            updateTabBadge(sender.tab.id, state);
            sendResponse({ ok: true, feedMatch });
            return;
        }

        if (message.type === "GET_TAB_REPORT") {
            const tabId = message.tabId;
            const state = getOrCreateTabState(tabId, message.tabUrl || "");
            applyFeedPhishingToTab(tabId, message.tabUrl || state.mainUrl);

            const { blockedDomains = [], whitelistedSites = [] } = await chrome.storage.local.get([
                "blockedDomains",
                "whitelistedSites"
            ]);
            sendResponse({
                state,
                blockedDomains,
                whitelistedSites,
                phishunt: phishuntConfig
            });
            return;
        }

        if (message.type === "TOGGLE_PHISHUNT_FEED") {
            const enabled = Boolean(message.enabled);
            phishuntConfig.enabled = enabled;
            if (enabled) {
                await chrome.storage.local.set({ phishuntEnabled: true, phishuntStatus: "Syncing..." });
                chrome.alarms.create(PHISHUNT_ALARM_NAME, { periodInMinutes: 720 });
                const synced = await syncPhishuntFeed(true);
                sendResponse({ phishunt: synced });
            } else {
                chrome.alarms.clear(PHISHUNT_ALARM_NAME);
                phishuntConfig.status = "Off";
                await chrome.storage.local.set({
                    phishuntEnabled: false,
                    phishuntStatus: "Off"
                });
                sendResponse({ phishunt: phishuntConfig });
            }
            return;
        }

        if (message.type === "SYNC_PHISHUNT_NOW") {
            if (!phishuntConfig.enabled) {
                phishuntConfig.enabled = true;
                await chrome.storage.local.set({ phishuntEnabled: true });
                chrome.alarms.create(PHISHUNT_ALARM_NAME, { periodInMinutes: 720 });
            }
            const synced = await syncPhishuntFeed(true);
            sendResponse({ phishunt: synced });
            return;
        }

        if (message.type === "TOGGLE_BLOCK_DOMAIN") {
            const domain = (message.domain || "").toLowerCase();
            const { blockedDomains = [] } = await chrome.storage.local.get("blockedDomains");
            const exists = blockedDomains.includes(domain);
            const updated = exists
                ? blockedDomains.filter((d) => d !== domain)
                : [...blockedDomains, domain];

            await chrome.storage.local.set({ blockedDomains: updated });
            await applyBlockingRules();
            sendResponse({ blockedDomains: updated });
            return;
        }

        if (message.type === "BLOCK_MULTIPLE_DOMAINS") {
            const incoming = (message.domains || []).map((d) => d.toLowerCase());
            const { blockedDomains = [] } = await chrome.storage.local.get("blockedDomains");
            const merged = Array.from(new Set([...blockedDomains, ...incoming]));
            await chrome.storage.local.set({ blockedDomains: merged });
            await applyBlockingRules();
            sendResponse({ blockedDomains: merged });
            return;
        }

        if (message.type === "TOGGLE_WHITELIST_SITE") {
            const site = getRootDomain(message.site || "");
            const { whitelistedSites = [] } = await chrome.storage.local.get("whitelistedSites");
            const exists = whitelistedSites.includes(site);
            const updated = exists
                ? whitelistedSites.filter((s) => s !== site)
                : [...whitelistedSites, site];

            await chrome.storage.local.set({ whitelistedSites: updated });
            await applyBlockingRules();
            sendResponse({ whitelistedSites: updated });
            return;
        }

        if (message.type === "NUKE_SITE_DATA") {
            const targetUrl = message.url || "";
            let origin = "";
            try {
                origin = new URL(targetUrl).origin;
            } catch { }

            const cookies = await chrome.cookies.getAll({ url: targetUrl });
            for (const c of cookies) {
                const protocol = c.secure ? "https:" : "http:";
                const cookieDomain = c.domain.startsWith(".") ? c.domain.slice(1) : c.domain;
                const cookieUrl = `${protocol}//${cookieDomain}${c.path}`;
                await chrome.cookies.remove({ url: cookieUrl, name: c.name });
            }

            if (origin && chrome.browsingData?.remove) {
                await chrome.browsingData.remove(
                    { origins: [origin] },
                    {
                        cacheStorage: true,
                        cookies: true,
                        indexedDB: true,
                        localStorage: true,
                        serviceWorkers: true
                    }
                );
            }

            if (message.tabId >= 0) {
                try {
                    await chrome.scripting.executeScript({
                        target: { tabId: message.tabId },
                        func: () => {
                            try { localStorage.clear(); } catch { }
                            try { sessionStorage.clear(); } catch { }
                        }
                    });
                } catch { }
            }

            sendResponse({ removedCookies: cookies.length });
            return;
        }
    })();
    return true;
});