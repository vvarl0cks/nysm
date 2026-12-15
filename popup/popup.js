let activeTab = null;
let currentReport = null;
let networkViewMode = "list";
let localTrackerDB = { categories: {}, domains: {} };

// Bootstrap Icons SVG Library (100% local, zero-dependency)
const BI_ICONS = {
    moon: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 .278a.77.77 0 0 1 .08.858 7.2 7.2 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277q.792-.001 1.533-.16a.79.79 0 0 1 .81.316.73.73 0 0 1-.031.893A8.35 8.35 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.75.75 0 0 1 6 .278"/><path d="M10.794 3.148a.217.217 0 0 1 .412 0l.387 1.162c.173.518.579.924 1.097 1.097l1.162.387a.217.217 0 0 1 0 .412l-1.162.387a1.73 1.73 0 0 0-1.097 1.097l-.387 1.162a.217.217 0 0 1-.412 0l-.387-1.162A1.73 1.73 0 0 0 9.31 6.593l-1.162-.387a.217.217 0 0 1 0-.412l1.162-.387a1.73 1.73 0 0 0 1.097-1.097zM13.863.099a.145.145 0 0 1 .274 0l.258.774c.115.346.386.617.732.732l.774.258a.145.145 0 0 1 0 .274l-.774.258a1.16 1.16 0 0 0-.732.732l-.258.774a.145.145 0 0 1-.274 0l-.258-.774a1.16 1.16 0 0 0-.732-.732l-.774-.258a.145.145 0 0 1 0-.274l.774-.258c.346-.115.617-.386.732-.732z"/></svg>`,
    sun: `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0m0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13m8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5M3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8m10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0m-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0m9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 0 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707M4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708"/></svg>`,
    lockFill: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2m3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2"/></svg>`,
    unlockFill: `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M11 1a2 2 0 0 0-2 2v4a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h5V3a3 3 0 0 1 6 0v4a.5.5 0 0 1-1 0V3a2 2 0 0 0-2-2"/></svg>`,
    shieldCheck: `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.8 11.8 0 0 1-2.517 2.453 7 7 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7 7 0 0 1-1.048-.625 11.8 11.8 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 63 63 0 0 1 5.072.56"/><path d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0"/></svg>`,
    globe: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m7.5-6.923c-.67.204-1.335.82-1.887 1.855q-.215.403-.395.872c.705.157 1.472.257 2.282.287zM4.249 3.539q.214-.577.481-1.078a7 7 0 0 1 .597-.933A7 7 0 0 0 3.051 3.05q.544.277 1.198.49zM3.509 7.5c.036-1.07.188-2.087.436-3.008a9 9 0 0 1-1.565-.667A6.96 6.96 0 0 0 1.018 7.5zm1.4-2.741a12.3 12.3 0 0 0-.4 2.741H7.5V5.091c-.91-.03-1.783-.145-2.591-.332M8.5 5.09V7.5h2.99a12.3 12.3 0 0 0-.399-2.741c-.808.187-1.681.301-2.591.332zM4.51 8.5c.035.987.176 1.914.399 2.741A13.6 13.6 0 0 1 7.5 10.91V8.5zm3.99 0v2.409c.91.03 1.783.145 2.591.332.223-.827.364-1.754.4-2.741zm-3.282 3.696q.18.469.395.872c.552 1.035 1.218 1.65 1.887 1.855V11.91c-.81.03-1.577.13-2.282.287zm.11 2.276a7 7 0 0 1-.598-.933 9 9 0 0 1-.481-1.079 8.4 8.4 0 0 0-1.198.49 7 7 0 0 0 2.276 1.522zm-1.383-2.964A13.4 13.4 0 0 1 3.508 8.5h-2.49a6.96 6.96 0 0 0 1.362 3.675c.47-.258.995-.482 1.565-.667m6.728 2.964a7 7 0 0 0 2.275-1.521 8.4 8.4 0 0 0-1.197-.49 9 9 0 0 1-.481 1.078 7 7 0 0 1-.597.933M8.5 11.909v3.014c.67-.204 1.335-.82 1.887-1.855q.216-.403.395-.872A12.6 12.6 0 0 0 8.5 11.91zm3.555-.401c.57.185 1.095.409 1.565.667A6.96 6.96 0 0 0 14.982 8.5h-2.49a13.4 13.4 0 0 1-.437 3.008M14.982 7.5a6.96 6.96 0 0 0-1.362-3.675c-.47.258-.995.482-1.565.667.248.92.4 1.938.437 3.008zM11.27 2.461q.266.502.482 1.078a8.4 8.4 0 0 0 1.196-.49 7 7 0 0 0-2.275-1.52c.218.283.418.597.597.932m-.488 1.343a8 8 0 0 0-.395-.872C9.835 1.897 9.17 1.282 8.5 1.077V4.09c.81-.03 1.577-.13 2.282-.287z"/></svg>`,
    localNet: `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1M3 4.5a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0m2 7a.5.5 0 1 1-1 0 .5.5 0 0 1 1 0m-2.5.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1"/><path d="M2 2a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h1v2H2a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2h-1V7h1a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm13 2v1a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1m0 7v1a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1m-3-4v2H4V7z"/></svg>`
};

