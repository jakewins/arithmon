---
feature: Special effects of techniques
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/db/technique
  - tuxemon/core/effects
  - tuxemon/formula.py
  - tuxemon/combat/action_queue.py
setup:
  party: [[rockitten, 10], [budaye, 10], [budaye, 9]]
  foe: rockat of level 10
  both: 6000 of 8000 health, 100 in each stat, ours acts first
---

# Special effects of techniques

## Behavior

The part of `capture.py` is in brackets.

- **B1** A technique that changes the element gives the monster only that one, until the end of the battle: "ROCKAT is
  WATER type!". With the same element: "ROCKAT is already EARTH!". Orbs and Shapechange draw one by chance [switch].
- **B2** Solar Synthesis healed 67 at 12:00, 37 at 8:00 and 0 at 20:00: "The lack of sunlight prevents the healing."
  Inside it does the same as at night. The amount is (7 + level _ 2) _ (the shape's health / 2) \* (1 - (hours from noon /
  6)²) [sun].
- **B3** Feint and Starfall end a positive status of the foe, not poison. Surge ends the user's own. Neutralize ends the
  status of both and gives both their own elements back [remove, switch].
- **B4** Suck Poison takes its power only: a poisoned user is rid of its poison, and the foe does not get it [remove].
- **B5** Several hits: each hit is rolled until one misses, "Hit 3 time(s)!" [hits].
- **B6** Altitude, Burrow Blast, Depth Charge, Rift Dash and Oven: the user is out of reach for the rest of the turn, so a
  later attack misses. At the end of the same turn it uses Hawk, Strike or Fire Ball. After Oven it stays out of reach for
  the rest of the battle [hide].
- **B7** Tooth for Tooth takes half of the foe's full health from both. Panjandrum takes a quarter from the foe [share].
- **B8** Undertaker: the user faints, and the foe loses the health that the user had. The foe gets Prickly [share].
- **B9** Combat Clone gives Elemental Shield, and three turns later "Rockitten used Combat Clone!" comes again. It took no
  health in either turn [foresight].
- **B10** Gold Digger gave $17 and took no health: the money is the damage of the technique. On a miss the user loses as
  much health [money].
- **B11** Pouch changed nothing: the other techniques recharged by one, as always [pouch].
- **B12** Scope shows the stats of its target: "AR:100 DE:100 ME:100 RD:100 SD:200" [all parts].

- **B13** Some techniques are aimed at the user, and their records name the foe: Revenge Stance, Sudden Glow, Mystic
  Blending, Static Field, Sleeping Powder and Levitate. Used by the player, all their statuses come to the user: Revenge
  Stance gives it Revenge, and Sleeping Powder puts it to sleep. Used by the other side, what the record gives to the foe
  comes to our monster: Sudden Glow gives it Focused, and Revenge Stance gives it Revenge [aim].

## Looks like a fault upstream

- B4: the one that gives the poison away clears the list that both then share.
- B6: Fire Ball does not bring the user back.
- B9: its power is set to 3 for the second time, but nothing uses the power.
- B11: it picks the techniques that are not of the kind it names. All are of that kind.
- B13: "the foe" is whatever the technique is aimed at, and the menu aims at the user.

## Ours by design

- B4: the foe gets the poison, as the record says.
- B6: a hidden monster always comes back, and it comes back also if it cannot use its technique then.
- B9: the second hit has the power 3 and takes health. It comes once.
- B11: the other techniques are ready a turn earlier, as the record says. For the player that is a point of Dark Power for
  each, as a turn of waiting costs a point.
- B13: a good status goes to the user, on both sides. A bad one goes to the foe, as the record says.

## Assets

None.

## Reproduce

`baseline/tools/run baseline/battle/technique-special-effects/capture.py <part>`: switch, `sun <hour>`, hits,
`hide <techniques>`, share, foresight, remove, money, pouch, strong.
