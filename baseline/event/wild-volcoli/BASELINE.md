---
feature: Volcoli on its island
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dryadsgrove.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dryadsgrove
  tile: [6, 20]
  variables: driver default (`POST_INTRO`), with `swimming:yes`
  party: [[rockitten, 100]]
---

# Volcoli on its island

## Summary

One wild Volcoli of level 50 on an island in the west of Dryad's Grove, once. The battle and all its ends are in `baseline/mechanic/scripted-wild-battle` B1 to B6; here are the place and what was seen again.

## Behavior

- **B1** Volcoli stands among flowers on the four tiles (6,18), (7,18), (6,19), (7,19) (volcoli.png). They are closed. The island is reached only by swimming (output `swim`).
- **B2** A from each of the eight tiles around, facing it: "Bree! Bree!" (output `places`), then the wild battle: Volcoli 50, with Thunderclap, Give All, Flamethrower and Supernova (output `win`).
- **B3** Afterwards Volcoli is gone, `dryadsgrovevolcoli` is `yes`, and the four tiles are free at once and on the next visit (island-after.png). A does nothing there.
- **B4** The rest of the event runs after every end of the battle, so **after running or losing Volcoli is gone for good** (`baseline/mechanic/scripted-wild-battle` B6; for Volcoli a win and a run were played there, here a win).

## Reproduce

```bash
R="baseline/tools/run baseline/event/wild-volcoli/capture.py"
$R places; $R swim; $R win
```
