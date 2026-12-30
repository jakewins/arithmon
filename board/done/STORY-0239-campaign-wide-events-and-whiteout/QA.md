# QA: campaign-wide events and the whiteout, 2026-12-30: PASS

Against `baseline/event/whiteout` and `baseline/mechanic/campaign-wide-events`. Real keys. The computer was busy (load 60 to 80).

## Losing, each twice in a row

| Case | Result |
|---|---|
| Wild, Cayden, the Enforcer; stored: the café | healed there, walks, can fight again |
| Bjorn, Billie on Route 2, William; nothing stored | the same, in the bedroom |
| Bjorn, with his own fighting tile stored | healed on the spot, not locked |
| Billie's first fight, in the whole intro | the story goes on, healed |
| Roddick with a map 3 s late, or failing twice before "Try again" | the stored place, healed there |
| With the maps of STORY-0238: Beaverbrook (his `Stop!` put back for this), Saturn, Zoolander, Victor by talk and by sight with a place on his own map | the same. No TM, no sledgehammer, no `kernelquest` |

Money, items, experience and storage stay. Of the variables, `party_lost_hp`, the battle's record and an answer to a question change.
Control comes back 1.41 to 1.50 s after the battle, upstream 1.40 s. Characters wander in the café and did not block the way.

## The rule for a lost battle, on every fight

On this branch 17 fights end and one goes on. With STORY-0238 268 end, 37 of which had more to do, and one goes on. It is Billie's first
fight each time. **One fight is wrong: `The cure!` in `spyder_candy_hospital3`.** It sets `hospitalcure:yes` before the battle, so a loss
leaves the mark, the fight never comes again, and `char_plague spyderbite,inoculated` after it never runs. Upstream runs it. No
effect today, as `char_plague` does nothing. Written into STORY-0281.

## Clinics

All five here, and the four new ones of STORY-0238: three beaten visits each, then a save made in there with 0 HP and loaded.
The nurse always healed, for nothing, with one event for each press. Nothing says that the party is fainted or what to do. Here
the nurse is straight ahead: one step and a press. In the maps of STORY-0238 she is one tile to the left, and a press straight ahead does nothing.

## Campaign events

Right today: the surfing events cannot start, the bill and its variables are used by nothing, the hidden kennel is empty.
All 17 together cost 8 to 15 microseconds a frame.

## Map changes

| | Upstream | Ours |
|---|---|---|
| Start to control, ms | 1400 | 1434 to 1482, seven doors |
| Black ends, ms | 1100 | 1150 to 1179 |

Taps of Space, Left and Escape in the black do nothing, then or later. A key held with repeats walks on after the fade, and goes
through one door only.

## Saves

`save.ts` did not change, so `main` reads the new saves. A save from before the slots, at zero, wakes healed, or at 0 in a clinic.

## Not checked

A new game's picture above the new fade was seen only by scripts. A phone. Surfing. All other new fights only by the rule, not played.
