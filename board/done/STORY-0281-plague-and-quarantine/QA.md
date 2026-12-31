# QA: STORY-0281 The illness, quarantine and cure

**Verdict: PASS**, with one decision for the user below.

By a reviewer who did not write the change, on 2026-12-31, on `main` 33da34cb, in headless Chromium with real keys. Parties, places and illness
were set by hand. The PC, the release and most catches were checked before the last two rebases. Old saves, a battle and two catches were checked again after them.

## Can the illness trap or rob a child?

Nobody gets stuck, and nothing is taken. He can always walk, fight, heal, catch and lose. One case limits his choice of party:

**With six ill monsters in the party, no other monster can join until the cure.** The PC refuses ill monsters, and with a full party the shelter
offers only RELEASE. New catches and gifts go to the shelter and wait there. The only way to free a place is to release an ill monster for good.
The short way into this: say YES to the Botbot with five or six monsters in the party.

| Ill in the party | Result |
|---|---|
| 1 to 5 | a free place, or a healthy monster that can be put away: any monster of the shelter can join |
| 5, and one healthy | the healthy one goes, then an ill one from the shelter can come |
| 6 | as above. RELEASE one, then the one in the shelter joins |
| 1, caught a healthy one | it joins, healthy |
| 6, caught a healthy or an ill one | it goes to the shelter as it is |
| all, healed by Norm, then a loss | full HP, still ill, wakes at the inn |

An ill monster in the shelter during the cure stays ill, and nothing cures it later. Upstream is the same.

## Checks

| Check | Result |
|---|---|
| Odds, 20,000 turns for each side | 0.126 and 0.126 (1 in 8) |
| 41,888 random turns with statuses and techniques of several turns | no illness or immunity lost, no text over three lines, nobody stays hidden |
| A sneeze with charging, charged up or exhausted | differed: the status stayed. Fixed, with a test |
| A landing or a foreseen hit | never a sneeze, as upstream, which chooses it with the technique |
| Saves of 84f13e42 and d3af51d7, without `hospitalcure`, with yes and no | load. Only "yes" makes the party immune |
| A save with one monster ill and poisoned, one immune and poisoned | both keep both |
| The new save in both older versions, and back | loads. The illness is lost there. With "yes" all are immune again |
| Cure in the hospital, battle won, load | immune |
| Seizure in Candy Town with upstream's events put back, all ill, load | Nudiflot, and he walks out |
| Upstream's code against ours: who catches it, immunity, storage, evolution, trainers | same, except the differences in `engine-audit.yaml` |

## Not checked

Two to four ill monsters at the PC (read only: the rule is the same as for one and five). The gifts of Ruff and the pet shop to six ill monsters:
they use the same `add_monster` as the Botbot, and Ruff could not be given back while he waits in the shelter. The new save in a version with
`lastingStatus` but without the illness (24ec9bd4). Evolution of an ill monster in the running game (read only). A real save of the player.
