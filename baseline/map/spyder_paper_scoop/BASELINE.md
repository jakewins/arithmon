---
feature: The scoop in Paper Town, after the first scene
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_scoop.tmx
  - mods/tuxemon/maps/spyder_paper_scoop.yaml
setup:
  map: spyder_paper_scoop
  tile: [6, 9]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# The scoop in Paper Town

## Summary

A shop of 13x11 tiles that sells nothing. Dante walks around in it and talks, and two display cases react. The
first scene is in `baseline/event/scoop-queue`.

## Behavior

"Output" is what `capture.py <room|dante|page>` prints.

- **B1** The room looks like map.png, 208x176 pixels. It is two tiles higher than the screen, so the
  screen moves up and down with the player.
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 79 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_cathedral_theme` (output room).

### Exit

- **B4** The one exit is (6,10), with the player going down. It leads to `spyder_paper_town` (19,13), facing down
  (output "door"). The player arrives from the town at (6,10), facing up (`baseline/map/spyder_paper_town` B6).
- **B5** The exit works only with `intro_scoop` at `done`. The player cannot walk before that. From source, not
  observed: spyder_paper_scoop.yaml, "Go Outside".

### Characters

- **B6** The shopkeeper stands at (0,4), facing up, with the back to the shop. No walkable tile is next to that
  one, so nobody can talk to the shopkeeper (output "shopkeeper ... reached from []").
- **B7** So the shop does not sell or buy, in any state. No event of the map opens a shop (the table below). An
  economy `spyder_paper_scoop` exists in db/economy/spyder_scoops.yaml (potion 20, revive 100, tuxeball 50) and
  no map uses it. From source, not observed.
- **B8** Dante appears at (11,6) and wanders over the whole shop: 22 different tiles in one minute, from (3,3) to
  (12,6) (output "Dante walks on").
- **B9** Dante turns to the player and says (output dante):

  | State | Pages | Afterwards |
  |---|---|---|
  | No monster in the party | "I'm working, boss, I'm working!" / "Oh, it's just you. You know, we throw out so much of our stock. It's such a terrible waste." / "It all goes into the bins behind the back of the Store." (dante-no-party-1.png to -3.png) | `dantefirst` is `yes`. Same text each time |
  | A monster in the party | "Hah, I knew you were up to something!" / "Well, looks like you've got yourself a little troublemaker now." / "Hope you're ready - once they find a home, they don't forget it!" | nothing. Same text each time |

- **B10** After a win against `spyder_route3_zoolander` Dante has more lines, but the lines of B9 are not turned
  off. Two dialogs open at once and the player reads one after the other (output dante, "events" and pages;
  dante-returns-1.png to -5.png for the first row):

  | State | First | Then |
  |---|---|---|
  | `spokendante` not set | "Look who decided to swing by again!" / "What, did you miss me? You're looking sharper than last time - I swear, you're leveling up every time I see you." | the lines of B9 |
  | `spokendante:yes` | the lines of B9 | "Guess what? Granny Piper finally decided to go big - she opened a daycare!" / "Gotta respect the hustle. Not everyone's cut out to train tuxemon; some folks just take care of them instead." / "Me? I stick to selling stuff and making sarcastic comments." |
  | `spokendante:yes` and `omnichannelradioannounce:yes` | the lines of B9 | "Wow. You really pulled it off." / "First the thieves, now this? I gotta say, I knew you had guts, but this... this is big." / "The city's gonna feel this one for a long time. Hope you're ready for whatever comes next." / "Speaking of disasters - my boss is breathing down my neck because the store's PC isn't working." / "Probably some network problem, but hey, I sell stuff, I don't fix tech." / "If you know anything about computers, please save me before I get blamed for breaking it." |

- **B11** The first row of B10 sets `spokendante` to `yes`. It comes first also when the radio was already on
  the air; the radio lines then come at the next talk (output "first visit since Zoolander").

### Objects

A was pressed from each walkable tile in all four directions, with Dante away. Only this reacts (output room):

| Object | Read from | What happens |
|---|---|---|
| Potions, (8,5) to (12,5) | the row below, y 6, facing up; the row above, y 4, facing down; (7,5) facing right | "The display case seems to have a lot of potions, must be pretty popular around here." (potions-1.png) |
| Ball (8,8) | (8,9) facing up, (8,7) facing down, (7,8) facing right | the page of Dollfin |
| Ball (9,8) | (9,9) up, (9,7) down | the page of Memnomnom |
| Ball (10,8) | (10,9) up, (10,7) down | the page of Budaye |
| Ball (11,8) | (11,9) up, (11,7) down | the page of Grintot |
| Ball (12,8) | (12,9) up, (12,7) down | the page of Ignibus |

- **B12** The page is that of `baseline/ui/monster-info`, and the cancel key closes it (output page).
- **B13** The counter, the tills and the shelves say nothing (output room).

### Every event of the map

| Event | Here |
|---|---|
| CapDev 1st to 5th, Potions | Objects |
| Create Dante, Create Shopkeeper | B6, B8 |
| Talk Dante No Party, Talk Dante Party | B9 |
| Talk Dante Player Returns, Daycare, Omnichannel | B10, B11 |
| Go Outside, Route Music | B4, B3 |
| Create NPCs, Intro Storekeeper, Continue Storekeeper, Confirm Monster, Confirm Monster Yes, Confirm Monster No, Billie Budaye, Dollfin, Grintot, Ignibus and Memnomnom, Choice | `baseline/event/scoop-queue`, `baseline/ui/choose-monster` |

### Walkability in the other states

- **B14** With `intro_scoop` not set the scene of `baseline/event/scoop-queue` runs and the player never walks.
  So the default state is the only one to check.

## Looks like a fault upstream

- B6 and B7: a shop with a shopkeeper that the player cannot reach.
- B10: "I'm working, boss" or "Hah, I knew you were up to something!" with each later line. The conditions of the
  two early events do not leave out the later states.

## Assets

Under upstream/mods/tuxemon/: gfx/tilesets/core_indoor_floors, core_indoor_walls, core_set pieces;
sprites/shopkeeper_*.png and shopassistant_*.png (Dante). Ours are in public/assets/maps/ and
public/assets/sprites/. They were not compared.

## Reproduce

```bash
for a in room dante page; do baseline/tools/run baseline/map/spyder_paper_scoop/capture.py $a; done
baseline/tools/run baseline/tools/walkability.py spyder_paper_scoop --verify
```
