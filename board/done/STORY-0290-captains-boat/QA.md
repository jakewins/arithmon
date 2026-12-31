# STORY-0290 QA

**Verdict: PASS** (2026-12-31, by a reviewer who did not build it). Nothing changed. The flashback is split off: STORY-0418.

Real browser and real keys unless it says otherwise.

## Can the boat strand anybody?

No case found.

| Tried | Result |
| --- | --- |
| All 25 pairs with the list of five, all 16 with the list of four | Tile and facing as the baseline, `rivergoto` is `nothing`, the player walks |
| Five towns in four states | One list, of the right length. Cancel sets nothing and nothing asks again. Candy Port is silent without `seencandy` |
| Save and load on each landing, one Rockitten of level 5, no money, no centre stored | The same tile, and the captain is there |
| On foot from each landing to every door of the town | Paper: Route 1. Leather: Route 3, the park, the centre. Flower City: Routes 4 and A, the centre. Timber Town: Route 5, the tunnel, the centre. Candy Port: Candy Town, the inn, Diamond Hill |
| A loss after each landing, no centre stored | The bedroom in Paper Town, healed, free |
| Mashed | Paper Town from every town, and from there back to each of them |
| Enter held for 6 s with repeats | The player stays |

The doors that can't be reached on foot need the board or the story: Nimrod, the dojo, Routes D and E, the sea, the walled garden, Route 5 from the city, and in Timber Town the way to Flower City.
Who sails to Timber Town and walks over Route 5 stands before the signs in Flower City until Tru is beaten. Back to Timber Town is open.

## The whole story

Walked from Flower City over Route A (Koan, Billie, Rosy), the mansion (Lucy), the hole, Catholi, the captain in the cellar, the return, and back to the city. Three times, with the first trip from
Flower City, Leather Town and Paper Town (put into the last two by script). Saved and loaded in the cellar; in two of the three also in the middle of the return. The captain is in the cellar until the
return and after it on each landing, never twice on a map, and the friends are gone.

## Old saves

A save made by hand for each. From the first mansion, also with `foundcaptain`: Route 3, and no captain in the towns. On the captain's tile in each town: the player can walk off.
`leaveNimrod` after a trip: Timber Town, its centre and scoop, Route 5 on both sides of Goliath, the north west of the city, Tru's office, Leather Town and Candy Port keep the save. In Tru's office the fight with Bowie
comes at once, and a loss leads home. Without the captain and without a win, Timber Town and Route 5 lead to the clinic. After a win over Goliath or Tru the save stays.

## The two event files

- **Timber Town**: the importer writes the same file again, so the second question stays away.
- **Paper Town**: the importer writes this map only when it is named, never with `--again`. Then the second question comes back, with all else that is our own in that file. `captains-boat.test.ts` fails in that case.

## Not checked

- Saves written by an old version. Those above are today's, edited.
- The time of a trip, and the pictures of the landings pixel by pixel.
