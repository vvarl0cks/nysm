let currentReport = null;
let activeTabInfo = null;
let xrayViewMode = "map"; // "list" | "map"

const LOCK_SVG = `
  <svg viewBox="0 0 16 16" width="14" height="14" fill="#18864b">
    <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
  </svg>
`;

const GLOBE_SVG = `
  <svg viewBox="0 0 16 16" width="14" height="14" fill="#18864b">
    <path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm7.5-6.923c-.67.204-1.335.82-1.887 1.855A7.97 7.97 0 0 0 5.145 4H7.5V1.077zM4.09 4a9.267 9.267 0 0 1 .64-1.539 6.7 6.7 0 0 1 .597-.933A7.025 7.025 0 0 0 2.255 4H4.09zm-.582 3.5c.03-.877.138-1.718.312-2.5H1.674a6.958 6.958 0 0 0-.656 2.5h2.49zM4.847 5a12.5 12.5 0 0 0-.338 2.5H7.5V5H4.847zM8.5 5v2.5h2.99a12.495 12.495 0 0 0-.337-2.5H8.5zM4.51 8.5a12.5 12.5 0 0 0 .337 2.5H7.5V8.5H4.51zm3.99 0V11h2.653c.187-.765.306-1.608.338-2.5H8.5zM5.145 12c.138.386.295.744.468 1.068.552 1.035 1.218 1.65 1.887 1.855V12H5.145zm.182 2.472a6.696 6.696 0 0 1-.597-.933A9.268 9.268 0 0 1 4.09 12H2.255a7.024 7.024 0 0 0 3.072 2.472zM3.82 11a13.652 13.652 0 0 1-.312-2.5h-2.49c.062.89.291 1.733.656 2.5H3.82zm6.853 3.472A7.024 7.024 0 0 0 13.745 12H11.91a9.27 9.27 0 0 1-.64 1.539 6.688 6.688 0 0 1-.597.933zM8.5 12v2.923c.67-.204 1.335-.82 1.887-1.855.173-.324.33-.682.468-1.068H8.5zm3.68-1h2.146c.365-.767.594-1.61.656-2.5h-2.49a13.65 13.65 0 0 1-.312 2.5zm2.802-3.5a6.959 6.959 0 0 0-.656-2.5H12.18c.174.782.282 1.623.312 2.5h2.49zM11.27 2.461c.247.464.462.98.64 1.539h1.835a7.024 7.024 0 0 0-3.072-2.472c.218.284.418.598.597.933zM10.855 4a7.966 7.966 0 0 0-.468-1.068C9.835 1.897 9.17 1.282 8.5 1.077V4h2.355z"/>
  </svg>
`;

