---
feature: Choosing a monster of the party for an event
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/get_player_monster.py
  - tuxemon/states/monster_menu.py
setup:
  map: spyder_paper_town
  tile: [20, 13]
  variables: {}
  party: [[rockitten, 12], [budaye, 20], [nut, 5], [budaye, 7]]
  scale: 5
---

# Choosing a monster for an event

`get_player_monster chosen,slug,budaye` opens the party (`baseline/ui/party` B1 to B5) to choose one monster. `match`, `none`, `free` and
`fainted` are the runs of `capture.py`.

## Behavior

- **B1** All monsters are shown, also those that do not fit, and all look the same (match.png). The cursor starts on the first that fits,
  goes only to those that fit, and goes around. Each move makes the cursor sound. With one that fits it stays and is silent (match).
- **B2** Confirm makes the same sound and closes the party at once. No question. The variable gets the id of the monster (match).
- **B3** Cancel closes the party without a sound, and the variable gets `no_choice` (match).
- **B4** If nothing fits, the party opens without a cursor and only cancel does something. The variable gets `no_options` (none).
- **B5** Without a filter each monster fits, and cancel does nothing: the player must choose (free, free.png).
- **B6** A fainted monster can be chosen like the others (fainted).
- **B7** The rest of the event runs after the choice, also after `no_choice` and `no_options` (all).

## Notes

- From source, not observed: the other filters (gender, element, shape, tastes, and values with a comparison). The campaign uses `slug`,
  `evolution_stage` and no filter.
