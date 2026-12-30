---
feature: When the game saves, and what a load brings back
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/save_system/save.py
  - tuxemon/save_system/save_state.py
  - tuxemon/event/actions/save_game.py
  - tuxemon/event/actions/load_game.py
  - tuxemon/event/actions/autosave.py
  - tuxemon/entity/npc.py
setup:
  when: {map: spyder_bedroom, tile: [1, 4], party: [[rockitten, 5], [nut, 3]], items: {potion: 2}}
  load: {map: spyder_paper_town, tile: [14, 8], party: [[rockitten, 5], [nut, 3]], items: {potion: 2}}
---

# Saving

## Summary

Only the player saves, from the world menu. A load puts back the player, the bag, the party and the story as
they were, on the same tile. A new game leaves the saves alone. The screens are in `baseline/ui/save-and-load`.

## Behavior

"when" and "load" are the outputs of the two runs of `capture.py`.

- **B1** A rest in bed saves nothing. It heals the party and sets the place to wake up after a defeat (when: "bed").
- **B2** Stairs to another map save nothing (when: "stairs").
- **B3** A battle saves nothing (when: "after the battle").
- **B4** The `autosave` action saves to slot 0, a slot of its own, and shows no message (when: "autosave action"). No
  map or event of the spyder campaign uses it. From source, not observed: `grep -rn autosave mods/tuxemon/maps`.
- **B5** A save holds, among others, the picture of the map, the time, the player's map, tile, facing, name, looks and
  variables, the money and bills, the items, the party, the monster boxes, the journal, the battles with
  their results and the place to wake up after a defeat (load: "file").
- **B6** A load brings back the map, the tile and the facing (load: "saved" and "loaded in the world").
- **B7** It brings back HP and statuses. It does not heal (load: hp 7, status poison).
- **B8** It brings back the money, the items and the place to wake up after a defeat (load).
- **B9** Variables are as in the save. One that was set after the save is gone (load: `qa_kept` is "one", there is no
  `qa_new`).
- **B10** The time of day is that of the clock, not of the save (load: saved at 12, loaded at 20: `hour` is 20).
- **B11** NPCs start at their first places, and the map's events and music start again (load: "same NPC places",
  "events").
- **B12** The player can walk at once: no message and no menu (load).
- **B13** A load from the title gives the same as a load in the world (load: "loaded from the title").
- **B14** New Game does not ask about the saves and does not change them (load: "slot 1 is as before").
- **B15** The bond of a monster does not come back: it is 25, the start value, after a load (load: bond 55 becomes 25).
  This looks like a bug: the file has it one level too deep.

## Assets

None.

## Reproduce

```bash
for part in when load; do baseline/tools/run baseline/mechanic/saving/capture.py $part; done
```
