# STORY-0274 journal

## 2026-12-30: built

STORY-0238 had brought the maps and most events. This is what still differed from the baselines.

### Changed

- `scripts/campaign/closed-tiles.yaml` names the 47 tiles of the Scoop that we close. `import-maps.ts` closes them. The inventory and `qa/walkability.ts` expect them closed, so an open one is a failure too.
- `left-out-events.yaml`: an entry without `story` stays for good. Two are new: Sarah replies to NO at once, and the captain asks once with `seencandy:yes` alone. The entry for Donald in the Scoop (STORY-0238) stays for good too, so it lost its story.
- `shops.ts` has the five items of the Leather Scoop. Before, the assistant said "Welcome!" and no shop opened. STORY-0264 replaces it (noted there).
- `qa/walkability.ts` started on the door of a map, facing down. In house 2 that door took the player away before the check began. Now it starts on the tile inside.
- The brown light at night needed nothing: STORY-0240 had done it.

### Not here

- Radio in house 1 (B7) and `Seen Leather` (B4 of the town) wait for STORY-0265, as the coordinator decided. Both are written down there.
- The clinic's nurse, bill, sign, computer and buyer (B5 to B8) come with STORY-0262. Until then the nurse of STORY-0238 heals for nothing.
- The four doors to Route D need surfing (STORY-0307).

### Played, on the code before the last rebase (on 39c99d61)

- `qa/walkability.ts --live 24`: no differences in the town, the town with `captainreturns:yes`, the clinic, the Scoop and the two houses. The houses with `--live`, the Scoop without it, and Sarah's scene ran again after the rebase on 13b7a83f.
- 15 doors on foot, with held keys, there and back: tile and facing as in the baseline.
- Signs, locked doors, Filbur, notebooks (words compared with base.po), Gail, Roger, the people of house 2, the television.
- Captain: the places in all four states of `seentimber` and `seencandy`, B, and the five journeys.
- Sarah: NO from three sides, B, YES, afterwards, after another map, at night (qa/night-flashback.png).
- Eula: YES heals a hurt and a fainted monster, costs nothing. NO does nothing.
- Shop: the list, one Super Potion bought, opened from both sides (qa/shop.png).
- From the City Park with a hurt team, lost to Novak on Route 3: after Eula the player wakes at (4,14), healed (qa/woke-eula.png). After the clinic at (6,7), beaten; the nurse heals and the door opens. Leaving without her brings the player back, as upstream. With neither, in the bedroom, healed. The money stays.
- Saves: 14 from `main` (13b7a83f) in the town, houses, clinic and Scoop, four of them on tiles that are closed now, and 6 from the stand-in version (1f99df20). Same team, money and bag, and the player walks. From the closed tiles the player lands in the shop.

### Small things

- A save from after NO, before Sarah's reply: she gives the reply when the player next stands before her, without a key press. Once.
- If the player steps onto (10,2) before Sarah is back, she stops at (8,3) until the map is entered again. She still talks, and the player is free. Not compared with upstream.
- We let the player talk to a character over one tile (`char_facing_char`), upstream does not. That is for the nurse and goes with STORY-0262.
- `qa/walkability.ts baseline/map/spyder_healing_center` finds 2 differences, on `main` too.

## 2026-12-30: review passed

See QA.md. Rebased on STORY-0264: the goods of the Scoop now come from shops.json, and the hand-written list is gone.
