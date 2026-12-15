(() => {
    if (window.__NYSM_FP_HOOKED__) return;
    window.__NYSM_FP_HOOKED__ = true;

    const fpStats = {
        canvas: 0,
        webgl: 0,
        audio: 0
    };

    let notifyTimer = null;
    function broadcastStats() {
        if (notifyTimer) return;
        notifyTimer = setTimeout(() => {
            notifyTimer = null;
            window.postMessage(
                {
                    source: "NYSM_FP_TRAP",
                    stats: { ...fpStats }
                },
                "*"
            );
        }, 350);
    }

    // 1. Canvas Fingerprinting Hook (fokus pada canvas kecil / tersembunyi)
    try {
        const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
        HTMLCanvasElement.prototype.toDataURL = function (...args) {
            if ((this.width <= 300 && this.height <= 150) || !this.isConnected) {
                fpStats.canvas++;
                broadcastStats();
            }
            return origToDataURL.apply(this, args);
        };

        const origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
        CanvasRenderingContext2D.prototype.getImageData = function (sx, sy, sw, sh, ...rest) {
            const canvas = this.canvas;
            if (canvas && ((canvas.width <= 300 && canvas.height <= 150) || !canvas.isConnected)) {
                fpStats.canvas++;
                broadcastStats();
            }
            return origGetImageData.apply(this, [sx, sy, sw, sh, ...rest]);
        };
    } catch (_) { }

    // 2. WebGL Renderer / Vendor Fingerprinting Hook
    try {
        const wrapWebGL = (Proto) => {
            if (!Proto || !Proto.prototype.getParameter) return;
            const origGetParam = Proto.prototype.getParameter;
            Proto.prototype.getParameter = function (param) {
                // UNMASKED_VENDOR_WEBGL (0x9245) & UNMASKED_RENDERER_WEBGL (0x9246)
                if (param === 0x9245 || param === 0x9246) {
                    fpStats.webgl++;
                    broadcastStats();
                }
                return origGetParam.apply(this, arguments);
            };
        };
        wrapWebGL(window.WebGLRenderingContext);
        wrapWebGL(window.WebGL2RenderingContext);
    } catch (_) { }

    // 3. AudioContext Oscillator / Buffer Fingerprinting Hook
    try {
        if (window.AudioBuffer && AudioBuffer.prototype.getChannelData) {
            const origGetChannelData = AudioBuffer.prototype.getChannelData;
            AudioBuffer.prototype.getChannelData = function (...args) {
                fpStats.audio++;
                broadcastStats();
                return origGetChannelData.apply(this, args);
            };
        }
    } catch (_) { }
})();