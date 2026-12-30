# QA: STORY-0264 all shops

By a reviewer who did not write the change, on 2026-12-30, against `baseline/ui/shop` and `baseline/ui/monster-shop`.

**Verdict: PASS**

## Shop: `baseline/ui/shop`

| Fact | Result | How |
| --- | --- | --- |
| B1 BUY and SELL, no SELL with an empty bag | same | keys, picture |
| B2 B3 screens, lines, order of names | same | picture, 46 kinds in the bag |
| B4 around the ends; sound on up, down and confirm on a line | same | keys, sounds that the game reported |
| B5 B6 number starts at 1, also after a purchase; not below 1; up and down do nothing | same | keys |
| B7 250 potions for $5000; in SELL what the player has | same | right held |
| B8 B9 buy, cancel at each step | same | keys |
| B10 six confirms buy three | same | keys 330 ms apart |
| B11 too little money | same | $20 with a Tuxeball at $50 |
| B12 B13 B14 stock of 1, gone after leaving, save and load, back after a sale | same | keys |
| B15 B16 B17 what can be sold, what is paid, cursor after a sale, empty list | same | keys |
| B18 pages of 11 | same | keys |
| B19 Timber and Candy, day and night | same | at 12 and at 20 |
| B20 99 kinds | cannot happen, accepted | the game has 73 kinds |

## Pet shop: `baseline/ui/monster-shop`

| Fact | Result | How |
| --- | --- | --- |
| B1 Titus turns down or right, two texts | same | from (7,6) and (9,4) |
| B2 B3 five monsters, number stays 1 | same | keys, picture |
| B4 B5 to the party, or to "Kennel" with six | same | parties of 4 and 6, all five bought |
| B6 one of each | same | after a save and a load |
| B7 too little money | same | $499 |
| B8 B9 cancel, empty list | same | keys, picture |

## Differences, accepted

- "Space: confirm" and no arrow beside the minus, as at the PC.
- The picture and the text follow the cursor, and long lines get smaller letters. Upstream's are faults.
- A bought monster counts as caught. Upstream marks one that is caught, given by `add_monster` or evolved, but not a bought one (`economy/transaction.py`). `giveMonster` is right for the other gifts, so it stays.

## Also checked

- `shops.json` against `db/economy` with a script of the reviewer: 8 shops, 45 wares, no difference. The monsters have no `inventory` upstream, which means 1.
- Random keys, 97 visits with 2320 keys, tapped, held and hammered, with hangs up to 500 ms: 99 purchases and 114 sales. Money, bag and stock added up each time, and no trade was for more than the window showed.
- 50 old saves: the same session as on `main`, all shops full. `main` reads a save with a sold-out item.
- Longest names, texts and numbers in windows of 320x568, 390x844, 844x390 and 1920x1080: nothing overlaps or is cut off.