// Crisp 3:2 Country Flag Vector Library
const COUNTRY_FLAG_SVGS = {
    ID: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="1" fill="#CE1126"/><rect y="1" width="3" height="1" fill="#FFFFFF"/></svg>`,
    SG: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="1" fill="#EF3340"/><rect y="1" width="3" height="1" fill="#FFFFFF"/><circle cx="0.72" cy="0.5" r="0.3" fill="#FFFFFF"/><circle cx="0.84" cy="0.5" r="0.25" fill="#EF3340"/></svg>`,
    US: `<svg viewBox="0 0 19 10" width="20" height="14"><rect width="19" height="10" fill="#B22234"/><path d="M0 1.5h19M0 3.5h19M0 5.5h19M0 7.5h19M0 9.2h19" stroke="#FFF" stroke-width="0.8"/><rect width="8" height="5.4" fill="#3C3B6E"/></svg>`,
    JP: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#FFFFFF"/><circle cx="1.5" cy="1" r="0.6" fill="#BC002D"/></svg>`,
    KR: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#FFFFFF"/><circle cx="1.5" cy="1" r="0.52" fill="#CD2E3A"/><path d="M1.5 1a0.26 0.26 0 0 1 0 0.52 0.52 0.52 0 0 1 0-1.04 0.26 0.26 0 0 0 0 0.52" fill="#0047A0"/></svg>`,
    CN: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#DE2910"/><polygon points="0.55,0.22 0.65,0.52 0.96,0.52 0.71,0.7 0.8,1 0.55,0.82 0.3,1 0.39,0.7 0.14,0.52 0.45,0.52" fill="#FFDE00"/></svg>`,
    HK: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#DE2910"/><circle cx="1.5" cy="1" r="0.45" fill="#FFFFFF"/></svg>`,
    TW: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#FE0000"/><rect width="1.5" height="1" fill="#000095"/><circle cx="0.75" cy="0.5" r="0.28" fill="#FFFFFF"/></svg>`,
    MY: `<svg viewBox="0 0 14 7" width="20" height="14"><rect width="14" height="7" fill="#CC0001"/><path d="M0 1h14M0 2h14M0 3h14M0 4h14M0 5h14M0 6h14" stroke="#FFF" stroke-width="0.5"/><rect width="7" height="4" fill="#010066"/><circle cx="3.1" cy="2" r="1.2" fill="#FFCC00"/><circle cx="3.5" cy="2" r="1.0" fill="#010066"/></svg>`,
    TH: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#A51931"/><rect y="0.33" width="3" height="1.34" fill="#F4F5F8"/><rect y="0.67" width="3" height="0.66" fill="#2D2A4A"/></svg>`,
    VN: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#DA251D"/><polygon points="1.5,0.42 1.65,0.88 2.13,0.88 1.74,1.16 1.89,1.62 1.5,1.34 1.11,1.62 1.26,1.16 0.87,0.88 1.35,0.88" fill="#FFFF00"/></svg>`,
    PH: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="1" fill="#0038A8"/><rect y="1" width="3" height="1" fill="#CE1126"/><polygon points="0,0 1.3,1 0,2" fill="#FFFFFF"/><circle cx="0.45" cy="1" r="0.22" fill="#FCD116"/></svg>`,
    IN: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="0.67" fill="#FF9933"/><rect y="0.67" width="3" height="0.66" fill="#FFFFFF"/><rect y="1.33" width="3" height="0.67" fill="#138808"/><circle cx="1.5" cy="1" r="0.24" fill="none" stroke="#000080" stroke-width="0.06"/></svg>`,
    AU: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#00008B"/><rect width="1.3" height="0.9" fill="#012169"/><path d="M0 0L1.3 0.9M1.3 0L0 0.9" stroke="#FFF" stroke-width="0.18"/><path d="M0.65 0v0.9M0 0.45h1.3" stroke="#E4002B" stroke-width="0.22"/><circle cx="2.2" cy="0.6" r="0.12" fill="#FFF"/><circle cx="2.2" cy="1.45" r="0.12" fill="#FFF"/><circle cx="0.65" cy="1.45" r="0.18" fill="#FFF"/></svg>`,
    GB: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#012169"/><path d="M0 0L3 2M3 0L0 2" stroke="#FFF" stroke-width="0.38"/><path d="M0 0L3 2M3 0L0 2" stroke="#C8102E" stroke-width="0.2"/><path d="M1.5 0v2M0 1h3" stroke="#FFF" stroke-width="0.62"/><path d="M1.5 0v2M0 1h3" stroke="#C8102E" stroke-width="0.36"/></svg>`,
    DE: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="0.67" fill="#000000"/><rect y="0.67" width="3" height="0.66" fill="#DD0000"/><rect y="1.33" width="3" height="0.67" fill="#FFCE00"/></svg>`,
    NL: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="0.67" fill="#AE1C28"/><rect y="0.67" width="3" height="0.66" fill="#FFFFFF"/><rect y="1.33" width="3" height="0.67" fill="#21468B"/></svg>`,
    FR: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="1" height="2" fill="#002395"/><rect x="1" width="1" height="2" fill="#FFFFFF"/><rect x="2" width="1" height="2" fill="#ED2939"/></svg>`,
    IE: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="1" height="2" fill="#169B62"/><rect x="1" width="1" height="2" fill="#FFFFFF"/><rect x="2" width="1" height="2" fill="#FF883E"/></svg>`,
    CH: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#D52B1E"/><path d="M1.5 0.4v1.2M0.9 1h1.2" stroke="#FFFFFF" stroke-width="0.36"/></svg>`,
    SE: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#006AA7"/><path d="M1 0v2M0 1h3" stroke="#FECC02" stroke-width="0.36"/></svg>`,
    FI: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#FFFFFF"/><path d="M1 0v2M0 1h3" stroke="#003580" stroke-width="0.42"/></svg>`,
    CA: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#FF0000"/><rect x="0.75" width="1.5" height="2" fill="#FFFFFF"/><circle cx="1.5" cy="1" r="0.34" fill="#FF0000"/></svg>`,
    BR: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="2" fill="#009C3B"/><polygon points="1.5,0.22 2.75,1 1.5,1.78 0.25,1" fill="#FFDF00"/><circle cx="1.5" cy="1" r="0.42" fill="#002776"/></svg>`,
    AE: `<svg viewBox="0 0 3 2" width="20" height="14"><rect width="3" height="0.67" fill="#00732F"/><rect y="0.67" width="3" height="0.66" fill="#FFFFFF"/><rect y="1.33" width="3" height="0.67" fill="#000000"/><rect width="0.75" height="2" fill="#FF0000"/></svg>`
};

function renderRegionVisual(countryCode) {
    const code = (countryCode || "").toUpperCase();
    if (COUNTRY_FLAG_SVGS[code]) {
        return `<span class="flag-badge" title="Region: ${code}">${COUNTRY_FLAG_SVGS[code]}</span>`;
    }
    if (code === "LOC") {
        return `<span class="region-icon" title="Local Network">${BI_ICONS.localNet}</span>`;
    }
    return `<span class="region-icon" title="Global / CDN">${BI_ICONS.globe}</span>`;
}

async function loadLocalTrackerDB() {
    try {
        const res = await fetch(chrome.runtime.getURL("data/trackers.json"));
        localTrackerDB = await res.json();
    } catch (_) { }
}

function getRootDomain(hostname) {
    if (!hostname) return "";
    const parts = hostname.split(".");
    if (parts.length <= 2) return hostname;
    return parts.slice(-2).join(".");
}

function classifyHost(hostname) {
    const root = getRootDomain(hostname);
    return localTrackerDB.domains[hostname] || localTrackerDB.domains[root] || null;
}

// 1. Register ALL UI Event Listeners IMMEDIATELY
document.getElementById("btn-theme").addEventListener("click", async () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    document.getElementById("btn-theme").innerHTML = next === "dark" ? BI_ICONS.sun : BI_ICONS.moon;
    if (currentReport) {
        renderNetworkViews(
            Object.values(currentReport.state.requests || {}),
            currentReport.blockedDomains || []
        );
    }
    try {
        await chrome.storage.local.set({ theme: next });
    } catch (_) { }
});

document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        const target = document.getElementById(`tab-${btn.dataset.tab}`);
        if (target) target.classList.add("active");
    });
});

// List vs Route Map Toggle
document.getElementById("btn-view-list").addEventListener("click", () => {
    networkViewMode = "list";
    document.getElementById("btn-view-list").classList.add("active");
    document.getElementById("btn-view-map").classList.remove("active");
    if (currentReport) {
        renderNetworkViews(
            Object.values(currentReport.state.requests || {}),
            currentReport.blockedDomains || []
        );
    }
});

document.getElementById("btn-view-map").addEventListener("click", () => {
    networkViewMode = "map";
    document.getElementById("btn-view-map").classList.add("active");
    document.getElementById("btn-view-list").classList.remove("active");
    if (currentReport) {
        renderNetworkViews(
            Object.values(currentReport.state.requests || {}),
            currentReport.blockedDomains || []
        );
    }
});

document.getElementById("filter-trackers-only").addEventListener("change", () => {
    if (currentReport) {
        renderNetworkViews(
            Object.values(currentReport.state.requests || {}),
            currentReport.blockedDomains || []
        );
    }
});

// Export Audit Report (.json)
document.getElementById("btn-export").addEventListener("click", () => {
    if (!currentReport) return;
    const { state, cookiesCount, blockedDomains, whitelist } = currentReport;
    const host = state.mainHost || "unknown-site";
    const dateStr = new Date().toISOString().slice(0, 10);

    const exportPayload = {
        tool: "NYSM — Now You Snoop Me",
        version: "1.2.0",
        exportedAt: new Date().toISOString(),
        target: {
            url: state.mainUrl,
            host,
            isTrustedWhitelisted: (whitelist || []).includes(host)
        },
        privacyAudit: {
            grade: state.grade,
            score: state.score,
            securityHeaders: state.headers,
            cookiesCount,
            domSignals: state.domSignals
        },
        networkConnections: Object.values(state.requests || {}),
        activeBlocklist: (blockedDomains || []).map((r) => r.replace(/^\|\|/, "").replace(/\^$/, "")),
        trustedSites: whitelist || []
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: "application/json" });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = `nysm-audit-${host}-${dateStr}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
});

