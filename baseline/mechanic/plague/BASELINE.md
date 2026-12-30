---
feature: The spyderbite: how it spreads and what it does
kind: mechanic
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/plagues.yaml
  - tuxemon/monster/plague.py
  - tuxemon/core/effects/plague.py
  - tuxemon/combat/session.py
  - tuxemon/states/combat_state.py
  - tuxemon/states/pc_kennel.py
  - tuxemon/event/actions/char_plague.py
setup:
  map: spyder_downstairs
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 14], [nut, 14]]
---

# The spyderbite

## Summary

An illness that costs nothing but some attacks in battle. It never takes HP and never goes away by itself. It matters only for the shelter and
for the enforcers in Candy Town: `baseline/mechanic/quarantine`.

"Output `harm`" is what `capture.py harm` prints, and so on.

## Behavior

### What an infected monster suffers

- **B1** HP, all values and experience stay the same: on infection, after 400 steps, and at night (output `harm`).
- **B2** In battle an infected monster **loses one attack in eight**. Instead of its attack it sneezes on the foe, which does no damage and infects the foe.
  Once the foe is ill, or immune, all attacks go through as normal.
- **B3** An infected monster can't be stored on the PC: "Virus detected. For the safety of all tuxemon in our system, you cannot store an infected tuxemon." (shelter.png,
  output `shelter`).
- **B4** Nothing shows the illness: not the world, the party list, the monster's page (info-infected.png) or the display in battle. Only the texts of B6 do.

### How it spreads

- **B5** Only from a monster on the field to the one it attacks, with **1 in 8 for each attack**. Upstream's own bite, 5,000 times on each of six kinds: 11.8 to 12.6% (output
  `rule`). Kind, level and HP don't matter. In 240 turns of real battles it passed 21 times, less than one in eight, because not every technique goes at the foe
  (outputs `caught 1`, `caught 2`, `biting 1`, `biting 2`: 7, 6, 3, 5 of 60 turns). It works in both directions, and with wild monsters too.
- **B6** The texts (caught-next.png):

  | When                                      | Text                                                                                                        |
  | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
  | it passes                                 | "Ah ... Ahchoo! Nut sneezed on Rockitten." / "And the technique was lost." / "ROCKITTEN begins to sniffle." |
  | an infected monster's attack goes through | after its own text: "Ah ... Ah. NUT held in a sneeze."                                                      |

- **B7** Never between monsters in the party, by walking or by talking. The others in the party get it only on the field.
- **B8** The game's events give it to the whole party of a character at once with `char_plague`: `baseline/event/botbot-gift`, `baseline/battle/spyder_wayfarer1_victor`.

### Getting rid of it

- **B9** It does not pass with time. A potion, a nurse's heal and a won battle leave it (outputs `harm`, `cures`). No item names it (searched in the item data).
- **B10** There are only two cures, and **both are free**:
  1. the enforcers in Candy Town take infected monsters away, and make them immune as they do (`baseline/mechanic/quarantine`, B2)
  2. the cure on the third floor of the hospital makes the whole party immune (the same, B9)
- **B11** An immune monster can't catch it again: 1,000 bites, none worked, "SQUABBIT wiped it off." (output `rule`). In battle the attack then goes through, so the player reads "held in a sneeze" and never this line (read in session.py).
- **B12** Illness and immunity are saved (output `saved`).

## Looks like a fault upstream

- The bite says "And the technique was lost." every time, also when it works.
- The game knows carriers, natural recovery, and stronger and weaker kinds, but the spyderbite uses none of them (read in plagues.yaml). Recovery is written but nothing calls it.

## Notes

- For a player who does not lose attacks to the sneeze often, the illness is hard to notice. The first sign is usually the PC or Candy Town.

## Reproduce

```bash
R="baseline/tools/run baseline/mechanic/plague/capture.py"
for a in rule "caught 1" "caught 2" "biting 1" "biting 2" harm cures shelter saved; do $R $a; done
```
