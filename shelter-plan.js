/* Shelter-in-Place plan: DRAFT defaults seeded once into device-only localStorage
   (ftp-private-shelter), editable on device. No address/phone/private detail in public code. */
(function(){"use strict";
var KEY="ftp-private-shelter", SEED="ftp-shelter-draft-v1";
var FIELDS=[
["triggers","Triggers — when we shelter in place","DRAFT: Official shelter-in-place / tornado warning / hazmat or chemical release nearby / winter storm or ice / power outage with unsafe roads / law-enforcement lockdown nearby. Example: NWS tornado warning for St. Clair County = basement NOW, don't wait to watch it. If officials say evacuate instead, evacuate — official instruction beats this plan."],
["tornado","Tornado / severe wind — safest room","DRAFT: Basement game room, interior corner away from windows, under sturdy cover if possible. Everyone + Annabelle (leash/carrier), shoes on, helmets/blankets over heads, phones + flashlight + NOAA radio. Example: warning at 2 AM = wake everyone, basement in under 2 minutes, text SAFE basement. Never garage, never under windows, never leave to film."],
["hazmat","Hazmat / chemical / smoke — seal room","DRAFT: Interior room with fewest windows/doors (edit: pick room), doors/windows closed and sealed with towels/tape if told, HVAC/fans/fireplace damper OFF, no exhaust fans. Wet towel at door gap. Stay until officials give all-clear — chemicals can linger after smell fades. Example: tanker spill on highway + official shelter order = seal room, radio/TV on, nobody opens door to check."],
["winter","Winter storm / power outage","DRAFT: One warm room, close off unused rooms, layers/blankets, pipes dripping if hard freeze, fridge/freezer closed (food safe ~4 hrs fridge). Solar/Enphase: check battery/production in app, run only essentials (fridge, lights, phones, medical). NEVER generator/grill indoors or in garage — carbon monoxide kills silently. Example: ice storm outage overnight = warm room, flashlights not candles, check pipes morning."],
["headcount","Headcount — who, where","DRAFT: Neal, Suzanne, Oliver, Annabelle. First action: count heads + text SAFE + location. Oliver at school: stay with school, text location, adult does NOT drive into hazard to get him unless officials release. Neal/Suzanne at work: shelter there if told, text, come home only when safe/official. Example: Oliver texts SAFE school basement = reply stay put, check in :00/:30."],
["shutoffs","Shutoffs — HVAC / water / gas / electric (edit locations on device)","DRAFT examples — Neal verify/edit exact locations on this device only: HVAC off at thermostat + breaker for hazmat. Water main: edit location (example: basement wall valve) — shut if pipe burst. Gas: only if smell gas/hissing/damage — leave first, call 911/gas company from outside, don't flip switches. Electric panel: edit location — shut main if flooding/fire/sparking. Know wrench/flashlight spot: edit."],
["supplies","Supplies in shelter room","DRAFT: Water 1 gal/person/day (Annabelle too), freeze-dried + shelf food, can opener, meds + glasses, first aid, flashlights/headlamps + batteries, power banks, NOAA/Baofeng radio, blankets, change of clothes, cash, copies of IDs/insurance (device/vault), dog food/leash/waste bags, sanitation bucket/bags, duct tape/plastic sheeting, whistle. Pi offline library for info if internet down. Example 72 hr: 12 gal water family+dog, food nobody has to cook."],
["comms","Comms + check-ins","DRAFT: Text first SAFE+location (texts beat calls). Check-ins :00/:30 first 2 hrs, hourly after, plus 8/noon/6/10 Central — same as Rally & comms plan. Find My Family (Google Maps) if someone missing. Radio: NOAA 162.550, family primary/backup in Comms. Baofeng listen; transmit only licensed/emergency. Example: no reply 30 min = call, Find My Family, then rally plan."],
["annabelle","Annabelle","DRAFT: Leash/carrier by shelter-room door, grab her first with headcount, food/water/bowl, waste bags, blanket. Never leave her outside in tornado/hazmat/cold. Example: basement run = Oliver grabs Annabelle, Suzanne grabs meds/phones, Neal sweeps doors/HVAC."],
["duration","24 / 72 hour rhythm","DRAFT: 24 hr: ration water/food, conserve phone battery (airplane mode between check-ins), sleep rotation if hazard ongoing, re-check official alerts each check-in. 72 hr: reassess supplies, sanitation, meds, fuel; if home unsafe/unlivable switch to Evacuation/Rally plan when officials/roads allow. Example: day 2 no power = eat fridge food first, freezer last, solar charges phones midday."],
["allclear","All-clear","DRAFT: Only officials end it — NWS warning expiration, hazmat all-clear, law-enforcement release. Quiet sky / no smell / power back is NOT all-clear by itself. After: headcount, check damage/gas/water from safe spot, text SAFE all-clear + needs, photos for insurance before cleanup. Example: tornado warning expires but new warning issued = stay put."]
];
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){return{}}}
function save(v){try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}}
try{
 if(!localStorage.getItem(SEED)){
  var c=load(); FIELDS.forEach(function(f){if(!c[f[0]])c[f[0]]=f[2]});
  save(c); localStorage.setItem(SEED,"1");
 }
}catch(e){}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function mount(){
 var panel=document.querySelector('[data-panel="prep"]'); if(!panel||document.getElementById("prep-shelter"))return;
 var c=load(), sec=document.createElement("section"); sec.id="prep-shelter";
 sec.style.cssText="margin:12px 0;padding:14px;border:1px solid #b98a1d;border-radius:14px;background:#0b1626;color:#eef4ff";
 sec.innerHTML="<h2>🏠 Shelter-in-Place Plan</h2><p>DRAFT defaults for Neal, Suzanne, Oliver &amp; Annabelle — edit any box; saved on this device only, never published. Official instructions always beat this plan.</p>"+
  FIELDS.map(function(f){return '<label style="display:block;margin:12px 0"><b>'+esc(f[1])+'</b><textarea data-shelter="'+f[0]+'" rows="4" style="width:100%;margin-top:6px;border-radius:10px;padding:10px;background:#07101e;color:#eef4ff;border:1px solid #335">'+esc(c[f[0]]||f[2])+"</textarea></label>"}).join("")+
  '<p id="shelter-saved" aria-live="polite"></p><p>Linked: <a href="#prep-comms">Rally &amp; comms</a> · Emergency Mode → SHELTER shows this plan.</p>';
 panel.insertBefore(sec,panel.children[1]||null);
 sec.querySelectorAll("[data-shelter]").forEach(function(t){t.addEventListener("change",function(){var v=load();v[t.getAttribute("data-shelter")]=t.value;save(v);var s=document.getElementById("shelter-saved");if(s)s.textContent="Saved on this device ✓";});});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
window.FTPShelter={fields:FIELDS,load:load};
})();
