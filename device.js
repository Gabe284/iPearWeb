(function () {
"use strict";
function byId(id) { return document.getElementById(id); }
function setText(id, value) {
  var node = byId(id);
  if (node) { node.textContent = value; }
}
function detectBrowserDevice() {
  var nav = window.navigator || {};
  var ua = nav.userAgent || "";
  var isIPhone = /iPhone/i.test(ua);
  var isIPad = /iPad/i.test(ua);
  var isIPod = /iPod/i.test(ua);
  var osMatch = ua.match(/(?:CPU(?: iPhone)? OS|iPhone OS) (\d+)[._](\d+)(?:[._](\d+))?/i);
  var osVersion = osMatch ? osMatch[1] + "." + osMatch[2] + (osMatch[3] ? "." + osMatch[3] : "") : "Not identified";
  var scr = window.screen || {};
  var width = Number(scr.width) || 0;
  var height = Number(scr.height) || 0;
  var ratio = Number(window.devicePixelRatio) || 1;
  var shortSide = Math.min(width, height);
  var longSide = Math.max(width, height);
  var display = width && height ? width + " × " + height + " CSS px (" + Math.round(ratio * 100) / 100 + "× pixel ratio)" : "Not exposed";
  var family = "Device family not identified";
  var model = "The browser does not expose a verified hardware model.";
  var state = "Unknown browser device";
  if (isIPhone) {
    family = "Apple iPhone";
    state = "iPhone browser detected";
    if (shortSide === 320 && longSide === 480 && ratio >= 1.9 && ratio <= 2.1) {
      model = "Display matches the 3.5-inch Retina iPhone 4 / 4S family. This cannot distinguish iPhone4,1 from iPhone3,1.";
    }
    setText("device-os", osVersion === "Not identified" ? "iOS (version not parsed)" : "iOS " + osVersion);
  } else if (isIPad) {
    family = "Apple iPad";
    state = "iPad browser detected";
    setText("device-os", osVersion === "Not identified" ? "iOS (version not parsed)" : "iOS " + osVersion);
  } else if (isIPod) {
    family = "Apple iPod touch";
    state = "iPod touch browser detected";
    setText("device-os", osVersion === "Not identified" ? "iOS (version not parsed)" : "iOS " + osVersion);
  } else {
    setText("device-os", /Android/i.test(ua) ? "Android (browser report)" : (/Windows/i.test(ua) ? "Windows (browser report)" : (/Macintosh|Mac OS X/i.test(ua) ? "macOS (browser report)" : "Not identified")));
    if (/Android/i.test(ua)) { family = "Android device"; }
    else if (/Windows|Macintosh|Mac OS X|Linux/i.test(ua)) { family = "Desktop or laptop browser"; }
  }
  setText("device-family", family);
  setText("device-display", display);
  setText("device-model", model);
  setText("device-hardware", "Not verified — requires USB host bridge to read ProductType and board identity");
  var stateNode = byId("browser-state");
  if (stateNode) {
    stateNode.textContent = state;
    stateNode.className = "state " + (isIPhone ? "state-success" : "state-neutral");
  }
}
function addCapability(label, supported) {
  var list = byId("capability-list");
  if (!list) { return; }
  var item = document.createElement("li");
  var name = document.createElement("span");
  var result = document.createElement("span");
  name.textContent = label;
  result.className = "capability-result" + (supported ? "" : " no");
  result.textContent = supported ? "Available" : "Unavailable";
  item.appendChild(name);
  item.appendChild(result);
  list.appendChild(item);
}
function detectCapabilities() {
  var nav = window.navigator || {};
  var list = byId("capability-list");
  if (list) { while (list.firstChild) { list.removeChild(list.firstChild); } }
  addCapability("XMLHttpRequest", typeof window.XMLHttpRequest === "function");
  addCapability("WebSocket", typeof window.WebSocket === "function");
  addCapability("WebUSB", !!nav.usb);
  addCapability("Web Bluetooth", !!nav.bluetooth);
  addCapability("Web Serial", !!nav.serial);
  addCapability("Fetch API", typeof window.fetch === "function");
  addCapability("USB host bridge", false);
}
function loadFirmwareManifest() {
  var xhr;
  if (typeof window.XMLHttpRequest !== "function") {
    setText("firmware-explanation", "This browser cannot load the firmware status manifest. No installation is available.");
    return;
  }
  xhr = new XMLHttpRequest();
  xhr.onreadystatechange = function () {
    var data;
    if (xhr.readyState !== 4) { return; }
    if (xhr.status < 200 || xhr.status >= 300) {
      setText("firmware-explanation", "Firmware status could not be loaded. Installation remains disabled.");
      return;
    }
    try { data = JSON.parse(xhr.responseText); }
    catch (error) {
      setText("firmware-explanation", "The firmware status manifest is invalid. Installation remains disabled.");
      return;
    }
    if (data.stock_reference) {
      setText("stock-reference", data.stock_reference.ios_version + " · " + data.stock_reference.build);
    }
    if (data.custom_kernel) { setText("custom-kernel-status", data.custom_kernel.status_label); }
    if (data.custom_ipsw) { setText("custom-ipsw-status", data.custom_ipsw.status_label); }
    if (data.installation) {
      setText("install-eligibility", data.installation.status_label);
      setText("firmware-explanation", data.installation.message);
    }
  };
  xhr.open("GET", "firmware/manifest.json", true);
  xhr.send(null);
}
function initialize() {
  detectBrowserDevice();
  detectCapabilities();
  loadFirmwareManifest();
  var refresh = byId("refresh-device");
  if (refresh) {
    refresh.onclick = function () {
      detectBrowserDevice();
      detectCapabilities();
      loadFirmwareManifest();
    };
  }
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize, false);
} else { initialize(); }
}());