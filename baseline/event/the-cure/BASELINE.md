---
feature: The monsters come back, and the cure
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_hospital1.tmx
  - mods/tuxemon/maps/spyder_candy_hospital2.tmx
  - mods/tuxemon/maps/spyder_candy_hospital3.tmx
  - mods/tuxemon/maps/spyder.yaml
  - tuxemon/event/actions/quarantine.py
  - tuxemon/event/actions/char_plague.py
  - tuxemon/states/pc_kennel.py
setup:
  map: spyder_candy_hospital1
  tile: [3, 11]
  variables: driver default (`POST_INTRO`), billie_choice budaye
  items: aardant 1
  party: [[rockitten, 30], [budaye, 12], [lambert, 20], [nut, 7], [agnite, 9], [tweesher, 3]], all ill
---

# The monsters come back, and the cure

## Summary

What the enforcers took waits in a hidden box, `quarantine`. Two scientists give back one each, by chance; the cure on the third floor opens the box for the rest. Every monster comes back exactly as it was. But the cure reaches only the party: who is ill in the shelter or in the daycare stays ill for good.

`baseline/mechanic/quarantine` has the rules of the box; this is what a player gets at the hospital.

## Behavior

### They come back as they were

- **B1** Six ill monsters were taken, one with a name, 5 HP and more experience, one fainted. The game was saved and loaded in between, again after the two scientists, and again after the cure. Then everything a save holds was compared: level, experience, HP, name, techniques, gender, values, taste, bond, held item. **Nothing differs but the illness, which is immunity now**, and what the way back does (steps, and HP that the battle of the run had set). The fainted one is still fainted: the ward does not heal (output `same`; ward.png with "TIGER").
- **B2** Garvan (1st floor) and Trafford (2nd floor) each give one, chosen by chance, at the end of the party. No text or sound says which (output `same`; texts in the two maps).
- **B3** With six in the party a scientist gives nothing, says the same, and does not ask again (`baseline/mechanic/quarantine` B6). The monster stays in the box, so nothing is lost.
- **B4** They come from the box `quarantine` only. A player from whom nothing was taken hears the same words and gets nothing.

### The cure

- **B5** A at the table: "It's the cure to the Spyder Bite infection!" / "With this, you can cure your own and others' tuxemon." (`cure-up-1.png` of `baseline/map/spyder_candy_hospital3`), then `hospitalcure:yes`, then Billie (`baseline/battle/spyder_billie-hospital`), and last the party is immune, those who were healthy as well. Only once: the table is silent afterwards.
- **B6** After a loss too: the party is immune, and the box is open (output `cure lost up`).
- **B7** From `hospitalcure:yes` on, every PC shows a second box, "QUARANTINE: 4/30", next to the shelter (output `same`, "boxes"). PICK gives a monster back as from the shelter, one at a time.
- **B8** Nobody tells the player that the box is there.

### Full party, full shelter

- **B9** With six in the party a monster of the box has only RELEASE, and MOVE if the shelter has room (outputs `full`, `same`, last visit; ward-party-full.png). So one must be put away first.
- **B10** With the shelter full too, that still works: the open box takes monsters as a second shelter. One was put into the ward, and one came out (output `full`).

### Who is not cured

- **B11** A monster that is ill in the **shelter** stays ill (output `places`). It gets there when it is caught ill with a full party. The PC refuses to put an ill one away, but it does give one out.
- **B12** A monster that is ill in the **daycare** stays ill, also after it was fetched (output `places`). The daycare takes ill monsters without a word.
- **B13** There is no second cure: the table is silent, and the enforcers come only once. Such a monster is ill for good. It loses one attack in eight, can't be stored any more, and can make others ill that are not immune: every monster caught later.
- **B14** The nine trainers of the Wayfarer Inn whose teams are ill can still be fought after the cure, so a monster caught later can catch it there, for good. From source, not observed: `spyder_wayfarer_inn1.tmx`, `spyder_wayfarer_inn2.tmx` have no condition on `hospitalcure`.

### Who never goes there

- **B15** The monsters wait in the box without a limit of time, and are saved. They are out of reach until the hospital.
- **B16** The story can't end without the cure: the enforcer at Omnichannel's desk and Nigel at the Dragon's Cave want `hospitalcure:yes`.

## Looks like a fault upstream

- B8, B11, B12, B14: "With this, you can cure your own and others' tuxemon" is not kept.

## Notes

- Not tried: a held item and a status other than `faint` on the way through the box. Both are in the state that was compared, but no monster of the run had one.

## Reproduce

```bash
R="baseline/tools/run baseline/event/the-cure/capture.py"
$R same; $R full; $R places
baseline/tools/run baseline/map/spyder_candy_hospital3/capture.py cure lost up
```
