# Asset Credits

## Tuxemon

Tilesets and character sprites from the [Tuxemon](https://github.com/Tuxemon/Tuxemon)
project, licensed under [CC-BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) unless listed otherwise below.

- `core_outdoor.png` — outdoor tileset
- `core_city_and_country.png` — city and country tileset
- `core_buildings.png` — buildings tileset
- `core_set pieces.png` — set pieces tileset
- `core_indoor_floors.png`, `core_indoor_walls.png`, `core_indoor_stairs.png`, `core_outdoor_nature.png`,
  `core_outdoor_water.png` — indoor, plant and water tilesets. Upstream lists the artists under
  "Tilesets" and "CORES" in its [ATTRIBUTIONS.md](https://github.com/Tuxemon/Tuxemon/blob/c6b44db11d2640d43dd5cf03aedd89ffa1eda235/ATTRIBUTIONS.md),
  by drawing and not by file
- `cotton_town.json` — Cotton Town map (exported from TMX via Tiled CLI)
- `adventurer.png` — player character spritesheet
- `ui/borders/*.png`, `ui/arrow.png` — borders and cursor of dialogs and choice menus
- `public/assets/items/` — item pictures, copied by `scripts/generate-items.ts`
- `public/assets/ui/item/`, `public/assets/ui/monster/` — bag and monster screens
- `ui/borders/*.png`, `ui/arrow.png` — borders and cursor of dialogs and choice menus

### Tilesets by other artists

Copied unchanged from `mods/tuxemon/gfx/tilesets/`. Upstream names the sets and not the files, so the match is by name.

| File | Set | Artist | Licence |
|---|---|---|---|
| `Interiors_16x16.png` | [Modern Interiors](https://limezu.itch.io/moderninteriors) | LimeZu (bought by Sanglorian) | "CC BY", no version given |
| `Office_interiors_shadowless_16x16.png` | [Modern Office](https://limezu.itch.io/modernoffice) | LimeZu (bought by Sanglorian) | "CC BY", no version given |
| `Superpowers_Tilesheet.png` | [Superpowers Assets Ninja Tilesheet](https://wiki.tuxemon.org/index.php?title=File:Superpowers_Tilesheet.png) | Superpowers Asset Packs | [public domain (CC0)](https://creativecommons.org/publicdomain/zero/1.0/) |

Upstream gives no source for `Tilesets_16x16.png` and `oceanset_outside.tiles.png`.

### Monster battle sheets

`public/assets/sprites/battle/*-sheet.png` are copied unchanged from `mods/tuxemon/gfx/sprites/battle/`. Their
artists and licences are in upstream's
[ATTRIBUTIONS.md](https://github.com/Tuxemon/Tuxemon/blob/c6b44db11d2640d43dd5cf03aedd89ffa1eda235/ATTRIBUTIONS.md)
at the commit we copy from. Most that it names are CC BY-SA 4.0. The exceptions:

| Monsters | Artist | Licence |
|---|---|---|
| Nut, Bolt | TacoBot | [public domain (CC0)](https://creativecommons.org/publicdomain/zero/1.0/) |
| Aardorn, Aardart (as "Arrdart") | Magic-Purple-Hermit | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Conileaf | Catch Challenger; face by Sanglorian | "Creative Commons Attribution", no version given |
| Chrome Robo, Dark Robo | Redshrike (front) | none given |
| Xeon, Xeon-2 | Redshrike | none given |
| Mk01 Alpha, Mk01 Beta | Serpexnessie | none given |
| Mauai | Chairry-Art (front) | none given |

ATTRIBUTIONS.md names neither artist nor licence for the battle sheets of the other 192 monsters, such as
Rockitten, Budaye and Squabbit. Upstream's general licence statement covers its code only, so we make no claim
about these. Each monster has a page on [wiki.tuxemon.org](https://wiki.tuxemon.org).

### Monster data

Monster, technique, status and encounter data in `src/game/data/generated/` is converted from upstream's
`mods/tuxemon/db/{monster,shape,encounter,technique,status}`, which its README puts under the
[GPL v3](https://www.gnu.org/licenses/gpl-3.0.html).

Contributors: See https://github.com/Tuxemon/Tuxemon/blob/development/CONTRIBUTORS.md

## Bubbles

`public/assets/ui/bubbles/*.png` are copied unchanged from `mods/tuxemon/gfx/bubbles/` in Tuxemon. Upstream's
ATTRIBUTIONS.md names their source, [RPG Asset Pack](https://opengameart.org/content/rpg-asset-pack), as "CC BY", without
an author. The page of the pack names BilouMaster and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- Ten are single pictures cut from the pack's `AH_SpriteSheet_Balloon.png`: `angry`, `confused`, `dots`, `drop`,
  `exclamation`, `fireworks`, `heart`, `note`, `question`, `sleep`.
- `money` and `tuxeball` are not in the pack. Upstream lists them under the same entry and does not say who made
  them, so we make no claim about these two.

## Music and sounds

Files below `public/assets/audio/`, from `mods/tuxemon/` in Tuxemon. Authors and licences are from
Tuxemon's `ATTRIBUTIONS.md` or the author's own page. A changed file keeps the licence of its original.
This part is written by `scripts/import-audio.ts`.

Licences: [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), [CC0](https://creativecommons.org/publicdomain/zero/1.0/).

| File | In Tuxemon | Work | Author | Licence | Changes |
|---|---|---|---|---|---|
| `music/07_-_Town.opus` | `music/JRPG-OSTR2/07 - Town.ogg` | [Generic 8-bit JRPG Soundtrack](https://opengameart.org/content/generic-8-bit-jrpg-soundtrack) | AVGVSTA | CC BY 3.0 | re-encoded as Opus |
| `music/10_-_The_Empire.opus` | `music/JRPG-OSTR2/10 - The Empire.ogg` | [Generic 8-bit JRPG Soundtrack](https://opengameart.org/content/generic-8-bit-jrpg-soundtrack) | AVGVSTA | CC BY 3.0 | re-encoded as Opus |
| `music/18_-_Nighttide_Waltz.opus` | `music/JRPG-OSTR2/18 - Nighttide Waltz.ogg` | [Generic 8-bit JRPG Soundtrack](https://opengameart.org/content/generic-8-bit-jrpg-soundtrack) | AVGVSTA | CC BY 3.0 | re-encoded as Opus |
| `music/All_of_Us.opus` | `music/All of Us.ogg` | [All of Us](http://EricSkiff.com/music) | Eric Skiff | CC BY-SA 4.0 | re-encoded as Opus |
| `music/JRPG_battle_loop.opus` | `music/JRPGCollection/ogg/JRPG_battle_loop.ogg` | [JRPG Collection](https://yubatake.bandcamp.com/album/jrpg-collection) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/JRPG_docks_loop.opus` | `music/JRPG_docks_loop.ogg` | [JRPG Collection 2](https://yubatake.bandcamp.com/album/jrpg-collection-2) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/JRPG_gameOver.opus` | `music/JRPGCollection/ogg/JRPG_gameOver.ogg` | [JRPG Collection](https://yubatake.bandcamp.com/album/jrpg-collection) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/JRPG_mainTheme.opus` | `music/JRPGCollection/ogg/JRPG_mainTheme.ogg` | [JRPG Collection](https://yubatake.bandcamp.com/album/jrpg-collection) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/JRPG_mysticIsle.ogg` | `music/JRPG_mysticIsle.ogg` | [JRPG Collection 2](https://yubatake.bandcamp.com/album/jrpg-collection-2) | Yubatake | CC BY 4.0 | none |
| `music/JRPG_royalCourt_loop.opus` | `music/JRPG_royalCourt_loop.ogg` | [JRPG Collection](https://yubatake.bandcamp.com/album/jrpg-collection) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/JRPG_town_loop.opus` | `music/JRPG_town_loop.ogg` | [JRPG Collection](https://yubatake.bandcamp.com/album/jrpg-collection) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/JRPG_winBattleBoss.opus` | `music/JRPGCollection2/ogg/JRPG_winBattleBoss.ogg` | [JRPG Collection 2](https://yubatake.bandcamp.com/album/jrpg-collection-2) | Yubatake | CC BY 4.0 | re-encoded as Opus |
| `music/Jester_Theme.opus` | `music/Jester Theme.mp3` | [Jester Theme](https://hydrogene.itch.io/high-quality-8-bit-musics) | Hydrogene | CC0 | re-encoded as Opus |
| `music/back34.opus` | `music/back34.mp3` | [back34](https://opengameart.org/content/8bit-style-music) | Tom Peter | CC BY-SA 3.0 | re-encoded as Opus |
| `music/lunar_joyride.opus` | `music/lunar_joyride.mp3` | [Lunar Joyride](https://opengameart.org/content/lunar-joyride-8-bit) | FoxSynergy | CC BY 3.0 | re-encoded as Opus |
| `music/peasant_kingdom.opus` | `music/peasant_kingdom.ogg` | [Peasant Kingdom](https://opengameart.org/content/peasant-kingdom) | Spring | CC BY 3.0 | re-encoded as Opus |
| `music/taking_poison.opus` | `music/taking_poison.ogg` | [Taking Poison](https://opengameart.org/content/taking-poison) | Trevor Lentz | CC BY-SA 3.0 | re-encoded as Opus |
| `sounds/Bark.opus` | `sounds/monster/Bark.wav` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | re-encoded as Opus |
| `sounds/Echo-gurgle-whoosh_1.opus` | `sounds/monster/Echo-gurgle-whoosh_1.wav` | [Echo-gurgle-whoosh 1.wav](https://opengameart.org/content/warp-sound-3) | Arthur | CC BY-SA 3.0 | re-encoded as Opus |
| `sounds/Foom_0.opus` | `sounds/monster/Foom_0.wav` | [Foom_0.wav](https://opengameart.org/content/spell-4-fire) | Bart K | CC BY 3.0 | re-encoded as Opus |
| `sounds/Growl1.opus` | `sounds/monster/Growl1.wav` | [Growl1.wav](https://opengameart.org/content/6-monstrous-growls) | Bart K | CC BY 3.0 | re-encoded as Opus |
| `sounds/Ice.opus` | `sounds/monster/Ice.wav` | [Ice.wav](https://opengameart.org/content/ice-spells) | bart | CC0 | re-encoded as Opus |
| `sounds/Insekt001.ogg` | `sounds/monster/Insekt001.ogg` | [Insekt.ogg](https://opengameart.org/content/chirp-loop) | Tim Mortimer | CC BY 3.0 | none |
| `sounds/Misc_06_wood_and_metal.ogg` | `sounds/monster/Misc_06_wood_and_metal.ogg` | [Sounds by rubberduck](https://opengameart.org/users/rubberduck) | rubberduck | CC0 | none |
| `sounds/Misc_07_metal.ogg` | `sounds/monster/Misc_07_metal.ogg` | [Sounds by rubberduck](https://opengameart.org/users/rubberduck) | rubberduck | CC0 | none |
| `sounds/Steel_Clang.opus` | `sounds/monster/Steel_Clang.wav` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | re-encoded as Opus |
| `sounds/Stones_04.ogg` | `sounds/monster/Stones_04.ogg` | [Sounds by rubberduck](https://opengameart.org/users/rubberduck) | rubberduck | CC0 | none |
| `sounds/Swords_Clash.opus` | `sounds/monster/Swords_Clash.wav` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | re-encoded as Opus |
| `sounds/Tux.ogg` | `sounds/monster/Tux.ogg` | [Tux Sound](https://github.com/hyperdriveguy) | Hyperdriveguy, based on magellanic penguin by soundbytez | CC BY 3.0 | none |
| `sounds/Woosh-1.opus` | `sounds/monster/Woosh-1.wav` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | re-encoded as Opus |
| `sounds/Woosh-2.opus` | `sounds/monster/Woosh-2.wav` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | re-encoded as Opus |
| `sounds/birdSad.ogg` | `sounds/monster/birdSad.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/bite-cartoon-style.opus` | `sounds/monster/bite-cartoon-style.mp3` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | re-encoded as Opus |
| `sounds/bite1.ogg` | `sounds/technique/bite1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/blaster1.ogg` | `sounds/technique/blaster1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/bounce.ogg` | `sounds/technique/bounce.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/bubble.ogg` | `sounds/technique/bubble.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/bugThing.ogg` | `sounds/monster/bugThing.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/bug_03.ogg` | `sounds/monster/bug_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/bug_05.ogg` | `sounds/monster/bug_05.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/bug_09.ogg` | `sounds/monster/bug_09.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/bug_12.ogg` | `sounds/monster/bug_12.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/burble_02.ogg` | `sounds/monster/burble_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/burp_02.ogg` | `sounds/monster/burp_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/cat-meow3.opus` | `sounds/monster/cat-meow3.wav` | [cat-purr-twit5.wav, cat-meow3.wav](https://wiki.tuxemon.org/File:262310_steffcaffrey_cat-purr-twit5.wav) | Steffcaffrey | CC0 | re-encoded as Opus |
| `sounds/cat-purr-twit5.opus` | `sounds/monster/cat-purr-twit5.wav` | [cat-purr-twit5.wav, cat-meow3.wav](https://wiki.tuxemon.org/File:262310_steffcaffrey_cat-purr-twit5.wav) | Steffcaffrey | CC0 | re-encoded as Opus |
| `sounds/coinecho.opus` | `sounds/setting/coinecho.wav` | [coinecho.wav](https://opengameart.org/content/picked-coin-echo-2) | NenadSimic | CC BY 3.0 | re-encoded as Opus |
| `sounds/creature-roar.opus` | `sounds/monster/creature-roar.mp3` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | re-encoded as Opus |
| `sounds/crumble.ogg` | `sounds/technique/crumble.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/crumble1.ogg` | `sounds/technique/crumble1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/crumble2.ogg` | `sounds/technique/crumble2.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/cute_01.ogg` | `sounds/monster/cute_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/cute_02.ogg` | `sounds/monster/cute_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/cute_03.ogg` | `sounds/monster/cute_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/cute_04.ogg` | `sounds/monster/cute_04.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/die_04.ogg` | `sounds/monster/die_04.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/drill.ogg` | `sounds/technique/drill.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/eat_01.ogg` | `sounds/monster/eat_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/eat_03.ogg` | `sounds/monster/eat_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/flamethrower.ogg` | `sounds/technique/flamethrower.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/flamey.ogg` | `sounds/technique/flamey.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/forcefield.ogg` | `sounds/technique/forcefield.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/freeze.ogg` | `sounds/technique/freeze.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/frog.ogg` | `sounds/monster/frog.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/game-shot-light-gun.opus` | `sounds/monster/game-shot-light-gun.wav` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | re-encoded as Opus |
| `sounds/growl.ogg` | `sounds/technique/growl.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/grunt_02.ogg` | `sounds/monster/grunt_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/human_06.ogg` | `sounds/monster/human_06.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/kick.ogg` | `sounds/technique/kick.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/laser.ogg` | `sounds/technique/laser.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/lightning1.ogg` | `sounds/technique/lightning1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/misc_06.ogg` | `sounds/monster/misc_06.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/misc_07.ogg` | `sounds/monster/misc_07.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/misc_10.ogg` | `sounds/monster/misc_10.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/misc_12.ogg` | `sounds/monster/misc_12.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/monster_05.ogg` | `sounds/monster/monster_05.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/monster_16.ogg` | `sounds/monster/monster_16.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/monster_17.ogg` | `sounds/monster/monster_17.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/monster_19.ogg` | `sounds/monster/monster_19.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/pulse1.ogg` | `sounds/technique/pulse1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/retro_beep_05.ogg` | `sounds/monster/retro_beep_05.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | none |
| `sounds/retro_beep_06.ogg` | `sounds/monster/retro_beep_06.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | none |
| `sounds/reverse_Bark.ogg` | `sounds/monster/reverse_Bark.ogg` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | reversed by Tuxemon |
| `sounds/reverse_Echo-gurgle-whoosh_1.ogg` | `sounds/monster/reverse_Echo-gurgle-whoosh_1.ogg` | [Echo-gurgle-whoosh 1.wav](https://opengameart.org/content/warp-sound-3) | Arthur | CC BY-SA 3.0 | reversed by Tuxemon |
| `sounds/reverse_Foom_0.ogg` | `sounds/monster/reverse_Foom_0.ogg` | [Foom_0.wav](https://opengameart.org/content/spell-4-fire) | Bart K | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_Growl1.ogg` | `sounds/monster/reverse_Growl1.ogg` | [Growl1.wav](https://opengameart.org/content/6-monstrous-growls) | Bart K | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_Ice.ogg` | `sounds/monster/reverse_Ice.ogg` | [Ice.wav](https://opengameart.org/content/ice-spells) | bart | CC0 | reversed by Tuxemon |
| `sounds/reverse_Insekt001.ogg` | `sounds/monster/reverse_Insekt001.ogg` | [Insekt.ogg](https://opengameart.org/content/chirp-loop) | Tim Mortimer | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_Misc_06_wood_and_metal.ogg` | `sounds/monster/reverse_Misc_06_wood_and_metal.ogg` | [Sounds by rubberduck](https://opengameart.org/users/rubberduck) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_Misc_07_metal.ogg` | `sounds/monster/reverse_Misc_07_metal.ogg` | [Sounds by rubberduck](https://opengameart.org/users/rubberduck) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_Steel_Clang.ogg` | `sounds/monster/reverse_Steel_Clang.ogg` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | reversed by Tuxemon |
| `sounds/reverse_Stones_04.ogg` | `sounds/monster/reverse_Stones_04.ogg` | [Sounds by rubberduck](https://opengameart.org/users/rubberduck) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_Swords_Clash.ogg` | `sounds/monster/reverse_Swords_Clash.ogg` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | reversed by Tuxemon |
| `sounds/reverse_Tux.ogg` | `sounds/monster/reverse_Tux.ogg` | [Tux Sound](https://github.com/hyperdriveguy) | Hyperdriveguy, based on magellanic penguin by soundbytez | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_Woosh-1.ogg` | `sounds/monster/reverse_Woosh-1.ogg` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | reversed by Tuxemon |
| `sounds/reverse_Woosh-2.ogg` | `sounds/monster/reverse_Woosh-2.ogg` | [Superpowers Asset Packs](https://github.com/sparklinlabs/superpowers-asset-packs) | Sparklin Labs | CC0 | reversed by Tuxemon |
| `sounds/reverse_birdSad.ogg` | `sounds/monster/reverse_birdSad.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_bite-cartoon-style.ogg` | `sounds/monster/reverse_bite-cartoon-style.ogg` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | reversed by Tuxemon |
| `sounds/reverse_bubble.ogg` | `sounds/monster/reverse_bubble.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_bugThing.ogg` | `sounds/monster/reverse_bugThing.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_bug_03.ogg` | `sounds/monster/reverse_bug_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_bug_05.ogg` | `sounds/monster/reverse_bug_05.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_bug_09.ogg` | `sounds/monster/reverse_bug_09.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_bug_12.ogg` | `sounds/monster/reverse_bug_12.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_burble_02.ogg` | `sounds/monster/reverse_burble_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_burp_02.ogg` | `sounds/monster/reverse_burp_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_cat-meow3.ogg` | `sounds/monster/reverse_cat-meow3.ogg` | [cat-purr-twit5.wav, cat-meow3.wav](https://wiki.tuxemon.org/File:262310_steffcaffrey_cat-purr-twit5.wav) | Steffcaffrey | CC0 | reversed by Tuxemon |
| `sounds/reverse_cat-purr-twit5.ogg` | `sounds/monster/reverse_cat-purr-twit5.ogg` | [cat-purr-twit5.wav, cat-meow3.wav](https://wiki.tuxemon.org/File:262310_steffcaffrey_cat-purr-twit5.wav) | Steffcaffrey | CC0 | reversed by Tuxemon |
| `sounds/reverse_creature-roar.ogg` | `sounds/monster/reverse_creature-roar.ogg` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | reversed by Tuxemon |
| `sounds/reverse_cute_01.ogg` | `sounds/monster/reverse_cute_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_cute_02.ogg` | `sounds/monster/reverse_cute_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_cute_03.ogg` | `sounds/monster/reverse_cute_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_cute_04.ogg` | `sounds/monster/reverse_cute_04.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_die_04.ogg` | `sounds/monster/reverse_die_04.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_eat_01.ogg` | `sounds/monster/reverse_eat_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_eat_03.ogg` | `sounds/monster/reverse_eat_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_frog.ogg` | `sounds/monster/reverse_frog.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_game-shot-light-gun.ogg` | `sounds/monster/reverse_game-shot-light-gun.ogg` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | reversed by Tuxemon |
| `sounds/reverse_grunt_02.ogg` | `sounds/monster/reverse_grunt_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_human_06.ogg` | `sounds/monster/reverse_human_06.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_misc_06.ogg` | `sounds/monster/reverse_misc_06.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_misc_07.ogg` | `sounds/monster/reverse_misc_07.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_misc_10.ogg` | `sounds/monster/reverse_misc_10.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_misc_12.ogg` | `sounds/monster/reverse_misc_12.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_monster_05.ogg` | `sounds/monster/reverse_monster_05.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_monster_16.ogg` | `sounds/monster/reverse_monster_16.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_monster_17.ogg` | `sounds/monster/reverse_monster_17.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_monster_19.ogg` | `sounds/monster/reverse_monster_19.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_retro_beep_05.ogg` | `sounds/monster/reverse_retro_beep_05.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_retro_beep_06.ogg` | `sounds/monster/reverse_retro_beep_06.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_roar_03.ogg` | `sounds/monster/reverse_roar_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_roar_05.ogg` | `sounds/monster/reverse_roar_05.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_robot.ogg` | `sounds/monster/reverse_robot.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_robot2.ogg` | `sounds/monster/reverse_robot2.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_robotic-pig.ogg` | `sounds/monster/reverse_robotic-pig.ogg` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | reversed by Tuxemon |
| `sounds/reverse_spell_fire_06.ogg` | `sounds/monster/reverse_spell_fire_06.ogg` | [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_spell_fire_07.ogg` | `sounds/monster/reverse_spell_fire_07.ogg` | [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_spit_01.ogg` | `sounds/monster/reverse_spit_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_spit_02.ogg` | `sounds/monster/reverse_spit_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_splash-1.ogg` | `sounds/monster/reverse_splash-1.ogg` | [splash-1.wav](https://www.freesound.org/people/FreqMan/sounds/25819/) | FreqMan | CC BY 4.0 | reversed by Tuxemon |
| `sounds/reverse_teleport_02.ogg` | `sounds/monster/reverse_teleport_02.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_terminal_03.ogg` | `sounds/monster/reverse_terminal_03.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_tornado1.ogg` | `sounds/monster/reverse_tornado1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/reverse_troll_01.ogg` | `sounds/monster/reverse_troll_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_troll_02.ogg` | `sounds/monster/reverse_troll_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_weird_09.ogg` | `sounds/monster/reverse_weird_09.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | reversed by Tuxemon |
| `sounds/reverse_whistle.ogg` | `sounds/monster/reverse_whistle.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | reversed by Tuxemon |
| `sounds/roar_03.ogg` | `sounds/monster/roar_03.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/roar_05.ogg` | `sounds/monster/roar_05.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/robot.ogg` | `sounds/monster/robot.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/robot2.ogg` | `sounds/monster/robot2.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/robotic-pig.opus` | `sounds/monster/robotic-pig.mp3` | [Sounds by josepharaoh99](https://freesound.org/people/Jofae/) | josepharaoh99 | CC0 | re-encoded as Opus |
| `sounds/sand.ogg` | `sounds/technique/sand.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/shiney.ogg` | `sounds/technique/shiney.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/shpring.ogg` | `sounds/technique/shpring.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/spell_fire_06.ogg` | `sounds/monster/spell_fire_06.ogg` | [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx) | rubberduck | CC0 | none |
| `sounds/spell_fire_07.ogg` | `sounds/monster/spell_fire_07.ogg` | [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx) | rubberduck | CC0 | none |
| `sounds/spit_01.ogg` | `sounds/monster/spit_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/spit_02.ogg` | `sounds/monster/spit_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/splash-1.opus` | `sounds/monster/splash-1.wav` | [splash-1.wav](https://www.freesound.org/people/FreqMan/sounds/25819/) | FreqMan | CC BY 4.0 | re-encoded as Opus |
| `sounds/squeak.ogg` | `sounds/technique/squeak.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/techyBeep.ogg` | `sounds/technique/techyBeep.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/teleport_02.ogg` | `sounds/monster/teleport_02.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | none |
| `sounds/terminal_03.ogg` | `sounds/monster/terminal_03.ogg` | [50 CC0 sci-fi SFX](https://opengameart.org/content/50-cc0-sci-fi-sfx) | rubberduck | CC0 | none |
| `sounds/tornado1.ogg` | `sounds/technique/tornado1.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
| `sounds/troll_01.ogg` | `sounds/monster/troll_01.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/troll_02.ogg` | `sounds/monster/troll_02.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/weird_09.ogg` | `sounds/monster/weird_09.ogg` | [80 CC0 creature SFX, 1 and 2](https://opengameart.org/content/80-cc0-creature-sfx) | rubberduck | CC0 | none |
| `sounds/whistle.ogg` | `sounds/monster/whistle.ogg` | [Kelvin Shadewing's Soundpacks Vol. 1, 2 and 3](http://www.kelvinshadewing.net/res/sounds) | Kelvin Shadewing | CC BY 3.0 | none |
