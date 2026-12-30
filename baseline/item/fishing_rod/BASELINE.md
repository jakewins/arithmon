---
feature: The fishing rod
kind: item
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/item/fishing_rod.yaml
  - mods/fishing.yaml
  - tuxemon/core/effects/fishing.py
  - tuxemon/core/conditions/facing_tile.py
setup:
  map: spyder_flower_city
  tile: [3, 31]
  facing: down
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 40], [nut, 40]]
  items: { fishing_rod: 1 }
---

# The fishing rod

## Summary

Used from the bag while facing water. After four and a half seconds either a wild water monster comes, 6 times in 10, or nothing. As often as one likes, for free.

"Output `cast 1 12`" is what `capture.py cast 1 12` prints (seed 1, noon), and so on.

## Behavior

- **B1** In the bag: "Catch fish." (bag.png). USE closes the bag, with no text.
- **B2** Then **4.5 seconds in which nothing can be seen or heard** (waiting.png), and no key does anything (the keys from source). Then:
  - a battle: the flash, and the battle is there 6.1 seconds after USE (battle-day.png)
  - or "The water ripples, but nothing bites." (nothing.png)
- **B3** Chance: 60 in 100. 20,000 casts by upstream's own rule gave 60.2% (output `roll`).
- **B4** The monster has level 5 to 15, each as likely, whatever the player's level. The kinds, 20,000 casts:

  | Share                         | Monsters                                                                                                          |
  | ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
  | about 8% each, 89% together   | Ignibus, Drashimi, Axolightl, Nudiflot (male), Nudiflot (female), Squink, Tadcool, Lesmagu, Nebufin, Skwib, Sheye |
  | about 3.5% each, 11% together | Fluoresfin, Gupphish, Nostray                                                                                     |

  The same in every water and at every hour: the rule knows neither the map nor the time (from source).

- **B5** It is a normal wild battle: it can be caught, and the player can run. The backdrop is `ocean`, at night `night_ocean` (battle-night.png). The music returns after it (output `cast`).
- **B6** Experience is that of a wild monster with factor 2, against 3 in the grass: Fluoresfin 12 gave 288 (output `cast 1 12`).
- **B7** It works where the tile in front is water: tried in Flower City, Route 1, Paper Town, City Park and Leather Town (output `elsewhere`). There is also water on Route 6, in Candy Town
  and the port (searched, not fished). Route 2, 3, 4, 5 and Cotton Town have none.
- **B8** Anywhere else: "Fishing Rod cannot be used here!" at once, without the USE menu. Tried in front of grass, and beside water but facing away (output `elsewhere`).
- **B9** In a battle it is not in the bag (output `battle`).
- **B10** The rod stays in the bag; 12 casts one after another worked (output `many 5`).

## Looks like a fault upstream

- The wait of B2 shows nothing at all, so it looks as if the game hangs.
- Ignibus, a **fire** monster and one of Billie's starters, can be fished. The rule picks by the shape of the body, not by the type.

## Notes

- Two better rods, `neptune` (80%, 10 to 25) and `poseidon` (95%, 15 to 40), are in the data, but nothing in the game gives or sells them (output `roll`; searched).
- The fisher in Flower City (5,32) speaks about it: without the rod "Get yourself a Fishing Rod so you can enjoy the water as I do.", with it "It's a slow pleasure, but there's nothing nicer than fishing
  by the water.", "Just select your Rod from the Bag while facing the river." (from source).
- How it is got: `baseline/battle/spyder_route3_zoolander` (Wanda).

## Assets

- `mods/tuxemon/gfx/items/fishing_rod.png`

## Reproduce

```bash
R="baseline/tools/run baseline/item/fishing_rod/capture.py"
$R roll; $R cast 1 12; $R cast 2 12; $R cast 1 22; $R many 5; $R elsewhere; $R battle
```
