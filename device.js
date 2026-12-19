(function () {
"use strict";
function byId(id) { return document.getElementById(id); }
function setText(id, value) { var node = byId(id); if (node) { node.textContent = value; } }
function setState(id, label, type) {
 var node = byId(id);
 if (node) { node.textContent = label; node.className = "state " + type; }
}
function detectBrowserDevice() {
 var ua = (window.navigator && window.navigator.userAgent) || "";
 var isIPhone = /iPhone/i.test(ua), isIPad = /iPad/i.test(ua), isIPod = /iPod/i.test(ua);
 var match = ua.match(/(?:CPU(?: iPhone)? OS|iPhone OS) (\d+)[._](\d+)(?:[._](\d+))?/i);
 var os = match ? match[1]+"."+match[2]+(match[3] ? "."+match[3] : "") : "Not identified";
 var scr = window.screen || {}, width = Number(scr.width)||0, height=Number(scr.height)||0;
 var ratio = Number(window.devicePixelRatio)||1, shortSide=Math.min(width,height), longSide=Math.max(width,height);
 var family = isIPhone ? "Apple iPhone" : (isIPad ? "Apple iPad" : (isIPod ? "Apple iPod touch" : (/Android/i.test(ua) ? "Android device" : "Desktop / other browser")));
 var model = "Exact model cannot be established from browser data.";
 if (isIPhone && shortSide===320 && longSide===480 && ratio>=1.9 && ratio<=2.1) {
  model = "3.5-inch Retina class; iPhone 4 and 4S cannot be distinguished by screen size.";
 }
 setText("device-family",family);
 setText("device-os",(isIPhone||isIPad||isIPod) ? (os==="Not identified" ? "iOS version not parsed" : "iOS "+os) : (os==="Not identified" ? "Not identified" : os));
 setText("device-display",width&&height ? width+" × "+height+" CSS px · "+ratio+"×" : "Not exposed");
 setText("device-model",model);
 setText("device-hardware","Not verified — USB host bridge required");
 setState("browser-state",isIPhone ? "iPhone detected" : (isIPad ? "iPad detected" : "Browser report"),isIPhone ? "state-success" : "state-neutral");
}
function addCapability(label, supported) {
 var list=byId("capability-list");
 if (!list) { return; }
 var li=document.createElement("li"), name=document.createElement("span"), value=document.createElement("span");
 name.textContent=label; value.className="capability-result"+(supported ? "" : " no");
 value.textContent=supported ? "Available" : "Unavailable";
 li.appendChild(name); li.appendChild(value); list.appendChild(li);
}
function detectCapabilities() {
 var nav=window.navigator||{}, list=byId("capability-list");
 if (list) { while (list.firstChild) { list.removeChild(list.firstChild); } }
 addCapability("XMLHttpRequest",typeof window.XMLHttpRequest==="function");
 addCapability("WebSocket",typeof window.WebSocket==="function");
 addCapability("WebUSB",!!nav.usb);
 addCapability("Web Bluetooth",!!nav.bluetooth);
 addCapability("Web Serial",!!nav.serial);
 addCapability("Fetch API",typeof window.fetch==="function");
}
function loadFirmwareManifest() {
 if (typeof window.XMLHttpRequest!=="function") {
  setState("firmware-state","Status unavailable","state-error");
  setText("firmware-explanation","This browser cannot load the firmware manifest.");
  return;
 }
 var xhr=new XMLHttpRequest();
 xhr.onreadystatechange=function() {
  var data;
  if (xhr.readyState!==4) { return; }
  if (xhr.status<200||xhr.status>=300) {
   setState("firmware-state","Status unavailable","state-error");
   setText("firmware-explanation","Firmware status could not be loaded. Refresh the page or check the deployment.");
   return;
  }
  try { data=JSON.parse(xhr.responseText); }
  catch (error) {
   setState("firmware-state","Invalid manifest","state-error");
   setText("firmware-explanation","The firmware status manifest is invalid.");
   return;
  }
  if (data.stock_reference) { setText("stock-reference",data.stock_reference.ios_version+" · "+data.stock_reference.build); }
  if (data.custom_kernel) { setText("custom-kernel-status",data.custom_kernel.status_label); }
  if (data.custom_ipsw) { setText("custom-ipsw-status",data.custom_ipsw.status_label); }
  if (data.installation) {
   setText("install-eligibility",data.installation.status_label);
   setText("firmware-explanation",data.installation.message);
   setState("firmware-state",data.installation.enabled ? "Install ready" : "In development",data.installation.enabled ? "state-success" : "state-warning");
  }
 };
 xhr.open("GET","firmware/manifest.json",true);
 xhr.send(null);
}
function refresh() { detectBrowserDevice(); detectCapabilities(); loadFirmwareManifest(); }
if (document.readyState==="loading") {
 document.addEventListener("DOMContentLoaded",function() {
  refresh();
  var button=byId("refresh-device");
  if (button) { button.onclick=refresh; }
 },false);
} else { refresh(); }
}());