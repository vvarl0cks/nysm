# NYSM — Now You Snoop Me (v1.2.0)

**Privacy Nutrition Label, Real-Time Network X-Ray, Fingerprinting Trap Detector, Dark Pattern Sniffer & Tracker Blocker.**

NYSM (*Now You Snoop Me*) is a lightweight, 100% client-side Manifest V3 browser extension that exposes hidden third-party trackers, server geographies, browser fingerprinting attempts, and form-sniffing dark patterns on every website you visit—with zero telemetry, zero accounts, and zero external backend dependencies.

---

## Key Features

### 1. Privacy Nutrition Label & Live Grading (`A` – `F`)
* **Instant Privacy Score (`0–100`):** Evaluates transport encryption, security headers, third-party trackers, tracking pixels, fingerprinting vectors, and form dark patterns into a clear `A`–`F` grade.
* **Transport & Security Header Audit:** Inspects **HTTPS/TLS**, **HSTS (`Strict-Transport-Security`)**, **CSP (`Content-Security-Policy`)**, and **Clickjacking Protection (`X-Frame-Options` / `frame-ancestors`)**.
* **DOM & Storage Signals:** Counts active site cookies, `localStorage` / `sessionStorage` keys, and hidden `1x1` tracking pixels.

### 2. X-Factor Surveillance Traps (`v1.2.0`)
* **Browser Fingerprinting Trap Detector (`MAIN` World Hook):** Passively monitors small/offscreen `Canvas.toDataURL` & `getImageData`, `WebGL.getParameter` (`UNMASKED_VENDOR_WEBGL` / `UNMASKED_RENDERER_WEBGL`), and `AudioBuffer.getChannelData` probes without breaking legitimate web apps.
* **Dark Pattern & Hidden Form Sniffer:** Scans the DOM for pre-ticked marketing/newsletter consent checkboxes and alerts you when sensitive inputs (`email`, `password`, `tel`, `card`) are exposed to session-replay scripts (Hotjar, FullStory, Microsoft Clarity, LogRocket) or inline keystroke listeners.

### 3. Real-Time Network X-Ray (`List` & `Interactive Route Map`)
* **Live Destination Inspection:** Lists every first-party and third-party host contacted by the active tab, along with resolved IP addresses, ASN/organization details, country flags, and tracker ownership/categories.
* **Interactive Server Route Map (`SVG`):** Toggle between **List** and **Route Map** to visualize live data paths from **`YOU (Browser)` → `SITE` → `Unique 3rd-Party Server Nodes`** color-coded by risk (`Green` = 1st-party/safe, `Amber` = 3rd-party, `Red` = tracker), with click-to-inspect destination details.
* **Offline-First GeoIP + Cached Live Lookup:** Combines an embedded local CIDR/GeoIP database (`data/geoip-lite.json`) with permanent `chrome.storage.local` caching for fast, repeatable lookups.

### 4. Actionable Shield, Site Whitelist & Cookie Nuke
* **One-Click Domain Blocking:** Block individual third-party domains or **Block All** detected trackers using native `declarativeNetRequest` (DNR) rules.
* **Trust This Site (Whitelist):** Pause blocking rules on specific sites (`excludedInitiatorDomains`) if a website breaks, with full whitelist management.
* **Site Cookie & Storage Nuke:** Wipe cookies, `localStorage`, and `sessionStorage` for the active domain in one click.
* **JSON Audit Report Export:** Download a complete, timestamped `.json` privacy audit report for any inspected tab.
* **Warm Pastel Light Mode & Dark Mode:** Clean Side Panel UI with local SVG country flags, Bootstrap vector icons, and a breathable RGB outer frame.

---

## Project Structure

```text
nysm/
├── manifest.json                 # Manifest V3 configuration (v1.2.0)
├── background/
│   └── service-worker.js         # Network observer, header inspector, GeoIP & DNR manager
├── content/
│   ├── fp-hook.js                # Passive MAIN-world Canvas/WebGL/Audio fingerprinting detector
│   └── detector.js               # Content script for DOM signals, dark patterns & form sniffer
├── data/
│   ├── trackers.json             # Offline tracker & CDN ownership classification database
│   └── geoip-lite.json           # Offline IPv4 CIDR to country/ASN lookup table
├── icons/
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── popup/
    ├── popup.html                # Side Panel UI layout
    ├── popup.css                 # Warm pastel light/dark themes, RGB border & SVG map styles
    └── popup.js                  # Grade engine, SVG route renderer, shield & JSON export logic
```

---

## Manual Installation (Developer Mode)

Because NYSM is self-contained with zero build steps required, you can load it directly in any Chromium-based browser:

### Google Chrome / Brave / Microsoft Edge / Opera
1. Clone or download this repository to a local folder (e.g., `nysm/`).
2. Open your browser's extensions page:
   * Chrome: `chrome://extensions`
   * Brave: `brave://extensions`
   * Edge: `edge://extensions`
   * Opera: `opera://extensions`
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the root `nysm/` folder containing `manifest.json`.
5. Click the **NYSM** toolbar icon on any website to open the **Privacy & Network X-Ray** Side Panel.

---

## Privacy & Security Guarantee

* **100% Local Processing:** All traffic inspection, DOM auditing, scoring, and DNR blocking happen locally inside your browser.
* **Zero Telemetry:** NYSM never sends browsing history, cookies, or audit results to any analytics or third-party server.

---

## Changelog

### `v1.2.0`
* **Added Browser Fingerprinting Trap Detector (`content/fp-hook.js`):** Passive `MAIN`-world hooks for `Canvas`, `WebGL`, and `AudioBuffer` fingerprinting attempts.
* **Added Dark Pattern & Hidden Form Sniffer (`content/detector.js`):** Detects pre-ticked marketing/consent checkboxes and live session-replay / inline keystroke monitoring on sensitive form fields.
* **Added Interactive Server Route Map:** Added a `List | Route Map` view switcher in Network X-Ray rendering an animated SVG node graph (`YOU` → `SITE` → deduplicated destination nodes) with click-to-inspect details.
* **Scoring & UI Enhancements:** Integrated fingerprinting and dark-pattern penalties into the `0–100` privacy score, expanded target hostname display, and added a dedicated **Fingerprinting & Dark Pattern Traps** section in the Nutrition Label tab.

### `v1.1.0`
* **Added Site Whitelist (`Trust This Site`):** Allows pausing DNR tracker blocking per site via `excludedInitiatorDomains` with whitelist management in the Shield & Nuke tab.
* **Added JSON Audit Export:** One-click export of full privacy grades, headers, DOM signals, network connections, and blocklists as `nysm-audit-<domain>-<date>.json`.
* **Local Vector Assets:** Replaced external icon dependencies with embedded Bootstrap SVGs and crisp 3:2 vector country flags.
* **Persistent GeoIP Caching:** Cached resolved IP country/ASN metadata in `chrome.storage.local` across sessions.

### `v1.0.0`
* Initial release of **NYSM — Now You Snoop Me** with Side Panel UI, Privacy Nutrition Label (`A`–`F`), Security Header checks, Network X-Ray, DNR Tracker Blocker, Cookie & Storage Nuke, and Light/Dark themes.

---

## Author

Built by **[vvarl0cks](https://github.com/vvarl0cks)**