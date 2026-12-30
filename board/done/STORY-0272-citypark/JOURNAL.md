# STORY-0272 journal

## 2026-12-30: City Park as upstream

The map and its 70 events come from `npx tsx scripts/import-maps.ts spyder_citypark`. Nothing is left out. Do not edit the two files.

### Decisions

- **Bobette on (15,17)** turns down upstream, away from the player, because `pathfind_to_char` turns a character that is already there down. Ours turns it to the target, on every map.
- **A reached two tiles** for every character that does not wander. In the park one press made both Mack and Magdalene speak. Now it reaches the next tile, as upstream. Only the nurse of the healing center keeps two, for her counter (STORY-0262). By script, nobody else on our maps needs it.
- **The inventory** added up the two events of a trainer when upstream gives them one name. It now keeps events apart. 64 parties in the campaign are listed right again, and one double line is gone.
- `baseline/map/spyder_citypark`, B6: the line between y=27 and y=28 ends at x=22, not 23. Its own walkability.json lets the player pass at x=23.
- `qa/citypark-test.ts` expected an empty park. It is a new, short test now.
- CREDITS.md names `oceanset_outside.tiles.png` (from STORY-0238): upstream's ATTRIBUTIONS.md does not have it.

### Evidence, with real keys

| Fact | Result |
| --- | --- |
| Map B2 | walkability: 0 differences, 75 live samples agree, 2 have a person in the way |
| Map B3 | from Route 2 to the house, past Bobette, to Leather Town without a battle |
| Map B4 | all five exits, both ways, tile and facing |
| Map B6 | each tile of the seven lines pushed from both sides, nobody gets over |
| Map B7, B8 | the long ledge at all 31 places, the four short ones; never back up. (19,15) is under box 2 |
| Map B9 | all people and signs from every side, words and turning, 13 characters by day and night |
| Map B10, B11 | the nurse from three sides: heals, takes no money |
| Map B14 to B16 | a battle in each of the 30 zones, by day and by night; only upstream's monsters and levels |
| Map B17 | music, and the background by day and night |
| Map B18 | lost to Edith: woke in Cotton Town, healed by the nurse, walked back to Edith |
| Trainers B1 to B7 | all three: words, party, money, XP, every side, won, lost, again after a loss, beaten for good. Bobette sees the player on all three tiles from above and below |
| Boxes B1 to B6 | the item once, from every side, the box gone after a map change |

Old saves, made with the version before this story on each tile that now has a person or a box (13), next to Bobette and in her sight: the player walks off, the person or box answers, and the way to Route 2 is open. In her sight her battle starts at once. The old park had no trainers, so there are no old results to carry over.

### Not checked

- The shares of B16 by many rolls. The table comes from upstream's file.
- The house of the maniac inside (STORY-0275), and the pond (STORY-0307).
- One game played from the start to the park. Each part began in a new game.

## 2026-12-30: review, PASS

Reviewed by an agent who did not write the change. Rebased on `main` 086ad14a, no conflicts. See QA.md for the facts, the numbers
of the three trainers and two findings that are not from this story. No code changed in the review; the inventory was generated again.