function getCountryFlagSVG(code) {
    const cc = (code || "GLB").toUpperCase();
    if (cc === "ID") {
        return `<svg class="flag-svg" viewBox="0 0 3 2" width="18" height="12"><rect width="3" height="1" fill="#ce1126"/><rect y="1" width="3" height="1" fill="#ffffff"/></svg>`;
    }
    if (cc === "US") {
        return `<svg class="flag-svg" viewBox="0 0 3 2" width="18" height="12"><rect width="3" height="2" fill="#b22234"/><rect y="0.3" width="3" height="0.25" fill="#fff"/><rect y="0.8" width="3" height="0.25" fill="#fff"/><rect y="1.3" width="3" height="0.25" fill="#fff"/><rect y="1.8" width="3" height="0.2" fill="#fff"/><rect width="1.3" height="1.1" fill="#3c3b6e"/></svg>`;
    }
    if (cc === "SG") {
        return `<svg class="flag-svg" viewBox="0 0 3 2" width="18" height="12"><rect width="3" height="1" fill="#ef3340"/><rect y="1" width="3" height="1" fill="#ffffff"/><circle cx="0.7" cy="0.5" r="0.28" fill="#ffffff"/><circle cx="0.82" cy="0.5" r="0.24" fill="#ef3340"/></svg>`;
    }
    if (cc === "JP") {
        return `<svg class="flag-svg" viewBox="0 0 3 2" width="18" height="12"><rect width="3" height="2" fill="#ffffff"/><circle cx="1.5" cy="1" r="0.55" fill="#bc002d"/></svg>`;
    }
    if (cc === "DE") {
        return `<svg class="flag-svg" viewBox="0 0 3 2" width="18" height="12"><rect width="3" height="0.67" fill="#000000"/><rect y="0.67" width="3" height="0.67" fill="#dd0000"/><rect y="1.34" width="3" height="0.66" fill="#ffce00"/></svg>`;
    }
    if (cc === "GB") {
        return `<svg class="flag-svg" viewBox="0 0 3 2" width="18" height="12"><rect width="3" height="2" fill="#012169"/><path d="M0,0 L3,2 M3,0 L0,2" stroke="#fff" stroke-width="0.35"/><path d="M1.5,0 V2 M0,1 H3" stroke="#fff" stroke-width="0.55"/><path d="M1.5,0 V2 M0,1 H3" stroke="#c8102e" stroke-width="0.32"/></svg>`;
    }
    return `<svg class="flag-svg" viewBox="0 0 16 16" width="16" height="16" fill="#706659"><path d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm7.5-6.923c-.67.204-1.335.82-1.887 1.855A7.97 7.97 0 0 0 5.145 4H7.5V1.077zM4.09 4a9.267 9.267 0 0 1 .64-1.539 6.7 6.7 0 0 1 .597-.933A7.025 7.025 0 0 0 2.255 4H4.09zm-.582 3.5c.03-.877.138-1.718.312-2.5H1.674a6.958 6.958 0 0 0-.656 2.5h2.49zM4.847 5a12.5 12.5 0 0 0-.338 2.5H7.5V5H4.847zM8.5 5v2.5h2.99a12.495 12.495 0 0 0-.337-2.5H8.5zM4.51 8.5a12.5 12.5 0 0 0 .337 2.5H7.5V8.5H4.51zm3.99 0V11h2.653c.187-.765.306-1.608.338-2.5H8.5zM5.145 12c.138.386.295.744.468 1.068.552 1.035 1.218 1.65 1.887 1.855V12H5.145zm.182 2.472a6.696 6.696 0 0 1-.597-.933A9.268 9.268 0 0 1 4.09 12H2.255a7.024 7.024 0 0 0 3.072 2.472zM3.82 11a13.652 13.652 0 0 1-.312-2.5h-2.49c.062.89.291 1.733.656 2.5H3.82zm6.853 3.472A7.024 7.024 0 0 0 13.745 12H11.91a9.27 9.27 0 0 1-.64 1.539 6.688 6.688 0 0 1-.597.933zM8.5 12v2.923c.67-.204 1.335-.82 1.887-1.855.173-.324.33-.682.468-1.068H8.5zm3.68-1h2.146c.365-.767.594-1.61.656-2.5h-2.49a13.65 13.65 0 0 1-.312 2.5zm2.802-3.5a6.959 6.959 0 0 0-.656-2.5H12.18c.174.782.282 1.623.312 2.5h2.49zM11.27 2.461c.247.464.462.98.64 1.539h1.835a7.024 7.024 0 0 0-3.072-2.472c.218.284.418.598.597.933zM10.855 4a7.966 7.966 0 0 0-.468-1.068C9.835 1.897 9.17 1.282 8.5 1.077V4h2.355z"/></svg>`;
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

function formatRelativeTime(timestamp) {
    if (!timestamp) return "Never";
    const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDay = Math.floor(diffHr / 24);
    return `${diffDay}d ago`;
}

function setLabelPill(id, text, level) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.className = `label-val ${level}`;
}

function computePrivacyScore(state, cookieCount) {
    let score = 100;
    const headers = state.headers || {};
    const requests = Object.values(state.requests || {});
    const trackerCount = requests.filter((r) => r.isTracker).length;
    const thirdPartyCount = requests.filter((r) => !r.isFirstParty).length;

    if (!headers.isHttps) score -= 25;
    if (!headers.hsts) score -= 2;
    if (!headers.csp) score -= 2;
    if (!headers.xFrame) score -= 1;

    score -= Math.min(35, trackerCount * 7);
    if (thirdPartyCount > 5) {
        score -= Math.min(10, thirdPartyCount - 5);
    }
    if (cookieCount > 15) {
        score -= Math.min(10, Math.floor((cookieCount - 15) / 3));
    }

    const dom = state.domSignals || {};
    if ((dom.hiddenPixels || 0) > 0) {
        score -= Math.min(10, dom.hiddenPixels * 3);
    }

    const fp = dom.fingerprinting || { totalVectors: 0 };
    if (fp.totalVectors > 0) {
        score -= Math.min(18, fp.totalVectors * 6);
    }

    const dp = dom.darkPatterns || { preTickedCheckboxes: 0, formSniffRisk: false };
    if (dp.preTickedCheckboxes > 0) {
        score -= Math.min(10, dp.preTickedCheckboxes * 4);
    }
    if (dp.formSniffRisk) {
        score -= 10;
    }

    const phishing = dom.phishing || { level: "safe", riskScore: 0 };
    if (phishing.level === "danger") {
        score = Math.min(score - 60, 25);
    } else if (phishing.level === "caution") {
        score = Math.min(score - 25, 59);
    }

    score = Math.max(0, Math.min(100, Math.round(score)));
    let grade = "A";
    if (score >= 85) grade = "A";
    else if (score >= 70) grade = "B";
    else if (score >= 55) grade = "C";
    else if (score >= 40) grade = "D";
    else grade = "F";

    return { score, grade };
}

