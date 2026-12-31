# STORY-0299: journal

## 2026-12-31: built

- `model/daycare.ts` has the rule. Those in care are in a box named `Daycare`, which the PC does not list. `DaycareScene` and `ui/daycarePage.ts` are the screen.
- **An older version keeps them.** It saves every box, also one that it does not know. Played: saved here, loaded and saved with `main` 6db90949, loaded here
  again: name, owner, raised stat, origin, day, ball, health and techniques were the same. There they are out of reach and do not grow.
- `daycare` was the last action that did nothing, so `stubs.ts` is gone, and the scripts that read it are changed.
- The room is now converted by `import-maps.ts` as all others. It looks and walks as before, and it is `inside` as upstream's.

### The rule

- One EXP and $1 for each monster at every second tile. The player's count of steps (`player.steps`) is the only counter, so the half EXP needs no place in the save.
  A stay over an odd number of tiles is right to half an EXP.
- With no money nothing happens, and with the last $1 only the first of two grows. At level 100 nothing is paid.

| Level    | EXP and money | Tiles |
| -------- | ------------- | ----- |
| 10 to 11 | 331           | 662   |
| 20 to 21 | 1261          | 2522  |
| 30 to 31 | 2791          | 5582  |
| 40 to 41 | 4921          | 9842  |

### Techniques and evolution

Upstream learns and marks the evolution at once, also in care, and asks on the map when the monster is in the party. So does ours: a fifth technique comes on top, and
after "Take back" the map asks which one goes, then for the evolution. From the shelter it asks when the monster comes to the party. A save now keeps that a monster won a level
(`hasNewLevel`). An older version drops that, and the evolution is asked at the next level.

### Deliberate differences

- All in "Decisions" of the story: no newborn (built later, in STORY-0419), Granny opens for whoever is in care, Back works everywhere, the training happens.
- **A sick monster is not taken**, and Granny says so. Upstream takes it. The hospital's cure comes only once, so one left here would stay sick and spread it later. The PC
  refuses sick ones too.
- The page has pictures, levels, the way to the next level, the price and the player's money. The buttons are "Leave Tuxemon" and "Take back". What is said there is our own.
- "Take back" names each one and says if it went to the shelter.

### Played

Leaving, walking and taking back; a full party; both taken back into a party of one; the last one that can fight; a first form; sick ones; $3 for two; six key mashes with
keys that repeat (nobody lost or doubled); two slots; the page loaded again; four damaged saves; Granny before and after Timber Town; the doors; the flashback with Billie.

### After the rebase on 40225fbf

Frames in Paper Town: median 16.7 ms with nobody and with two in care. The longest of two walks with two in care was 33.3 ms, once. Leaving, walking and taking back were
played again.

Not played: the boy with Ruff while Ruff is in care (his events look only at the party), a lost battle with somebody in care, and taking one that grew out of the shelter.

**Review: pass, with fixes by the reviewer.**

- The page said "$ 1 for 1 EXP". Now: "They grow while you walk. Each costs $ 1 every 2 steps, until your $ 500 is gone."
- A free place said "Free", which beside a price reads as "costs nothing". Now "Empty". Level 100 has no bar.
- One damaged box made the game refuse the whole save. Now only that box is left out. `raised` takes no number below 0.
- `items.json` and `maps.json` were formatted by accident. They are as on `main` again.
- Open: upstream's code takes the fee once for both monsters (`on_steps`), its screen says twice. Ours takes it twice.
