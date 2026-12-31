# Journal: STORY-0295

## 2026-12-31: built

Both maps came with STORY-0238, tile for tile. The "Known differences" in the story are from before that. New here:

- **Ruff.** `set_monster_attribute add_monster,owner,spyder_dryadsgrove_boy` marks the monster that the boy gives. The mark is saved with it. The boy asks only if a
  monster with the mark is in the party, only that one can be chosen, and the answer is forgotten at the end. The two pages for a healthy and a hurt party are back.
- **Route D's tune**, `music_lunar_joyride` by FoxSynergy, CC BY 3.0, a file of 2.0 MB, made by `scripts/import-audio.ts`, which also wrote `CREDITS.md`.
- **A save on Route D** goes on at Leather Town's gate, as one in the grove did before (`CUT_OFF_MAPS`), until surfing works (STORY-0307).

### What happens to Ruff

| Case                                               | What the boy does                                                    |
| -------------------------------------------------- | -------------------------------------------------------------------- |
| In the party, with at least one more               | Asks. YES, then the list with only Ruff open. Ruff goes, once        |
| The list is closed                                 | Ruff stays, the player is free, and the boy asks again next time     |
| In the box, traded away, released, or already back | "how's RUFF going?", and nothing more                                |
| The player's only monster                          | The same. As upstream, nobody is left without a monster              |
| Has another name, or is another kind               | Asks, and takes it. Wolffsky has no evolution, so this is for safety |
| The others have all fainted                        | Takes Ruff. The player wakes at the last centre, healed              |
| The party has the player's own Wolffsky            | It can't be chosen, also if it is called RUFF                        |
| Saved by an older version of the game              | The mark is lost: "how's RUFF going?", and Ruff stays for good       |

### Doors and water

The game can't swim yet, so the board was simulated: the water open and the player's sprite a swimmer.

- All 32 ways through the doors (18 out, 14 in) land on upstream's tile, facing upstream's way.
- With the board: every step of both maps is as upstream's `swimming` export. Both parts of Route D and all parts of the grove have a door.
- Without it: no water tile can be entered, and no door in the water can be reached. Today only the way through Dragon's Cave leads to the grove, and that begins at sea.
- Ignatia, Petra and Sylvia stand on land that only the water leads to. A loss takes the player home, and the surfboard can't be sold.

### The background that changes to and fro

In the grove's water, `Environment Day` sets `grass` and `Swim Day Environment` sets `ocean`, one each frame (at night the two night ones). Upstream does the same.

- It costs nothing: 60 frames a second and 0.3 ms per frame for all events, the same as on land.
- Sea monsters come only in the frames with the water, so half as often. In our 2 battles, both at night, the picture was the meadow. The order of the events makes it so each time.
  Upstream, 8 battles: 5 on the meadow, 3 on the water, by chance. Left for STORY-0307, and written there. On Route D it is always the water.

### The nymphs, simulated

150 battles each: one of the five first monsters at the level, with helpers two levels lower, grown from level 5. No items, full health. "Smart" takes
the technique that hurts most, with type and accuracy; "any" takes one at random. Smart / any:

| Nymph    | Helpers | Level 40  | 45         | 50         | 55          |
| -------- | ------- | --------- | ---------- | ---------- | ----------- |
| Aquemini | 2       | 27% / 9%  | 67% / 34%  | 88% / 65%  | 94% / 81%   |
| Aquemini | 5       | 90% / 24% | 100% / 77% | 100% / 97% | 100% / 100% |
| Ignatia  | 2       | 56% / 9%  | 83% / 50%  | 98% / 67%  | 100% / 88%  |
| Ignatia  | 5       | 90% / 17% | 100% / 79% | 100% / 97% | 100% / 99%  |
| Petra    | 2       | 19% / 3%  | 58% / 30%  | 83% / 51%  | 97% / 79%   |
| Petra    | 5       | 88% / 17% | 100% / 60% | 100% / 91% | 100% / 99%  |
| Ferris   | 2       | 23% / 17% | 63% / 45%  | 80% / 75%  | 93% / 83%   |
| Ferris   | 5       | 99% / 41% | 99% / 87%  | 100% / 99% | 100% / 99%  |
| Sylvia   | 2       | 13% / 1%  | 22% / 8%   | 49% / 19%  | 67% / 40%   |
| Sylvia   | 5       | 81% / 9%  | 93% / 37%  | 89% / 77%  | 97% / 91%   |

Ferris for a child who comes from Benden (Dragarbor 36, Sapragon 38), 200 battles each:

| Level | 2 helpers | and 5 Super Potions | 5 helpers  | and 5 Super Potions |
| ----- | --------- | ------------------- | ---------- | ------------------- |
| 34    | 13% / 5%  | 26% / 14%           | 89% / 11%  | 93% / 22%           |
| 36    | 21% / 8%  | 35% / 21%           | 97% / 20%  | 95% / 34%           |
| 38    | 21% / 10% | 34% / 21%           | 97% / 31%  | 98% / 50%           |
| 40    | 27% / 16% | 41% / 33%           | 100% / 42% | 100% / 54%          |
| 42    | 38% / 24% | 47% / 43%           | 100% / 61% | 100% / 76%          |

A loss costs no money and leads home.

### Tried in the running game

- Walkability: no differences for Route D, and for the grove from both halves, before and after Volcoli, with 24 live moves each. Characters don't count there.
- Each nymph from every tile where they see the player: team, texts, silence after the win, gone on the next visit, and a loss. Whoever is beaten blocks no way on.
  Petra and Ferris were also fought to the end: $1,500 each. For the others the battle was cut short, so their money was only read from the data.
- Petra's Exapode faints while Rockitten has its Lifeleech: the status ends and the fight goes on (`statuses.test.ts`).
- Volcoli after a win, a loss and running away. Dad, and every case of Ruff in the table except trades, release, another kind and an older version.
- All 62 patches of grass start a battle, with upstream's three monsters of the day and three of the night, their levels and the meadow behind.
- Saves on nine tiles of the two maps, some with the old map names: all went on at Leather Town's gate, and the player could walk.

### Not checked

- An older version that loads and saves a game with Ruff. That it drops the mark was read from the code.
- Real swimming, which does not exist yet: the swimmer's sprite on these maps, and saves in the water.
- The tune by ear.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). Nothing was changed. STORY-0307 has the decision about the sea behind battles, and two more criteria.
