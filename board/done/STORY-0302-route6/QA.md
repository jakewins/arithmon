# QA of STORY-0302: PASS

By a reviewer who did not write the change. Played on `main` f425b8c1 and earlier; a loss, old saves on the route and the log again on 9c8ec86d.

| Baseline                              | Result             | Evidence                                                                                                                                                    |
| ------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| map/spyder_route6, moves              | pass               | `qa/walkability.ts`: no differences. `qa/draw-order.ts`: no faults. Four places by day and by night beside upstream's picture                               |
| map/spyder_route6, doors              | pass               | All ten land doors, and the four back from the tunnel and (30,1) of the town, with a held key and with a tap. The two to the tunnel in the water, both ways |
| map/spyder_route6, wild monsters      | pass               | 44 battles in 366 steps on grass (12%, rule 11%), kinds and levels as upstream's table. The builder's lower count had steps beside the grass                |
| map/spyder_route6, music              | differs on purpose | The town's tune after every door, battle and load                                                                                                           |
| battle/spyder_billie-route6           | pass               | See below                                                                                                                                                   |
| battle/spyder_route6_gunner, all nine | pass               | Each sight tile from each open side, words before, after and again, a loss each. `qa/interactables.ts`: 46 work, 0 fail, 7 not checked                      |
| event/route6-log                      | pass               | It shuts the way. With the hatchet's effect run by script it goes, and stays gone after a load and on the next visit                                        |

- **The six doors on (14..19,0)** can't be reached from the town: the ledge at row 1 only goes down, as upstream. The doors at (33,19) and (34,19) stay shut until STORY-0303.
- **Gunner stayed in the gap** for the rest of the visit if Frances or Ping stood on (28,17) or (29,17) at the end of the battle. Mended: talk to Gunner again, and Gunner goes.
  They stand there about 1% of the time.

## Billie

- On foot (3,11) to (3,15) come first, and (3,8) can't be reached without them. (3,9) and (3,10) are river, for swimmers. All eight played.
- Real wins on (3,9) by a swimmer and on (3,13), $1400 each. Real losses on (3,9) and (3,13): no money lost, and Billie comes again.
- The menu doesn't open until the win is noted. Six saves on each side while Billie walks away: after a load Billie is gone and doesn't come again.
- Mashed keys, alone and with a held arrow, Space or Enter: one battle, and the player is free afterwards. Who runs ahead over the bridge or leaves by the tunnel is not caught in anything.

## Frances and Ping in the gap

Simulated, 240 visits of 10 minutes: the gap at (30,13) and (30,14) is shut 1.2% of the time, mostly 2 seconds, 10 at the longest. Played: who looks at the one in the gap holds them there,
as everywhere, and one turn away sets them free after a second.

## The way back and the numbers

- Walked: the tile before Gunner to the tunnel's nurse, and Timber Town's café to Billie (table 142, counted 143 around the people).
- Own simulation, strongest / any technique, two helpers: Billie at 35 73 / 35 (table 71 / 31), at 40 95 / 66 (91 / 64); Blair at 30 60 / 21 (61 / 22); Orion at 30 84 / 61 (81 / 54).

## Old saves

On the route: without a win by Nimrod or the captain's boat they go to Flower City's clinic, with either they stay. All land ways to the route lead past one of the two. In Candy Town an old save stays where it is.

## Candy Town's door stays open

Played with a healthy party, and with an infected party at 1 HP and no money. Nobody takes a monster, the café and the nurse heal for nothing, the lifts and the PC work, the soldier's story ends well with YES
and NO. Nothing is lost for good:

- Garvan's and Trafford's one chance is used up. It is a delay: a monster taken later waits in the box until the cure.
- The soldier's NO: STORY-0303 lets the child ask again.
- One painting sold: the others can't be sold afterwards, as upstream.

On the hospital's second floor Lesley, Melanie and Trafford stand on one tile, as in upstream's data, and all speak at once. For STORY-0309.
