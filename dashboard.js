(function () {
"use strict";
function byId(id) { return document.getElementById(id); }
function setText(id, value) { var el = byId(id); if (el) { el.textContent = value; } }
function setStatus(id, value, ready) {
 var el = byId(id);
 if (!el) { return; }
 el.textContent = value;
 el.className = "status-value" + (ready ? " ready" : "");
}
function loadStatus() {
 if (typeof window.XMLHttpRequest !== "function") {
  setText("manifest-state","Status unavailable");
  setText("release-status","This browser cannot load the firmware status manifest.");
  return;
 }
 var xhr = new XMLHttpRequest();
 xhr.onreadystatechange = function () {
  var data, kernel, ipsw, gates, installation, allValidation;
  if (xhr.readyState !== 4) { return; }
  if (xhr.status < 200 || xhr.status >= 300) {
   setText("manifest-state","Status unavailable");
   setText("release-status","Firmware status could not be loaded. Check the release manifest.");
   return;
  }
  try { data = JSON.parse(xhr.responseText); }
  catch (error) {
   setText("manifest-state","Invalid manifest");
   setText("release-status","The firmware status manifest could not be read.");
   return;
  }
  kernel = data.custom_kernel || {};
  ipsw = data.custom_ipsw || {};
  gates = ipsw.validation || {};
  installation = data.installation || {};
  allValidation = !!(gates.packaged && gates.structurally_validated && gates.restore_path_validated && gates.boot_validated);
  setText("channel-state",String(data.channel || "development").toUpperCase());
  byId("channel-state").className = "state " + (installation.enabled === true ? "state-ready" : "state-development");
  setText("release-name","iPear for " + ((data.target && data.target.device_name) || "iPhone 4S"));
  setText("release-status",installation.message || "No validated firmware release is published.");
  if (data.stock_reference) {
   setText("base-firmware",data.stock_reference.ios_version + " · " + data.stock_reference.build);
  }
  setText("ipsw-status",ipsw.status_label || "Not available");
  setStatus("kernel-status",kernel.status_label || "Unknown",kernel.status === "built" && !!kernel.sha256);
  setStatus("package-status",ipsw.status_label || "Unknown",!!gates.packaged);
  setStatus("validation-status",allValidation ? "Passed" : "Pending",allValidation);
  setStatus("installer-status",installation.enabled === true ? "Ready" : "Preflight only",installation.enabled === true);
  setText("manifest-state","Release status loaded");
 };
 xhr.open("GET","firmware/manifest.json",true);
 xhr.send(null);
}
if (document.readyState === "loading") {
 document.addEventListener("DOMContentLoaded",loadStatus,false);
} else { loadStatus(); }
}());