document.getElementById("btn-refresh").addEventListener("click", async () => {
    const btn = document.getElementById("btn-refresh");
    btn.classList.add("is-spinning");
    if (activeTab?.id && activeTab?.url?.startsWith("http")) {
        await chrome.tabs.reload(activeTab.id);
        setTimeout(async () => {
            await loadActiveTabReport();
            btn.classList.remove("is-spinning");
        }, 1200);
    } else {
        await loadActiveTabReport();
        btn.classList.remove("is-spinning");
    }
});

document.getElementById("btn-toggle-trust").addEventListener("click", async () => {
    const host = currentReport?.state?.mainHost;
    if (!host) return;
    await toggleWhitelistDomain(host);
    await loadActiveTabReport();
});

document.body.addEventListener("click", async (e) => {
    const targetBtn = e.target.closest("[data-block], [data-unblock], [data-untrust]");
    if (!targetBtn) return;

    const blockDomain = targetBtn.dataset.block || targetBtn.dataset.unblock;
    if (blockDomain) {
        targetBtn.disabled = true;
        try {
            await toggleBlockRuleDirect(blockDomain);
            await loadActiveTabReport();
        } finally {
            targetBtn.disabled = false;
        }
        return;
    }

    const untrustDomain = targetBtn.dataset.untrust;
    if (untrustDomain) {
        targetBtn.disabled = true;
        try {
            await toggleWhitelistDomain(untrustDomain);
            await loadActiveTabReport();
        } finally {
            targetBtn.disabled = false;
        }
    }
});

