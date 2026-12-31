---
feature: Argon versus Zircon
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_middle.tmx
  - mods/tuxemon/maps/spyder_nimrod_room.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_middle
  tile: [14, 10]
  facing: up
  variables: driver default (`POST_INTRO`); B2 to B9 with the win over Argon noted by hand
  party: [[rockitten, 90], [nut, 90]], once level 32
---

# Argon versus Zircon

## Summary

After the win over Argon, Zircon comes back, asks if the player wants to see a flashback, and the two fight each other while the player watches. **In upstream the game stops at the question with an error, every time**, so nobody gets past Argon (first fault). B2 to B9 show the scene as it runs when the battle is out of the way.

"Output `fight YES`" is what `capture.py fight YES` prints, and so on.

## Behavior

- **B1** Really played (outputs `fight YES`, `fight NO 32 60`, `fight b 90 30 12,9`): the scene starts while the screen of the battle is still up. Zircon's first page isn't to be seen, nor Argon's text after the win in two of three runs (fight-page.png), and the question stands on a black screen (fight-question.png). With any answer the game ends with `ValueError: Missing state SinkState`.
- **B2** With the win noted by hand: Zircon appears at (16,3) and walks to (15,9). "I see you've defeated Argon, I'm curious, how does it feel to win against an idealist?" The player is moved to (14,10), facing up; Zircon goes to (14,9). Argon: "Zircon, I.. I didn't think you'd show up here. What do you want?" Zircon: "Oh, I just wanted to see how you're doing, Argon. And to remind you of our conversation a while back..." Then "NO" or "YES", in this order. Nobody says what the question is.
- **B3** YES: the flashback in `baseline/map/spyder_nimrod_room` B6, 23 pages. After it the player is back at (14,10) with B5.
- **B4** NO: B5 at once. `zircon_argon` is `done` either way.
- **B5** Zircon: "I see you're still as idealistic as ever, Argon. But I've come to realize that the only way to truly make a difference is through power." / "And I'm willing to do whatever it takes to achieve that." Argon: "I'm sorry, Zircon. I think you've lost your way." Zircon: "Enough talk. Let's quickly recharge and settle this once and for all."
- **B6** The battle: Dark Robo 25 of Zircon, at the player's side of the screen, against Chrome Robo 25 of Argon (battle.png). It plays by itself; the player has no menu and nothing to do. In the one run that wasn't influenced it took 50 seconds and Zircon won (output `no any`). The player's money and HP stay the same.
- **B7** After it, once (outputs `no argon`, `no zircon`; for these one of the two started with 1 HP):

  | Winner | Texts                                                                                                                                                                                        |
  | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | Argon  | Argon: "Zircon, I'm sorry it had to end like this. You were once a friend and a colleague." Zircon: "You'll never understand, Argon. You'll never see the truth." (argon-1.png, argon-2.png) |
  | Zircon | Zircon: "Ha! I've proven my superiority once again. You're no match for me, Argon." Argon: "Zircon, you've changed. I don't know what's happened to you." (zircon-1.png, zircon-2.png)       |
  | nobody | Zircon: "It seems we're evenly matched, Argon. But this isn't the end." Argon: "Indeed, Zircon. This is far from over." (draw-1.png, draw-2.png)                                             |

  The draw wasn't fought: its result was written by hand (output `draw x`).

- **B8** Then Zircon walks by (14,8) and (15,8) to (16,3) and is gone, the player is free, `zircon_vs_argon` is `done`. On the next visit Argon stands at (13,9) and nothing starts again.
- **B9** Zircon's texts are at the bottom right, Argon's at the bottom left.

## Looks like a fault upstream

- **The game stops after the win over Argon** (B1), whatever the player answers. The event waits only for "won against Argon", which is true before the battle has closed; the battle then throws away everything that lies above it, also the lock that the event wants to open. Seen at levels 90 and 32, slow and fast, from (14,9) and from (12,9). As Argon can't be avoided, upstream's campaign can't be played past this point at this commit. Recommendation: the scene begins when the battle is closed and Argon's "I knew I wouldn't be able to convince you." has been read; from there as B2 to B8.
- **B at the question starts the whole scene again**: Zircon is back at (15,9) and says the three pages again, as often as B is pressed (output `back x`). It harms nothing. Recommendation: B counts as NO, or the question stays.
- **Which text comes after the battle hangs on the player's own last result** (`battle_last_result:won`), as a battle between two others only notes the winner. With no such result nothing was said and Zircon stayed standing at (14,9) until the player left the floor (seen before the capture noted it, as a win over Argon does). After a real win over Argon it is always `won`. Recommendation: go by the winner alone.

## Notes

- Argon's Chrome Robo and Zircon's Dark Robo are the ones that the player has just beaten; "Let's quickly recharge" is why they are whole again.
- The "?" on the left of battle.png is what upstream shows for the back of the Dark Robo.

## Reproduce

```bash
R="baseline/tools/run baseline/event/argon-versus-zircon/capture.py"
$R fight YES; $R fight NO 32 60; $R fight b 90 30 12,9
$R no any; $R no argon; $R no zircon; $R draw x; $R watch argon; $R back x
```
