# iPear browser installer

**Route:** /install/  
**Target:** iPhone4,1 / N94AP / Apple A5 / ARMv7.  
**Status:** installer interface and preflight UI implemented; USB transport and firmware installation are not yet implemented.

## User experience

The browser installer is the primary website experience. It presents release status first, then walks through four stages: prepare the host computer, connect the iPhone, verify exact device identity and release, and install with visible progress.

The interface uses truthful, fail-closed states. It never reports a connected device or running install without a real transport response.

## Browser host versus target phone

The iPhone 4S is the target device, not the computer hosting its own installation session. Safari on iOS does not expose WebUSB. Run the browser installer on a separate computer.

The WebUSB API is available only in secure contexts and is not supported by Safari. Even where a desktop browser exposes WebUSB, this alone does not prove compatibility with the Apple iPhone 4S DFU/recovery USB descriptors or protocol.

Current implementation:
- Detects HTTPS and navigator.usb presence.
- Identifies likely iOS browser hosts and advises using a computer.
- Does not call navigator.usb.requestDevice().
- Does not claim an iPhone is connected.
- Does not expose download or flash actions while no validated release exists.

## Firmware source and current availability

The engineering source is the private repository https://github.com/Gabe284/iphone4skernel. It currently identifies iPhone4,1 / N94AP / S5L8940X / ARMv7 as the target, but its target manifest is REFERENCE_ONLY. Its README states that no replacement A5 kernel has been built and no custom IPSW has been assembled or validated.

The Apple 13G37 IPSW in the source repo is pinned as a stock reference input, not as an iPear release. The firmware inventory workflow is read-only.

The public site reads ../firmware/manifest.json. It may expose non-secret release status, target metadata, provenance and checksums once there is a genuine release. It must not contain private repository credentials, Apple firmware decryption material, private artifact URLs or copies of proprietary firmware payloads.

## Required engineering work before actual flashing

1. Validate the iPhone4,1 DFU/recovery interface from a desktop browser using a real iPhone 4S; confirm USB descriptors, claimable interfaces, transfer control and reconnect behavior. WebUSB cannot be assumed to work just because the browser exposes the API.
2. If direct WebUSB is unsuitable, create a signed/local host bridge and document its installation, origin authentication, permissions and update process.
3. Produce a custom IPSW for iPhone4,1 with reproducible source commit and build provenance.
4. Publish exact asset size, SHA-256, target product type, board, build and version in the release manifest.
5. Pass archive integrity and component/manifest identity checks.
6. Validate restore workflow using non-destructive preflight before any destructive action.
7. Perform controlled restore and boot validation on physical iPhone4,1 hardware.
8. Require explicit confirmation of the detected device, selected image, data erasure and recovery route.

## Safety behavior

- No user-agent-only model verification.
- Never treat an API-presence check as device discovery.
- No private token in frontend JavaScript.
- No arbitrary shell command endpoint.
- Do not download/install the stock reference IPSW as though it were an iPear build.
- No destructive operation until release, device identity and transport are verified.
- No automated restore in GitHub Actions.


## Frontend and browser references

W3Schools is used as a practical learning/reference source for the browser-side code:
- Navigator userAgent: https://www.w3schools.com/jsref/prop_nav_useragent.asp
- XMLHttpRequest / AJAX: https://www.w3schools.com/js/js_ajax_http.asp

The user-agent string is only a hint: it can change and cannot attest the exact hardware model. The installer therefore treats browser identification separately from USB hardware identity.

For USB API behavior and security constraints, use the WebUSB specification and MDN compatibility documentation:
- MDN WebUSB API: https://developer.mozilla.org/en-US/docs/Web/API/WebUSB_API
- MDN USB interface: https://developer.mozilla.org/en-US/docs/Web/API/USB

The GrapheneOS web installer is a useful UX reference for preparation, device connection, release retrieval, flashing, and post-install validation. Its fastboot/WebUSB transport is specific to supported Pixel devices and is not directly reusable for the iPhone 4S:
- https://grapheneos.org/install/web
