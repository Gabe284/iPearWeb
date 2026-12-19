(function () {
"use strict";
var manifest = null;
var hostState = {isDesktop:false,secure:false,webusb:false};
var releaseReady = false;
var deviceReady = false;
function byId(id) { return document.getElementById(id); }
function setText(id,value) { var el=byId(id); if (el) { el.textContent=value; } }
function setClass(id,value) { var el=byId(id); if (el) { el.className=value; } }
function announce(value) { setText("live-status",value); }
function setStep(id,label,state) { setText(id,label); setClass(id,"step-status "+state); }
function inspectBrowser() {
 var nav=window.navigator||{}, ua=nav.userAgent||"";
 var isIOS=/iPhone|iPad|iPod/i.test(ua);
 var isDesktop=/Windows NT|Macintosh|Mac OS X|X11|Linux/i.test(ua)&&!isIOS;
 var secure=window.location.protocol==="https:"||window.location.hostname==="localhost"||window.location.hostname==="127.0.0.1";
 var webusb=!!nav.usb;
 hostState={isDesktop:isDesktop,secure:secure,webusb:webusb};
 var browserReady=isDesktop&&secure&&webusb;
 if (isIOS) {
  setStep("browser-step-status","Use a computer","status-locked");
  setText("browser-detail","This is an iPhone/iPad browser. Use a separate desktop computer for USB installation.");
 } else if (browserReady) {
  setStep("browser-step-status","Browser API available","status-ready");
  setText("browser-detail","Desktop browser, HTTPS and WebUSB API detected. The iPhone 4S DFU/recovery USB protocol still requires validation.");
 } else if (!isDesktop) {
  setStep("browser-step-status","Desktop required","status-pending");
  setText("browser-detail","Open this page on a desktop or laptop browser.");
 } else if (!secure) {
  setStep("browser-step-status","HTTPS required","status-pending");
  setText("browser-detail","WebUSB requires a secure context. Use the official HTTPS website.");
 } else {
  setStep("browser-step-status","WebUSB unavailable","status-pending");
  setText("browser-detail","This browser does not expose WebUSB. Use a supported desktop Chromium-based browser or a future native host bridge.");
 }
 setClass("browser-detail","step-detail"+(browserReady?" ready":""));
}
function setValidation(id,pass) {
 var el=byId(id); if (!el) { return; }
 el.textContent=pass?"Passed":"Pending";
 el.className=pass?"pass":"";
}
function renderManifest(data) {
 var target=data.target||{},ipsw=data.custom_ipsw||{},kernel=data.custom_kernel||{},gates=ipsw.validation||{},install=data.installation||{};
 var kernelHash=/^[a-f0-9]{64}$/i.test(kernel.sha256||"");
 var ipswHash=/^[a-f0-9]{64}$/i.test(ipsw.sha256||"");
 var assetUrl=/^https:\/\//i.test(ipsw.asset_url||"");
 var targetMatch=target.product_type==="iPhone4,1"&&ipsw.product_type==="iPhone4,1";
 var kernelReady=kernel.status==="built"&&kernelHash;
 var packaged=!!gates.packaged&&!!ipswHash&&assetUrl;
 var structure=!!gates.structurally_validated;
 var restore=!!gates.restore_path_validated;
 var boot=!!gates.boot_validated;
 releaseReady=install.enabled===true&&targetMatch&&kernelReady&&packaged&&structure&&restore&&boot;
 manifest=data;
 setText("release-title","iPear for "+(target.device_name||"iPhone 4S"));
 setText("release-state",releaseReady?"VALIDATED RELEASE":"DEVELOPMENT");
 setText("release-summary",install.message||"No validated custom IPSW is available.");
 setText("firmware-version",ipsw.version||"Development");
 setText("firmware-meta",ipsw.build?"Build "+ipsw.build:"No custom release published");
 setValidation("check-kernel",kernelReady);
 setValidation("check-package",packaged);
 setValidation("check-structure",structure);
 setValidation("check-restore",restore);
 setValidation("check-boot",boot);
 if (releaseReady) {
  setStep("firmware-step-status","Release validated","status-ready");
  setText("firmware-detail","The published release passes its manifest gates. Exact hardware identity and a tested transport are still required.");
 } else {
  setStep("firmware-step-status","Release unavailable","status-pending");
  setText("firmware-detail","No validated iPhone4,1 custom IPSW is published. The stock 13G37 IPSW is reference firmware, not an iPear custom release.");
 }
 updateInstallGate();
}
function loadManifest() {
 if (typeof window.XMLHttpRequest!=="function") {
  setText("release-summary","This browser cannot load the firmware manifest. Installation remains locked.");
  announce("XMLHttpRequest unavailable; release status cannot be checked.");
  return;
 }
 var xhr=new XMLHttpRequest();
 xhr.onreadystatechange=function() {
  if (xhr.readyState!==4) { return; }
  if (xhr.status<200||xhr.status>=300) {
   setText("release-summary","Firmware status could not be loaded. Installation remains locked.");
   announce("Unable to load firmware release manifest.");
   return;
  }
  try { renderManifest(JSON.parse(xhr.responseText)); announce("Browser checked. Firmware release status loaded."); }
  catch(error) { setText("release-summary","The firmware manifest is invalid. Installation remains locked."); announce("Firmware manifest is invalid."); }
 };
 xhr.open("GET","../firmware/manifest.json",true);
 xhr.send(null);
}
function updateConnectionGate() {
 deviceReady=false;
 setStep("device-step-status","Host bridge pending","status-pending");
 setText("device-detail","The iPear USB host bridge is not implemented. No connected device can be verified yet.");
 setText("identity-value","Not verified");
}
function updateInstallGate() {
 var browserReady=hostState.isDesktop&&hostState.secure&&hostState.webusb;
 var checks=[browserReady,deviceReady,releaseReady,false];
 var count=0;
 var i;
 for (i=0;i<checks.length;i++) { if (checks[i]) { count++; } }
 setText("step-counter",count+" / 4 checks complete");
 setStep("install-step-status","Locked","status-locked");
 setText("install-action","Installation unavailable — validated firmware and verified USB transport are required.");
 setText("install-reason","No firmware will be downloaded or written to the device while the kernel, custom IPSW or host transport is unvalidated.");
}
function refresh() {
 inspectBrowser();
 updateConnectionGate();
 updateInstallGate();
 loadManifest();
}
function initialize() {
 refresh();
 var button=byId("recheck-button");
 if (button) { button.onclick=function() { refresh(); announce("Browser and release checks refreshed."); }; }
}
if (document.readyState==="loading") { document.addEventListener("DOMContentLoaded",initialize,false); }
else { initialize(); }
}());