async function scanPageFallback(tabId) {
    try {
        const results = await chrome.scripting.executeScript({
            target: { tabId },
            func: () => {
                const resEntries = performance.getEntriesByType("resource") || [];
                const hosts = new Set();
                resEntries.forEach((entry) => {
                    try {
                        const h = new URL(entry.name).hostname;
                        if (h) hosts.add(h);
                    } catch { }
                });

                let hiddenPixels = 0;
                document.querySelectorAll("img").forEach((img) => {
                    const w = img.naturalWidth || img.width || 0;
                    const h = img.naturalHeight || img.height || 0;
                    if (w <= 2 && h <= 2 && (w > 0 || h > 0)) hiddenPixels += 1;
                });

                let localKeys = 0;
                let sessionKeys = 0;
                try { localKeys = localStorage.length; } catch { }
                try { sessionKeys = sessionStorage.length; } catch { }

                return {
                    hosts: Array.from(hosts),
                    hiddenPixels,
                    localStorageKeys: localKeys,
                    sessionStorageKeys: sessionKeys,
                    liveSignals: window.__NYSM_DOM_SIGNALS__ || null
                };
            }
        });
        return results?.[0]?.result || null;
    } catch {
        return null;
    }
}

function renderNutritionLabel(state, cookieCount) {
    const headers = state.headers || {};
    const dom = state.domSignals || {};

    if (headers.isHttps) {
        setLabelPill("val-https", "TLS Active", "safe");
    } else {
        setLabelPill("val-https", "Unencrypted HTTP", "danger");
    }

    setLabelPill("val-hsts", headers.hsts ? "Enabled" : "Not Detected", headers.hsts ? "safe" : "warn");
    setLabelPill("val-csp", headers.csp ? "Active Policy" : "Not Detected", headers.csp ? "safe" : "warn");
    setLabelPill("val-xframe", headers.xFrame ? "Protected" : "Not Detected", headers.xFrame ? "safe" : "warn");

    const phishing = dom.phishing || { level: "safe", reasons: [] };
    if (phishing.level === "danger") {
        const reason = phishing.reasons?.[0] || "Phishing Risk";
        setLabelPill("val-phishing", `Alert: ${reason}`, "danger");
    } else if (phishing.level === "caution") {
        setLabelPill("val-phishing", "Caution: Unverified Brand", "warn");
    } else {
        setLabelPill("val-phishing", "Verified Safe", "safe");
    }

    const fp = dom.fingerprinting || { canvas: 0, webgl: 0, audio: 0, totalVectors: 0 };
    if (fp.totalVectors > 0) {
        const vecs = [];
        if (fp.canvas > 0) vecs.push("Canvas");
        if (fp.webgl > 0) vecs.push("WebGL");
        if (fp.audio > 0) vecs.push("Audio");
        setLabelPill("val-fp", `${vecs.join(" + ")} Probe`, "danger");
    } else {
        setLabelPill("val-fp", "None Detected", "safe");
    }

    const dp = dom.darkPatterns || { preTickedCheckboxes: 0, formSniffRisk: false };
    if (dp.preTickedCheckboxes > 0) {
        setLabelPill("val-preticked", `${dp.preTickedCheckboxes} Pre-Ticked Box(es)`, "warn");
    } else {
        setLabelPill("val-preticked", "Clean Forms", "safe");
    }

    if (dp.formSniffRisk) {
        setLabelPill("val-formsniff", "Replay / Key Hook Active", "danger");
    } else {
        setLabelPill("val-formsniff", "No Live Sniffing", "safe");
    }

    setLabelPill(
        "val-cookies",
        `${cookieCount} cookie(s)`,
        cookieCount > 15 ? "warn" : "safe"
    );

    const lKeys = dom.localStorageKeys || 0;
    const sKeys = dom.sessionStorageKeys || 0;
    setLabelPill(
        "val-storage",
        `${lKeys} local / ${sKeys} session`,
        lKeys > 20 ? "warn" : "safe"
    );

    const pixels = dom.hiddenPixels || 0;
    setLabelPill(
        "val-pixels",
        pixels > 0 ? `${pixels} pixel(s) found` : "None detected",
        pixels > 0 ? "danger" : "safe"
    );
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

    if (destinations.length === 0) {
        svg.innerHTML = `
      <circle cx="70" cy="110" r="18" fill="#1d63dc" />
      <text x="70" y="113" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">YOU</text>
      <text x="70" y="140" text-anchor="middle" fill="${mutedColor}" font-size="9">Browser</text>
      <line x1="90" y1="110" x2="185" y2="110" stroke="#18864b" stroke-width="2" stroke-dasharray="4 4" />
      <circle cx="205" cy="110" r="20" fill="#0d8a72" />
      <text x="205" y="113" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">SITE</text>
      <text x="205" y="142" text-anchor="middle" fill="${textColor}" font-size="9" font-weight="600">${targetHost}</text>
    `;
        detailEl.textContent = "No matching external destinations for current filter";
        return;
    }

    const startY = 24;
    const endY = 196;
    const stepY = destinations.length === 1 ? 0 : (endY - startY) / (destinations.length - 1);

    let pathsHtml = "";
    let nodesHtml = "";

    destinations.forEach((dest, idx) => {
        const y = destinations.length === 1 ? 110 : Math.round(startY + idx * stepY);
        const color = dest.isTracker ? "#d9383a" : dest.isFirstParty ? "#18864b" : "#e08e0b";
        const cc = (dest.countryCode || "GLB").slice(0, 3);
        const label = (dest.rootDomain || dest.host).slice(0, 18);

        pathsHtml += `
      <path d="M 178 110 C 212 110, 224 ${y}, 256 ${y}"
            fill="none" stroke="${color}" stroke-width="1.8" stroke-dasharray="4 4" />
    `;

        nodesHtml += `
      <g class="map-dest-node" data-idx="${idx}" style="cursor:pointer;">
        <circle cx="266" cy="${y}" r="11" fill="${color}" />
        <text x="266" y="${y + 3}" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="700">${cc}</text>
        <text x="283" y="${y + 3}" text-anchor="start" fill="${textColor}" font-size="9.5" font-weight="600">${label}</text>
      </g>
    `;
    });

    svg.innerHTML = `
    <line x1="66" y1="110" x2="138" y2="110" stroke="#18864b" stroke-width="2" stroke-dasharray="4 4" />
    ${pathsHtml}
    <circle cx="48" cy="110" r="18" fill="#1d63dc" />
    <text x="48" y="113" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">YOU</text>
    <text x="48" y="140" text-anchor="middle" fill="${mutedColor}" font-size="9">Browser</text>

    <circle cx="158" cy="110" r="20" fill="#0d8a72" />
    <text x="158" y="113" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">SITE</text>
    <text x="158" y="142" text-anchor="middle" fill="${textColor}" font-size="9" font-weight="600">${targetHost}</text>
    ${nodesHtml}
  `;

    svg.querySelectorAll(".map-dest-node").forEach((nodeEl) => {
        nodeEl.addEventListener("click", () => {
            const idx = parseInt(nodeEl.getAttribute("data-idx"), 10);
            const item = destinations[idx];
            if (!item) return;
            const role = item.isTracker
                ? `${item.owner} • Tracker`
                : item.isFirstParty
                    ? "1st-Party Endpoint"
                    : "3rd-Party Endpoint";
            detailEl.textContent = `${item.host} • ${item.countryCode || "GLB"} • ${role}`;
        });
    });
}

