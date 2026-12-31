---
feature: The garden of Candy Town
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_town.tmx
  - mods/tuxemon/maps/spyder_candy_house3.tmx
setup:
  map: spyder_candy_house3
  tile: [6, 6]
  variables: `luckgiveegg:9` for `egg`, 3 for `eggless`
  party: [[rockitten, 30]]
---

# The gardener and the egg

## Summary

Eliane is meant to give a present a day, and by luck an egg later on. In upstream no present ever comes, so no egg either. All about the present is in `baseline/mechanic/scripted-wild-battle` B15 to B17.

## Behavior

- **B1** Eliane stands at (5,1) in the town. The only way there is through house 3 and its back door.
- **B2** With `luckgiveegg:9`, a step onto (4,5) to (4,7) in house 3 stops the player. Eliane comes from (3,2), says "It may be important." (egg-1.png), "Ancient Egg" stands on the screen, and one `ancient_egg` is in the bag. Eliane goes. `giveegg` is `yes`, and it doesn't come again on these tiles (output `egg`).
- **B3** The way from the front door to the back door leads over (4,6), so nobody misses it.
- **B4** With another number nothing happens (output `eggless`).
- **B5** Nothing in the campaign asks for the egg, and the item does nothing (searched in upstream's maps and code).

## Every event

Egg B2 to B4; Create Eliane, Talk Eliane 1 and 2 and the four Get events: `baseline/mechanic/scripted-wild-battle`.

## Looks like a fault upstream

- The gardener never gives anything, and the egg has no use.

## Notes

- `luckgiveegg` was set by the script.

## Assets

- `mods/tuxemon/gfx/items/ancient_egg.png`

## Reproduce

```bash
R="baseline/tools/run baseline/event/candy-garden/capture.py"
$R egg; $R eggless
```