document.getElementById("btn-block-all-trackers").addEventListener("click", async () => {
    if (!currentReport) return;
    const btn = document.getElementById("btn-block-all-trackers");
    btn.textContent = "Blocking...";

    const requests = Object.values(currentReport.state.requests || {});
    const trackerRoots = [
        ...new Set(
            requests
                .filter((r) => r.isThirdParty && r.tracker && r.tracker.category !== "CDN / Infra")
                .map((r) => r.rootDomain)
        )
    ];

    for (const domain of trackerRoots) {
        if (!(currentReport.blockedDomains || []).includes(`||${domain}^`)) {
            await toggleBlockRuleDirect(domain);
        }
    }
    await loadActiveTabReport();
    btn.textContent = "Block All";
});

document.getElementById("btn-nuke-site").addEventListener("click", async () => {
    if (!activeTab?.url || !activeTab.url.startsWith("http")) return;
    const btn = document.getElementById("btn-nuke-site");
    btn.textContent = "Wiping...";

    try {
        const cookies = await chrome.cookies.getAll({ url: activeTab.url });
        await Promise.all(
            cookies.map((c) => {
                const protocol = c.secure ? "https:" : "http:";
                const cleanDomain = c.domain.startsWith(".") ? c.domain.slice(1) : c.domain;
                return chrome.cookies.remove({ url: `${protocol}//${cleanDomain}${c.path}`, name: c.name });
            })
        );
    } catch (_) { }

    try {
        await chrome.scripting.executeScript({
            target: { tabId: activeTab.id },
            func: () => {
                localStorage.clear();
                sessionStorage.clear();
            }
        });
    } catch (_) { }

    btn.textContent = "Nuked";
    await loadActiveTabReport();
    setTimeout(() => {
        btn.textContent = "Nuke Data";
    }, 1500);
});

async function toggleWhitelistDomain(domain) {
    const { whitelist = [] } = await chrome.storage.local.get("whitelist");
    const exists = whitelist.includes(domain);
    const nextList = exists ? whitelist.filter((d) => d !== domain) : [...whitelist, domain];
    await chrome.storage.local.set({ whitelist: nextList });

    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    if (existingRules.length > 0) {
        const updatedRules = existingRules.map((rule) => {
            const condition = { ...rule.condition };
            if (nextList.length > 0) {
                condition.excludedInitiatorDomains = nextList;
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
}

async function toggleBlockRuleDirect(domain) {
    const { whitelist = [] } = await chrome.storage.local.get("whitelist");
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const found = existingRules.find((r) => r.condition.urlFilter === `||${domain}^`);

    if (found) {
        await chrome.declarativeNetRequest.updateDynamicRules({
            removeRuleIds: [found.id]
        });
    } else {
        const nextId = existingRules.length > 0 ? Math.max(...existingRules.map((r) => r.id)) + 1 : 1;
        const condition = {
            urlFilter: `||${domain}^`,
            resourceTypes: ["script", "xmlhttprequest", "image", "sub_frame", "ping"]
        };
        if (whitelist.length > 0) {
            condition.excludedInitiatorDomains = whitelist;
        }

        await chrome.declarativeNetRequest.updateDynamicRules({
            addRules: [
                {
                    id: nextId,
                    priority: 1,
                    action: { type: "block" },
                    condition
                }
            ]
        });
    }
}

async function scanPageFallback(tab) {
    if (!tab?.id || !tab?.url || !tab.url.startsWith("http")) return null;
    try {
        const [injection] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
                const resources = performance.getEntriesByType("resource").map((r) => r.name);
                let hiddenPixels = 0;
                document.querySelectorAll("img").forEach((img) => {
                    const w = img.naturalWidth || img.width || parseInt(img.getAttribute("width"), 10);
                    const h = img.naturalHeight || img.height || parseInt(img.getAttribute("height"), 10);
                    if (w === 1 && h === 1 && (img.src || "").startsWith("http")) hiddenPixels++;
                });
                let localStorageKeys = 0;
                let sessionStorageKeys = 0;
                try {
                    localStorageKeys = localStorage.length;
                    sessionStorageKeys = sessionStorage.length;
                } catch (_) { }

                let preTickedCheckboxes = 0;
                const consentKeywords = /(newsletter|promo|marketing|offer|subscribe|partner|third.?party|consent|agree|terms|privacy|update|berita|langganan|setuju)/i;
                document.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
                    const id = cb.id || "";
                    const name = cb.name || "";
                    const labelEl = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : cb.closest("label");
                    const contextText = `${id} ${name} ${labelEl ? labelEl.textContent : ""} ${cb.parentElement ? cb.parentElement.textContent.slice(0, 140) : ""}`;
                    if (consentKeywords.test(contextText)) preTickedCheckboxes++;
                });

                const sensitiveInputs = document.querySelectorAll(
                    'input[type="email"], input[type="password"], input[type="tel"], input[name*="email" i], input[name*="user" i], input[name*="pass" i], input[name*="card" i]'
                );
                const replayPatterns = /(hotjar|fullstory|clarity\.ms|logrocket|mouseflow|smartlook|heap-|mixpanel)/i;
                const scriptSrcs = Array.from(document.querySelectorAll("script[src]")).map((s) => s.src);
                const hasSessionReplay = scriptSrcs.some((src) => replayPatterns.test(src));
                let inlineSniffedInputs = 0;
                sensitiveInputs.forEach((inp) => {
                    if (inp.hasAttribute("oninput") || inp.hasAttribute("onkeydown") || inp.hasAttribute("onkeyup")) {
                        inlineSniffedInputs++;
                    }
                });

                return {
                    resources,
                    hiddenPixels,
                    localStorageKeys,
                    sessionStorageKeys,
                    darkPatterns: {
                        preTickedCheckboxes,
                        sensitiveInputCount: sensitiveInputs.length,
                        formSniffRisk: sensitiveInputs.length > 0 && (hasSessionReplay || inlineSniffedInputs > 0),
                        hasSessionReplay
                    }
                };
            }
        });
        return injection?.result || null;
    } catch (_) {
        return null;
    }
}

