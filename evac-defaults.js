/* DRAFT evacuation plan defaults. Seeds device-only ftp-private-evac once,
   only if no plan / empty fields. No address/phone in public code; edit on device. */
(function(){"use strict";try{
if(localStorage.getItem("ftp-evac-draft-v1"))return;
var s={};try{s=JSON.parse(localStorage.getItem("ftp-private-evac")||"{}")}catch(e){}
s.plans=s.plans||[];
var d={id:"draft-evac-1",
name:"DRAFT: Family evacuation — O'Fallon",
trigger:"Official evacuation order for our area, OR home unsafe (fire, gas leak, flood water rising, tornado damage, hazmat plume heading our way). Example: officials order our neighborhood out = go now, don't pack extras. Shelter-in-place order instead = use Shelter plan, not this.",
primary:"Rally 1 front driveway/mailbox headcount (Neal, Suzanne, Oliver, Annabelle) → Rally 2 Troop 46, 504 E Highway 50 if neighborhood unsafe → Rally 3 Craig & Cindy's O'Fallon (address on device only). Then out of area east on I-64 / north IL-4 as officials direct. Example: text SAFE Rally2 en route.",
secondary:"If primary blocked/flooded: surface roads away from hazard, never through water/barricades. Alternate Rally 3 fallback: Coffee Box, Scott AFB Bldg 1700 if base open. Check IDOT/MoDOT + official routes before leaving if time allows.",
meet:"Separated: text SAFE+location, Find My Family, go Rally 1→2→3, wait 30 min past check-in then next rally, leave text/note where you went. Oliver at school: school release/pickup point only, text, adult meets there — Oliver does not walk home through hazard.",
hospitals:"Edit on device: nearest ER + destination-area hospital. Example: Memorial Hospital Belleville / HSHS St Elizabeth O'Fallon — verify before relying.",
fuel:"Vehicles: keep tanks above half, Silverado primary (edit). Fuel early, cash for pumps if cards down. Example: warning day = top off both vehicles, go-bags in truck, Annabelle carrier ready.",
notes:"GO-BAGS (grab list): water/food/meds 3 days, glasses, chargers/power banks, documents+cash (IDs, insurance, VA/medical), freeze-dried food, clothes, flashlights, NOAA/Baofeng radio, Pi/offline info if handy. ANNABELLE: leash/carrier, food/water, waste bags, vet records. SHUTOFFS before leaving if safe/time: HVAC off, water main off (edit location), gas only if leak/damage then leave+911, electric off if flood/fire. COMMS: text SAFE+destination, check-ins :00/:30 first 2 hrs, hourly, 8/noon/6/10 Central; tell coordinator/out-of-area contact. RETURN: only official all-clear/re-entry, headcount, check gas/water/damage from safe spot, photos before cleanup. DRAFT — Neal confirm/edit on device.",
dests:[{name:"Rally 2 — Troop 46 meeting place",addr:"504 E Highway 50, O'Fallon (public)"},{name:"Rally 3 — Craig & Cindy's house",addr:"Add street address on this device only"},{name:"Fallback — The Coffee Box, Scott AFB",addr:"Bldg 1700, if base access open"}],
chk:{}};
var p=s.plans.filter(function(x){return x.id===s.primary})[0]||s.plans[0];
if(!p){s.plans.push(d);s.primary=d.id;}
else{Object.keys(d).forEach(function(k){if(k!=="id"&&!p[k])p[k]=d[k]});if(!s.primary)s.primary=p.id;}
localStorage.setItem("ftp-private-evac",JSON.stringify(s));
localStorage.setItem("ftp-evac-draft-v1","1");
}catch(e){}})();
