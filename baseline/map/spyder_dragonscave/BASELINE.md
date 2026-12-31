---
feature: The Dragon's Cave
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dragonscave.tmx
  - mods/tuxemon/db/encounter/spyder_dragonscave.yaml
setup:
  map: spyder_dragonscave
  tile: [12, 38]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The Dragon's Cave

## Summary

20x40 tiles. Below, five dragonriders and wild monsters on every step; in the middle Benden, who leads the player in; above, four of the Pillars' people, and Drokoro. Behind Drokoro the tunnel to Cotton Town opens.

**After Benden's scene and a win over Ray the player is shut in with the nurse until the map is loaded again (B8).**

## Behavior

- **B1** Look: map.png. Background `cave`, no music of its own.
- **B2** Walkability: 330 tiles, every step walked, no mismatch, from (12,39) and (16,5).
- **B3** Doors: (12,39) down leads to `spyder_routec` (12,24), down (output `benden back`), (13,39) as well, from source. (16,1) up leads to `spyder_cotton_tunnel` (3,16), up (output `drokoro won`, tunnel.png), but only with `dragonscavedrokoro:yes`.
- **B4** Wild monsters come on **every** tile, about one in 9 steps, until Benden is beaten, then never again, on the whole map (outputs `grass`, `grass after`). By day Agnite 38% and Embra 37%, 25 to 28, Agnidon 13% and Ruption 12%, 20 to 25. By night the same four, 28 to 30 and 25 to 28 (night from source).
- **B5** The riders. They fight once, on sight or when spoken to, stay, and repeat their last words (outputs `win`):

  | Rider   | Stands       | Sees               | Team                      | Money | Avoidable | Before / after                                                                                                                                                                                                                             |
  | ------- | ------------ | ------------------ | ------------------------- | ----- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Tomas   | (18,33) left | (15,33) to (17,33) | Allagon 35                | 350   | **no**    | "Once we each rode a dragon. That was long ago. But just recently a new-born dragon appeared above this island, and crawled into this cave." / "As you can see, the age of the dragons has passed. The hatchling dragon is our last hope." |
  | Lessa   | (16,19) down | (16,21) to (16,23) | Allagon 37                | 370   | yes       | "We stand guard over this, the last dragon. We don't know where it came from or why it hatched. We thought all dragons had hatched long ago." / "Maybe someone will come who has the power to defeat it."                                  |
  | Cailin  | (7,26) right | (8,26), (9,26)     | Dragarbor 36              | 360   | yes       | "This is our last duty. Dragarbor is so very tired." / "Thank you."                                                                                                                                                                        |
  | Daenny  | (12,31) up   | (12,27) to (12,30) | Eaglace 37                | 370   | **no**    | "Prepare to be defeated!" / "You may have bested me, but you'll never best Benden."                                                                                                                                                        |
  | Griffin | (7,38) up    | (7,33) to (7,37)   | Bigfin 35                 | 350   | **no**    | "I wonder what it would be like to be swallowed by a dragon ..." / "Oh well - pobody's nerfect!"                                                                                                                                           |
  | Benden  | (4,15) down  | (5,15)             | Dragarbor 36, Sapragon 38 | 740   | **no**    | "I am the last and most powerful of the dragonriders." / see B6                                                                                                                                                                            |

### Benden's scene

