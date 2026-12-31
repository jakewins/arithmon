The following sprite assets are from the [Tuxemon](https://github.com/Tuxemon/Tuxemon) project, licensed under CC BY-SA 4.0:

- `magician.png`
- `postboy.png`
- `spyder_omnichannel_beaverbrook.png` (upstream: `gfx/sprites/player/ceo.png`)
- `battle/dollfin-sheet.png`
- `battle/ignibus-sheet.png`
- `battle/memnomnom-sheet.png`
- `battle/budaye-sheet.png`
- `battle/grintot-sheet.png`

The following UI and map assets are also from Tuxemon (CC BY-SA 4.0):

- `../ui/background/spyder_tumble.png`
- `../ui/background/spyder_monsters.png`
- `../ui/background/spyder_morph.png`
- `../maps/spyder_paper_scoop.tmx`

## Characters

`scripts/generate-npcs.ts` copies these from Tuxemon, without changes:

- `trainers/*.png`: the pictures of characters in battle (upstream: `mods/tuxemon/gfx/sprites/player/`)
- The `spritesheet` pictures that `src/game/data/npcs.json` names (upstream: `mods/tuxemon/sprites/`, or
  `mods/tuxemon/sprites_obj/` for those with `staticProp`)

Upstream's [ATTRIBUTIONS.md](https://github.com/Tuxemon/Tuxemon/blob/development/ATTRIBUTIONS.md) credits each picture in
`trainers/` under its own name or the name of its character. It states the license of some pictures only.

It has no entry that we could find for these map pictures: `37707_female`, `boulder`, `box`, `fashionista`, `log`,
`screen`, `screen_small`, `volcoli`.

We do not publish these battle pictures: `adventurer`, `childactor`, `cochini`, `enforcer_rookie`, `fashionista`,
`lapinou`, `noclass`, `nurse`, `professor`, `riddler`. Upstream does not clearly say who made them, and has no general
license for art: its README licenses the code only.

The same holds for the battle pictures of the player's six looks: `adventurer`, `adventurerblack`, `heroine`, `heroineblack`, `enbyasian`,
`penguin`. A battle shows all these characters with their map picture, twice as large.