function renderXRayTab(state, blockedDomains) {
    const trackersOnly = document.getElementById("chk-trackers-only").checked;
    const requests = Object.values(state.requests || {}).sort((a, b) => {
        if (a.isTracker !== b.isTracker) return a.isTracker ? -1 : 1;
        return (b.count || 1) - (a.count || 1);
    });

    const filtered = trackersOnly ? requests.filter((r) => r.isTracker) : requests;

    const mapCard = document.getElementById("route-map-card");
    if (xrayViewMode === "map") {
        mapCard.classList.remove("hidden");
        renderRouteMapSVG(filtered);
    } else {
        mapCard.classList.add("hidden");
    }

    const listEl = document.getElementById("domain-list");
    if (filtered.length === 0) {
        listEl.innerHTML = `<div class="empty-msg">No network connections match this filter.</div>`;
        return;
    }

    const blockedSet = new Set(blockedDomains || []);

    listEl.innerHTML = filtered
        .map((req) => {
            const isBlocked = blockedSet.has(req.host) || blockedSet.has(req.rootDomain);
            const pillClass = req.isTracker ? "danger" : req.isFirstParty ? "warn" : "safe";
            const pillText = req.isTracker
                ? `${req.owner} • ${req.category}`
                : req.isFirstParty
                    ? "1st-Party"
                    : req.owner !== "3rd-Party"
                        ? `${req.owner} • ${req.category}`
                        : "3rd-Party";

            return `
        <div class="domain-card">
          <div class="domain-main">
            <div class="domain-title-row">
              ${getCountryFlagSVG(req.countryCode)}
              <span class="domain-name">${req.host}</span>
            </div>
            <div class="domain-meta">
              IP: ${req.ip || "Browser Cache"} • ${req.asnOrg || "Page Resource"} (${req.count || 1} req)
            </div>
            <div class="domain-tag ${pillClass}">${pillText}</div>
          </div>
          <button class="block-toggle-btn ${isBlocked ? "blocked" : ""}" data-host="${req.host}">
            ${isBlocked ? "Blocked" : "Block"}
          </button>
        </div>
      `;
        })
        .join("");

    listEl.querySelectorAll(".block-toggle-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const host = btn.getAttribute("data-host");
            const updated = await chrome.runtime.sendMessage({
                type: "TOGGLE_BLOCK_DOMAIN",
                domain: host
            });
            currentReport.blockedDomains = updated.blockedDomains;
            renderXRayTab(currentReport.state, currentReport.blockedDomains);
            renderShieldTab(
                currentReport.state,
                currentReport.blockedDomains,
                currentReport.whitelistedSites,
                currentReport.phishunt
            );
        });
    });
}

