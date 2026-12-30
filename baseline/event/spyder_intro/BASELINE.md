---
feature: The advert in the bedroom after a new game
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_bedroom.yaml
  - tuxemon/event/actions/change_bg.py
  - tuxemon/event/actions/change_bg_char.py
  - tuxemon/event/actions/change_bg_monster.py
setup:
  map: spyder_bedroom
  tile: [4, 4]
  variables: {}
  party: []
---

# The advert in the bedroom

## Summary

NO to "Do you want to skip the intro?" starts an advert: a pale striped background with pictures and text. It ends in the Scoop.

## Behavior

- **B1** The pictures come in this order: the CEO (2 pages), `spyder_tumble` (6 pages), Dollfin, Ignibus, Memnomnom, Budaye, Grintot (1 page each), `spyder_monsters` (2 pages), `spyder_morph` (3 pages) (advert-01 to -18).
- **B2** The background is `gradient_blue` behind each picture.
- **B3** The CEO is the front of the battle picture, 64x64 (advert-01). Each monster is its front battle picture, 64x64 (advert-09 to -13).
- **B4** The CEO and the monsters are 3 pixels left of the center of the screen. The three wide pictures are 10 left and 2 up. (Measured on advert-01, -03, -10, -12, -14 and -18.)
- **B5** The text is that in the driver output. The page of a monster has only its name.
- **B6** The text box covers at most the lowest few pixels of a picture (advert-14); the CEO and the monsters are clear of it.
- **B7** After the last page the map changes to `spyder_paper_scoop`, (4,8). The last picture does not fade: it stays as it is while the map changes below it (advert-19, -20). `change_bg`, the first action of "Intro Storekeeper", takes it away on the first frame of the new map.

## Assets

- `mods/tuxemon/gfx/ui/background/{spyder_tumble,spyder_monsters,spyder_morph}.png`. Ours: `public/assets/ui/background/`
- `mods/tuxemon/gfx/ui/background/gradient_blue.png`. Ours: drawn by `createGradientBlue`
- `mods/tuxemon/gfx/sprites/player/ceo.png`. Ours: `public/assets/sprites/trainers/ceo.png`

## Reproduce

`baseline/tools/run baseline/event/spyder_intro/capture.py`
