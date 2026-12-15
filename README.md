# NYSM — Now You Snoop Me

**Privacy Nutrition Label, Real-Time Network X-Ray, Proactive Phishing & Credential Guard, Opt-In Threat Intelligence Feed, Fingerprinting Trap Detector, Dark Pattern Sniffer & Tracker Blocker.**

NYSM is a lightweight, local-first Manifest V3 browser extension that exposes hidden trackers, server jurisdictions, browser fingerprinting probes, deceptive dark patterns, and phishing impersonation traps in real time—with **zero telemetry** and **100% zero external requests by default**.

---

## Key Features (`v1.4.0`)

### 1. Proactive Phishing & Credential Guard + Opt-In Threat Feed (`v1.4.0`)
* **Opt-In Phishunt.io Threat Intelligence Feed (Default OFF)**: Disabled by default to preserve strict 100% offline / zero-external-request privacy. When toggled ON in **Shield & Nuke**, NYSM periodically syncs active phishing indicators in the background (every 12 hours or via **Sync Now**) and performs `O(1)` local-only lookups without ever sending your browsing history to external servers.
* **Multi-Signal Local Phishing Engine**: Detects IDN homograph / punycode domains (`xn--`), raw IP login hosts, unencrypted HTTP credential forms, cross-origin form actions, Telegram/Discord webhook exfiltration, deceptive subdomains, and brand impersonation (including protected brands hosted on free subdomains such as `blogspot.com`, `vercel.app`, `pages.dev`, `github.io`, etc.).
* **In-Page Shadow DOM Alert Banner**: Injects an isolated high-contrast warning banner at the top of high-risk phishing pages with specific detection reasons and a one-click **Leave Site Safely** button.
* **Toolbar Badge Alerts & Score Override**: Automatically displays a red `!` (Danger) or amber `?` (Caution) badge on the extension icon and caps the site's Privacy & Safety Grade to **Grade F (`<= 25/100`)** when high-risk phishing signals or threat feed matches are detected.

### 2. Privacy Nutrition Label & Security Audit
* **Instant A–F Privacy & Safety Grade**: Scores websites (`0–100`) across transport security, trackers, cookies, fingerprinting vectors, dark patterns, and phishing safety.
* **Transport & Header Inspection**: Audits `HTTPS` encryption, `HSTS` (`Strict-Transport-Security`), `CSP` (`Content-Security-Policy`), and clickjacking protection (`X-Frame-Options` / `frame-ancestors`).
* **DOM & Storage Telemetry**: Counts active site cookies, `localStorage` / `sessionStorage` keys, and hidden `1x1` tracking pixels.

### 3. Real-Time Network X-Ray & Interactive Route Map
* **Live Connection Inspector**: Captures every first-party and third-party endpoint contacted by the active tab, identifying tracker owners and categories (`Analytics`, `Advertising`, `Session Replay`, `Social`, `CDN / Infra`).
* **Offline-First GeoIP & ASN Lookup**: Resolves server country flags and ASN organizations locally via `data/geoip-lite.json` with persistent local caching.
* **SVG Network Route Map**: Visualizes the live connection topology (`Browser → Active Site → Destination Servers`) with clickable server nodes and a **Trackers only** filter.

### 4. Fingerprinting Trap & Dark Pattern Sniffer
* **Main-World API Hooks (`content/fp-hook.js`)**: Intercepts and counts silent device fingerprinting attempts across **Canvas** (`toDataURL`, `getImageData`), **WebGL** (`getParameter`), and **AudioContext** (`createOscillator`, `getChannelData`).
* **Dark Pattern & Form Sniffing Detection**: Flags pre-ticked marketing/consent checkboxes and detects live session-replay scripts or keystroke listeners attached to password, email, phone, or payment fields.

### 5. Tracker Blocker, Site Whitelist & One-Click Nuke
* **Manifest V3 `declarativeNetRequest` Blocker**: Block individual third-party domains or click **Block All** to block all detected trackers on the current tab.
* **Per-Site Whitelist**: Pause tracker blocking on trusted websites without clearing your global blocklist.
* **Site Cookie & Storage Nuke**: Wipe all cookies, `localStorage`, and `sessionStorage` for the active site in a single click.
* **JSON Audit Export**: Download a structured timestamped JSON security and privacy audit report for any inspected tab.

---

## Project Structure

```text
nysm/
├── manifest.json                 # Manifest V3 configuration (v1.4.0)
├── background/
│   └── service-worker.js         # Network X-Ray, GeoIP resolver, Opt-in Phishunt feed sync, DNR rules & badge alerts
├── content/
│   ├── fp-hook.js                # MAIN-world Canvas/WebGL/Audio fingerprinting hooks
│   └── detector.js               # Phishing Guard, Shadow DOM banner, DOM & dark pattern scanner
├── data/
│   ├── trackers.json             # Local tracker signature & ownership database
│   └── geoip-lite.json           # Offline CIDR-to-country & ASN lookup table
├── popup/
│   ├── popup.html                # Side Panel UI layout
│   ├── popup.css                 # Warm pastel Light/Dark theme & RGB shell styling
│   └── popup.js                  # Auto tab-sync, scoring engine, SVG route map & JSON export
└── icons/
    ├── icon-16.png
    ├── icon-48.png
    └── icon-128.png
```

---

## Installation (Developer Mode)

1. Clone this repository:
   ```bash
   git clone https://github.com/vvarl0cks/nysm.git
   ```
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`) in your Chromium-based browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `nysm` folder.
5. Pin **NYSM — Now You Snoop Me** to your toolbar and click the icon to open the live Side Panel.

---

## Changelog

### `v1.4.0`
* Added **Opt-In Phishunt.io Threat Intelligence Feed** (Default **OFF** / 100% zero external requests) with transparent sync status, local indicator cache, 12-hour background alarm sync, and manual **Sync Now** control in **Shield & Nuke**.
* Added automatic in-page Shadow DOM banner trigger when an active tab matches an indicator in the local Phishunt cache.
* Enhanced JSON audit export metadata to include Threat Intelligence Feed status.

### `v1.3.0`
* Added **Proactive Phishing & Credential Guard** with local detection for IDN homographs, raw IP hosts, HTTP credential forms, webhook/cross-origin exfiltration, and protected brand impersonation on free hosting subdomains.
* Added isolated **Shadow DOM in-page warning banner** with **Leave Site Safely** action and automatic toolbar badge alerts (`!` / `?`).
* Enforced **Grade F (`<= 25/100`)** score capping when high-risk phishing signals are detected.
* Added automatic active-tab and URL-change synchronization in the Side Panel.

### `v1.2.0`
* Added **Fingerprinting Trap Detector** (`Canvas`, `WebGL`, `AudioContext`) and **Dark Pattern Sniffer** (pre-ticked consent boxes & form keystroke/session-replay sniffing).
* Added interactive **SVG Network Route Map**, per-site **Whitelist**, and **JSON Audit Export**.

### `v1.1.0`
* Migrated UI to persistent Chrome **Side Panel** with warm pastel Light/Dark themes and live tab auditing.

### `v1.0.0`
* Initial release featuring **Privacy Nutrition Label**, **Real-Time Network X-Ray**, **DNR Tracker Blocker**, and **Site Cookie & Storage Nuke**.

---

## Privacy Policy

NYSM operates strictly on your local device. Browsing history, inspected URLs, DOM signals, and audit reports are **never** transmitted to any external analytics or telemetry server. The optional Phishunt.io threat feed is disabled by default and only downloads public indicator lists locally when explicitly enabled by the user.

## License

MIT License — see [LICENSE](LICENSE) for details.