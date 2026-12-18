#!/usr/bin/env python3
"""Hourly refresh of the fast-moving sections of feeds.json (gh-pages).

Recreated Dec 17, 2026: the original fetch_feeds.py lived only on Grok's box
and rebuilt all of feeds.json twice daily. This version runs free in GitHub
Actions and updates ONLY the sections with public machine-readable sources:
  - cisaKev         CISA Known Exploited Vulnerabilities JSON catalog
  - cisaAdvisories  CISA advisories RSS (all.xml)
  - ipaws           FEMA IPAWS public CAP feed, filtered to IL & MO
Every other section (cameras, fuel, grocery, ameren, miso, gauges, shelters,
healthNews, camsAll, airnow) is preserved exactly as Grok's twice-daily
rebuild left it, and data.json (the AI brief) is never touched.
On any source failure that section is preserved and the error is recorded
under feeds["hourlyErrors"]; the file is written only when a section changed.
"""
import json
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

UA = {"User-Agent": "family-threat-picture/1.0 (github.com/polk-spec/threat-picture)"}
KEV_URL = "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json"
ADV_URL = "https://www.cisa.gov/cybersecurity-advisories/all.xml"
IPAWS_URL = "https://apps.fema.gov/IPAWSOPEN_EAS_SERVICE/rest/public/recent/{ts}"


def fetch(url, timeout=30):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def local(tag):
    return tag.rsplit("}", 1)[-1]


def update_kev(feeds):
    cat = json.loads(fetch(KEV_URL))
    vulns = cat.get("vulnerabilities") or []
    cutoff = (datetime.now(timezone.utc) - timedelta(days=14)).date().isoformat()
    items = []
    for v in vulns:
        if (v.get("dateAdded") or "") >= cutoff:
            items.append({
                "cve": v.get("cveID"),
                "vendor": v.get("vendorProject"),
                "product": v.get("product"),
                "name": v.get("vulnerabilityName"),
                "dateAdded": v.get("dateAdded"),
                "dueDate": v.get("dueDate"),
                "ransomware": str(v.get("knownRansomwareCampaignUse", "")).lower() == "known",
                "url": "https://nvd.nist.gov/vuln/detail/" + str(v.get("cveID")),
            })
    items.sort(key=lambda x: x["dateAdded"] or "", reverse=True)
    feeds["cisaKev"] = {
        "catalogVersion": cat.get("catalogVersion"),
        "count": cat.get("count") or len(vulns),
        "windowDays": 14,
        "items": items[:25],
    }


def update_advisories(feeds):
    root = ET.fromstring(fetch(ADV_URL))
    items = []
    for item in root.iter("item"):
        def text(name):
            el = item.find(name)
            return (el.text or "").strip() if el is not None else ""
        if text("title") and text("link"):
            items.append({"title": text("title"), "url": text("link"), "date": text("pubDate")})
        if len(items) >= 10:
            break
    if not items:
        raise ValueError("no advisory items parsed")
    feeds["cisaAdvisories"] = items


def update_ipaws(feeds):
    ts = (datetime.now(timezone.utc) - timedelta(hours=48)).strftime("%Y-%m-%dT%H:%M:%SZ")
    root = ET.fromstring(fetch(IPAWS_URL.format(ts=ts)))
    items = []
    for alert in root.iter():
        if local(alert.tag) != "alert":
            continue
        fields = {}
        areas, geocodes = [], []
        for el in alert.iter():
            name = local(el.tag)
            if name in ("sent", "event", "headline", "web") and el.text and name not in fields:
                fields[name] = el.text.strip()
            elif name == "areaDesc" and el.text:
                areas.append(el.text.strip())
            elif name == "value" and el.text:
                geocodes.append(el.text.strip())
        blob = " ".join(areas)
        state = None
        if "Illinois" in blob or any(g.startswith("017") for g in geocodes):
            state = "IL"
        elif "Missouri" in blob or any(g.startswith("029") for g in geocodes):
            state = "MO"
        if state and fields.get("event"):
            items.append({
                "state": state,
                "eventName": fields["event"],
                "updated": fields.get("sent"),
                "url": fields.get("web") or "https://www.fema.gov/emergency-managers/practitioners/integrated-public-alert-warning-system",
            })
    feeds["ipaws"] = {"feedUpdated": datetime.now(timezone.utc).isoformat(), "items": items[:20]}


def main(path):
    with open(path) as f:
        feeds = json.load(f)
    before = json.dumps({k: feeds.get(k) for k in ("cisaKev", "cisaAdvisories", "ipaws")}, sort_keys=True)
    errors = {}
    for name, fn in (("cisaKev", update_kev), ("cisaAdvisories", update_advisories), ("ipaws", update_ipaws)):
        try:
            fn(feeds)
        except Exception as e:  # preserve the section Grok last wrote
            errors[name] = str(e)[:200]
    after = json.dumps({k: feeds.get(k) for k in ("cisaKev", "cisaAdvisories", "ipaws")}, sort_keys=True)
    if errors:
        feeds["hourlyErrors"] = errors
    else:
        feeds.pop("hourlyErrors", None)
    if before == after and not errors:
        print("feeds: no section changed; not writing")
        return 0
    feeds["hourlyUpdated"] = datetime.now(timezone.utc).astimezone().isoformat()
    with open(path, "w") as f:
        json.dump(feeds, f, indent=1)
        f.write("\n")
    print("feeds: updated", "errors:", errors or "none")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "feeds.json"))
