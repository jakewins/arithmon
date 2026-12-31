# STORY-0422: start-screen-stays

## Description

In the long run of the campaign, one reload in about 41 stayed on "Press Any Key" for 30 s. The script had pressed one key. With it come two small things from the same run: a tune for Route A, and a note about Wanda's fishing rod.

Touches: src/game/scenes/IntroScene.ts, src/game/ui/keys.ts, scripts/campaign/left-out-events.yaml, board/campaign/engine-audit.yaml

## 1. The start screen

**The fault is the game's.** The start screen listens from `create()`, but the first picture of it comes 5 to 25 ms later. `onKeyPress` ignores keys from before that picture. This protects menus, where such a key would choose something unseen. On the start screen it threw the key away. The game does not hang: the next key always opened the title.

The harness presses as soon as the debug bridge has a scene, so often in that gap. A player rarely does.

Now the screen uses `onFirstPress`: the first press after the screen opens counts, drawn or not. The title does not get the same press.

Each reload got one key, and no second one until it was counted as lost:

| Key | Before: lost / reloads | After: lost / reloads |
| --- | --- | --- |
| At once, as the harness, no save | 6 / 34 | 0 / 61 |
| The same, with a save on Route 3 | 3 / 22 | 0 / 49 |
| The same, processor 6 times slower | 0 / 9 | 0 / 6 |
| The same, slow network | 0 / 2 (the code may have changed during it) | 0 / 3 |
| After the first picture | 0 / 27 | 0 / 12 |
| After it, slow processor / slow network | 0 / 4, 0 / 3 | not tried |
| Click / tap on the picture | 0 / 15, 0 / 15 | 0 / 10, 0 / 10 |
| After the window lost the focus | 0 / 13 | 0 / 8 |
| Tab loaded in the background, then shown | 0 / 8 | 0 / 4 |
| During the load, at a random moment | 11 / 11 | 4 / 5 |
| The same, slow processor | 3 / 4 | 1 / 2 |
| Held down since before the load | 4 / 4 | 2 / 2 |
| Click on the black edge above the picture | 3 / 3 | not tried |

What stays, and why:

- A key from before the screen exists is lost. Nothing is to be seen then, and the next key works.
- A key held since before the load does not count until it is pressed again, as in all our menus.
- A click on the black edge outside the picture does nothing. The game gets no such click.
- After the key, the title loads its files. If one of them never comes, the picture is empty and dark, without "Press Any Key", until the file comes. Tried with the text file held back for 20 s. If the file fails, the title opens.
- Sound cannot hold the screen: without sound, with sound that never starts and with sound that is refused, one key opened the title.
- The fonts load before the screen, so they delay it but cannot stop its key.
- The title goes back to the start screen after 15 s without a key. This is as before.

## 2. Route A's tune

Upstream's map asks for no tune, so the one of Flower City or of the mansion went on, and after a battle ours began `music_the_wild_places`. Now that tune plays from the arrival: "Peasant Kingdom" by Spring (CC BY 3.0), in CREDITS.md. Upstream plays it on Routes 1, 2, 3 and 5, and we play it after a battle on Route 4.

## 3. Wanda's fishing rod

Known, left as upstream: whoever loses to Wanda gets the rod, and hears the words of the gift again after winning later. The bag gets one rod only. Noted in engine-audit.yaml at `item-effects`.

## Acceptance Criteria

- [x] The cause of the stay is found, and a key between the opening and the first picture counts. Tests in keys.test.ts.
- [x] Route A plays its tune on arrival from Flower City and from the mansion, and after Billie is beaten. The battle keeps its own.
- [x] Wanda's second words are noted as known.
- [x] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.

## Review

PASS. The coordinator read the code and the tests. The runs in the browser were not repeated.
