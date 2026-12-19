# Browser ↔ device intercommunication status

**Audit date:** 2026-12-19  
**Repository:** Gabe284/iPearWeb  
**Branch:** main  
**Scope:** iPhone 4S, iOS 9.3.6, Safari/WebKit, and a companion host on USB.

## Executive result

**Integration status: browser identification and installer preflight UI implemented; hardware transport not implemented.** The website now identifies the browser-reported device family, parses an exposed iOS version, reports screen dimensions and feature support, and reads the firmware status manifest over same-origin XMLHttpRequest. It still has no USB device discovery, exact ProductType/board verification, local companion bridge, pairing, device command API, or device-side service.

This is a source audit, not a hardware test. No connected iPhone was used to validate a communication path.

## What exists today

- Static GitHub Pages website and deployment workflow.
- HTML, CSS, inline SVG, and a small JavaScript file for the pear animation.
- Device artwork and legacy touch icon assets.
- No backend or server-side runtime in GitHub Pages.
- device.js uses XMLHttpRequest only to read the same-origin firmware/manifest.json status file; it does not communicate with the iPhone.
- No JavaScript references to navigator.usb, navigator.bluetooth, navigator.serial, or WebSocket.
- No usbmuxd, libimobiledevice, libirecovery, USB helper, jailbreak daemon, pairing store, or device API code.
- No device-interaction tests in GitHub Actions.

The site now includes a local browser-identification page and firmware availability display. The deployment proves that those static files can be published; it does not prove that a connected iPhone has been discovered or identified.

## Browser capability constraints

The target phone is iPhone 4S on iOS 9.3.6, so its Safari/WebKit engine must be treated as a legacy browser.

| Browser capability | iOS 9 Safari assessment | Integration consequence |
|---|---|---|
| WebUSB | Not supported in Safari on iOS | Cannot connect to the iPhone through a web page using the GrapheneOS-style WebUSB method. |
| Web Bluetooth | Not supported in Safari on iOS | Cannot use navigator.bluetooth for BLE/GATT from the stock browser. |
| Web Serial | Not supported in Safari on iOS | Cannot access serial/USB-serial devices directly from the browser. |
| Web NFC | Not supported in Safari on iOS | No browser NFC interface. |
| XMLHttpRequest (XHR) | Supported in legacy Safari | Use XHR for REST-style calls; prefer responseText and conservative syntax. |
| WebSocket | Supported in iOS Safari since iOS 6 | Viable for live status/events when a reachable service exists. |
| Fetch API | Not supported until Safari 10.1 | Do not make fetch() a requirement for the iOS 9 interface. |
| Custom URL schemes | Available on iOS | Can launch a companion app with a small, validated request payload; not a continuous transport. |
| Universal Links | Introduced with iOS 9 | Can route supported HTTPS links into a companion app, if the app and associated-domain configuration exist. |

### Sources

- WebUSB browser support: https://caniuse.com/webusb
- Web Bluetooth browser support: https://caniuse.com/web-bluetooth
- Web Serial browser support: https://caniuse.com/web-serial
- Web NFC browser support: https://caniuse.com/webnfc
- WebSocket browser support: https://caniuse.com/websockets
- W3Schools navigator.userAgent: https://www.w3schools.com/jsref/prop_nav_useragent.asp
- W3Schools XMLHttpRequest: https://www.w3schools.com/Js/js_ajax_http.asp
- W3Schools Web API overview: https://www.w3schools.com/html/html5_api_whatis.asp
- Fetch browser support: https://caniuse.com/fetch
- Apple WebKit XMLHttpRequest reference: https://developer.apple.com/library/archive/documentation/AppleApplications/Conceptual/SafariJSProgTopics/XHR.html
- Apple custom URL schemes: https://developer.apple.com/documentation/xcode/defining-a-custom-url-scheme-for-your-app
- Apple Universal Links: https://developer.apple.com/documentation/xcode/allowing-apps-and-websites-to-link-to-your-content

## Two viable communication topologies

### A. Desktop browser → local host bridge → iPhone over Lightning

This is the closest analogue to a desktop browser installer.

1. The user connects the iPhone to a supported host computer.
2. A small local helper detects the device and performs pairing/lockdown checks.
3. The website connects to the helper over a loopback API.
4. The helper talks to the phone through usbmuxd and libimobiledevice for normal-mode services.
5. The helper sends a narrow JSON result stream back to the browser using XHR or WebSocket.

For DFU and recovery work, use the appropriate low-level USB stack, such as libirecovery and idevicerestore; do not treat recovery/DFU as an ordinary usbmuxd service session. idevicerestore supports firmware restoration and custom-firmware operations, and its upstream documentation explicitly warns that restore operations can irreversibly destroy user data.

Sources:
- usbmuxd: https://github.com/libimobiledevice/usbmuxd
- idevicerestore: https://github.com/libimobiledevice/idevicerestore
- libirecovery: https://github.com/libimobiledevice/libirecovery

**Important origin constraint:** Do not assume a page loaded from the public HTTPS GitHub Pages origin can freely call an arbitrary local HTTP helper. Cross-origin policy, mixed-content restrictions, local-network protections, and browser-specific behavior need explicit testing. The robust first implementation should have the desktop helper serve the UI and API from one loopback origin, or use a separately authenticated local secure origin.

### B. Safari on the jailbroken iPhone → on-device local service

