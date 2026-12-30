# STORY-0238 journal

## 2026-12-30: 76 maps from upstream

`npx tsx scripts/import-maps.ts <map...>` converts maps, `--again` does all converted ones. Then run `npx tsx scripts/list-maps.ts`. Do not edit the converted files.

### Decisions

- `scripts/campaign/left-out-events.yaml` is the list of events that we leave out: 81 on 27 maps, each with the reason and the story that puts it back. `instead` holds events for the time until then (the nurse in four clinics heals without a bill). The story deletes its entries and runs the script. A test fails if a converted map has an action or condition that the game lacks, or if a story is done and its entries are still there.
- The boulder on Route 3 is left out: the sledgehammer does nothing yet (STORY-0279), so the road would end there.
- Radio tower: `Stop!` has its battle under a lock and gives progress after a loss. `Stop! (2)` would then give the radio message for nothing. Both wait for STORY-0239.
- Old saves: `RENAMED_MAPS` in `src/game/save.ts` has the five renamed maps. `CUT_OFF_MAPS` in `OverworldScene.ts` brings saves on Route B, Route C, the datacenter, Dragon's Cave and Dryad's Grove to the gate of Leather Town, as there is no way out of them without surfing or story progress.
- `STAND_IN_NPCS` keeps only the nurse of the healing center. That map is a copied one (STORY-0262), not one of the 76.
- 28 maps ask for the battle background `interior`. Upstream has `battle_interior.png` but gives no artist or licence for it, so it is not copied and these maps show grass, as `spyder_omnichannel1` did before.

### Evidence

- Inventory: 0 placeholders, 0 missing, 0 tile differences, walkability `matches` for all 76. Doors that differ are on copied maps (`spyder_route1`, `spyder_cotton_town`, `spyder_omnichannel1`), and one is the left-out scene in Candy Town.
- Pictures: each map drawn by the running upstream game and by ours, compared by script and by eye. 64 maps have no pixel of difference above 24 of 255. In the other 12 the tiles that differ are animated, except two. At the left edge of `spyder_timber_walledgarden1` upstream leaves a piece of an older picture. On the bridge of `spyder_flower_city` (35,10) ours has a line of 1 x 16 black pixels that is in the tileset; upstream takes black there as transparent.
- Every map opened without a page error. The only warning about the game is the stub `char_wander`, on two maps.
- Script run twice: no diff.
- Old saves: one on each of the 51 replaced maps, through the Load screen, over all six slots; all land on an open tile. By script, all 11292 open tiles of the 51 stand-ins lead to a tile with a way to a door. From 46 of them the player can walk home, the other five are in `CUT_OFF_MAPS`. This counts every battle as won.
- Scenes played with real keys: gate of Leather Town both ways, two clinics, museum (pay, do not pay, Sarah), inn (guestbook, bed), rookie, Billie on Route 4 and 6, Goliath, lift and cure in the hospital, Wan, the captain and his boat, Arachne. The player can walk after each.
- `qa/lost-battles-test.ts zoolander bjorn` and `qa/citypark-test.ts` pass.

### Loading

Title to map: 294 requests, 1.92 MB, 11.6 s on the slow line (150 ms, 1.6 Mbit), as with 78 maps. After that 405 requests and 1.47 MB in the background (355 and 1.61 MB before). On the slow line, map and event files are complete 37 s after the first map (27 s before), tilesets 40 s (30 s) and characters 73 s (63 s). The machine was very busy (load 50 to 127), so these times are on the high side, and times on the fast line and frame times say nothing.

### Not checked

- The QA skill by someone else.
- A whole play-through from Citypark to Candy Town in one game. The road is from a simulation, the scenes were played one at a time.
