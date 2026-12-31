# Journal

## 2026-12-31: built

Three commits after the baseline, each with its own checks, so each can go live alone:

1. Bars with upstream's frame and a red rest, an experience bar that fills, a fallen monster and its panel leave, no party icons for a wild monster, a trainer's from right to left.
2. The opening: islands slide in, the player from behind in the chosen look, the trainer from the front, balls fall and monsters come out of them. Also for swaps and in battles that the player only watches.
3. Purple box borders, typed texts, the level-up box.

### Length of a battle

Measured in the browser, in ms, before and after each step. No step makes a battle longer.

| Part                   | Before     | Step 1       | Step 2       | Step 3       |
| ---------------------- | ---------- | ------------ | ------------ | ------------ |
| Start to menu          | 3150       | 3160 to 3245 | 3117 to 3205 | 3136 to 3186 |
| Dark Power spent       | 1000       | 1000         | 1000         | 1000         |
| An attack              | 3016       | 3016         | 3016         | 3016         |
| "fainted!"             | 2016       | 2016         | 2017         | 2016         |
| Experience             | 2430       | 2430         | 2433         | 2433         |
| Swap out and in        | 750 + 3016 | same         | same         | same         |
| Throw, then each shake | 1320, 1100 | same         | same         | same         |
| End                    | 2017       | same         | same         | same         |

### Keys

A press of confirm or back completes a text that is typed, and does nothing else. Tried with 56 presses in 5.5 s through a turn, a held ENTER with real repeats into the open menu, and frames of 180 ms. `qa/menu-keys.ts` passes.

### Different from upstream on purpose

- The opening has upstream's order in 3 s in place of 6 s: he plays many battles.
- The six battle pictures of the player are not in ATTRIBUTIONS.md with artist and licence. A battle shows the map picture from behind at twice its size, as it does for characters whose battle picture we do not publish. The first of two characters that the player watches stands there in the same way, as most battle sheets have no picture from behind.
- The frame of the experience bar and the line below the balls are drawn by code, for the same reason. The violet ball for a monster with a status is left out. The icon in the panel tells it.
- "What will ... do?", what Dark Power costs, the texts about RECHARGE and "Not enough Dark Power!" are there at once. A press beside an open menu must mean only one thing, and Dark Power must always be readable.
- A text that stays only for a short time is complete after half of it, so that there is time to read.
- The left box still names the technique and its Dark Power.
- The level-up box opens when the text about the experience is over. Upstream opens it 20 frames after that text starts.
- The experience bar fills with the text about the experience, where upstream fills it during "fainted!". The bars stay after a foe fainted: upstream loses them (B10).
- The party's balls are there from the start and do not come in one after the other.

Not built: the animation of an attack and the blinking target (B12), and the white flash of a catch (B16). They were not part of the task.

### Checks

- `npx tsx qa/screens.ts battle levelup`: 0 faults. It now waits until a text is complete and nobody moves.
- `qa/levelup-popup.ts`, `qa/combat-recharge-math.ts`, `qa/combat-layout-vs-upstream.ts` pass. `qa/lost-battles-test.ts` ran for 165 s and passed for all fights that it reached, up to Graf.
- By scripts and by eye: all six looks, trainers with and without a battle picture, a watched battle, day and night, 256x144 and 1024x576, six monsters, the longest names, three lines of text, a failed catch, both monsters fainted, a revived monster sent out again, a battle closed during its opening, frames of 200 ms.

## 2026-12-31: review: PASS

By someone who did not write the change, after the rebase onto STORY-0307 (swimming). Battles were played with keys while a script checked each drawn frame: places of the monsters, panels, bars, balls, Dark Power, and what is left over.

Found and fixed: the ball of a monster that was revived in battle stayed dark until the next swap or faint.

- **Battles**: wild and trainers, loss, run, swap, items, failed and good catches, four levels at once, a fifth technique, evolution, both faint from poison, Argon against Zircon and the gym in their real events, all backgrounds, and at 256x144.
- **At sea**: wild in Paper Town and Billie on Route 6, at 12:00 and 23:00. The islands are upstream's blocks of water, the same by day and night; only the background changes.
- **Length**, same presses and fixed dice, `main` and here: 17.2 and 17.3 s, 40.1 and 40.1 s, 20.6 and 20.6 s. The texts are the same.
- **Reading**: each text stays as long as on `main`, but is whole later. Of 3 s, one line is whole for about 2.5 s and two lines for about 1.9 s.
- **Keys**: ENTER every 70 to 330 ms, or held with repeats, attacks once and then the menu stays. The same with frames of 200 and 400 ms as on `main`.
- **Slow machine** (CPU 6 times slower): median frame 28 to 33 ms in the opening (`main` 24 to 26), 26 to 29 ms in a turn (24 to 26). The worst frames are no longer than on `main`.
- **Scripts**: `lost-battles-test` all eight fights, `screens battle levelup` 0 faults, `menu-keys`, `levelup-popup`, `combat-recharge-math`, `combat-layout-vs-upstream`.

Not new, and left as it is: the label "DP" is weak on the blue sea.
