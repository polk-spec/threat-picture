# Household Horizon Clock — formula v1 (Jan 1, 2027)

A unique Family Threat Picture assessed clock, alongside — not a copy of — the
Black Sky doomsday clock.

- **Household Horizon Clock** (this): assessed household horizon from Family
  Threat Picture threat levels/trends in `data.json`. 60-minute scale.
- **Black Sky clock**: CONUS critical-infrastructure cyber ledger. Separate
  inputs, separate scale, never merged.
- **Official household level (GREEN–RED)**: official alerts only. News can move
  the assessed Household Horizon Clock; it never moves the official level.

This is a computed index, not a probability. No fake precision: inputs are the
published assessed levels already in the brief.

## Formula

Per-threat score = clamp(level points + trend points, 0, 100)

- Level: Low 10 · Guarded 30 · Elevated 55 · High 80 · Severe 100
- Trend: Rising +8 · Steady 0 · Falling −8
- Category weight: Local 1.2 · National 1.1 · Global 1.0 (household relevance)

Index (0–100) =
  0.50 × breadth   (category-weighted mean of all threat scores)
+ 0.30 × peak-5    (mean of the five highest threat scores)
+ 0.10 × overall   (level points for `overall.level`)
+ 0.10 × local     (level points for `overall.localLevel`)

Minutes to midnight = 60 × (1 − index/100)

Top drivers = three threats with highest score × category weight.
Stale warning when `data.json` `updated` is over 18 hours old.
If `data.json` cannot load, no reading is shown — nothing is invented.

## Worked example — Jan 1, 2027, 8:53 PM CST brief

24 threats; overall High (80), local Guarded (30).
Breadth 38.8 · peak-5 70.4 (Iran 100, four Elevated/Rising at 63).
Index = 0.5×38.8 + 0.3×70.4 + 0.1×80 + 0.1×30 = 51.5.
Minutes = 60 × (1 − 0.515) = 29.1 minutes to midnight.
Top driver: US–Iran / Hormuz (Severe, Rising, score 100).

Implementation: `household-horizon-clock.js`, computed client-side from the
same `data.json` the brief uses, so it stays current with each brief.
The Muse Space `family-threat-picture-clock` should use this exact formula.
