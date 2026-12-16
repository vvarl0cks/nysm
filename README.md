# NYSM — Now You Snoop Me

**Now You Snoop Me (NYSM)** is a lightweight, local-first Manifest V3 browser extension that exposes hidden trackers, server jurisdictions, device fingerprinting probes, deceptive dark patterns, and phishing traps in real time—without sending a single byte of telemetry.

* **Official Landing Page**: [nysm.sigit.co.uk](https://nysm.sigit.co.uk)
* **GitHub Repository**: [github.com/vvarl0cks/nysm](https://github.com/vvarl0cks/nysm)
* **Direct ZIP Download**: [nysm-main.zip](https://github.com/vvarl0cks/nysm/archive/refs/heads/main.zip)

---

## Key Instruments

1. **Privacy Nutrition Label (`A–F` Live Score)**
   * Evaluates every active tab on a `0–100` scale (`A` Safe, `B` Low, `C` Fair, `D–F` Risk) with automatic tab switching and reload synchronization.
   * Audits HTTP security headers (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`), active cookie counts, `localStorage`/`sessionStorage` keys, and hidden `1×1` tracking pixels.
2. **Real-Time Network X-Ray & Interactive SVG Route Map**
   * Maps first-party and third-party network connections from your browser to destination servers (`Browser → Active Site → Destination Servers`).
   * Resolves tracker ownership (`Analytics`, `Advertising`, `Session Replay`, `Social`, `CDN / Infra`) and server country jurisdictions **100% offline** via local CIDR tables (`data/geoip-lite.json`).
3. **Proactive Phishing & Credential Guard**
   * Detects IDN homograph domains (`xn--`), raw IP hosts, insecure HTTP password forms, Telegram/Discord webhook exfiltration, and brand impersonation on free hosting subdomains (`vercel.app`, `pages.dev`, `blogspot.com`, etc.).
   * Injects an isolated **Shadow DOM warning banner** on high-risk pages, sets toolbar alert badges (`!` / `?`), and caps phishing pages at **Grade F**.
4. **Opt-In Phishunt.io Threat Intelligence Feed**
   * Disabled (`OFF`) by default to maintain **zero external requests** out of the box.
   * When enabled by the user, caches active public phishing indicators from **[Phishunt.io](https://phishunt.io)** locally with 12-hour `chrome.alarms` background sync and `O(1)` in-memory URL matching—never leaking visited tab URLs.
5. **Device Fingerprinting & Dark Pattern Detector**
   * Injects lightweight `MAIN`-world hooks at `document_start` (`content/fp-hook.js`) to detect silent hardware profiling across **Canvas**, **WebGL**, and **AudioContext** APIs.
   * Scans the DOM (`content/detector.js`) for pre-ticked marketing/consent checkboxes and session-replay or inline keystroke form sniffers.
6. **One-Click Tracker Blocker, Site Whitelist, Site Nuke & JSON Export**
   * Block individual trackers or click **Block All** using Chrome's `declarativeNetRequest` API.
   * Pause protection on trusted domains via the per-site Whitelist, wipe cookies/storage/cache in one click with **Site Nuke**, or export timestamped JSON audit reports.
   * Includes a built-in **About (`i`)** panel and quick links to the repository and [nysm.sigit.co.uk](https://nysm.sigit.co.uk).

---

## Project Structure

```text
nysm/
├── manifest.json           # Manifest V3 configuration (v1.4.0)
├── background/
│   └── service-worker.js   # Network X-Ray, offline CIDR GeoIP, DNR rules & opt-in Phishunt.io sync
├── content/
│   ├── fp-hook.js          # MAIN-world Canvas, WebGL & AudioContext fingerprinting hooks
│   └── detector.js         # Phishing Guard, Shadow DOM warning banner, dark patterns & form sniffers
├── data/
│   ├── trackers.json       # Local tracker ownership & category database
│   └── geoip-lite.json     # Offline IPv4 CIDR-to-country & ASN lookup table
├── popup/
│   ├── popup.html          # Side Panel UI (Nutrition Label, Network X-Ray, Shield & Nuke, About)
│   ├── popup.css           # Warm parchment Light/Dark theme & animated RGB border shell
│   └── popup.js            # Scoring engine, SVG Route Map renderer, About toggle & JSON export
└── icons/
    └── icon-{16,48,128}.png
```

---

## Installation (Developer Mode)

Compatible with **Google Chrome**, **Microsoft Edge**, **Brave**, and any Chromium-based browser supporting Manifest V3 Side Panel.

1. Download **[nysm-main.zip](https://github.com/vvarl0cks/nysm/archive/refs/heads/main.zip)** and extract it, or clone the repository:

   ```bash
   git clone https://github.com/vvarl0cks/nysm.git
   ```

2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the extracted `nysm` folder.
5. Pin **NYSM — Now You Snoop Me** to your browser toolbar and click its icon to open the Side Panel.

---

## Privacy & Zero-Telemetry Guarantee

* **100% Local-First**: All request auditing, header checks, fingerprinting detection, and GeoIP lookups run locally inside your browser. No browsing history, cookies, or audit reports are ever sent to any backend server.
* **Opt-In Threat Feed**: The **[Phishunt.io](https://phishunt.io)** feed is strictly `OFF` by default (`0` outbound connections). When enabled, NYSM downloads public phishing indicators into `chrome.storage.local` and checks URLs locally in memory without transmitting visited URLs externally.

---

## Changelog

### `v1.4.1` — Side Panel About View & Footer Links

* **About Extension View (`(i)` Button)**: Added an info toggle in the Side Panel topbar displaying a concise overview of NYSM's instruments and direct links to the GitHub repository (`github.com/vvarl0cks/nysm`) and official landing page (`nysm.sigit.co.uk`).
* **Footer Quick Links**: Added a globe icon next to the GitHub icon in the Side Panel footer linking directly to [nysm.sigit.co.uk](https://nysm.sigit.co.uk).

### `v1.4.0` — Opt-In Phishunt.io Threat Intelligence Feed

* **Phishunt.io Threat Feed Integration**: Added opt-in threat feed toggle (default `OFF` / zero external requests) with local indicator caching, 12-hour `chrome.alarms` sync, manual **Sync Now**, and automatic Shadow DOM warning banner triggers on feed matches.

### `v1.3.0` — Proactive Phishing & Credential Guard

* **Local Phishing Heuristics**: Added detection for IDN homographs, raw IP hosts, HTTP credential forms, webhook exfiltration, and brand impersonation on free hosting subdomains.
* **In-Page Alerts & Auto Tab Sync**: Added Shadow DOM warning banner, toolbar badge alerts (`!` / `?`), Grade `F` cap on phishing threats, and automatic tab/reload synchronization.

### `v1.2.0` — Fingerprinting, Dark Patterns & Route Map

* **Fingerprinting & Dark Pattern Detection**: Added `MAIN`-world Canvas/WebGL/AudioContext hooks, pre-ticked checkbox detection, and session-replay/keystroke form sniffer alerts.
* **Interactive SVG Route Map & JSON Export**: Added visual network route graph, per-site Whitelist, and timestamped JSON audit report export.

### `v1.1.0` — Chrome Side Panel & Theme System

* Migrated UI to Chrome's persistent Side Panel with warm parchment Light/Dark themes and animated RGB border shell.

### `v1.0.0` — Initial Release

* Released core Privacy Nutrition Label (`A–F`), Real-Time Network X-Ray with offline GeoIP, `declarativeNetRequest` Tracker Blocker, and One-Click Site Nuke.

---

## License

MIT License — free to use, inspect, modify, and distribute.