function renderPhishuntControls(phishunt) {
    const cfg = phishunt || { enabled: false, lastSync: 0, count: 0, status: "Off" };
    const toggleEl = document.getElementById("chk-phishunt-feed");
    const statusEl = document.getElementById("phishunt-status-text");
    const metaPill = document.getElementById("phishunt-meta-pill");
    const footerNote = document.getElementById("footer-privacy-note");

    toggleEl.checked = Boolean(cfg.enabled);

    if (!cfg.enabled) {
        statusEl.textContent = "Off • 100% zero external requests";
        metaPill.textContent = cfg.count > 0
            ? `Cached (Paused): ${cfg.count.toLocaleString()} indicators`
            : "Local Cache: 0 indicators";
        footerNote.textContent = "NYSM v1.4 • Local-first & zero telemetry";
    } else {
        const rel = formatRelativeTime(cfg.lastSync);
        statusEl.textContent = `Last synced: ${rel} • ${cfg.count.toLocaleString()} indicators`;
        metaPill.textContent = `Status: ${cfg.status || "Active"} (12h auto-sync)`;
        footerNote.textContent = "NYSM v1.4 • Local-first + Opt-in Threat Feed";
    }
}

function renderShieldTab(state, blockedDomains, whitelistedSites, phishunt) {
    renderPhishuntControls(phishunt);

    const siteRoot = getRootDomain(state.mainHost || "");
    const isWhitelisted = (whitelistedSites || []).includes(siteRoot);

    const wlBtn = document.getElementById("btn-whitelist-site");
    wlBtn.textContent = isWhitelisted ? "Untrust Site" : "Trust Site";
    wlBtn.className = `action-btn ${isWhitelisted ? "warn" : "secondary"}`;

    const wlTags = document.getElementById("whitelist-tags");
    if (!whitelistedSites || whitelistedSites.length === 0) {
        wlTags.innerHTML = `<span class="muted-note">No trusted sites whitelisted yet.</span>`;
    } else {
        wlTags.innerHTML = whitelistedSites
            .map(
                (site) => `
          <span class="chip">
            ${site}
            <button class="chip-del" data-site="${site}" title="Remove">×</button>
          </span>
        `
            )
            .join("");

        wlTags.querySelectorAll(".chip-del").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const site = btn.getAttribute("data-site");
                const updated = await chrome.runtime.sendMessage({
                    type: "TOGGLE_WHITELIST_SITE",
                    site
                });
                currentReport.whitelistedSites = updated.whitelistedSites;
                renderShieldTab(
                    currentReport.state,
                    currentReport.blockedDomains,
                    currentReport.whitelistedSites,
                    currentReport.phishunt
                );
            });
        });
    }

    const blocklistWrap = document.getElementById("blocklist-wrap");
    if (!blockedDomains || blockedDomains.length === 0) {
        blocklistWrap.innerHTML = `<span class="muted-note">No domains blocked yet.</span>`;
    } else {
        blocklistWrap.innerHTML = blockedDomains
            .map(
                (domain) => `
          <div class="blocked-row">
            <span>${domain}</span>
            <button class="unblock-btn" data-domain="${domain}">Unblock</button>
          </div>
        `
            )
            .join("");

        blocklistWrap.querySelectorAll(".unblock-btn").forEach((btn) => {
            btn.addEventListener("click", async () => {
                const domain = btn.getAttribute("data-domain");
                const updated = await chrome.runtime.sendMessage({
                    type: "TOGGLE_BLOCK_DOMAIN",
                    domain
                });
                currentReport.blockedDomains = updated.blockedDomains;
                renderXRayTab(currentReport.state, currentReport.blockedDomains);
                renderShieldTab(
                    currentReport.state,
                    currentReport.blockedDomains,
                    currentReport.whitelistedSites,
                    currentReport.phishunt
                );
            });
        });
    }
}

