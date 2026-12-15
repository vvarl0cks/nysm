(() => {
    const fpDetected = {
        canvas: 0,
        webgl: 0,
        audio: 0
    };

    window.addEventListener("message", (event) => {
        if (event.source !== window || !event.data || event.data.source !== "NYSM_FP_TRAP") return;
        const s = event.data.stats || {};
        fpDetected.canvas = Math.max(fpDetected.canvas, s.canvas || 0);
        fpDetected.webgl = Math.max(fpDetected.webgl, s.webgl || 0);
        fpDetected.audio = Math.max(fpDetected.audio, s.audio || 0);
    });

    function detectDarkPatternsAndForms() {
        // 1. Pre-ticked marketing / consent checkboxes
        let preTickedCheckboxes = 0;
        const consentKeywords = /(newsletter|promo|marketing|offer|subscribe|partner|third.?party|consent|agree|terms|privacy|update|berita|langganan|setuju)/i;

        document.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
            const id = cb.id || "";
            const name = cb.name || "";
            const labelEl = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : cb.closest("label");
            const contextText = `${id} ${name} ${labelEl ? labelEl.textContent : ""} ${cb.parentElement ? cb.parentElement.textContent.slice(0, 140) : ""}`;
            if (consentKeywords.test(contextText)) {
                preTickedCheckboxes++;
            }
        });

        // 2. Hidden Form & Keystroke / Session-Replay Sniffing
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
            preTickedCheckboxes,
            sensitiveInputCount: sensitiveInputs.length,
            formSniffRisk: sensitiveInputs.length > 0 && (hasSessionReplay || inlineSniffedInputs > 0),
            hasSessionReplay
        };
    }

    function scanDomSignals() {
        let hiddenPixels = 0;
        document.querySelectorAll("img").forEach((img) => {
            const w = img.naturalWidth || img.width || parseInt(img.getAttribute("width"), 10);
            const h = img.naturalHeight || img.height || parseInt(img.getAttribute("height"), 10);
            if (w === 1 && h === 1 && (img.src || "").startsWith("http")) {
                hiddenPixels++;
            }
        });

        let localStorageKeys = 0;
        let sessionStorageKeys = 0;
        try {
            localStorageKeys = localStorage.length;
            sessionStorageKeys = sessionStorage.length;
        } catch (_) { }

        const darkAndForm = detectDarkPatternsAndForms();
        const fingerprintAttempts =
            (fpDetected.canvas > 0 ? 1 : 0) +
            (fpDetected.webgl > 0 ? 1 : 0) +
            (fpDetected.audio > 0 ? 1 : 0);

        return {
            hiddenPixels,
            localStorageKeys,
            sessionStorageKeys,
            fingerprinting: {
                ...fpDetected,
                totalVectors: fingerprintAttempts
            },
            darkPatterns: darkAndForm
        };
    }

    function reportSignals() {
        try {
            chrome.runtime.sendMessage({
                type: "DOM_SIGNALS",
                signals: scanDomSignals()
            });
        } catch (_) { }
    }

    if (document.readyState === "complete") {
        setTimeout(reportSignals, 600);
    } else {
        window.addEventListener("load", () => setTimeout(reportSignals, 600), { once: true });
    }
})();