- **B6** After the win (output `benden`): "You have proven yourself a worthy opponent for Drokoro." / "I will show you to the sacred inner chamber - after I heal you." The party is healed. Benden walks to (17,10), the player behind, to (17,11). A voice, Mallory's, without a character to be seen (benden-scene-2.png): "The Drokoro is ours!" / "We got Shaft to dig it up from beneath Route 3, and we would have kept it if that infuriating kid hadn't interrupted our plans." / "It is time for the Pillars to combine their strength and rule this region outright!" / "Too long have we let the Cathedral and the public tell us what can and cannot be done with Tuxemon." / "When we use Greenwash's fusion technology to combine this Drokoro with the killer robots built by Nimrod, we will be unstoppable!" / "And the best part is, Omnichannel will tell the public that this is all in their best interests - and the public will believe them!"
- **B7** The walk to (18,10) leads over Ray's tile (17,11), so **two events run at once**: "All we want to do is create a mega-corporation that takes over the government. Is that so wrong?" comes between Mallory's last page and Benden's "Please, Red. If you can't stop these villains, all is lost." (benden-scene-9.png), and the battle with Ray starts right after.
- **B8** **The trap.** After a win over Ray, Benden stands on (17,10) and Ray on (18,9), next to each other in a corridor two tiles wide (inner.png). Both are silent. There is no way on to Mal, only down to the nurse and out (output `benden`, "ways"). They go when the map loads again: on foot out to Route C and back past all the riders, who are beaten (output `benden back`), or by saving and loading (output `benden reload`). Whoever **loses** to Ray comes back to an open way, for Benden is at (4,15) then. If Ray was beaten before, the player ends on (18,10), and is shut in the same way (output `benden ray`; it can't happen in play).
- **B9** `dragonscavebenden2:yes` is set before Ray's battle, so the scene comes once, whatever happens next. Benden stands at (4,15) again on the next visit and says nothing.

### The Pillars' people

- **B10** All four stand on the only way to Drokoro (output `inner`), and all were met on foot in a row (output `to-drokoro`). They speak only by sight, not with A, and are gone when the map is loaded again:

  | Who     | Stands       | Sees             | Team         | Money | Before / after                                                                              |
  | ------- | ------------ | ---------------- | ------------ | ----- | ------------------------------------------------------------------------------------------- |
  | Ray     | (18,9) down  | (17,11), (18,11) | Ghosteeth 40 | 400   | B7 / "You're taking away my freedoms."                                                      |
  | Mal     | (7,10) right | (11,9), (11,10)  | Djinnbo 40   | 400   | "You have gotten in our way too many times!" / "Ah ha, you fell right into my trap!"        |
  | Lucille | (4,4) down   | (4,7), (5,7)     | Coleorus 40  | 400   | "The Pillars are the only way we'll get anything done around here." / "You'll regret this." |
  | Tru     | (10,6) up    | (10,4)           | three of 40  | 1200  | `baseline/battle/spyder_nimrod_tru-cave`                                                    |

- **B11** Mal comes only once, also after a loss: `dragonscavemal:yes` is set, and the way is free (output `sight mal … lost`). The others fight again.
- **B12** The nurse, (18,13) left, heals as often as asked, free: "Hey, you look tired. Let me help you feel better!" / "All better! I'm glad I could help. You were looking a bit rough there for a second." (output `talk`). She can be reached from the first visit on, once Benden is beaten.
- **B13** Drokoro: `baseline/event/wild-drokoro`.
- **B14** A loss wakes the player at the place stored last. The cave stores none.

## Every event of the map

| Event                                                                 | Fact                                     |
| --------------------------------------------------------------------- | ---------------------------------------- |
| Create, Talk (2) and Post Talk: Tomas, Lessa, Cailin, Griffin, Daenny | B5                                       |
| Create Benden, Talk Benden (2), Benden Defeated                       | B5 to B9                                 |
| Create and Talk: Ray, Mal, Lucille                                    | B7, B10, B11                             |
| Create Tru, Talk Tru                                                  | `baseline/battle/spyder_nimrod_tru-cave` |
| Create Drokoro, Get Drokoro (2), Remove Drokoro                       | `baseline/event/wild-drokoro`            |
| Create Nurse, Talk Nurse                                              | B12                                      |
| Encounters                                                            | B4                                       |
| Teleport to Cotton Tunnel, Teleport to Route C                        | B3                                       |
| Environment                                                           | B1                                       |

## Looks like a fault upstream

- **B8**, the player is shut in after a win. Plainly not meant.
- B7, Ray speaks before Benden has finished.
- B6, Mallory speaks without being there. The next words come from Ray, so it looks as if Ray had said it all.
- B11, Mal's last words, "you fell right into my trap", come after Mal's own defeat.

## Notes

- The robots of B6 are the monsters of `spyder_omnichannel2`.

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_dragonscave --verify --start 12,39 --start 16,5
R="baseline/tools/run baseline/map/spyder_dragonscave/capture.py"
$R map; $R ways; $R inner; $R to-drokoro; $R grass; $R grass after; $R talk spyder_dragonscave_nurse
$R benden; $R benden ray; $R benden back; $R benden reload
for t in tomas lessa cailin griffin daenny; do $R win spyder_dragonscave_$t; done
$R sight mal 11 9 l; $R sight mal 11 9 l lost; $R sight ray 18 11 u lost; $R sight lucille 5 7 u
```