async function loadActiveTabReport() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    activeTabInfo = tab || null;

    const mainUrl = tab?.url || "";
    let mainHost = "Browser Page";
    const isHttp = mainUrl.startsWith("http://") || mainUrl.startsWith("https://");

    if (isHttp) {
        try {
            mainHost = new URL(mainUrl).hostname;
        } catch { }
    }

    const swReport = tab?.id
        ? await chrome.runtime.sendMessage({
            type: "GET_TAB_REPORT",
            tabId: tab.id,
            tabUrl: mainUrl
        })
        : null;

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
            darkPatterns: { preTickedCheckboxes: 0, formSniffRisk: false },
            phishing: { level: "safe", riskScore: 0, impersonatedBrand: "", reasons: [] }
        }
    };

    if (!state.mainUrl && mainUrl) state.mainUrl = mainUrl;
    if (!state.mainHost && mainHost) state.mainHost = mainHost;
    if (mainUrl.startsWith("https://")) {
        state.headers = { ...(state.headers || {}), isHttps: true };
    }

    if (isHttp && tab?.id) {
        const needRequests = Object.keys(state.requests || {}).length === 0;
        const needPhishingSync = !state.domSignals?.phishing || state.domSignals.phishing.level === "safe";

        if (needRequests || needPhishingSync) {
            const fallback = await scanPageFallback(tab.id);
            if (fallback) {
                if (needRequests) {
                    const mainRoot = getRootDomain(mainHost);
                    for (const h of fallback.hosts) {
                        const root = getRootDomain(h);
                        const isFirst = root === mainRoot;
                        state.requests[h] = {
                            host: h,
                            rootDomain: root,
                            isFirstParty: isFirst,
                            isTracker: false,
                            owner: isFirst ? "1st-Party" : "3rd-Party",
                            category: isFirst ? "First-Party" : "Page Resource",
                            ip: "",
                            countryCode: "GLB",
                            countryName: "Browser Cache",
                            asnOrg: "Page Resource",
                            count: 1
                        };
                    }
                    state.domSignals.hiddenPixels = fallback.hiddenPixels;
                    state.domSignals.localStorageKeys = fallback.localStorageKeys;
                    state.domSignals.sessionStorageKeys = fallback.sessionStorageKeys;
                }
                if (fallback.liveSignals) {
                    state.domSignals = { ...state.domSignals, ...fallback.liveSignals };
                }
            }
        }
    }

    let cookieCount = 0;
    if (isHttp) {
        try {
            const cookies = await chrome.cookies.getAll({ url: mainUrl });
            cookieCount = cookies.length;
        } catch { }
    }

    currentReport = {
        state,
        cookieCount,
        blockedDomains: swReport?.blockedDomains || [],
        whitelistedSites: swReport?.whitelistedSites || [],
        phishunt: swReport?.phishunt || { enabled: false, lastSync: 0, count: 0, status: "Off" }
    };

    document.getElementById("site-host").textContent = mainHost;
    const lockIcon = document.getElementById("host-lock-icon");
    const auditPill = document.getElementById("audit-pill");

    if (isHttp) {
        lockIcon.innerHTML = mainUrl.startsWith("https://") ? LOCK_SVG : GLOBE_SVG;
        auditPill.textContent = "AUDITING TAB";
        auditPill.className = "audit-pill active";
    } else {
        lockIcon.innerHTML = GLOBE_SVG;
        auditPill.textContent = "SYSTEM TAB";
        auditPill.className = "audit-pill system";
    }

    const requests = Object.values(state.requests || {});
    const trackerCount = requests.filter((r) => r.isTracker).length;
    const regionSet = new Set(requests.map((r) => r.countryCode).filter(Boolean));
    const regionCount = Math.max(1, regionSet.size);

    const { score, grade } = computePrivacyScore(state, cookieCount);

    document.getElementById("grade-letter").textContent = grade;
    document.getElementById("grade-score").textContent = `${score}/100`;
    const gradeBox = document.getElementById("grade-box");
    gradeBox.className = `grade-box grade-${grade.toLowerCase()}`;

    const verdictBadge = document.getElementById("verdict-badge");
    const verdictDesc = document.getElementById("verdict-desc");
    const phishing = state.domSignals?.phishing || { level: "safe", reasons: [] };

    if (!isHttp) {
        verdictBadge.textContent = "Internal Browser Page";
        verdictBadge.className = "verdict-badge warn";
        verdictDesc.textContent = "Open any website (http/https) to inspect its routes, trackers, and phishing safety.";
    } else if (phishing.level === "danger") {
        verdictBadge.textContent = "Phishing / Impersonation Risk";
        verdictBadge.className = "verdict-badge danger";
        verdictDesc.textContent = phishing.reasons?.[0] || "High-risk credential or domain impersonation signals detected.";
    } else if (phishing.level === "caution") {
        verdictBadge.textContent = "Unverified Brand Caution";
        verdictBadge.className = "verdict-badge warn";
        verdictDesc.textContent = phishing.reasons?.[0] || "Suspicious brand reference on unverified host.";
    } else if (score >= 85) {
        verdictBadge.textContent = "Minimal Surveillance";
        verdictBadge.className = "verdict-badge safe";
        verdictDesc.textContent = `Clean footprint. ${trackerCount} tracker(s) detected across ${regionCount} server region(s).`;
    } else if (score >= 65) {
        verdictBadge.textContent = "Moderate Tracking";
        verdictBadge.className = "verdict-badge warn";
        verdictDesc.textContent = `Detected ${trackerCount} tracker(s) and ${requests.length} active host(s) across ${regionCount} region(s).`;
    } else {
        verdictBadge.textContent = "High Surveillance Risk";
        verdictBadge.className = "verdict-badge danger";
        verdictDesc.textContent = `Heavy tracking or security gaps: ${trackerCount} tracker(s) across ${regionCount} server region(s).`;
    }

    document.getElementById("stat-domains").textContent = String(requests.length);
    document.getElementById("stat-trackers").textContent = String(trackerCount);
    document.getElementById("stat-cookies").textContent = String(cookieCount);
    document.getElementById("stat-regions").textContent = String(regionCount);

    renderNutritionLabel(state, cookieCount);
    renderXRayTab(state, currentReport.blockedDomains);
    renderShieldTab(
        state,
        currentReport.blockedDomains,
        currentReport.whitelistedSites,
        currentReport.phishunt
    );
}

