# STORY-0248 journal

## 2026-12-30: built

`StorageScene` is the PC. It opens above the world, and `access_pc` waits until it closes. The boxes are in
`session.kennels` (`src/game/model/kennels.ts`), the locker is the bag `LOCKER` beside the bags of other characters.
`src/game/ui/pcScreens.ts` draws the list of boxes, the pages and the number window.

### Saves

Before this story a seventh monster went to `monsterStorage`. It was saved, but no screen showed it. A load now puts
those monsters in the shelter, after the ones that are there, and in more boxes if there are over 30.

The format has one new optional field, the `limit` of a box. `monsterStorage` stays in the save and is empty.

| Check, in the browser, through the save and load screens | Result |
|---|---|
| Six slots made by `main` (adbc5e8): 1, 31, 75 + 4 + 2 hidden, 30, 0 and 12 + 30 stored | Same party, level, XP, health, techniques, status and bag, no box over 30, also after a second save and load |
| The same without `kennels`, `npcBags`, `bills`, `status` and `time`, as before the slots | Same |
| The text of slot 3 in the autosave's key, loaded from slot 2 | Same |
| Our saves loaded and saved by the game of `main` (0fe94cf), with the locker | Nothing lost |
| `main` then stores one more, and we load that | Nothing lost, the new one is there |
| Loading | Writes nothing |

### Facts, played with real keys

| Baseline | Facts | Result |
|---|---|---|
| ui/pc | B2 to B9 | match |
| ui/pc | B1 | bedroom and rival's bedroom open it. The two cafes and the cathedral were not opened. |
| ui/monster-storage | B1 to B11, B13 to B17 | match, with the differences below |
| ui/monster-storage | B12 | INFO matches. **TECH is not there**: its page belongs to STORY-0250. |
| ui/monster-storage | B18 | health is kept. Held items do not exist in our game. |
| ui/item-storage | B1 to B8, B10 | match. B9 does not occur. For B10, only the text at the PC's menu. |
| mechanic/full-party | B1 to B8, B10 to B12 | match, with the differences below |
| mechanic/full-party | B9 | **not built**: the events of `spyder.yaml` are not loaded yet (0239, 0281). Hidden boxes work. |
| mechanic/full-party | B13 | the count was played. The error for a missing box is only in a unit test. |
| map/spyder_bedroom | B10 to B13 | match |

That the shelter can't be hidden (full-party B11) is only in a unit test.

`qa/pc-storage-test.ts` is the first criterion with real keys: a real catch, two visits, save, page reload, load.

### Keys that were not meant

Each frame hung for 150, 300 or 500 ms. The keys for YES, sent before the question could be seen, released nobody.
Forty quick confirms released nobody. Three quick confirms moved nobody, and one after the menu opened moved one.
With 150 random keys, at half those hangs, party, boxes and releases still add up.

Each new window ignores keys until the player could see it for 0.2 seconds. The page, the lists and the number window
measure that by the clock. By Phaser's time, which runs late on a slow machine, the party list lost a Down that was
meant, and the next confirm put the wrong monster away.

### Differences from upstream, on purpose

- After MOVE the page shows who is there now. When the box is empty, it closes.
- A box holds at most 30. The 31st monster goes in the new shelter, not in the full box.
- A long name gets smaller letters. Upstream does not open the locker.
- Pictures scroll below the heading, and the heading is not cut at the top.
- The limit of a box from `create_kennel` counts.
- The number window says "Space: confirm". Upstream says "A: confirm", but A does nothing here.
- The page scrolls until the whole entry is visible, not only its picture. More than 13 boxes scroll too.
- The box "Kennel" is there from the start of the game, not from the first visit.

Copied although odd: NO after RELEASE leads to the world, MOVE does not ask, DISBAND does not ask, the name KENNEL_1,
"1 Potion have been disbanded."

### Notes

- B16 of `ui/monster-storage` says that the last able monster is grey. In `last.png` it looks like the others, and so
  does ours. The cursor skips it.
- The bag and the party list keep the font of our bag screen.

## 2026-12-30: review passed

By a reviewer who did not write the change. No monster and no item was lost in any save, catch or key plan. Results, three
small changes by the reviewer and the gaps are in QA.md. full-party B9 works now, with the events that STORY-0239 loads.

For wip/maps: `import-maps.test.ts` fails after a merge, also without this story: two entries of
`scripts/campaign/left-out-events.yaml` wait for STORY-0239, which is done.
