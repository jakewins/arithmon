# Journal

## 2026-12-30: built, ready for review

`spyder.yaml` is upstream's file unchanged (a test compares them) and comes with each map whose `scenario` is `spyder`.
Our `spyder_cotton_tunnel.json` had lost its map properties. They are back, from upstream's map.

### Whiteout

- The file's "Teleport Faint" replaces `whiteout.ts`. Healing comes on the map of the stored place, as upstream.
- A lost battle ends its event in the engine, also under a lock, and frees the controls (`lostBattle.ts`). The event goes on
  only if it still sets a variable that starts a map event for the loser. Today only Billie's first fight does.
- Without a stored place, or with one we do not have, the player wakes in `spyder_bedroom` (3,4). Upstream stays put with
  0 HP and logs an error each frame. That is our deviation, so that nobody is stranded.
- In a clinic the party arrives with 0 HP and walking out brings the player back, as upstream. The nurses of all five clinics
  heal for free, also with 0 money: we have no bill yet. `qa/clinic-whiteout-test.ts` plays this in each clinic.
- Doors and whiteout use one mechanism upstream, so both got its fade (`mapFade.ts`). Measured in ms:

  | | Upstream (frames / 60) | Door | Whiteout |
  |---|---|---|---|
  | Fade out starts to walking again | about 1400 | 1630 | 1240 |
  | Black | 900 | about 1100 | about 770 |

  The runs shared the computer with two other browsers, and one frame there can last 100 ms or more.

### Events that wait

Eight of the 25 events would do harm today. `WAITING_EVENTS` holds them back, and their stories say so:

| Event | Story | Now it would |
|---|---|---|
| Update Time Variables, Day Cycle Outside, Night Day Cycle Outside, Night Day Cycle Inside | 0240 | tint by hours that are not upstream's |
| Set Bonding Variable, Bond Up 1000 Steps | 0246 | leave `start_bonding` in the save and stop the bond |
| Evolution all | 0258 | change a monster without a word |
| Check Max Moves | 0259 | fail: `get_pending_moves` is the one unknown name in the file |

The surfing events (0307) are loaded, but nothing sets what they wait for. "Cheat Code ApexPlayer" works, except that
`char_plague` is still a stub (0281). "Cathedral Bill" writes a bill of 0 into the save, for 0262 to know.

### Per-map copies

There were none: no event in `public/assets/events` has the name or the work of one in `spyder.yaml`. Only the rule went away.

### Evidence

- Real keys: 11 lost fights, each twice (`qa/lost-battles-test.ts`); the whole intro with a lost first fight, which goes on in
  Paper Town with a healed party; a wild loss on Route 1 with the stored bedroom, with no place and with a place on Route 1.
- A save with a fainted party, loaded from the title screen, wakes in the stored café, healed.
- `party_lost_hp` is unset while standing, 7 in the main menu and 10 in the battle menu.
- All scripts in `qa/` ran. `text-substitution.ts` and `spyder-downstairs-test.ts` started to wait after the dialog had opened:
  fixed. `route2-trainers-test.ts` ran out of time beside two others and passes alone. `draw-order.ts` failed on its old way to
  load a save, which `main` has fixed since. `math-variants.ts` needs arguments and did
  not run.
- The test that let no event act after a battle under a lock is gone: the engine now stops such events.

### Not checked

- The radio tower, Wanda and Saturn: we have no such maps yet. A unit test loses a battle under a lock.
- A slow or phone browser. Every door now takes about a second longer.

## 2026-12-30: review passed

Rebased on STORY-0245, 0406 and 0251. In `OverworldScene` a held key does not end an event's walk while a map fades in, and a new
game's picture is above the black of the fade. When STORY-0238 lands, `qa/clinic-whiteout-test.ts` must go to the nurse one tile further left.
