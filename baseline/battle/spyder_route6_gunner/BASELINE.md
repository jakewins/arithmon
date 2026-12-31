---
feature: The nine trainers of Route 6
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_route6.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_route6
  tile: differs for each trainer, see capture.py
  variables: driver default (`POST_INTRO`) and `route6billie:yes`
  party: [[propellercat, 90], [possessun, 90]], for a loss [[rockitten, 5]]
---

# Gunner and the other trainers of Route 6

## Summary

Nine people from Greenwash's surroundings, with monsters of level 20 and 30. Most of them talk about the laboratory that was shut and about enforcers who take monsters away.

## Behavior

| Trainer | Stands          | Sight              | Monsters                     | Money | Before / after                                                                                                                                                                                                            |
| ------- | --------------- | ------------------ | ---------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maxwell | (10,5) left     | (4,5) to (9,5)     | Propellercat 30, Birdling 30 | 600   | "I don't understand! Last month, they were so excited about Fusion technology. And now they say they have to shut it down, destroy it ..." / "I just hope they don't decide its safest to put down the tuxemon we fused!" |
| Orion   | (21,6) up       | (21,2) to (21,5)   | Spighter 20, Zunna 30        | 500   | "I was in the middle of a very important experiment." / "I hope I get back before my experiment melts down!"                                                                                                              |
| Mungo   | (32,3) left     | (29,3) to (31,3)   | Noctula 20                   | 200   | "I can't believe they locked us out of Greenwash HQ. I was getting so close to a cure for the virus!" / "I guess the bosses got spooked by the latest Fusion developments."                                               |
| Blair   | (35,9) left     | (27,9) to (34,9)   | Grintrock 30, Grinflare 30   | 600   | "Something's fishy." / "I heard they kicked all the researchers out of Greenwash HQ. And now they're confiscating tuxemon and taking them to the Hospital!"                                                               |
| Richard | (26,11) right   | (27,11) to (32,11) | Hydrone 30, Pigabyte 30      | 600   | "Man, the one day I leave the computer and go for a walk, this happens!" / "Worst. Day. Ever."                                                                                                                            |
| Frances | (32,8), wanders | none, by A         | Narcileaf 30, 2 Shybulb 30   | 900   | "My Narcileaf keeps the finest garden in all the land." / "You must come visit some time."                                                                                                                                |
| Ping    | (25,6), wanders | none, by A         | 2 Foofle 30                  | 600   | "Psst, have you heard? The enforcers are confiscating tuxemon from everyone in Candy Town." / "They won't stop there ... eventually they'll confiscate all tuxemon if they think they can get away with it"               |
| Rigel   | (28,16) down    | none, by A         | Ignibus 30                   | 300   | "We might as well battle - there's nothing else to do at the moment!" / "Now there's nothing to do."                                                                                                                      |
| Gunner  | (30,17) up      | none, by A         | Enduros 20, Viviteel 20      | 400   | "Excuse me, no entrance permitted. All Greenwash employees must stay outside of the city." / "You're not a Greenwash employee? I've heard that one before!"                                                               |

- **B1** A trainer with sight walks up to the tile next to the player, however far, speaks and fights (outputs `win …`). All five also fight when spoken to.
- **B2** After a win they stay, their sight does nothing, and all but two say the second text when spoken to. Rigel and Gunner say nothing any more: there is no event for it.
- **B3** After a loss they fight again (outputs `lose maxwell`, `lose gunner`).
- **B4** What Gunner does after the win: `baseline/event/route6-log` B2.
- **B5** Techniques: Propellercat beam, perfect_cut, bubble_trap, tip. Birdling egg_smash, fluff_up, altitude, peregrine. Spighter blossom, overgrowth, shadow_boxing, wing_tip. Zunna muddle, sleep_bomb, shrapnel, crystal. Noctula goad, font, take_cover, font. Grintrock avalanche, surge, stampede, hammerhead. Grinflare avalanche, fire_claw, give_all, flamethrower. Hydrone perfect_cut, peregrine, time_crisis, viper. Pigabyte electroplate, beam, bullet, bubble_trap. Narcileaf and Shybulb solar_synthesis, sting, sleeping_powder, fester. Foofle crystal, assault, nest, avalanche. Ignibus boulder, one_two, fire_claw, tinder. Enduros stampede, mending, surge, fledgling. Viviteel spit_poison, wallow, rust_bomb, constrict.

## Every event

Create, Talk and Post Talk of the nine: the table and B1 to B4.

## Looks like a fault upstream

- B2: Rigel has no words after the battle.
- "its safest" should be "it's safest" (Maxwell).

## Notes

- For Maxwell to Richard, Frances and Ping were taken away, since they walk into the way.

## Assets

None of its own.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_route6_gunner/capture.py"
for a in maxwell orion mungo blair richard frances ping rigel gunner; do $R win $a; done
$R lose maxwell; $R lose gunner
```
