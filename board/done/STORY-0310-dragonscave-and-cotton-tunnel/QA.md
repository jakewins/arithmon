# QA: STORY-0310, the Dragon's Cave and the Cotton Tunnel

**PASS**, after two faults in Benden's scene were fixed in the review. Played by someone who did not build it. "Own" means played or computed again in the review; "builder" means only the builder's result in JOURNAL.md stands behind it.

## Faults found and fixed

1. **A slow reader was dragged along.** Benden's walk began about 5 seconds after the win, also with Benden's words still open. Mallory's words lay over them, then the old words came again, and the healing came last. Now: words, healing, walk, Mallory, Ray.
2. **Shut in after a load.** With a save and a load while Benden walked, the player could run past Ray, beat Mal, and stand shut in behind Benden (17,10) and Ray (18,9). Now the keys are locked while Benden leads.

## baseline/map/spyder_dragonscave

| Fact     | Result                 | Evidence                                                                                                                                                                                                        |
| -------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B1       | pass                   | Own: pictures by day and night                                                                                                                                                                                  |
| B2       | pass                   | Own: no differences before Benden and with Drokoro gone, with moves by keys                                                                                                                                     |
| B3       | pass                   | Own: from Route C in, through the hole into the tunnel                                                                                                                                                          |
| B4       | pass                   | Builder: rates, kinds and levels                                                                                                                                                                                |
| B5       | pass                   | Own: Tomas, Daenny, Griffin, Benden met on foot; real wins against Lessa (370) and Cailin (360), and a real loss to each and to Tomas                                                                           |
| B6       | pass                   | Own. "Mallory: " in front is decided                                                                                                                                                                            |
| B7, B8   | deliberately different | Own: a win, a loss, a draw, a real battle, starts on each tile of the walk, slow reading, an evolution and a new technique after Benden and after Ray. The way to the door, the nurse and Mal is free each time |
| B9       | pass                   | Own                                                                                                                                                                                                             |
| B10      | pass                   | Own: Ray, Mal, Lucille and Tru on foot in a row; Mal's real win 400                                                                                                                                             |
| B11      | deliberately different | Own: Mal fights again after a real loss                                                                                                                                                                         |
| B12      | pass                   | Builder                                                                                                                                                                                                         |
| B13, B14 | pass                   | Own: a real loss to Tomas leads to the clinic in Candy Town, and the swim back to the cave was played                                                                                                           |

## baseline/battle/spyder_nimrod_tru-cave

B1, B2, B3 pass, own: a real win pays 1200. B4 builder. B5 pass, own: fights again after a real loss.

## baseline/event/wild-drokoro

B1 builder. B2 to B6 pass. Own: a real win, a real loss, and a catch with a full party and a full Kennel (30), after which Drokoro is in a new box. Drokoro is gone and the way is open each time. Running is the builder's result.

## baseline/map/spyder_cotton_tunnel

| Fact   | Result | Evidence                                                       |
| ------ | ------ | -------------------------------------------------------------- |
| B1, B2 | pass   | Own, both states                                               |
| B3     | pass   | Own: all doors; shut, the words and back to (3,14)             |
| B4     | pass   | Builder                                                        |
| B5     | pass   | Own: Imperial Potion. The others by `qa/interactables.ts`      |
| B6     | pass   | Own: both words                                                |
| B7     | pass   | Own: a real win pays 700, a real loss, and Carlos fights again |
| B8, B9 | pass   | Own, by `qa/interactables.ts`                                  |
| B10    | pass   | Own                                                            |

## Beyond the baselines

- **From the cure to Cotton Town in one go**, by keys, on the merged code: hospital, Candy Town, swim, past Nigel, a loss and back, all fights, a save and a load behind Ray, tunnel, town, and into Omnichannel, where the story goes on.
- **Too early**: a child with the board can enter the tunnel from the grove, and always leave it again. The brute at (3,36) in Cotton Town shuts the way from both sides, with words.
- **Old saves** in the tunnel at nine places: with the board nobody moves; without it they go on in Cotton Town (5,36).
- **Petrified Dung**: "The Petrified Dung will be used up. Allow evolution?", then Vivipere became Vividactil and the item was gone.

## Not checked

- Upstream's pictures were compared by eye for the hall of Drokoro only.
- The wild monsters' rates were not counted again.
