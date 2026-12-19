(function () {
"use strict";
var manifest = null;
var hostState = {};
function byId(id) { return document.getElementById(id); }
function setText(id, value) { var el = byId(id); if (el) { el.textContent = value; } }
function setClass(id, value) { var el = byId(id); if (el) { el.className = value; } }
function announce(message) { setText("live-status", message); }
function inspectBrowser() {
 var nav = window.navigator || {};
 var ua = nav.userAgent || "";
 var isIOS = /iPhone|iPad|iPod/i.test(ua);
 var isDesktop = /Windows NT|Macintosh|Mac OS X|X11|Linux/i.test(ua) && !isIOS;
 var webusb = !!nav.usb;
 var secure = window.location.protocol === "https:" || window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
 var supported = webusb && secure;
 hostState = {isIOS:isIOS,isDesktop:isDesktop,webusb:webusb,secure:secure,supported:supported};
 if (isIOS) {
  setText("browser-step-status","Use a computer"); setClass("browser-step-status","step-status status-locked");
  setText("browser-detail","This appears to be an iPhone/iPad browser. Use a separate computer to install firmware over USB. The iPhone cannot host its own flashing session.");
  setClass("browser-detail","step-detail");
 } else if (!isDesktop) {
  setText("browser-step-status","Host uncertain"); setClass("browser-step-status","step-status status-pending");
  setText("browser-detail","A desktop host could not be confidently identified. Continue only from a computer with a direct USB connection.");
  setClass("browser-detail","step-detail");
 } else if (supported) {
  setText("browser-step-status","WebUSB available"); setClass("browser-step-status","step-status status-ready");
  setText("browser-detail","Desktop browser and HTTPS detected. WebUSB is available, but the iPhone 4S DFU/recovery protocol has not yet been validated in this browser.");
  setClass("browser-detail","step-detail ready");
 } else if (!secure) {
  setText("browser-step-status","HTTPS required"); setClass("browser-step-status","step-status status-pending");
  setText("browser-detail","USB browser APIs require a secure context. Open the official HTTPS installer URL.");
  setClass("browser-detail","step-detail");
 } else {
  setText("browser-step-status","WebUSB unavailable"); setClass("browser-step-status","step-status status-pending");
  setText("browser-detail","This browser does not expose WebUSB. Use a supported desktop Chromium browser or a future native host bridge.");
  setClass("browser-detail","step-detail");
 }
}
function setValidation(id, pass) {
 var el = byId(id); if (!el) { return; }
 el.textContent = pass ? "Passed" : "Pending"; el.className = pass ? "pass" : "";
}
function renderManifest(data) {
 manifest = data;
 var target = data.target || {}, ipsw = data.custom_ipsw || {}, kernel = data.custom_kernel || {}, gates = ipsw.validation || {};
 var ready = data.installation && data.installation.enabled === true;
 setText("release-channel",String(data.channel || "stable").toUpperCase()+" CHANNEL");
 setText("release-state",ready ? "RELEASE GATED" : "IN DEVELOPMENT");
 setText("release-title","iPear for "+(target.device_name || "iPhone 4S"));
 setText("release-summary",(data.installation && data.installation.message) || "No validated firmware release is available.");
 setText("firmware-version",ipsw.version || "—");
 setText("firmware-meta",ipsw.build ? "Build "+ipsw.build : "No custom release published");
 setValidation("check-kernel",kernel.status === "built" && !!kernel.sha256);
 setValidation("check-package",!!gates.packaged);
 setValidation("check-structure",!!gates.structurally_validated);
 setValidation("check-restore",!!gates.restore_path_validated);
 setValidation("check-boot",!!gates.boot_validated);
 setText("firmware-step-status",ready ? "Release metadata found" : "Release unavailable");
 setClass("firmware-step-status","step-status "+(ready ? "status-ready" : "status-pending"));
 setText("firmware-detail",ready ? "Release metadata loaded. Device identity and transport validation are still required." : "No validated iPhone4,1 custom IPSW is currently available. The stock 13G37 restore image is reference firmware, not an iPear custom release.");
 if (ready && ipsw.product_type && ipsw.product_type !== "iPhone4,1") {
  setText("firmware-step-status","Target mismatch"); setClass("firmware-step-status","step-status status-locked");
 }
 updateInstallGate();
}
function loadManifest() {
 if (typeof window.XMLHttpRequest !== "function") {
  setText("release-summary","This browser cannot load the firmware release manifest. Installation remains locked."); return;
 }
 var xhr = new XMLHttpRequest();
 xhr.onreadystatechange = function () {
  if (xhr.readyState !== 4) { return; }
  if (xhr.status < 200 || xhr.status >= 300) {
   setText("release-summary","The firmware status service could not be reached. Installation remains locked."); announce("Unable to load firmware release status."); return;
  }
  try { renderManifest(JSON.parse(xhr.responseText)); announce("Browser checked. Firmware release manifest loaded. No iPhone has been connected."); }
  catch (error) { setText("release-summary","The firmware release manifest is invalid. Installation remains locked."); announce("Firmware manifest could not be parsed."); }
 };
 xhr.open("GET","../firmware/manifest.json",true); xhr.send(null);
}
function updateConnectionGate() {
 setText("device-step-status","Not connected"); setClass("device-step-status","step-status status-pending");
 setText("device-detail","USB device detection is not implemented yet. WebUSB API availability is not proof that an iPhone 4S can be opened.");
 setClass("device-detail","step-detail"); setText("identity-value","Not verified");
 var button = byId("connect-device"); if (button) { button.disabled = true; button.textContent = "USB connection adapter pending"; }
}
function updateInstallGate() {
 var releaseReady = manifest && manifest.installation && manifest.installation.enabled === true;
 var transportReady = false;
 var enabled = !!(releaseReady && transportReady && hostState.supported);
 var button = byId("install-button");
 if (button) { button.disabled = !enabled; button.textContent = enabled ? "Install verified firmware" : "Installation not available yet"; }
 setText("install-step-status",enabled ? "Ready" : "Locked");
 setClass("install-step-status","step-status "+(enabled ? "status-ready" : "status-locked"));
 setText("install-reason",enabled ? "The installer is ready for the confirmed device and release." : "Installation is locked until a validated custom IPSW and a verified iPhone 4S connection are available.");
 setText("step-counter",enabled ? "4 / 4 ready" : "0 / 4 ready");
}
function initialize() {
 inspectBrowser(); updateConnectionGate(); loadManifest(); updateInstallGate();
 var refresh = byId("recheck-button");
 if (refresh) { refresh.onclick = function () { inspectBrowser(); updateConnectionGate(); updateInstallGate(); loadManifest(); announce("Browser and firmware checks refreshed."); }; }
}
if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded",initialize,false); } else { initialize(); }
}());