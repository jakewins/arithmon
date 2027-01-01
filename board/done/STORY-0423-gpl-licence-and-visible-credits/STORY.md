# STORY-0423: gpl-licence-and-visible-credits

## Description

The user wants the game under the GPL, as Tuxemon is, and Tuxemon clearly named as the source of the artwork. Today `package.json` says MIT, there is no licence file and no README, and the website names nobody. The production build also strips the licence notices of libraries (`comments: false`).

Our code is GPL v3 or later, as upstream's README says for its own. Pictures, music and fonts keep their own licences; don't relabel them as GPL.

## What to build

- `LICENSE`: the unchanged text of the GPL v3.
- `package.json` and both lock files: `GPL-3.0-or-later`.
- `README.md`: what the game is, that it is a port of Tuxemon (link, pinned commit, its authors' copyright line as upstream gives it), how to run it, licence of the code, and that art, music, fonts and math data have their own (link to CREDITS.md). No email addresses.
- The website: a short line that names Tuxemon as source of the art, story and monsters, seen without searching, with links to Tuxemon, to the full credits, to the licence and to our source code. It must not cover the game, take its keys, or be easy for a child to hit while playing.
- The build publishes `LICENSE`, `CREDITS.md` (readable in a browser) and the notices of bundled libraries (Phaser, yaml). Fonts under the OFL ship its text.
- The Learning Commons Knowledge Graph (CC BY 4.0) is credited.

`CREDITS.md` itself belongs to STORY-0424. This story only reads it; what it needs changed there goes to that story.

## Acceptance Criteria

- [x] A search for "MIT" finds no claim that our own code is MIT.
- [x] The production build, opened in a browser at the size of a laptop and of a small window, shows the line; every link works, also below the path `/arithmon/`; the game still starts and plays by keyboard.
- [x] `dist/` holds the licence, the credits and the libraries' notices.
- [x] Someone who did not write the change reviewed it.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test && npm run build` passes.
