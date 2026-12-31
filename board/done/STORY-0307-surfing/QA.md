# STORY-0307 QA

**Verdict: PASS** (2026-12-31). QA by: a reviewer who did not write the change. Real browser and real keys, held keys with a repeat each 33 ms. For most checks the player was
first put on a tile. Fights were ended by the test, but for the lost one.

## Nobody is stranded

| What | Result |
| --- | --- |
| Computed with my own search: every water tile that can be reached, 16 maps | Each has a way to land or an open door. Only someone who comes from Route C to Route 1 or the grove would have none, and the game puts them on land with a way out. Those doors are shut in the water |
| In and out by held keys, 102 banks on 12 maps, most parts of land and directions; in Leather Town only three, on the long ways | Shut before the question, asked, swam, came ashore, shut again. Where the channel is two tiles wide the held key crosses to the other bank |
| Doors in the water, 48 of 65, 18 of them also with hangs of 300 ms | Open ones: there and at once back, always as a swimmer. Shut ones: "This way is not open yet.", one step back, again for as long as the key is held, and the way back is free |
| Save and load on 32 places: in the water, at doors, and on each bank that only the water reaches; no win near Nimrod and no boat in the save | Same tile and state on 30. The west bank of Route 1 and its water go to (10,4) and (10,6): only Route C leads there |
| A real lost battle in the water, level 3 | Wakes in the clinic in their own look, water shut, saves and loads, walks out |
| Arrow held and Enter mashed at the bank, without and with hangs | The question comes again and again. A fresh key press goes in, or away |
| NO, back, A in the water, YES and then another map (B2 to B6) | As the baseline |

Not swum: 17 doors in Candy Town and Candy Port. Two of them are open, from Candy Town (33,0) and (34,0) to Route 6.

## The whole way

Arachne, Mom, the board; from Timber Town over the water to Flower City; from Leather Town to Route D, the grove, its islet (5,16) and its west (2,3). With the board no save is sent
elsewhere but those in the Walled Garden, see below.

**Flower City and Route D are not joined**, as upstream: rocks close the canal at (25,38), (26,37) and (27,38) (`qa/rocks.png`). Who comes from Route D sees them and turns back. So Leather
Town is the only way to Route D and the grove.

## Shortcuts

| Place | With the board |
| --- | --- |
| Billie on Route 6 | Can't be passed: the zone covers the water. Fight on the sea, then the way is free (`qa/billie.png`) |
| Tunnel: lower floor and Greta | Can be passed over the eastern water, as upstream. No story hangs on them |
| Nimrod and Route 5 | Flower City and Timber Town are joined. Who has the board has been in both or came by the boat |
| Gunner on Route 6 | Can be passed from Candy Town, as upstream |
| Cotton Town's brute, the dojo's yard | The water leads to neither |

## Wild monsters

| Map | Hour | Steps | Battles | One in | Expected |
| --- | --- | --- | --- | --- | --- |
| Paper Town | 23 | 213 | 25 | 8.5 | 8.8 |
| Paper Town | 12 | 280 | 12 | 23 | 25 |
| Flower City | 23 | 490 | 38 | 12.9 | 17 |
| Timber Town | 23 | 242 | 20 | 12.1 | 17 |
| Flower City | 12 | 316 | 6 | 53 | 50 |

The two in the middle are many for half the rate, so I fixed the dice: at 8 in 100 no battle came in 115 steps, nor in 115 more right after battles. At the full rate each step would have
brought one. The surplus is luck. The picture was the sea each time (`qa/sea-battle.png`), the levels those of B9.

## The rest

| What | Result |
| --- | --- |
| Steps while swimming, music, running | Steps count, the town's music goes on. Running works in the water |
| Map on the phone | Shows the town, over the water too |
| A frame of the map with the board | 0.1 ms. Not compared with `main` |
| Drawing order, Timber Town and Route D | No faults |

## Walkability

All 16 exports with the board. No difference on 14. Route C: the five that the journal explains. Timber Town: the two doors of the garden, held back on purpose. On foot: Paper Town and
Flower City no difference, Timber Town the same two doors. Live keys on all but Candy Town and Candy Port, where the live part was cut off by the time.

## Changed in the review

The Walled Garden stays shut until STORY-0314: both door events are held back, and a save in there goes to the town also with the board. In front of it stands the doorman, in the only gap:
"Gold Pass, please." and "This is an exclusive venue for elite battlers." (`qa/doorman.png`). The pass comes from the datacenter, which nobody can reach yet.

## Not checked

- Whole way in one go without being put anywhere; the walk from `main` frame by frame (the builder did that one).
- The daycare's steps with a monster in it, and the contacts' strength: only that steps count.
- Wild monsters in the grove; Route C, Route E and Diamond Hill beyond walkability.
- Boulders and ledges beyond walkability.
