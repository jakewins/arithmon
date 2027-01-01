# Arithmon

A game for kids to practice math. Travel a world of monsters, catch, train and battle them. 
Monsters draw power from arithmetic for their attacks: solve math challenges and advance along the [Learning Commons Knowledge Graph](https://github.com/learning-commons-org/knowledge-graph) for K-2 to keep your monsters strong.
Play it at <https://jakewins.github.io/arithmon/>.

Arithmon is a port of [Tuxemon](https://github.com/Tuxemon/Tuxemon) to the browser. The art, maps, story, monsters,
music and sounds are from Tuxemon and its contributors, at commit
[`c6b44db1`](https://github.com/Tuxemon/Tuxemon/tree/c6b44db11d2640d43dd5cf03aedd89ffa1eda235). Tuxemon's
authors did not make this port and are not responsible for it.

- Find, catch and train monsters!

  ![Walking through the world of Arithmon](docs/screenshots/world.png)

- Math challenges power attacks

  ![A math challenge: count by tens](docs/screenshots/math-challenge.png)

- Skill tree following the Learning Commons [Knowledge Graph](https://github.com/learning-commons-org/knowledge-graph)

  ![The skill tree](docs/screenshots/skill-tree.png)

## Run it

With [Node.js](https://nodejs.org/) 20 or later:

```
npm ci
npm run dev
```

Then open <http://localhost:8080>. `npm run build` writes the website to `dist/`, and `npm test` runs the tests.

## Licence

The code is free software under the [GNU General Public License](LICENSE), version 3 or (at your option) any later
version. It comes with no warranty.

- Arithmon: Copyright (C) 2026 Jacob Davis-Hansson
- Tuxemon, from which we ported code and game data: Copyright (C) 2014-2026 William Edwards, Benjamin Bean

Art, maps, music, sounds and fonts are not under the licence of the code. Each keeps its own: see [CREDITS.md](CREDITS.md).

The order of the math skills builds on the
[Knowledge Graph](https://github.com/learning-commons-org/knowledge-graph), provided by Learning Commons under the
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) license. We chose and changed skills for this game.

The website also has the licences of the libraries in the game, [Phaser](https://phaser.io/) and
[yaml](https://eemeli.org/yaml/), in [`libraries.txt`](https://jakewins.github.io/arithmon/libraries.txt).
