# STORY-0314: walled-garden

## Description

The last part of the campaign: thirteen rich trainers at level 45 to 55 in two gardens, Midas, and Billie's last words.

Covers: map:spyder_timber_walledgarden1, map:spyder_timber_walledgarden2
Depends on: STORY-0237, STORY-0238, STORY-0241, STORY-0242, STORY-0249, STORY-0297, STORY-0313, STORY-0400
Touches: none

## Known differences

From `npx tsx scripts/campaign/inventory.ts <map>`, which prints each one in full. Run it again before you start.

`spyder_timber_walledgarden1`

- We do not have this map. Upstream's is 16x12 with 29 events.
- Doors to: timber_town, timber_walledgarden2.
- Trainers: `spyder_walled_fugger` (polyrock:50 sampsage:50 sampsack:50); `spyder_walled_carnegie` (tetrchimp:45 apeoro:55); `spyder_walled_ford` (drashimi:50 mingdyn:50 firomenis:50 drashimi:50 mingdyn:50 firomenis:50); `spyder_walled_girard` (tigrock:50 anu:50 komoduel:50); `spyder_walled_vanderbilt` (angesnow:50 cowpignon:50 narcileaf:50 angesnow:50 cowpignon:50 narcileaf:50); `spyder_walled_astor` (araignee:50 spighter:50 selket:50).

`spyder_timber_walledgarden2`

- We do not have this map. Upstream's is 16x20 with 26 events.
- Doors to: timber_walledgarden1.
- Trainers: `spyder_walled_osman` (miaownolith:50 pyraminx:50); `spyder_walled_alexander` (embazook:50 eruptibus:50); `spyder_walled_musa` (grintrock:50 grinflare:50); `spyder_walled_augustus` (statursus:50 spycozeus:50); `spyder_walled_rufus` (bamboon:50 frondly:50); `spyder_walled_crassus` (bigfin:50 sharpfin:50); `spyder_walled_midas` (apeoro:55 brewdin:55 narcileaf:50).
- Sets: `walledbillie`.

## Upstream sources

Below `upstream/mods/tuxemon/` for `maps`, `db` and `gfx`, below `upstream/` for `tuxemon`.

- maps/spyder_timber_walledgarden1.tmx
- maps/spyder_timber_walledgarden2.tmx
- db/npc for the characters named above

## Our files

- `public/assets/maps/spyder_timber_walledgarden1.json`, `public/assets/events/spyder_timber_walledgarden1.yaml` (after STORY-0238)
- `public/assets/maps/spyder_timber_walledgarden2.json`, `public/assets/events/spyder_timber_walledgarden2.yaml` (after STORY-0238)

## Variable states to check for walkability

These open, close or fill tiles. Export the baseline and run the check with each one set and not set.

- `spyder_timber_walledgarden2`: `walledbillie:yes`
- `spyder_timber_walledgarden2`, before and after beating: `spyder_walled_midas`

## Baselines to capture

- `baseline/map/spyder_timber_walledgarden1`
- `baseline/map/spyder_timber_walledgarden2`
- `baseline/battle/spyder_walled_midas`
- `baseline/event/billies-last-words`

## Left for this story

- The two doors of Timber Town to the garden, (31,7) and (32,7), are held back in `scripts/campaign/left-out-events.yaml`. Delete both entries, run
  `npx tsx scripts/import-maps.ts spyder_timber_town` and walk through each door both ways.
- `CUT_OFF_MAPS` sends saves in the garden to the town, also with the surfboard. Take the two garden maps out of it.

## Out of scope

- Anything after it. Upstream's story stops here.

## Decided

By the coordinator, 2026-12-31, from the baselines.

- **Midas comes when the event of Augustus or Musa has ended**, whichever of them is beaten last. Upstream starts him under the closing battle and crashes (`baseline/battle/spyder_walled_midas` B2).
- **Billie comes when Midas has walked out.** Upstream crashes there too (B4). Midas's words after the win, `spyder_walled_midas2`, are then seen for the first time.
- **Tests** for both orders, Augustus last and Musa last, and for entering the room again with both beaten.
- **As upstream**: Midas follows with no time to heal, and comes back after a loss as soon as the room is entered. Then only he is left to fight.
- **Billie's words** after the Kernel about the "exclusive club" and the "new walking trail" stay, though they lead nowhere.