function buildVerdict(state, trackersCount, regionsCount, isTrusted) {
    if (!state.mainUrl || !state.mainUrl.startsWith("http")) {
        return {
            pill: "Internal Browser Page",
            text: "Open any website (http/https) to inspect its routes, trackers, and cookies."
        };
    }
    if (isTrusted) {
        return {
            pill: "Trusted Site (Shield Paused)",
            text: `Blocking rules are paused for ${state.mainHost}. ${trackersCount} tracker(s) observed.`
        };
    }
    if (state.grade === "A") {
        return {
            pill: "Minimal Surveillance",
            text: `Clean footprint. ${trackersCount} tracker(s) detected across ${regionsCount || 1} server region(s).`
        };
    }
    if (state.grade === "B" || state.grade === "C") {
        return {
            pill: "Moderate Tracking",
            text: `Connects to ${trackersCount} third-party tracker(s). Inspect Network X-Ray to block.`
        };
    }
    return {
        pill: "Heavy Profiling Risk",
        text: `High exposure: ${trackersCount} tracker(s) active. Consider blocking trackers or nuking cookies.`
    };
}

function renderReport(report) {
    currentReport = report;
    const { state, cookiesCount = 0, blockedDomains = [], whitelist = [] } = report;
    const requests = Object.values(state.requests || {});
    const trackers = requests.filter((r) => r.tracker && r.tracker.category !== "CDN / Infra");
    const regions = new Set(requests.map((r) => r.geo?.country).filter((c) => c && c !== "??" && c !== "GLB"));

    let fallbackHost = "Browser Page";
    try {
        if (activeTab?.url) fallbackHost = new URL(activeTab.url).hostname || "Browser Page";
    } catch (_) { }

    const displayHost = state.mainHost || fallbackHost;
    const isWebPage = Boolean(state.mainUrl && state.mainUrl.startsWith("http"));
    const isHttps = Boolean(state.headers?.isHttps || (activeTab?.url || "").startsWith("https://"));
    const isTrusted = whitelist.includes(displayHost);

    const domainEl = document.getElementById("active-domain");
    domainEl.textContent = displayHost;
    domainEl.title = state.mainUrl || displayHost;

    const targetIconEl = document.getElementById("target-icon");
    const matchPillEl = document.getElementById("target-match-pill");
    if (!isWebPage) {
        targetIconEl.innerHTML = BI_ICONS.globe;
        targetIconEl.className = "target-icon";
        matchPillEl.textContent = "SYSTEM TAB";
        matchPillEl.className = "match-pill is-internal";
    } else {
        targetIconEl.innerHTML = isHttps ? BI_ICONS.lockFill : BI_ICONS.unlockFill;
        targetIconEl.className = isHttps ? "target-icon" : "target-icon is-unsecure";
        matchPillEl.textContent = "AUDITING TAB";
        matchPillEl.className = "match-pill";
    }

    document.getElementById("nuke-domain-label").textContent = displayHost;
    document.getElementById("trust-domain-label").textContent = displayHost;

    const trustBtn = document.getElementById("btn-toggle-trust");
    trustBtn.innerHTML = isTrusted ? `${BI_ICONS.shieldCheck} Trusted` : "Trust Site";
    trustBtn.className = isTrusted ? "btn btn-trusted" : "btn btn-secondary";

    const gradeCircle = document.getElementById("grade-circle");
    gradeCircle.className = `grade-circle grade-${state.grade || "A"}`;
    document.getElementById("grade-letter").textContent = state.grade || "A";
    document.getElementById("grade-score").textContent = `${state.score ?? 100}/100`;

    const verdict = buildVerdict(state, trackers.length, regions.size, isTrusted);
    document.getElementById("verdict-badge").textContent = verdict.pill;
    document.getElementById("verdict-summary").textContent = verdict.text;

    // Quick Stats
    document.getElementById("stat-connections").textContent = requests.length;
    document.getElementById("stat-trackers").textContent = trackers.length;
    document.getElementById("stat-cookies").textContent = cookiesCount;
    document.getElementById("stat-countries").textContent = regions.size || (requests.length > 0 ? 1 : 0);

    // Tab 1: Security Headers
    const h = state.headers || { isHttps };
    const headerRows = [
        { label: "HTTPS Encryption", ok: h.isHttps, okText: "TLS Active", badText: "Unencrypted HTTP" },
        { label: "HSTS (Strict-Transport)", ok: h.hsts, okText: "Enforced", badText: "Not Detected" },
        { label: "CSP (Content-Security-Policy)", ok: h.csp, okText: "Configured", badText: "Not Detected" },
        { label: "Clickjacking Guard (X-Frame)", ok: h.xFrame, okText: "Protected", badText: "Not Detected" }
    ];

    document.getElementById("headers-list").innerHTML = headerRows
        .map(
            (item) => `
      <div class="check-item">
        <span>${item.label}</span>
        <span class="tag ${item.ok ? "tag-ok" : "tag-warn"}">${item.ok ? item.okText : item.badText}</span>
      </div>`
        )
        .join("");

    // Tab 1: Fingerprinting & Dark Pattern Traps
    const dom = state.domSignals || {};
    const fp = dom.fingerprinting || { canvas: 0, webgl: 0, audio: 0 };
    const dp = dom.darkPatterns || { preTickedCheckboxes: 0, formSniffRisk: false };

    const fpDetectedLabels = [];
    if (fp.canvas > 0) fpDetectedLabels.push("Canvas");
    if (fp.webgl > 0) fpDetectedLabels.push("WebGL");
    if (fp.audio > 0) fpDetectedLabels.push("Audio");

    const trapRows = [
        {
            label: "Device Fingerprinting Probe",
            status: fpDetectedLabels.length > 0 ? "tag-bad" : "tag-ok",
            value: fpDetectedLabels.length > 0 ? `${fpDetectedLabels.join(" + ")} Hooked` : "None Detected"
        },
        {
            label: "Pre-Ticked Consent Boxes",
            status: dp.preTickedCheckboxes > 0 ? "tag-warn" : "tag-ok",
            value: dp.preTickedCheckboxes > 0 ? `${dp.preTickedCheckboxes} Dark Pattern` : "Clean Forms"
        },
        {
            label: "Form Input / Replay Sniffer",
            status: dp.formSniffRisk ? "tag-bad" : "tag-ok",
            value: dp.formSniffRisk ? "Input Monitored" : "No Live Sniffing"
        }
    ];

    document.getElementById("traps-list").innerHTML = trapRows
        .map(
            (item) => `
      <div class="check-item">
        <span>${item.label}</span>
        <span class="tag ${item.status}">${item.value}</span>
      </div>`
        )
        .join("");

    // Tab 1: DOM Signals
    const domRows = [
        {
            label: "Active Site Cookies",
            status: cookiesCount > 10 ? "tag-warn" : "tag-ok",
            value: `${cookiesCount} cookie(s)`
        },
        {
            label: "Local / Session Storage",
            status: (dom.localStorageKeys || 0) > 15 ? "tag-warn" : "tag-ok",
            value: `${dom.localStorageKeys || 0} local / ${dom.sessionStorageKeys || 0} session`
        },
        {
            label: "Hidden 1x1 Tracking Pixels",
            status: (dom.hiddenPixels || 0) > 0 ? "tag-bad" : "tag-ok",
            value: dom.hiddenPixels > 0 ? `${dom.hiddenPixels} detected` : "None detected"
        }
    ];

    document.getElementById("dom-signals-list").innerHTML = domRows
        .map(
            (item) => `
      <div class="check-item">
        <span>${item.label}</span>
        <span class="tag ${item.status}">${item.value}</span>
      </div>`
        )
        .join("");

    // Tab 2: Network X-Ray (List + Route Map)
    renderNetworkViews(requests, blockedDomains);

    // Tab 3: Whitelist
    document.getElementById("whitelist-count").textContent = whitelist.length;
    const whitelistEl = document.getElementById("whitelist-list");
    if (whitelist.length === 0) {
        whitelistEl.innerHTML = `<div class="empty-state">No trusted sites whitelisted yet.</div>`;
    } else {
        whitelistEl.innerHTML = whitelist
            .map(
                (site) => `
        <div class="net-card">
          <div class="net-main">
            <div class="net-host">
              <span class="region-icon" style="color: var(--ok);">${BI_ICONS.shieldCheck}</span>
              <span class="net-host-text">${site}</span>
            </div>
            <div class="net-meta">Shield paused on this domain</div>
          </div>
          <button type="button" class="btn-mini" data-untrust="${site}">Remove</button>
        </div>`
            )
            .join("");
    }

    // Tab 3: Active Blocklist
    document.getElementById("blocked-count").textContent = blockedDomains.length;
    const blockedEl = document.getElementById("blocked-list");
    if (blockedDomains.length === 0) {
        blockedEl.innerHTML = `<div class="empty-state">No custom domain blocks active yet.</div>`;
    } else {
        blockedEl.innerHTML = blockedDomains
            .map((rule) => {
                const cleanDomain = rule.replace(/^\|\|/, "").replace(/\^$/, "");
                return `
          <div class="net-card">
            <div class="net-main">
              <div class="net-host"><span class="net-host-text">${cleanDomain}</span></div>
              <div class="net-meta">Blocked via DNR (except trusted sites)</div>
            </div>
            <button type="button" class="btn-mini is-blocked" data-unblock="${cleanDomain}">Unblock</button>
          </div>`;
            })
            .join("");
    }
}

