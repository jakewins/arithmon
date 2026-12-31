---
feature: Master Wan, Master Tu and their ten monks
kind: battle
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_dojo2.tmx
  - mods/tuxemon/maps/spyder_dojo3.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_dojo2, spyder_dojo3
  tile: [11, 10]
  facing: down
  variables: driver default (`POST_INTRO`), with `wanintro:yes`, `tuintro:yes`
  party: [[rockitten, 90], [nut, 90]], for the losses [[rockitten, 5]]
---

# Master Wan, Master Tu and their ten monks

## Summary

Twelve fights that all have to be won to get to the top floor: five monks and Wan at level 20, five monks and Tu at level 30. In all 51 monsters. Nobody attacks by sight; the player speaks to them.

"Output `win iroh`" is what `capture.py win iroh` prints, and so on.

## Behavior

- **B1** Who, with what, and the money for a win (outputs `win`, `master 2 win`, `master 3 win`). The first five and Wan at level 20, the others at 30:

  | Who       | Element or stat | Team                                                      | Money  |
  | --------- | --------------- | --------------------------------------------------------- | ------ |
  | Iroh      | Fire            | Cardiwing, Djinnbo, Flounce, Volconey, Prophetoise        | $1,000 |
  | Yangchen  | Wood            | Duggot, Drashimi, Coppi, Vigueur                          | $800   |
  | Kataro    | Water           | Hydrone, Nudikill                                         | $400   |
  | Sokka     | Metal           | Hydrone, Pythwire, Embazook, Pigabyte                     | $800   |
  | Toph      | Earth           | Rockat, Rhincus, Galnec, Sludgehog, Eruptibus, Vividactil | $1,200 |
  | **Wan**   |                 | Galnec, Embazook, Vigueur, Hydrone, Djinnbo               | $1,000 |
  | Saturn    | HP              | Hampotamos, Baobaraffe, Shnark, Sludgehog                 | $1,200 |
  | Hephastus | Armor           | Mystikapi, Lightmare, Cocrune, Embra                      | $900   |
  | Hermes    | Speed           | Capiti, Graffiki, Volcoli, Eaglace                        | $1,200 |
  | Orion     | Dodge           | Skwib, Miaownolith, Grimachin, Drashimi                   | $1,200 |
  | Ares      | Melee, Ranged   | Urcine, Flambear, Boltnu, Tourbidi                        | $1,200 |
  | **Tu**    |                 | Urcine, Skwib, Mystikapi, Graffiki, Sludgehog             | $1,500 |

- **B2** Techniques that the event adds, as a **fifth** technique (outputs, "team"): Iroh: Cardiwing Peregrine, Djinnbo Shapechange, Flounce Lightning Spheres, Volconey Radiance, Prophetoise Demiurge. Kataro: Hydrone Panjandrum. Wan: Vigueur Magma, Djinnbo Shapechange. Kataro also gets a `wood_berry` (from source, not observed).
- **B3** Before the fight, and after a win. There are line breaks in the texts, and each part is a page of its own:

  | Who       | Before                                                                                                                                                                                                                             | After a win                                                                                                                                                                                            |
  | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
  | Iroh      | "I am a Fire-type specialist. Each of my tuxemon knows Fire moves, and moves of one other type. I'll always have a monster that can target a monster's weakness."                                                                  | "Of course, they do still have their Fire weaknesses. Good job. Let me heal you."                                                                                                                      |
  | Yangchen  | "My Wood tuxemon all know Fire moves, so if you send a Metal tuxemon against me to take advantage of their weakness to Metal, we'll meet it with Fire."                                                                            | "Of course that strategy doesn't work if non-Metal types are using Metal techniques. Good job. Let me heal you."                                                                                       |
  | Kataro    | "My Water tuxemon know techniques that work around their weaknesses, whether that's using Fiery to make their opponent weak to Water techniques, or using the fixed damage move Panjandrum so it's not halved against Wood types." | "Of course, these mitigating strategies carry an opportunity cost. Good job. Let me heal you."                                                                                                         |
  | Sokka     | "My tuxemon are all of the Metal type, but they each have a second element, or know a technique with two elements. That makes their strengths and weaknesses more difficult to predict."                                           | "Of course, dual types still have some weaknesses - sometimes twice as many as others. Good job. Let me heal you."                                                                                     |
  | Toph      | "I may have a team of Earth tuxemon, but they all have high Melee or Ranged stats. I use that to overwhelm your defenses, even if you are strong against Earth."                                                                   | "Of course, this strategy depends on your opponents having low Armor and Dodge stats. Good job. Let me heal you."                                                                                      |
  | Saturn    | "My team are tough as nails, with incredibly high HP."                                                                                                                                                                             | "Here is a TM that you may find useful: All In. It heals you a little, improving your odds of holding out against durable monsters. I'll also heal you."                                               |
  | Hephastus | "My team all have excellent Armor, so melee attacks just bounce off of their thick hides."                                                                                                                                         | "Here is a TM that you may find useful: Blade. It goes before most other moves, allowing a slow creature to get the advantage. I'll also heal you."                                                    |
  | Hermes    | "My team are lightning-quick, with high Speed. By the time you get around to attacking, we'll have already defeated you."                                                                                                          | "Here is a TM that you may find useful: Panjandrum. Its damage is a portion of the target's maximum HP, so it's as effective against high HP foes as it is against low HP ones. I'll also heal you."   |
  | Orion     | "My team all have excellent Dodge stats, making it very difficult to get a successful ranged attack off against them."                                                                                                             | "Here is a TM that you may find useful: Shadow Boxing. It uses your Melee and their Dodge, allowing your strong melee attackers to get around an enemy with high Armor. I'll also heal you."           |
  | Ares      | "My tuxemon have great Melee or Ranged stats, or both, so their attacks hit hard."                                                                                                                                                 | "Here is a TM that you may find useful: Scope. It tells you what a tuxemon's statistics are, meaning you can target melee and ranged attacks based on which are weak toward them. I'll also heal you." |

