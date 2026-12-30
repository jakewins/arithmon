---
feature: The keeper's Vivipere
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_petshop.yaml
  - mods/tuxemon/db/monster/vivipere.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_flower_petshop
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 12]], for the forms also that form at level 26
---

# The keeper's Vivipere

## Summary

Denzel gives a Vivipere 5 and wants to see what it morphs into. Of its seven forms **only Vivicinder counts**, once, and brings a second Vivipere. For the six others nothing happens.

"Output `gift`" is what `capture.py gift` prints, and so on.

## Behavior

- **B1** The first talk: "I found these eggs in the bough of a tree, and hatched them!" (gift-1.png) / "They appear to be a previously unknown tuxemon." / "I call them Vivipere! I wonder what they morph into." / "Tell you what, why don't I give you one and you can
  come back and tell me what it morphs into!" / "Vivipere", in the middle of the screen. A **Vivipere, level 5**, is in the party, `flower_talkedpetshop` is `yes` (output `gift`).
- **B2** With a full party it goes to the box "Kennel", and no text says so (output `full`).
- **B3** Each later talk: "Did you get Vivipere to morph yet?" Without Vivicinder in the party that is all (output `gift`).
- **B4** With a **Vivicinder** in the party, right after that: "You got it to morph?" / "..." / "And you did it in that particular way?" / "I see. Hmmm, I don't really like the look of that morph." / "If I give you another Vivipere, can you bring it back if it ever morphs into something different?" /
  "Vivipere". A second Vivipere 5 is given, and the player keeps the Vivicinder (output `form vivicinder`). `shows_vivicinder` is `yes`: never again.
- **B5** With Viviphyta alone, or with Vividactil, Viviphyta, Vivisource and Viviteel after the Vivicinder: only the question of B3, three times (outputs `form viviphyta`, `all`). Vivitrans and Vivitron have the same condition (from source).
- **B6** So the player gets **at most two Vivipere** from Denzel, and three texts are all there is to read.
- **B7** The front door sets `check_vivipere_morph` to `no`, the back door doesn't (outputs `keep`, `backdoor`). The only difference the player can see: who was asked, leaves by the back door and comes back with a Vivicinder
  gets B4 at once, without a talk (output `backdoor`).
- **B8** How it morphs (from source: vivipere.yaml):

  | Form       | How                                               |
  | ---------- | ------------------------------------------------- |
  | Vivicinder | knows the technique `salamander`                  |
  | Viviphyta  | element wood                                      |
  | Viviteel   | level 24, female                                  |
  | Vivisource | level 24, male                                    |
  | Vivitron   | level 26                                          |
  | Vivitrans  | inside a building                                 |
  | Vividactil | petrified dung, or a fossil of Shammer or Rhincus |

## Looks like a fault upstream

- **Six of the seven forms are never noticed.** Their events ask for `check_vividactil_morph` and so on, and nothing sets those. Only `check_vivipere_morph` is set, which the event for Vivicinder reads.

## Notes

- The later talks were tried with `flower_talkedpetshop:yes` set by the script and forms made by the script. The morphs themselves are not recorded here.

## Reproduce

```bash
R="baseline/tools/run baseline/event/vivipere-gift/capture.py"
$R gift; $R full; $R form vivicinder; $R form viviphyta; $R all; $R keep; $R backdoor
```
