---
feature: The four trades of Flower City
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_flower_city.tmx
  - tuxemon/event/actions/trading.py
  - tuxemon/event/actions/get_player_monster.py
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_flower_city
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 12], [the wanted monster, 20]]
---

# The four trades

## Summary

Four travellers each want one of the monsters that can be chosen at the start, and give one that the player cannot choose. Once each.
**A player who opens the choice of monsters and goes back loses the trade for good** (see the faults).

"Output `mieke trade`" is what `capture.py mieke trade` prints, and so on.

## Behavior

- **B1** Who wants what (outputs `trade`):

  | Who                        | Wants    | Gives      | Says                                                                                                                                                                                                          |
  | -------------------------- | -------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Mieke (20,31), facing left | Budaye   | Conileaf   | "It's exciting for us to visit the region of Fondant! You have such unique tuxemon here ..." / "Hey, do you want to trade? My Conileaf for a creature that we don't have back home ..." / "How about Budaye?" |
  | Fez (22,28), facing down   | Ignibus  | Foxfire    | "Everyone in our region has to pick from one of the same five boring tuxemon." / "I know like a hundred people with a Foxfire ..." / "Hey, do you want to trade? My Foxfire for an Ignibus?"                  |
  | Cady (28,34), facing left  | Grintot  | Hampotamos | "Oh I'd just love to have a souvenier to take back home with me." / "I just adore those sweet little Grintot. Could you get me one?" / "I could give you my Hampotamos in exchange?"                          |
  | Sandy (27,24), facing up   | Tweesher | Pharfan    | "This Pharfan keeps spraying me with water. What a drag!" / "Hey, do you want it? You'd have to give me a Tweesher in return."                                                                                |

- **B2** Without that monster in the party the talk ends with "Oh it doesn't matter - I can see you don't have a Budaye." (or an Ignibus, a Grintot, a Tweesher). One in the box doesn't count (output `mieke box`).
- **B3** With it: YES or NO. NO ends the talk without a word, and the player can ask again (output `mieke no`).
- **B4** YES: "Well, great! Here you go.", then the list of the party. Only monsters of that kind can be chosen, all of them (mieke-pick.png; output `mieke two`).
- **B5** Then the exchange on a black screen: the old monster, a white shape, the new one (mieke-trading-1.png, mieke-trading-4.png). No text.
- **B6** The new monster takes the place of the old one in the party, with the same level and full HP, and its own techniques of that level (outputs `trade`: level 20 for 20).
- **B7** Afterwards A does nothing at all: no text, and nobody turns (outputs `trade`, "spoken to again").

## Looks like a fault upstream

- **Going back from the list ends the trade for ever** (output `mieke back`). The player keeps the monster, but `mieke_hastraded` is `yes`, and Mieke never speaks again. The event sets it without asking whether a trade took place. The same for all four (from the map's events).
- **Sandy's answer to YES is the bare name `spyder_flower_sandy_willtrade`** (output `sandy trade`): the text is missing in the language file.
- The words "I can see you don't have" come after a trade offer that the player can't answer.

## Notes

- Where else to get the four: Tweesher lives wild on Route C, Ignibus can be fished (`baseline/item/fishing_rod`, B4). Budaye and Grintot are in no table of the campaign's wild monsters (searched in the data).
- Not tried: a hurt monster, one with a name given by the player, and what the Tuxepedia says afterwards.

## Reproduce

```bash
R="baseline/tools/run baseline/event/flower-city-trades/capture.py"
for n in mieke fez cady sandy; do $R $n trade; done; for m in without no back box two; do $R mieke $m; done
```