- **B4** After a win all monsters are healed, free. The five of the third floor then give their technique machine, with its name in the middle of the screen (saturn-after-2.png): `tm_all_in`, `tm_blade`, `tm_panjandrum`, `tm_shadow_boxing`, `tm_scope`. Spoken to again, a monk says the text after a win and does nothing else: no healing, no second machine, no fight (outputs `win`).
- **B5** Wan and Tu, spoken to: with no monk beaten see `baseline/map/spyder_dojo2` B5. **With one to four beaten they say nothing at all** (outputs `some 2 1`, `some 2 3`, `some 3 2`). With all five: "Congratulations." / "Now prove what you have learned in battle against me." (Tu without the full stop), then the battle (wan-battle.png). The monks can be fought in any order.
- **B6** After a win over Wan or Tu: no text, all monsters healed. The master walks round the player to (9,9), the stairs down, and is gone for good. (13,9) and (14,9) are free (outputs `master 2 win`, `master 3 win`).
- **B7** After a loss to a monk: no words, the player wakes at the last place **with all monsters healed**, the same money, and can fight again (outputs `lose toph`, `lose saturn`).

## Looks like a fault upstream

- **After a loss to Wan or Tu the player wakes at the last place and can't move any more** (wan-lost.png, outputs `master 2 lose`, `master 3 lose`): ten seconds later no arrow key and no menu key does anything. The event goes on after the battle, locks the controls and sends the master to the stairs; the change of map cuts it off before it unlocks them. Only loading an older game helps. Recommendation: after a loss the event ends, and the master stays.
- **Each loss on the third floor gives the technique machine too** (outputs `lose saturn`, `lose ares`), and again after the next loss. Recommendation: only after a win, once.
- **Yangchen's monsters don't get their Fire techniques** (Salamander, Sunburst, Oven, Magma), so that the text before the fight is untrue: the event lacks the step that notes the monsters. After Kataro's fight Salamander goes to Kataro's Hydrone (output `yangchen`). Recommendation: give Yangchen's four monsters the techniques that the event names, as the text says.
- **Silence of B5.** A child who has beaten some of the monks gets no hint. Recommendation: the text of "no monk beaten" as long as one is missing.

## Notes

- Upstream's dojo asks for a much stronger team than the mansion, whose trainers have level 15 to 26, and there are no wild monsters here to train with.

## Reproduce

```bash
R="baseline/tools/run baseline/battle/spyder_dojo_wan/capture.py"
for n in iroh yangchen kataro sokka toph saturn hephastus hermes orion ares; do $R win $n; done
for n in toph saturn ares; do $R lose $n; done
for f in 2 3; do $R master $f win; $R master $f lose; done
for n in 0 1 3 5; do $R some 2 $n; done; $R some 3 2; $R yangchen
```
