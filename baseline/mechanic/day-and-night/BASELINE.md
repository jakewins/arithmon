---
feature: The hours of the day and the tint at night
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder.yaml
  - tuxemon/time_handler.py
  - tuxemon/event/conditions/time_is.py
  - tuxemon/event/conditions/check_world.py
  - tuxemon/event/conditions/location_inside.py
  - tuxemon/event/actions/set_layer.py
  - tuxemon/event/actions/update_time.py
setup:
  map: spyder_route1
  tile: [20, 18]
  party: [rockitten L30]
---

# Day and night

## Summary

The game follows the clock of the computer. From 20:00 to 3:59 every map in the open has a dark blue tint. At all other
hours there is none, also at dusk and dawn. Maps indoors never have the blue tint.

"Output `hours`" is what `capture.py hours` prints, and so on. The backgrounds of battles are in
`baseline/ui/battle-backgrounds`, the wild monsters of day and night in `baseline/mechanic/random-encounters`.

## Behavior

- **B1** The stages of the day and the tint on Route 1 (output `hours`; noon.png, dusk.png, midnight.png):

  | From | `stage_of_day` | Tint |
  |---|---|---|
  | 4:00 | dawn | none |
  | 8:00 | morning | none |
  | 12:00 | afternoon | none |
  | 16:00 | dusk | none |
  | 20:00 | night | 0:0:128:128 |

- **B2** `daytime` is `true` from 6:00 to 17:59, else `false`. It has nothing to do with the tint.
- **B3** The tint is blue at half strength over the whole map picture with its characters. Dialogs and menus lie over it.
- **B4** The tint comes and goes at the minute the clock passes 20:00 and 4:00, also while the player only stands. There
  is no soft change (output `live`).
- **B5** At 23:00 all 24 outdoor maps of the campaign have the tint, and all 75 indoor maps have none, clinics and caves too
  (output `maps`; inside-downstairs.png, inside-leather_center.png).
- **B6** Going out at night, the tint is there one frame after the new map, while the screen is still black. The player
  never sees the town without it. Going in, it is gone when the picture comes back (output `doors`; outside-paper_town.png,
  outside-leather_town.png).
- **B7** Each arrival on a map writes `hour`, `daytime`, `stage_of_day`, `weekday`, `season`, `day_of_year`, `year` and
  `leap_year`. They stay as they are until the next arrival, though the tint changes (output `live`).

### With a flashback, at 23:00

- **B8** The package in the rival's house: the brown tint 102:51:0:128 stays from the first to the last page. Afterwards the
  house has none, and outside the blue one is back at once (output `package`).
- **B9** The TV in the rival's house: by day the brown tint, by night none at all (output `tv`).
- **B10** Sarah's story in Leather Town: by day brown, at night the blue tint stays instead (output `leather`;
  leather_town-12.png, leather_town-23.png).
- **B11** Xeon's story in the Nimrod tower: by day brown, by night none (output `xeon`; nimrod_bottom-12.png,
  nimrod_bottom-23.png).

## What the campaign asks

| Condition | Where |
|---|---|
| `time_is stage_of_day,equals,night`, with `is` and `not` | `spyder.yaml` and 20 maps |
| `is time_is daytime,equals,true` | Routes B and E, for the day's battle background |
| `check_world layer,0:0:128:128`, with `is` and `not` | `spyder.yaml` |
| `is check_world layer` | `spyder.yaml`, once |

No other field and no other operator is used. No map asks for the variables of B7.

## Looks like a fault upstream

- **The night takes away the brown tint of three stories (B9 to B11).** The events do not set `flashback:on`, or
  set it after the tint. By reading, the café in Timber Town and the CCTV on floor 3 of the Scoop have the same form.
- `check_world layer` without a value is always true. The text beside it says that it asks for an empty tint. So
  "Night Day Cycle Inside" removes the tint again and again, all night, on every indoor map. That is what breaks B9 and B11.

## Notes

- Where only a brown tint is wanted, setting `flashback` to `on` first keeps it, as B8 shows.
- After "no" at the TV, `flashback` stays `on`, and then no night tint comes outside (`baseline/mechanic/flashback`).

## Assets

- None. The tint is a plain colour.

## Reproduce

```bash
for s in hours live doors maps package tv leather xeon; do baseline/tools/run baseline/mechanic/day-and-night/capture.py $s; done
```
