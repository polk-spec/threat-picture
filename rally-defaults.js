/* DRAFT rally/comms defaults. Seeds device-only ftp-private-comms once, only empty fields.
   No home address or phone numbers in public code; edit on device. */
(function(){"use strict";try{
if(localStorage.getItem("ftp-rally-draft-v1"))return;
var c={};try{c=JSON.parse(localStorage.getItem("ftp-private-comms")||"{}")}catch(e){}
var d={
rally1:"DRAFT: Front driveway by the mailbox — count heads (Neal, Suzanne, Oliver, Annabelle). Example: house fire = out, doors closed, meet here, nobody goes back in.",
rally2:"DRAFT: Troop 46 meeting place, 504 E Highway 50, O'Fallon — if home/neighborhood is unsafe. Example: tornado damage or gas leak = text en route, wait in parking lot.",
rally3:"DRAFT: Craig & Cindy's house in O'Fallon (add street address on this device only) — if O'Fallon home area is unusable. Fallback example: The Coffee Box, Scott AFB Bldg 1700 if base access is open.",
oacName:"Neal (cell) — coordinator if phone works",
oacPhone:"",
checkin:"DRAFT: Text first (gets through when calls fail). Immediate: SAFE + location. Then :00 and :30 for first 2 hours, hourly after, plus 8 AM / noon / 6 PM / 10 PM Central. Example text: SAFE Rally2 Oliver+Annabelle with me, battery 60%. No reply in 30 min: call, then Find My Family, then rally point.",
radioPrimary:"Listen: 147.120 MHz + offset, PL 127.3 (K9GXU Belleville/St. Clair ARC). Transmit only if licensed/emergency.",
radioBackup:"GMRS/FRS channel 1 (462.5625) family simplex; ham calling 146.520 / 446.000 listen. NOAA KDO89 162.550.",
notes:"DRAFT — Neal confirm/edit. Enter Neal cell in phone field above (device-only, never published). Procedure: 1) Text SAFE+location 2) Find My Family (Google Maps) 3) Call Neal/Suzanne 4) I'm Safe check-in in app 5) Go rally 1→2→3, leave note/text where you went. Oliver: stay put if safe, text, adult comes to you. Annabelle leash/carrier by door. Example no-service: wait at rally 30 min past check-in, then move to next rally."
};
Object.keys(d).forEach(function(k){if(!c[k])c[k]=d[k]});
localStorage.setItem("ftp-private-comms",JSON.stringify(c));
localStorage.setItem("ftp-rally-draft-v1","1");
}catch(e){}})();
