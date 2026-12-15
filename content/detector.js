(() => {
    if (window.top !== window.self) return;

    const fpStats = {
        canvas: 0,
        webgl: 0,
        audio: 0,
        lastVector: ""
    };

    window.addEventListener("message", (event) => {
        if (event.source !== window || !event.data || event.data.source !== "NYSM_FP_HOOK") {
            return;
        }
        const vec = event.data.vector;
        if (vec === "canvas") fpStats.canvas += 1;
        if (vec === "webgl") fpStats.webgl += 1;
        if (vec === "audio") fpStats.audio += 1;
        fpStats.lastVector = vec;
    });

    const PROTECTED_BRANDS = [
        { name: "Facebook / Meta", keywords: ["facebook", "fb login", "meta business", "pelanggaran halaman", "page violation"], allowedRoots: ["facebook.com", "fb.com", "meta.com", "messenger.com"] },
        { name: "Instagram", keywords: ["instagram", "ig badge", "verified badge"], allowedRoots: ["instagram.com"] },
        { name: "WhatsApp", keywords: ["whatsapp", "grup wa", "wa.me"], allowedRoots: ["whatsapp.com", "wa.me"] },
        { name: "TikTok", keywords: ["tiktok", "tiktok shop"], allowedRoots: ["tiktok.com"] },
        { name: "Telegram", keywords: ["telegram", "t.me"], allowedRoots: ["telegram.org", "t.me"] },
        { name: "BCA", keywords: ["klikbca", "mybca", "bca mobile", "bank central asia", "tarif bca"], allowedRoots: ["bca.co.id", "klikbca.com"] },
        { name: "BRI", keywords: ["brimo", "ib.bri", "bank rakyat indonesia", "tarif bri"], allowedRoots: ["bri.co.id"] },
        { name: "Mandiri", keywords: ["livin", "bank mandiri", "mandiri online"], allowedRoots: ["bankmandiri.co.id"] },
        { name: "BNI", keywords: ["bni mobile", "wondr", "bank negara indonesia"], allowedRoots: ["bni.co.id"] },
        { name: "DANA", keywords: ["dana kaget", "dompet digital dana", "dana indonesia"], allowedRoots: ["dana.id"] },
        { name: "OVO", keywords: ["ovo id", "ovo cash", "ovo points"], allowedRoots: ["ovo.id"] },
        { name: "GoPay / GoTo", keywords: ["gopay", "gojek", "tokopedia"], allowedRoots: ["gojek.com", "gopay.co.id", "tokopedia.com", "gotocompany.com"] },
        { name: "MetaMask", keywords: ["metamask", "secret recovery phrase", "restore wallet"], allowedRoots: ["metamask.io"] },
        { name: "Phantom", keywords: ["phantom wallet", "phantom app"], allowedRoots: ["phantom.app", "phantom.com"] },
        { name: "Binance", keywords: ["binance", "bnb smart chain"], allowedRoots: ["binance.com", "binance.me"] },
        { name: "OKX", keywords: ["okx exchange", "okx wallet"], allowedRoots: ["okx.com"] },
        { name: "Google", keywords: ["sign in - google accounts", "google security alert"], allowedRoots: ["google.com", "accounts.google.com"] },
        { name: "Gov / Instansi RI", keywords: ["bansos", "prakerja", "coretax", "djp online", "srikandi"], allowedRoots: ["go.id"] }
    ];

    const FREE_HOST_ROOTS = new Set([
        "blogspot.com", "wordpress.com", "weebly.com", "wixsite.com",
        "sites.google.com", "github.io", "vercel.app", "netlify.app",
        "pages.dev", "web.app", "firebaseapp.com", "herokuapp.com", "ngrok-free.app"
    ]);

    const SUSPICIOUS_TLDS = /\.(xyz|top|click|gq|tk|ml|cf|ga|buzz|work|loan|zip|mov|icu|cfd|sbs)$/i;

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

    function detectPhishingSignals() {
        const host = (location.hostname || "").toLowerCase();
        const rootDomain = getRootDomain(host);
        const isHttps = location.protocol === "https:";
        const reasons = [];
        let riskScore = 0;

        if (host.includes("xn--")) {
            riskScore += 35;
            reasons.push("IDN Homograph / Punycode domain detected");
        }
        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
            riskScore += 30;
            reasons.push("Raw IP address used instead of verified domain");
        }

        const passwordInputs = document.querySelectorAll('input[type="password"]');
        const textInputs = Array.from(document.querySelectorAll('input[type="text"], textarea'));
        const hasSeedPrompt = textInputs.some((el) => {
            const hint = `${el.name || ""} ${el.id || ""} ${el.placeholder || ""}`.toLowerCase();
            return /(seed|mnemonic|recovery.?phrase|private.?key|12.?word|24.?word|pin.?atm)/i.test(hint);
        });
        const hasSensitiveForm = passwordInputs.length > 0 || hasSeedPrompt;

        if (hasSeedPrompt) {
            riskScore += 50;
            reasons.push("Requests wallet seed phrase / private key");
        }
        if (hasSensitiveForm && !isHttps) {
            riskScore += 45;
            reasons.push("Unencrypted HTTP credential form");
        }

        let crossOriginAction = false;
        let webhookExfil = false;
        document.querySelectorAll("form").forEach((form) => {
            const actionAttr = (form.getAttribute("action") || "").trim();
            if (!actionAttr || actionAttr.startsWith("#") || actionAttr.startsWith("javascript:")) return;
            try {
                const actionUrl = new URL(actionAttr, location.href);
                const actionRoot = getRootDomain(actionUrl.hostname);
                if (/api\.telegram\.org|discord(app)?\.com\/api\/webhooks/i.test(actionUrl.href)) {
                    webhookExfil = true;
                } else if (actionRoot && actionRoot !== rootDomain && hasSensitiveForm) {
                    crossOriginAction = true;
                }
            } catch { }
        });

        if (webhookExfil) {
            riskScore += 65;
            reasons.push("Form submits data to Telegram/Discord webhook");
        }
        if (crossOriginAction) {
            riskScore += 40;
            reasons.push("Credential form posts to external domain");
        }

        if (/\.(com|co\.id|go\.id|id|org|net)\.[a-z0-9-]+\.[a-z]{2,}$/i.test(host)) {
            riskScore += 45;
            reasons.push("Deceptive subdomain mimicking official domain");
        }

        const pageTitle = (document.title || "").toLowerCase();
        const h1Text = Array.from(document.querySelectorAll("h1, h2"))
            .slice(0, 4)
            .map((el) => el.textContent || "")
            .join(" ")
            .toLowerCase();
        const corpus = `${host} ${pageTitle} ${h1Text}`;

        let impersonatedBrand = "";
        for (const brand of PROTECTED_BRANDS) {
            const matched = brand.keywords.some((kw) => corpus.includes(kw));
            if (!matched) continue;
            const isOfficial = brand.allowedRoots.some(
                (allowed) => rootDomain === allowed || rootDomain.endsWith(`.${allowed}`)
            );
            if (!isOfficial) {
                impersonatedBrand = brand.name;
                const onFreeHost = FREE_HOST_ROOTS.has(rootDomain) && host.includes(brand.keywords[0]);
                riskScore += hasSensitiveForm || SUSPICIOUS_TLDS.test(host) || onFreeHost ? 50 : 30;
                reasons.push(`Claims "${brand.name}" on unverified host (${host})`);
                break;
            }
        }

        let level = "safe";
        if (riskScore >= 45) {
            level = "danger";
        } else if (riskScore >= 25) {
            level = "caution";
        }

        return {
            level,
            riskScore: Math.min(100, riskScore),
            impersonatedBrand,
            reasons: Array.from(new Set(reasons)).slice(0, 3)
        };
    }

    function injectPhishingBanner(phishing) {
        if (phishing.level !== "danger") return;
        if (document.getElementById("nysm-phishing-guard-host")) return;

        const hostEl = document.createElement("div");
        hostEl.id = "nysm-phishing-guard-host";
        hostEl.style.cssText = "all: initial; position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 2147483647; width: min(560px, calc(100vw - 24px)); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;";

        const shadow = hostEl.attachShadow({ mode: "closed" });
        const reasonText = phishing.reasons.join(" • ") || "Suspicious credential & domain signals detected";

        shadow.innerHTML = `
      <style>
        .banner {
          background: #231416;
          color: #fff5f5;
          border: 1.5px solid #e05252;
          border-radius: 14px;
          padding: 13px 15px;
          box-shadow: 0 14px 36px rgba(0, 0, 0, 0.42);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(224, 82, 82, 0.22);
          color: #ff9b9b;
          border: 1px solid rgba(224, 82, 82, 0.45);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 999px;
          margin-bottom: 5px;
        }
        .title {
          font-size: 14px;
          font-weight: 700;
          line-height: 1.3;
          color: #ffffff;
        }
        .desc {
          font-size: 12px;
          line-height: 1.4;
          color: #f3c6c6;
          margin-top: 3px;
        }
        .actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
        }
        button {
          cursor: pointer;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          padding: 6px 12px;
          border: 1px solid transparent;
        }
        .btn-leave {
          background: #e05252;
          color: #ffffff;
        }
        .btn-leave:hover {
          background: #c93e3e;
        }
        .btn-dismiss {
          background: rgba(255, 255, 255, 0.08);
          color: #f3c6c6;
          border-color: rgba(255, 255, 255, 0.16);
        }
        .btn-dismiss:hover {
          background: rgba(255, 255, 255, 0.15);
        }
      </style>
      <div class="banner" role="alert">
        <div class="top">
          <div>
            <div class="badge">NYSM Phishing &amp; Credential Guard</div>
            <div class="title">High-Risk Phishing / Impersonation Warning</div>
            <div class="desc">${reasonText}. Do not enter passwords, PINs, or wallet recovery phrases here.</div>
          </div>
        </div>
        <div class="actions">
          <button class="btn-dismiss" id="nysm-dismiss">Ignore</button>
          <button class="btn-leave" id="nysm-leave">Leave Site Safely</button>
        </div>
      </div>
    `;

        shadow.getElementById("nysm-dismiss").addEventListener("click", () => {
            hostEl.remove();
        });

        shadow.getElementById("nysm-leave").addEventListener("click", () => {
            if (history.length > 1) {
                history.back();
            } else {
                location.href = "about:blank";
            }
        });

        (document.body || document.documentElement).appendChild(hostEl);
    }

    function detectDarkPatterns() {
        let preTickedCheckboxes = 0;
        const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
        checkboxes.forEach((cb) => {
            const id = cb.id ? CSS.escape(cb.id) : "";
            const label = id ? document.querySelector(`label[for="${id}"]`) : cb.closest("label");
            const contextText = `${cb.name || ""} ${cb.id || ""} ${label ? label.textContent : ""}`.toLowerCase();
            if (/(newsletter|promo|marketing|offer|partner|subscribe|consent|agree|terms|privacy|share|cookie)/i.test(contextText)) {
                preTickedCheckboxes += 1;
            }
        });

        const sensitiveInputs = document.querySelectorAll(
            'input[type="password"], input[type="email"], input[type="tel"], input[name*="card" i], input[autocomplete*="cc-" i]'
        );
        let formSniffRisk = false;
        if (sensitiveInputs.length > 0) {
            const scripts = Array.from(document.querySelectorAll("script[src]")).map((s) => s.src.toLowerCase());
            const hasSessionReplay = scripts.some((src) =>
                /(hotjar|fullstory|logrocket|clarity\.ms|mouseflow|smartlook|inspectlet)/i.test(src)
            );
            const hasInlineKeyHook = Array.from(sensitiveInputs).some(
                (inp) => inp.hasAttribute("oninput") || inp.hasAttribute("onkeydown") || inp.hasAttribute("onkeyup")
            );
            formSniffRisk = hasSessionReplay || hasInlineKeyHook;
        }

        return { preTickedCheckboxes, formSniffRisk };
    }

    function collectDomSignals() {
        let hiddenPixels = 0;
        const images = document.querySelectorAll("img");
        images.forEach((img) => {
            const w = img.naturalWidth || img.width || parseInt(img.getAttribute("width") || "0", 10);
            const h = img.naturalHeight || img.height || parseInt(img.getAttribute("height") || "0", 10);
            const style = window.getComputedStyle(img);
            const isHidden = style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity || "1") === 0;
            if ((w <= 2 && h <= 2 && (w > 0 || h > 0)) || (isHidden && img.src && !img.src.startsWith("data:"))) {
                hiddenPixels += 1;
            }
        });

        let localStorageKeys = 0;
        let sessionStorageKeys = 0;
        try { localStorageKeys = window.localStorage.length; } catch { }
        try { sessionStorageKeys = window.sessionStorage.length; } catch { }

        const darkPatterns = detectDarkPatterns();
        const phishing = detectPhishingSignals();

        if (phishing.level === "danger") {
            injectPhishingBanner(phishing);
        }

        const result = {
            hiddenPixels,
            localStorageKeys,
            sessionStorageKeys,
            fingerprinting: {
                canvas: fpStats.canvas,
                webgl: fpStats.webgl,
                audio: fpStats.audio,
                totalVectors: (fpStats.canvas > 0 ? 1 : 0) + (fpStats.webgl > 0 ? 1 : 0) + (fpStats.audio > 0 ? 1 : 0)
            },
            darkPatterns,
            phishing
        };

        window.__NYSM_DOM_SIGNALS__ = result;
        return result;
    }

    function sendSignals() {
        try {
            const signals = collectDomSignals();
            chrome.runtime.sendMessage({ type: "DOM_SIGNALS", signals }, (res) => {
                if (res?.feedMatch && window.__NYSM_DOM_SIGNALS__) {
                    const prev = window.__NYSM_DOM_SIGNALS__.phishing || { reasons: [] };
                    window.__NYSM_DOM_SIGNALS__.phishing = {
                        level: "danger",
                        riskScore: 100,
                        impersonatedBrand: prev.impersonatedBrand || "Phishunt Threat Intel",
                        reasons: Array.from(new Set([res.feedMatch, ...(prev.reasons || [])])).slice(0, 3)
                    };
                    injectPhishingBanner(window.__NYSM_DOM_SIGNALS__.phishing);
                }
            });
        } catch { }
    }

    chrome.runtime.onMessage.addListener((message) => {
        if (message?.type === "SHOW_EXTERNAL_PHISHING_BANNER" && message.phishing) {
            if (window.__NYSM_DOM_SIGNALS__) {
                window.__NYSM_DOM_SIGNALS__.phishing = message.phishing;
            }
            injectPhishingBanner(message.phishing);
        }
    });

    if (document.readyState === "complete") {
        setTimeout(sendSignals, 650);
    } else {
        window.addEventListener("load", () => setTimeout(sendSignals, 650), { once: true });
    }
})();