function initTheme() {
    const saved = localStorage.getItem("nysm_theme") || "light";
    document.documentElement.setAttribute("data-theme", saved);
    document.getElementById("icon-moon").classList.toggle("hidden", saved === "dark");
    document.getElementById("icon-sun").classList.toggle("hidden", saved !== "dark");
}

document.addEventListener("DOMContentLoaded", () => {

    const btnAbout = document.getElementById("btn-about");
    const btnCloseAbout = document.getElementById("btn-close-about");
    const mainAuditView = document.getElementById("main-audit-view");
    const aboutView = document.getElementById("about-view");

    function setAboutOpen(isOpen) {
        aboutView.classList.toggle("hidden", !isOpen);
        mainAuditView.classList.toggle("hidden", isOpen);
        btnAbout.classList.toggle("active-info", isOpen);
        btnAbout.setAttribute("aria-pressed", String(isOpen));
    }

    btnAbout.addEventListener("click", () => {
        const isCurrentlyOpen = !aboutView.classList.contains("hidden");
        setAboutOpen(!isCurrentlyOpen);
    });

    btnCloseAbout.addEventListener("click", () => {
        setAboutOpen(false);
    });

    initTheme();
    loadActiveTabReport();

    let reloadTimer = null;
    const scheduleReportSync = (delay = 180) => {
        clearTimeout(reloadTimer);
        reloadTimer = setTimeout(() => {
            loadActiveTabReport();
        }, delay);
    };

    chrome.tabs.onActivated.addListener(() => {
        scheduleReportSync(120);
    });

    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
        if (!tab?.active) return;
        if (changeInfo.url || changeInfo.status === "complete") {
            scheduleReportSync(changeInfo.status === "complete" ? 750 : 150);
        }
    });

    chrome.windows.onFocusChanged.addListener((windowId) => {
        if (windowId !== chrome.windows.WINDOW_ID_NONE) {
            scheduleReportSync(150);
        }
    });

    document.getElementById("btn-theme").addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("nysm_theme", next);
        document.getElementById("icon-moon").classList.toggle("hidden", next === "dark");
        document.getElementById("icon-sun").classList.toggle("hidden", next !== "dark");
        if (currentReport) {
            renderXRayTab(currentReport.state, currentReport.blockedDomains);
        }
    });

    document.getElementById("btn-refresh").addEventListener("click", () => {
        loadActiveTabReport();
    });

    document.getElementById("btn-export").addEventListener("click", () => {
        if (!currentReport) return;
        const host = (currentReport.state.mainHost || "site").replace(/[^a-z0-9.-]/gi, "_");
        const dateStr = new Date().toISOString().slice(0, 10);
        const payload = {
            tool: "NYSM — Now You Snoop Me",
            version: "1.4.0",
            exportedAt: new Date().toISOString(),
            target: currentReport.state.mainUrl,
            cookiesCount: currentReport.cookieCount,
            headers: currentReport.state.headers,
            domSignals: currentReport.state.domSignals,
            connections: Object.values(currentReport.state.requests || {}),
            blockedDomains: currentReport.blockedDomains,
            whitelistedSites: currentReport.whitelistedSites,
            threatIntelFeed: {
                provider: "phishunt.io",
                enabled: currentReport.phishunt?.enabled || false,
                indicatorsCount: currentReport.phishunt?.count || 0,
                lastSync: currentReport.phishunt?.lastSync || null
            }
        };

        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `nysm-audit-${host}-${dateStr}.json`;
        a.click();
        URL.revokeObjectURL(url);
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            const targetId = `tab-${btn.getAttribute("data-tab")}`;
            document.getElementById(targetId)?.classList.add("active");
        });
    });

    document.getElementById("view-list-btn").addEventListener("click", () => {
        xrayViewMode = "list";
        document.getElementById("view-list-btn").classList.add("active");
        document.getElementById("view-map-btn").classList.remove("active");
        if (currentReport) renderXRayTab(currentReport.state, currentReport.blockedDomains);
    });

    document.getElementById("view-map-btn").addEventListener("click", () => {
        xrayViewMode = "map";
        document.getElementById("view-map-btn").classList.add("active");
        document.getElementById("view-list-btn").classList.remove("active");
        if (currentReport) renderXRayTab(currentReport.state, currentReport.blockedDomains);
    });

    document.getElementById("chk-trackers-only").addEventListener("change", () => {
        if (currentReport) renderXRayTab(currentReport.state, currentReport.blockedDomains);
    });

    // Opt-In Phishunt Threat Intelligence Feed handlers
    document.getElementById("chk-phishunt-feed").addEventListener("change", async (e) => {
        const enabled = e.target.checked;
        const statusEl = document.getElementById("phishunt-status-text");
        const syncBtn = document.getElementById("btn-sync-phishunt");
        if (enabled) {
            statusEl.textContent = "Syncing Phishunt.io feed...";
            syncBtn.disabled = true;
        }

        const res = await chrome.runtime.sendMessage({
            type: "TOGGLE_PHISHUNT_FEED",
            enabled
        });

        syncBtn.disabled = false;
        if (currentReport) {
            currentReport.phishunt = res?.phishunt;
            renderPhishuntControls(currentReport.phishunt);
            loadActiveTabReport();
        }
    });

    document.getElementById("btn-sync-phishunt").addEventListener("click", async () => {
        const syncBtn = document.getElementById("btn-sync-phishunt");
        const statusEl = document.getElementById("phishunt-status-text");
        syncBtn.disabled = true;
        syncBtn.textContent = "Syncing...";
        statusEl.textContent = "Fetching latest Phishunt.io indicators...";

        const res = await chrome.runtime.sendMessage({
            type: "SYNC_PHISHUNT_NOW"
        });

        syncBtn.disabled = false;
        syncBtn.textContent = "Sync Now";
        if (currentReport) {
            currentReport.phishunt = res?.phishunt;
            renderPhishuntControls(currentReport.phishunt);
            loadActiveTabReport();
        }
    });

    document.getElementById("btn-whitelist-site").addEventListener("click", async () => {
        if (!currentReport?.state?.mainHost) return;
        const updated = await chrome.runtime.sendMessage({
            type: "TOGGLE_WHITELIST_SITE",
            site: currentReport.state.mainHost
        });
        currentReport.whitelistedSites = updated.whitelistedSites;
        renderShieldTab(
            currentReport.state,
            currentReport.blockedDomains,
            currentReport.whitelistedSites,
            currentReport.phishunt
        );
    });

    document.getElementById("btn-block-all").addEventListener("click", async () => {
        if (!currentReport?.state?.requests) return;
        const trackers = Object.values(currentReport.state.requests)
            .filter((r) => r.isTracker)
            .map((r) => r.host);
        if (trackers.length === 0) return;

        const updated = await chrome.runtime.sendMessage({
            type: "BLOCK_MULTIPLE_DOMAINS",
            domains: trackers
        });
        currentReport.blockedDomains = updated.blockedDomains;
        renderXRayTab(currentReport.state, currentReport.blockedDomains);
        renderShieldTab(
            currentReport.state,
            currentReport.blockedDomains,
            currentReport.whitelistedSites,
            currentReport.phishunt
        );
    });

    document.getElementById("btn-nuke-site").addEventListener("click", async () => {
        if (!activeTabInfo?.url) return;
        const res = await chrome.runtime.sendMessage({
            type: "NUKE_SITE_DATA",
            url: activeTabInfo.url,
            tabId: activeTabInfo.id
        });
        const statusEl = document.getElementById("nuke-status");
        statusEl.textContent = `Wiped ${res?.removedCookies || 0} cookie(s) & site storage.`;
        loadActiveTabReport();
    });
});