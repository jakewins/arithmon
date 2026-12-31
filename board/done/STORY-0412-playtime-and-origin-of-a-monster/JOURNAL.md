# Journal: STORY-0412

## 2026-12-31: built

- **Playtime** (`src/game/playtime.ts`): the time between two pictures, at most one second for each, and nothing while the tab is hidden. It is in the
  session, in each save, and on the player's card below Caught.
- **Origin** of a monster: `acquiredOn` (month and day, no year, as upstream) and `ball`. `Monster.spawn` sets the day, a throw sets the ball. The page
  shows both at the bottom, with the word for `acquisition`.

### Playtime: upstream and ours

| Case                             | Upstream (session.py)                                  | Ours                                               |
| -------------------------------- | ------------------------------------------------------ | -------------------------------------------------- |
| Closed laptop, sleeping computer | Counts: it subtracts two times of the clock            | At most one second                                 |
| Window or tab in the background  | Counts                                                 | A hidden tab does not count. A visible window does |
| Player away, game in front       | Counts                                                 | Counts                                             |
| Title screen before a load       | Counts                                                 | Does not count                                     |
| Number on the card               | From the last save or load. In a new game 0h 0m so far | Up to now                                          |
| Old save without a time          | 0                                                      | 0                                                  |

A browser stops drawing a hidden tab, so there is no time to count there anyway. A browser that still draws once a second is why the code also asks
`document.hidden`.

### Which monster says what

| How                                       | Page                                                                      |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| Caught                                    | its ball, "Captured December 31"                                          |
| Pet shop                                  | "Purchased ..."                                                           |
| Trade                                     | "Traded ...", the day of the trade                                        |
| First monster, Denzel's Vivipere          | "Acquired ...": as upstream, `add_monster` tells no origin                |
| `set_monster_attribute ...,acquisition,x` | the word for x                                                            |
| Monster of an older save                  | nothing, also if that save knows "captured" already: the day is not known |

A monster that nobody caught has the plain Tuxeball beside its line, as upstream (party-first-full.png).

### Saves

- Old save: 0h 0m, no line for its monsters, also after further saves. New monsters in it have a line.
- New save in an older version (`main` 5e5c489d): loads. **If that version saves, the playtime and all days and balls are gone**, and no line comes back.
  A tab with the old game that is still open can do that.
- A ball that the game does not know becomes a Tuxeball.

### Result for each fact

| Fact                    | Result                                                                                                                                          |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| ui/player-card B1       | Same place and words. The number is up to now, see above.                                                                                       |
| ui/player-card B6       | Same: "123h 45m" fits, with 15 wide letters, $999999999, 1234.57 km and 100 battles.                                                            |
| ui/player-card, others  | Not touched, not compared again.                                                                                                                |
| ui/monster-info B12     | Same: all eight words, looked at with "September 30", the longest. Upstream gives an old monster a day by chance; ours has no line, as decided. |
| ui/monster-info B14     | Same: the line changes with the monster.                                                                                                        |
| ui/monster-info, others | Not touched, not compared again.                                                                                                                |

Played with keys: Denzel's gift, a purchase, a trade with Mieke, a throw with a Majestic ball, then save, load and an evolution. Day, word and ball stayed
right. The evolution was started by the script; the question was answered with keys.

Ten seconds of play counted as 10.0. Six seconds in which the page stood still counted as 1.3. A hidden tab was tried in a test and in the browser with
a `document.hidden` that the script set, because the browser here has no window to hide.

### Not checked

- A real closed laptop, a real hidden tab, and other browsers than Chromium.
- Bred and rescued monsters in play: nothing makes them yet (daycare: STORY-0299).
- `wip/keys` merges without a conflict (tried 2026-12-31). The two pages use `onMenuKey` as before; not played together.
- The inventory was run and not committed, as agreed.

## 2026-12-31: Review passed

All facts are in [QA.md](QA.md). Nothing was changed.