function renderNetworkViews(requests, blockedDomains) {
    const trackersOnly = document.getElementById("filter-trackers-only").checked;
    const filtered = requests
        .filter((r) => !trackersOnly || (r.tracker && r.tracker.category !== "CDN / Infra"))
        .sort((a, b) => (b.tracker ? 1 : 0) - (a.tracker ? 1 : 0));

    const mapWrap = document.getElementById("network-map-wrap");
    const listEl = document.getElementById("network-list");

    if (networkViewMode === "map") {
        mapWrap.hidden = false;
        renderRouteMapSVG(filtered);
    } else {
        mapWrap.hidden = true;
    }

    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="empty-state">No external requests captured yet. Click reload to scan tab.</div>`;
        return;
    }

    listEl.innerHTML = filtered
        .map((req) => {
            const isBlocked = blockedDomains.includes(`||${req.rootDomain}^`);
            const regionVisual = renderRegionVisual(req.geo?.country);
            const badge = req.tracker
                ? `<span class="tag ${req.tracker.category === "CDN / Infra" ? "tag-ok" : "tag-bad"}">${req.tracker.owner} • ${req.tracker.category}</span>`
                : `<span class="tag tag-warn">${req.isThirdParty ? "3rd-Party" : "1st-Party"}</span>`;

            return `
        <div class="net-card">
          <div class="net-main">
            <div class="net-host">
              ${regionVisual}
              <span class="net-host-text">${req.host}</span>
            </div>
            <div class="net-meta">
              IP: ${req.ip || "Browser Cache"} • ${req.geo?.org || "External Host"} (${req.count} req)
            </div>
            <div style="margin-top:5px;">${badge}</div>
          </div>
          ${req.isThirdParty
                    ? `<button type="button" class="btn-mini ${isBlocked ? "is-blocked" : ""}" data-block="${req.rootDomain}">
                  ${isBlocked ? "Blocked" : "Block"}
                 </button>`
                    : ""
                }
        </div>`;
        })
        .join("");
}

function renderRouteMapSVG(filteredRequests) {
    const svg = document.getElementById("network-route-svg");
    const detailEl = document.getElementById("map-node-detail");
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";

    const textColor = isDark ? "#f5f2eb" : "#231f1a";
    const mutedColor = isDark ? "#a39e93" : "#706659";
    const targetHost = (currentReport?.state?.mainHost || "active-tab").slice(0, 22);

    const seenRoots = new Set();
    const destinations = [];
    for (const req of filteredRequests) {
        if (seenRoots.has(req.rootDomain)) continue;
        seenRoots.add(req.rootDomain);
        destinations.push(req);
        if (destinations.length >= 7) break;
    }

    let edgesMarkup = "";
    let nodesMarkup = "";

    // Left Node: Browser (YOU)
    // Center Node: Audited Target Site
    edgesMarkup += `<path class="route-edge" d="M 46 110 L 146 110" stroke="#16a34a" />`;

    const total = destinations.length;
    destinations.forEach((req, idx) => {
        const y = total === 1 ? 110 : 24 + (idx * (172 / (total - 1)));
        const isTracker = req.tracker && req.tracker.category !== "CDN / Infra";
        const strokeCol = isTracker ? "#ef4444" : req.isThirdParty ? "#f59e0b" : "#16a34a";
        const cc = (req.geo?.country && req.geo.country !== "??") ? req.geo.country : "GLB";
        const shortHost = req.rootDomain.length > 16 ? `${req.rootDomain.slice(0, 15)}…` : req.rootDomain;

        edgesMarkup += `<path class="route-edge" d="M 176 110 C 218 110, 224 ${y}, 264 ${y}" stroke="${strokeCol}" />`;
        nodesMarkup += `
      <g class="route-node" data-node-idx="${idx}">
        <circle cx="272" cy="${y}" r="11" fill="${strokeCol}" />
        <text x="272" y="${y + 3}" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800" font-family="monospace">${cc}</text>
        <text x="288" y="${y + 3}" fill="${textColor}" font-size="8.5" font-weight="700" font-family="monospace">${shortHost}</text>
      </g>`;
    });

    svg.innerHTML = `
    ${edgesMarkup}
    <!-- YOU Node -->
    <circle cx="34" cy="110" r="14" fill="#2563eb" />
    <text x="34" y="113" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="800" font-family="monospace">YOU</text>
    <text x="34" y="135" text-anchor="middle" fill="${mutedColor}" font-size="8" font-family="monospace">Browser</text>

    <!-- Target Site Node -->
    <circle cx="162" cy="110" r="16" fill="#0d9488" />
    <text x="162" y="113" text-anchor="middle" fill="#ffffff" font-size="7.5" font-weight="800" font-family="monospace">SITE</text>
    <text x="162" y="137" text-anchor="middle" fill="${textColor}" font-size="8" font-weight="700" font-family="monospace">${targetHost}</text>

    <!-- Destination Server Nodes -->
    ${nodesMarkup}
  `;

    svg.querySelectorAll(".route-node").forEach((nodeEl) => {
        nodeEl.addEventListener("click", () => {
            const idx = Number(nodeEl.getAttribute("data-node-idx"));
            const req = destinations[idx];
            if (!req) return;
            const role = req.tracker ? `${req.tracker.owner} (${req.tracker.category})` : req.isThirdParty ? "3rd-Party Endpoint" : "1st-Party Host";
            detailEl.textContent = `${req.host} • ${req.geo?.country || "GLB"} • ${role}`;
        });
    });
}

async function loadActiveTabReport() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) return;
    activeTab = tab;

    let swReport = null;
    try {
        swReport = await chrome.runtime.sendMessage({
            type: "GET_TAB_REPORT",
            tabId: tab.id,
            url: tab.url
        });
    } catch (_) { }

    let cookies = [];
    let blockedRules = [];
    let whitelist = [];
    let geoCache = {};
    try {
        if (tab.url && tab.url.startsWith("http")) {
            cookies = await chrome.cookies.getAll({ url: tab.url });
        }
        blockedRules = await chrome.declarativeNetRequest.getDynamicRules();
        const stored = await chrome.storage.local.get(["whitelist", "geoCache"]);
        whitelist = stored.whitelist || [];
        geoCache = stored.geoCache || {};
    } catch (_) { }

    const mainUrl = tab.url || "";
    let mainHost = "";
    try {
        mainHost = mainUrl ? new URL(mainUrl).hostname : "";
    } catch (_) { }

    const state = swReport?.state || {
        mainUrl,
        mainHost,
        requests: {},
        headers: { isHttps: mainUrl.startsWith("https://") },
        domSignals: {
            hiddenPixels: 0,
            localStorageKeys: 0,
            sessionStorageKeys: 0,
            fingerprinting: { canvas: 0, webgl: 0, audio: 0, totalVectors: 0 },
            darkPatterns: { preTickedCheckboxes: 0, formSniffRisk: false }
        },
        score: 100,
        grade: "A"
    };

    Object.values(state.requests || {}).forEach((req) => {
        if (req.ip && geoCache[req.ip]) {
            req.geo = geoCache[req.ip];
        }
    });

    const fallbackData = await scanPageFallback(tab);
    if (fallbackData) {
        state.domSignals = {
            ...state.domSignals,
            hiddenPixels: fallbackData.hiddenPixels,
            localStorageKeys: fallbackData.localStorageKeys,
            sessionStorageKeys: fallbackData.sessionStorageKeys,
            darkPatterns: fallbackData.darkPatterns || state.domSignals.darkPatterns
        };

        const mainRoot = getRootDomain(mainHost);
        (fallbackData.resources || []).forEach((resUrl) => {
            try {
                const u = new URL(resUrl);
                if (!u.protocol.startsWith("http")) return;
                const h = u.hostname;
                const rRoot = getRootDomain(h);
                if (!state.requests[h]) {
                    state.requests[h] = {
                        host: h,
                        rootDomain: rRoot,
                        isThirdParty: mainRoot && rRoot && mainRoot !== rRoot,
                        ip: null,
                        geo: { country: "GLB", flag: "", org: "Page Resource" },
                        tracker: classifyHost(h),
                        count: 1
                    };
                }
            } catch (_) { }
        });

        let score = 100;
        if (!state.headers?.isHttps) score -= 20;
        Object.values(state.requests).forEach((req) => {
            if (!req.isThirdParty) return;
            if (req.tracker) {
                const cat = localTrackerDB.categories[req.tracker.category];
                score -= cat ? cat.weight : 4;
            } else {
                score -= 1;
            }
        });
        if (state.domSignals.hiddenPixels > 0) score -= 6;
        if ((state.domSignals.fingerprinting?.totalVectors || 0) > 0) score -= 8;
        if ((state.domSignals.darkPatterns?.preTickedCheckboxes || 0) > 0) score -= 4;
        if (state.domSignals.darkPatterns?.formSniffRisk) score -= 7;

        state.score = Math.max(0, Math.min(100, Math.round(score)));
        state.grade =
            state.score >= 85 ? "A" :
                state.score >= 70 ? "B" :
                    state.score >= 55 ? "C" :
                        state.score >= 40 ? "D" : "F";
    }

    renderReport({
        state,
        cookiesCount: cookies.length,
        blockedDomains: blockedRules.map((r) => r.condition.urlFilter),
        whitelist
    });
}

chrome.tabs.onActivated.addListener(() => {
    loadActiveTabReport();
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (activeTab && tabId === activeTab.id && changeInfo.status === "complete") {
        loadActiveTabReport();
    }
});

(async () => {
    try {
        const { theme } = await chrome.storage.local.get("theme");
        const applied = theme || "light";
        document.documentElement.setAttribute("data-theme", applied);
        document.getElementById("btn-theme").innerHTML = applied === "dark" ? BI_ICONS.sun : BI_ICONS.moon;
    } catch (_) { }

    await loadLocalTrackerDB();
    await loadActiveTabReport();
})();