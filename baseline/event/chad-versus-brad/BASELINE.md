---
feature: Chad and Brad fight each other
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_leather_gym.yaml
  - tuxemon/event/actions/start_battle.py
  - tuxemon/event/actions/format_variable.py
  - tuxemon/game_variables.py
  - tuxemon/combat/utils.py
setup:
  map: spyder_leather_town (24,21), below the door
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 12]]
  money: 500
---

# Chad and Brad fight each other

## Summary

Talking to Chad or Brad starts a battle between the two. The player only looks on. A paper on the wall keeps the score, and both are
healed after each fight.

Output `chad` is what `capture.py fight chad 3 1` prints, `brad` that of `fight brad 2 2`.

## Behavior

- **B1** Chad says "Yes, I can hear the silence." (chad-1.png), Brad "Yes, I can feel your heart.". Then the fight starts, without a
  question. Each can be asked again and again: five fights were seen.
- **B2** Chad has a Boxali of level 24, Brad a Sumchon of level 24. The backdrop is `interior`, the music `music_battle_loop`.
- **B3** When Chad was asked, "Chad wants to battle!" came, he stood at the top, and Brad's Sumchon at the bottom, in the place of the player's
  monster (chad-fight-1.png, chad-fight-2.png). When Brad is asked, it is the other way round (read, not photographed).
- **B4** There is no menu. The computer plays both sides. a and b, pressed all the time, change nothing: the same fight took as many frames (outputs
  `chad`, `keys`).
- **B5** The five fights took 54, 67, 82, 94 and 203 seconds. Nothing shortens them.
- **B6** The end: "Chad has won!" and "Brad has been defeated!" on one page, or the other way round. Then the player stands where they
  were, and `music_cathedral_theme` plays again.
- **B7** Nothing changes for the player: party, HP, experience and money stay (outputs, "before" and "after").
- **B8** Variables: `battle_last_winner` is the slug of the winner, and `battle_last_result` is not set. The winner gets a point in
  `chad_points` or `brad_points`.
- **B9** Both monsters have full HP and no status afterwards (outputs, "after"). They gain no experience.
- **B10** The paper at (6,2): "Chad 0 vs Brad 0" before (board-0-1.png). After three fights, two won by Chad: "Chad 2.0 vs Brad 1.0"
  (board-end-1.png).
- **B11** The points stay after leaving and coming back. The two monsters are made anew at each visit, so their HP differ a little (output
  `chad`, "in again").

### Strength

- **B12** Nobody has to fight Chad or Brad, and nobody can. For comparison, the levels around them (from upstream's data):

  | Where                  | Wild monsters | Trainers |
  | ---------------------- | ------------- | -------- |
  | Route 2, before        | 3 to 8        | 3 to 8   |
  | City Park, just before | 5 to 14       | 8 to 10  |
  | **the gym**            | none          | **24**   |
  | Route 3, just after    | 7 to 12       | 8 to 16  |

  On this road they are 10 levels above the strongest wild monster and 14 above the strongest trainer so far (the cotton tunnel, off the road, has 25 to 40). One of each made by upstream (output `strength`):

  | Monster                          | HP  | Melee | Armour | Speed |
  | -------------------------------- | --- | ----- | ------ | ----- |
  | Boxali 24                        | 232 | 255   | 224    | 162   |
  | Sumchon 24                       | 226 | 251   | 220    | 168   |
  | Puparmor 14, City Park at night  | 168 | 90    | 173    | 96    |
  | Cardiwing 11, City Park by day   | 87  | 150   | 102    | 157   |
  | Aardorn 10, Bobette in City Park | 106 | 142   | 112    | 103   |

## Looks like a fault upstream

- **The paper shows "2.0" and "1.0"** (B10). The event asks for whole numbers with `format_variable chad_points,int`, but the game does not
  store a value that equals the old one, and 2 equals 2.0. It does not help to read it twice (output `chad`, "board"). A
  port should show whole numbers.
- After a draw no new winner is stored, so the point would go to the winner of the fight before (read; no draw was seen).

## Reproduce

```bash
baseline/tools/run baseline/event/chad-versus-brad/capture.py fight chad 3 1
baseline/tools/run baseline/event/chad-versus-brad/capture.py fight brad 2 2
baseline/tools/run baseline/event/chad-versus-brad/capture.py keys
baseline/tools/run baseline/event/chad-versus-brad/capture.py strength
```
