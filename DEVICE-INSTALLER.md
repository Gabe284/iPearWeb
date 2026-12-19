# iPear device identification and firmware installation design

**Status:** identification UI implemented; hardware bridge and firmware installer not implemented.  
**Target:** iPhone4,1 / N94AP / Apple A5 / ARMv7 / iOS 9.3.6 (13G37).

## Device identification layers

### Browser-only identification

The device page reads local browser properties:
- navigator.userAgent and navigator.platform as browser-reported hints.
- screen.width, screen.height and devicePixelRatio to describe the current display.
- Presence of XMLHttpRequest, WebSocket, WebUSB, Web Bluetooth, Web Serial and Fetch.

This can identify an iPhone browser and parse an iOS version, and it can describe a 320×480 CSS-pixel / 2× Retina display class. It cannot reliably distinguish an iPhone 4 from an iPhone 4S, nor prove ProductType=iPhone4,1. User-agent values can be changed and are not hardware attestation.

W3Schools references used for the interface:
- navigator.userAgent: https://www.w3schools.com/jsref/prop_nav_useragent.asp
- XMLHttpRequest: https://www.w3schools.com/Js/js_ajax_http.asp
- Web APIs and feature detection: https://www.w3schools.com/html/html5_api_whatis.asp
- Device information tool: https://www.w3schools.com/tools/tool_device_info.php

W3Schools also advises preferring capability checks over user-agent sniffing for feature support. Device detection therefore reports browser hints separately from the exact hardware identity.

### Host-verified identification

The eventual desktop Host Bridge must obtain the device identity through the host USB stack, not from the website user-agent. In normal mode, use libimobiledevice/usbmuxd information and verify at least:
- ProductType = iPhone4,1
- BoardConfig = n94ap where exposed
- ProductVersion and ProductBuildVersion
- Restore/normal/DFU/recovery mode and the transport's confidence in that mode

For DFU/recovery, the bridge needs the appropriate libirecovery path; do not assume a normal-mode lockdown session is available in DFU.

If identity fields are incomplete or contradictory, fail closed and do not offer a firmware selection.

## Firmware source and release state

The intended engineering source is https://github.com/Gabe284/iphone4skernel. It is a source repository, not a firmware download. The repository's target manifest is currently REFERENCE_ONLY, and its own README/checkpoint state that no replacement kernel or custom IPSW has been produced and validated.

Its stock firmware manifest pins Apple's iPhone4,1 iOS 9.3.6 / 13G37 IPSW as an input for analysis. The firmware-inventory workflow is explicitly read-only and does not assemble a custom IPSW. The custom IPSW plan calls for a separate offline assembly pipeline after a compatible A5 kernel and component set exist.

This public website has a status-only manifest at firmware/manifest.json. It identifies the intended source and exact target, but deliberately contains no download URL or checksum and sets installation enabled=false. The private source repository must not be accessed from browser JavaScript with a personal access token. No credentials, private artifact URLs, stock Apple IPSWs, or extracted proprietary firmware should be embedded in this public website.

## Conditions before enabling installation

A firmware release must include:
1. Exact target identity: iPhone4,1 / N94AP / S5L8940X / ARMv7.
2. Source commit and reproducible build provenance.
3. Custom kernel hash and matching kernelcache/boot packaging metadata.
4. IPSW asset URL and SHA-256 for the exact custom image.
5. Structural validation of archive, manifest identities and component hashes.
6. Restore-path validation through the chosen supported host tool/boot chain.
7. Physical-device boot validation on the iPhone4,1 target.
8. A documented downgrade/recovery path and data-loss warning.

The website must verify the downloaded asset hash in the trusted host helper, re-check the connected device identity immediately before an operation, and require the user to confirm the exact device and image. A browser-side UA match is never enough to enable installation.

### Release distribution contract

The iphone4skernel project should eventually publish a small, non-secret release manifest separately from its source tree. For private builds, use an authenticated host helper or a controlled authenticated download flow. Do not place a GitHub PAT in JavaScript or a public JSON file. The static GitHub Pages frontend cannot securely read a private repository by itself.

## Present capability

- Browser hints and browser feature checks: implemented on device.html.
- Firmware status read from firmware/manifest.json over same-origin XHR: implemented.
- Exact product type / board identity from USB: not implemented.
- Firmware release selection/download: blocked because no validated custom IPSW exists.
- Firmware installation: intentionally disabled.
