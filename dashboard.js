(function () {
"use strict";
function byId(id) { return document.getElementById(id); }
function setText(id,value) { var el=byId(id); if (el) { el.textContent=value; } }
function setStatus(id,value,ready) {
 var el=byId(id);
 if (el) { el.textContent=value; el.className="status-value"+(ready?" ready":""); }
}
function isSha256(value) { return /^[a-f0-9]{64}$/i.test(value||""); }
function isValidRelease(data) {
 var target=data.target||{}, kernel=data.custom_kernel||{}, ipsw=data.custom_ipsw||{}, gates=ipsw.validation||{}, install=data.installation||{};
 return install.enabled===true &&
  target.product_type==="iPhone4,1" &&
  ipsw.product_type==="iPhone4,1" &&
  kernel.status==="built" && isSha256(kernel.sha256) &&
  isSha256(ipsw.sha256) && /^https:\/\//i.test(ipsw.asset_url||"") &&
  gates.packaged===true && gates.structurally_validated===true &&
  gates.restore_path_validated===true && gates.boot_validated===true;
}
function loadStatus() {
 if (typeof window.XMLHttpRequest!=="function") {
  setText("manifest-state","Status unavailable");
  setText("release-status","This browser cannot load the firmware status manifest.");
  return;
 }
 var xhr=new XMLHttpRequest();
 xhr.onreadystatechange=function() {
  var data,kernel,ipsw,gates,installer,releaseReady,validationReady,bridgeReady;
  if (xhr.readyState!==4) { return; }
  if (xhr.status<200||xhr.status>=300) {
   setText("manifest-state","Status unavailable");
   setText("release-status","Firmware status could not be loaded. Check the release manifest.");
   return;
  }
  try { data=JSON.parse(xhr.responseText); }
  catch(error) {
   setText("manifest-state","Invalid manifest");
   setText("release-status","The firmware status manifest could not be read.");
   return;
  }
  kernel=data.custom_kernel||{};
  ipsw=data.custom_ipsw||{};
  gates=ipsw.validation||{};
  installer=data.installer||{};
  releaseReady=isValidRelease(data);
  validationReady=!!(gates.packaged&&gates.structurally_validated&&gates.restore_path_validated&&gates.boot_validated);
  bridgeReady=!!(installer.host_bridge&&installer.host_bridge.implemented===true);
  setText("channel-state",releaseReady?"VALIDATED RELEASE":String(data.channel||"development").toUpperCase());
  byId("channel-state").className="state "+(releaseReady?"state-ready":"state-development");
  setText("release-name","iPear for "+((data.target&&data.target.device_name)||"iPhone 4S"));
  setText("release-status",(data.installation&&data.installation.message)||"No validated firmware release is published.");
  if (data.stock_reference) { setText("base-firmware",data.stock_reference.ios_version+" · "+data.stock_reference.build); }
  setText("ipsw-status",ipsw.status_label||"Not available");
  if (releaseReady) {
   setText("release-estimate","Available now");
   setText("release-estimate-note","A validated public firmware release is available.");
  } else {
   var estimate=data.release_estimate||{};
   setText("release-estimate",estimate.window||"Not estimated");
   setText("release-estimate-note",(estimate.time_to_release||"Timing unknown")+" · "+(estimate.confidence||"Unrated confidence")+". "+(estimate.summary||"No release estimate is currently available."));
  }
  setStatus("kernel-status",kernel.status_label||"Unknown",kernel.status==="built"&&isSha256(kernel.sha256));
  setStatus("package-status",ipsw.status_label||"Unknown",gates.packaged===true&&isSha256(ipsw.sha256));
  setStatus("validation-status",validationReady?"Passed":"Pending",validationReady&&releaseReady);
  setStatus("installer-status",releaseReady&&bridgeReady?"Host bridge ready":"Preflight only",releaseReady&&bridgeReady);
  setText("manifest-state","Release status loaded");
 };
 xhr.open("GET","firmware/manifest.json",true);
 xhr.send(null);
}
if (document.readyState==="loading") { document.addEventListener("DOMContentLoaded",loadStatus,false); }
else { loadStatus(); }
}());