This path is relevant when the iPhone itself is the browser and the target device.

1. A jailbreak-installed, unprivileged or narrowly privileged daemon listens on loopback only.
2. It provides a small REST API and/or WebSocket event channel.
3. Safari loads a local device UI from the same loopback origin.
4. XHR performs status and configuration operations; WebSocket supplies events and progress.
5. A privileged worker performs only explicitly allowed actions.

Do not expose a root daemon on all network interfaces. The UI must not become a remote root shell.

### App-launch fallback

A companion iOS app can register a custom URL scheme, or use Universal Links where the iOS 9 app/domain association is configured. Use those only to launch the app and pass a small, schema-validated command/context payload. They are not substitutes for a live bidirectional USB link.

## Recommended architecture

~~~text
Desktop browser (modern Chromium or Safari)
              |
              | XHR / WebSocket (same-origin loopback API)
              v
        iPear Host Bridge
              |
       +------+------+
       |             |
    usbmuxd       libirecovery
       |             |
 libimobiledevice  DFU / Recovery USB
       |             |
       +------ iPhone 4S ------+

Optional on-device path:
Safari UI -> loopback device API -> restricted iOS daemon
~~~

The website should be the presentation and workflow layer. The host bridge or the on-device daemon should own the device transport and enforce permissions. Do not put USB or jailbreak privileges in website JavaScript.

## Proposed API boundary

Start with read-only RPC methods:

- GET /api/v1/status — bridge health and protocol version.
- GET /api/v1/devices — connected device summaries; avoid exposing serials/UDIDs unless requested.
- POST /api/v1/devices/{id}/pair — user-confirmed pairing with the native host/device pairing mechanism.
- GET /api/v1/devices/{id}/info — limited, non-secret device information.
- GET /api/v1/devices/{id}/events — WebSocket status/progress stream.

Potential later operations (backup, package metadata, logs, recovery, restore) must be separate permissioned capabilities. Firmware restore, erase, boot-chain changes, and other destructive operations must require a distinct confirmation step that names the exact target device and clearly explains the data-loss risk.

## Security requirements before any control feature ships

- Bind the first bridge to loopback only; never listen to 0.0.0.0 by default.
- Require explicit user pairing and a short-lived, high-entropy session token.
- Validate the browser origin and use a strict allowlist; do not enable wildcard CORS.
- Validate all request schemas, device identifiers, and command arguments.
- Use an allowlist of typed operations; never accept arbitrary shell commands or arbitrary executable paths from the page.
- Separate read-only inspection from writes and destructive actions.
- Require explicit user confirmation immediately before sensitive operations.
- Keep pairing records and secrets out of the web root, Git history, logs, and URLs.
- Record operation outcome and target device without logging secret material.
- Test disconnection, timeout, stale tokens, malformed messages, duplicate requests, and reconnect behavior.

## Progress checklist

| Workstream | Status | Evidence / next step |
|---|---|---|
| Static website | Done | GitHub Pages build and deployment succeeded. |
| Legacy browser baseline | Researched | Use XHR/WebSocket; avoid WebUSB, Web Bluetooth, Web Serial, Web NFC, and Fetch. |
| Browser feature detection | Implemented | device.html/device.js show user-agent, iOS-version, display and API capability hints locally. This is not hardware attestation. |
| Browser installer UI | Implemented | `/install/` includes browser preflight, target/release panels and gated install steps. No USB session or flash action is active. |
| Host bridge | Not started | Create a separate host-side service for Fedora/Linux and macOS. |
| Normal-mode USB discovery | Not started | Integrate usbmuxd/libimobiledevice, then validate with the actual iPhone 4S. |
| Recovery/DFU transport | Not started | Separate libirecovery/idevicerestore adapter and explicit safety gates. |
| On-device jailbreak daemon | Not started | Define a loopback-only service and privilege boundary. |
| Pairing/authentication | Not started | Design short-lived sessions and explicit trust confirmation. |
| XHR firmware status read | Implemented | device.js loads firmware/manifest.json from the same origin. No device RPC yet. |
| WebSocket device event protocol | Not started | Add only after the authenticated host bridge exists. |
| Hardware integration tests | Not started | Test normal, paired, unpaired, recovery, and DFU states on the target phone. |

## Recommended milestone order

1. **M0 — Browser capability panel:** report browser/API support, display instructions, and never claim the phone is connected merely because the page loaded.
2. **M1 — Host bridge proof of concept:** implement a read-only local bridge with device discovery and basic device information.
3. **M2 — Browser bridge transport:** add XHR commands and WebSocket events with origin checks and short-lived authentication.
4. **M3 — iPhone 4S validation:** test normal-mode USB and pairing on the actual target hardware.
5. **M4 — Recovery workflows:** add a separate low-level transport adapter and guarded restore/recovery workflows.
6. **M5 — Optional on-device daemon:** implement the jailbreak-only loopback service if Safari-on-device controls are still required.

## Bottom line

Browser-side device hints and firmware status display are implemented, but **actual browser-to-device intercommunication remains unimplemented**. The page cannot prove ProductType=iPhone4,1, see a USB-connected handset, pair with it, or install firmware. The next practical milestone remains a read-only desktop host bridge using usbmuxd/libimobiledevice, surfaced to the website using authenticated XHR/WebSocket. Direct WebUSB/Web Bluetooth/Web Serial integration in iPhone 4S Safari is not a viable route.
