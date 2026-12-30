# STORY-0238 journal

## 2026-12-30: 76 maps from upstream

`npx tsx scripts/import-maps.ts <map...>` converts maps, `--again` does all converted ones. Then run `npx tsx scripts/list-maps.ts`. Do not edit the converted files.

### Decisions

- `scripts/campaign/left-out-events.yaml` is the list of events that we leave out: 81 on 27 maps (75 on 25 since the fix below), each with the reason and the story that puts it back. `instead` holds events for the time until then (the nurse in four clinics heals without a bill). The story deletes its entries and runs the script. A test fails if a converted map has an action or condition that the game lacks, or if a story is done and its entries are still there.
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

## 2026-12-30: the road ended in Flower City

The review found it with real keys. Iroh, Yangchen, Kataro and Wan in `spyder_dojo2` were left out, because `add_tech` was missing. So Wan never left the door to floor 3, `dojothrimonster:yes` was never set, and Bowie stayed in front of Nimrod.

### What changed

- `add_tech` is built as upstream has it. The four fights are back.
- `Stop!` and `Stop! (2)` of the radio tower are back: since STORY-0239 a lost battle stops the event.
- `demiurge` (Iroh) and `panjandrum` (Kataro) are not in our techniques. The game warns, and those two monsters fight with their own four.
- Yangchen's event calls `add_tech` without `get_party_monster`, in upstream too. So her monsters learn nothing, or the ids belong to an earlier trainer. We follow upstream.
- Monster ids now have the time in them. Before, an old id in a saved variable could be the id of another monster after a page load.
- `water_end_of_desert`, the map behind the intro, creates `water_picnicker`. Upstream has this character, but it is not in the campaign's inventory. `generate-npcs.ts` now takes it too. The test for unknown characters skipped maps with their events in the map file. Now it reads all maps, and finds no other.

### Why the simulation missed it

`spyder_wayfarer_inn1` shows a flashback in `spyder_nimrod_room`, and the scene brings the player back. The simulation let the player walk out of that room, and so came past Bowie. Now such a scene is no place to walk from. The new simulation gives 46 of 98 maps without this fix, ending in Flower City, and 83 with it.

### Reachable before the import, but not now

Of the 52 maps that `main` reaches, 50 can be reached. The other two are closed as in upstream:

- `spyder_routec`: over water only, from Candy Town and Candy Port (surfing, STORY-0307).
- `spyder_routeb`: from Route E (surfing) past Calliope, who lets nobody by before `kernelquestbegin:yes`.

### Still cut off

| Maps | Why |
| --- | --- |
| `routec`, `routed`, `routee`, `dryadsgrove`, `cotton_tunnel` | surfing (STORY-0307) |
| `omnichannel2`, `3`, `4` | the way down waits for STORY-0311 |
| `radiotower` | after the top of the Omnichannel (STORY-0312) |
| `routeb`, `datacenter` | surfing, then Calliope on Route E until `kernelquestbegin:yes`. Mom's scene in Cotton Town sets that, but it needs `bumpintomom:yes`, which only upstream's healing center sets. Ours is an older copy (STORY-0262) |
| `timber_walledgarden1`, `2` | the gold pass, which is in the datacenter |
| `dragonscave` | from Route C (surfing). Nigel stands in front of the door until `hospitalcure:yes` |
| `brideswood` | its doors in Paper Town, Route 1 and Route 2 have no open way to the rest of the map, even with surfing (STORY-0256) |

`Billie encounter` in `spyder_dojo4` still waits for `set_tuxepedia`. It does not block the road.

### Evidence

Real keys, on port 8115, each part in a new game with two monsters of level 90:

- Iroh, Yangchen, Kataro and Wan won, Wan left the door, up to floor 3. Lost to Iroh and to Wan: woke in the clinic of Flower City and could walk.
- Floor 3: all five and Tu. Floor 4: Thri, his gift, and `dojothrimonster:yes`.
- Without that variable Bowie stands before Nimrod. With it Bowie is gone; in through the door, the rebel, up, the flashback scenes and their fights, and down on the other side.
- Tru and Bowie in Nimrod won, the guard gone, out to the west side, Route 5, Goliath, Timber Town.
- Radio tower: Beaverbrook won and lost, and the announcement.
- `qa/clinic-whiteout-test.ts` in five clinics (in four the nurse stands at x=5), and `qa/lost-battles-test.ts zoolander`.

The parts were not played in one game. Variables and won battles of earlier parts were set by script.

## Deliberate difference: Donald on floor 3 of the Scoop

Added by the reviewer, on the coordinator's decision. When the player comes onto (10,10) of `spyder_scoop3`, upstream sends Donald to (10,9). That is a one-way stair, so he slides up to (10,6) and stays there. After the battle the player goes up the stairs, stops on (10,7) in front of him, and cannot leave. The running upstream game does the same.

Ours sends him to the right side of the player, (11,10). For a player on (11,10) he is there already. `left-out-events.yaml` holds both events for good.

Played with real keys, from (10,10) and (11,10). Won: up the stairs and on to floor 4. Lost: the player wakes up and can walk. A script over all maps, for each trainer who walks up to the player, finds no second case. It takes the other characters at their first place.

## Review: PASS

See QA.md. Two faults were found and fixed on the way: the road that ended in Flower City, and Donald on the stairs. Not played: the upper hospital and the maps that need surfing.
