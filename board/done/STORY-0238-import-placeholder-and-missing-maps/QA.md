# QA: 76 maps from upstream

**Verdict: PASS for the road from Cotton Town to Candy Town. Flower City B11 (trades) is left out on purpose. The hospital and the maps behind water were not played.**

- Baselines: `baseline/map/spyder_flower_city`, `baseline/map/spyder_tunnel_below` (upstream c6b44db)
- QA by: reviewer agent, who did not write the import. The reviewer did write the change to `Talk Donald`; someone else reads that one.
- The commits changed while I tested: a954fcc, then `add_tech` and rebases on d4fd3883 and b80d4e23. "Last" below means checked on the branch as it stood on b80d4e23. The last rebase, on 1f99df20, only brought in STORY-0413; the PCs, the opening of all 76 maps, the convert script and the four checks ran after it.

## Faults found and fixed

| Fault | Now |
|-------|-----|
| The road ended in Flower City: four dojo fights were left out, so the way to Nimrod and Route 5 never opened | Fixed with `add_tech`. Played in one game from the City Park to Timber Town and on to Candy Town, no variable set by hand (on d4fd3883). In the Scoop the player got out of the trap below by save and load |
| `spyder_scoop3`: Donald slides up the one-way stairs and shuts the player in on (10,7). Upstream does the same (played) | He stops at (11,10). Won and lost from (10,10) and (11,10) (on d4fd3883 with this change) |

## Flower City

| Fact | Result | Evidence (last) |
|------|--------|----------|
| B1, B2 | pass | my script: tiles, layers and collision equal upstream's file; `qa/walkability.ts`: no differences |
| B3 | pass | doors of the five houses with real keys; Routes 4, 5 and A on the played road |
| B4 | pass | (1,33) and (26,38): the player stays |
| B5, B6 | pass | monk at (34,18), then at (33,18) with the pass; both texts; into the dojo at (11,11). qa/flower-monk.png |
| B7, B8 | pass | guard at (19,10), text (last). After the dojo the player got into the Nimrod building (on d4fd3883) |
| B9 | pass | two barriers, text (last). After Tru the player got through to Route 5 (on d4fd3883) |
| B10 | pass | the same 13 characters |
| B11 | not there | trades are left out until `trading` is built (see left-out-events.yaml). Mieke talks |
| B12 | pass | `music_07_town` |

## Tunnel below

| Fact | Result | Evidence (last) |
|------|--------|----------|
| B1, B2 | pass | as above |
| B3 | pass | the three stairs lead to (12,3), (6,16) and (5,27) |
| B4 | pass | five characters and things at their places; the facing was not checked |
| B5 | pass | Meitner comes to (15,16), text, one Masknake of level 22. qa/tunnel-meitner.png |
| B6 | pass | text, `shammer_fossil` in the bag, the thing is gone |
| B7 | pass | the event file starts none |

## Other checks

| Check | Result |
|-------|--------|
| All 76 maps against upstream by my own script: size, layers, tiles, collision, places of characters, number of events | equal, but for the events in left-out-events.yaml (on a954fcc) |
| Cotton Town to Leather Town, its houses, gym, museum and shafts, with a team of level 14 and 12 | no trap (last). The script answers each problem right, so this doesn't show how hard it is |
| 19 saves made on `main` b80d4e23, in three slots: Cotton Town and its houses, Routes 1 and 2, City Park, Paper Town, Leather Town | the same place, team, money and bag. Only the clock variables change, and the characters of Leather Town (last) |
| Saves on Route B and Route C | open at the gate of Leather Town, the player walks (made on d4fd3883) |
| A tab from before the deploy: door from the City Park to Leather Town, save, open in the new version | works, also with a deploy while the maps still load (last) |
| Team at 0 health in 12 regions without a clinic visited | wakes healed in the bedroom and walks (six places on d4fd3883, six last) |
| `clinic-whiteout-test` (five clinics), `lost-battles-test zoolander`, `citypark-test` | OK (last) |
| Flashbacks in the inn, Leather Town, the Candy café and Greenwash; Billie on Route 6, bee, captain, lift, rookie; keys mashed | end, the player is visible and walks (on a954fcc) |
| `qa/draw-order.ts` on 25 of the maps | no faults (last) |
| My eye on 36 pictures of 32 maps | nothing wrong or missing, small maps are centred (last) |
| PCs in the cafés of Candy Town and Timber Town | open, LOG OFF closes them, the player walks |
| Open all 76 maps one after the other | all open, no page error; the only console error is the miner below |
| `import-maps.ts --again` | no diff, also on the last code |
| Trainers who walk up to the player, all maps, by script | none shuts the player in but Donald |
| Credits | each tileset of the 76 maps is named. Upstream gives no source for `Tilesets_16x16.png`, which `main` has already |

## Small things

- The captain in `spyder_candy_port` says nothing, because `seencandy` is never set (`tracker`, STORY-0297).
- `char_wander` logs an error in the museum: upstream names a miner who is not there.
- If you save or leave while Mom walks off in Timber Town, she gives a second surfboard. The event is upstream's.
- A character who wanders stands still while you face them. Tommy can hold a door in the tunnel until you turn away, as upstream.

## Not checked

- The hospital and the cure, the upper Omnichannel, the radio tower, walled gardens, datacenter, Routes C to E by foot or water.
- A picture of each of the 76 maps next to the Tiled export. The builder did that (see the journal); I compared the map data of all and looked at 32.
- Stutter and loading time against `main`: the machine was too busy to measure.
- Lost battles against each trainer. Only Zoolander and Donald were lost by playing; elsewhere the team was set to 0 health.
- The other trainers in the maps that the road passes by, and draw order and pictures on the rest of the maps.