## How a player learns of the garden

- The only true hint is the doorman in Timber Town, on the garden's bank, and that is reached by swimming: "Welcome to the Walled Garden. Gold Pass, please."
- The gold pass lies in the data centre, in the open room at the entrance (STORY-0313). So the garden opens after Beaverbrook, when Calliope lets the player pass, and doesn't need the Kernel.

## What is left after Billie's last scene

There are no credits and no last picture: Billie leaves, and the player stands in the hall and can walk on. Read from upstream's data, not played:

- **Trainers** whom the player walked around, everywhere: each fights once. In the garden that can be Girard, Astor, Carnegie, Fugger, and one of Ford and Vanderbilt. Dryad's Grove, a side trip, has trainers of level 50. No trainer in the `.tmx` maps fights again after a win.
- **Monsters**: wild ones, the Kernel again, and the Tuxepedia to fill.
- **Missions**: the campaign has one, the Maniac's (both fossils or a Shammer, and the trade with the cat girl in Candy Town).
- **Places**: all stay open. Mom at home has her last words, "Congratulations! You took down the corporations!", but nobody sends the player there. In the garden nothing changes, though Midas says that it is now open to all: `walledmidas` is never set, and so the public garden and Midas beside its door, whose words exist, are never seen.

## Decisions needed from the coordinator

From the baselines.

1. **Should the child get an end that feels like one?** For the user. The smallest step uses only what upstream has: set `walledmidas:yes` after the win over Midas. Then Midas stands before the garden and says "Welcome one and all to the Public Garden." / "Lovers of tuxemon and the sport of tuxemon battling are our honored guests.", and the doorman has a new line (`baseline/map/spyder_timber_town` B14). Recommendation: do this in any case, as it is plainly meant.
2. **For the user, words:**

| Key                         | Speaker              | Avoidable              | Now                                                                                               | Milder proposal                                                                          |
| --------------------------- | -------------------- | ---------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `spyder_walled_midas2`      | Midas, after the win | no, for who fights him | "I want to say 'hoi polloi'? 'Villein'?" "Seeing a pleb like you triumph has made me reconsider." | "I want to say 'beginner'?" "Seeing a beginner like you triumph has made me reconsider." |
| `spyder_walled_vanderbilt1` | Vanderbilt           | yes, by Ford's side    | "People have justifications for hurting others, but they are rarely good justifications."         | keep                                                                                     |
| `spyder_walled_astor1`      | Astor                | yes                    | "What should you do if you find a spider on your bed?" "Capture and sell!"                        | keep                                                                                     |

What a builder should know: to Midas the player fights Ford or Vanderbilt (three of level 50), Rufus, Crassus, Alexander, Osman, Augustus and Musa (two of level 50 each), then Midas (Apeoro 55, Brewdin 55, Narcileaf 50): 18 monsters. The player can leave to heal at any time but between the last of Augustus and Musa and Midas. The garden stores no place to wake: a loss leads to the one stored last. No one-way steps, and nothing can be missed for good. In our engine nothing starts below a battle, by reading, but two events can run side by side after it.

## Acceptance Criteria

- [ ] Walkability matches upstream, with no traps and no unreachable doors: the walkability check of the `qa` skill (`qa/walkability.ts`) exits 0 for each map, in each variable state listed above.
- [ ] Every door works in both directions and lands on upstream's tile, facing upstream's way.
- [ ] Every event in upstream's data matches ours in the inventory, or the story journal says why not. Each was triggered in the running game.
- [ ] Each trainer has upstream's party, lines and line of sight, and stays beaten. Signs and items say and give what upstream's do, once.
- [ ] Midas comes only after Musa and Augustus were beaten.
- [ ] All six ways between the two gardens and the town land right.
- [ ] The event of type `init` runs once on entry.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS against each baseline above.
- [ ] `npx tsx scripts/campaign/inventory.ts` was run again, `board/campaign/engine-audit.yaml` updated where the engine changed, and the output committed.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
- [ ] `npx tsx qa/interactables.ts <map>` reports no fault on each map of this story: every sign, object, item and person answers as upstream, from every side.
