# STORY-0266: journal

## 2026-12-30: built

All five maps are written by `scripts/import-maps.ts`. All twelve baselines existed. The café and both houses match upstream in
every event. In the Scoop and the art shop some differ, each with its reason in `left-out-events.yaml`:

- **The five Tuxeballs**: only an answer sets `visitcottonmart`, in a small event of its own, `Lesson answered`. Cancelling asks again.
- **The paintings**: upstream's events without `remove_noc`, which does not exist. What the player sees is the same.
- **The fee**: found while testing. The visitors wander, and if one stands on (2,8) the walk into the gallery has no way. The player stays
  on the row that asks, so the question came again at once, and pressing A fast paid $50 each time ($500 became $400 in seconds). While a
  text is open nobody wanders, so the visitor never went away. With NO and somebody on (2,10) the player could not leave. Now
  `paygallery` is `paid` until the player is off the row, the money goes at once with that, and after NO the player looks at the door.

### Old saves

`healchoice` was ours. It means that the player has met the barmaid, so `save.ts` turns it into `introdcottoncafe2`. All other
variables have upstream's names. Without `healchoice` she introduces herself once.

21 saves made with keys on 200b5194, loaded with the Load screen, then the scene, the wall or the shop tried, out by the door and in again:

| Saved | Result |
|---|---|
| café: not talked, talked, healed NO, healed YES, healed before the talk | the talk once, one app, barmaid heals for free, "Welcome back" for those who met her |
| Cayden: won, lost, NO | won: only the canapes, no second battle or prize. NO: asks again. Lost: loads in the clinic, no further check |
| Scoop: before, YES, NO, while the assistant walks | five Tuxeballs in each, never ten. In the last one the assistant starts again and gives them |
| gallery: inside, fee row, Billie's tile, one painting, NO, three singly, the set | Billie comes once, nothing is paid twice, a bought painting is silent, no fee for owners |
| both houses | load, leave, come back |

### Evidence, with keys in the browser

- Café: the talk from three sides with a wandering Cayden, four runs. $0 heals. Won against capiti 4 and tweesher 4: $80, once. Lost: no text, the journey.
- Scoop: YES, NO, B twice then YES, B then NO, from x = 1, 5 and 9. Saved while the assistant walks: five after loading.
- Fee: YES with $500, $50, $49, $0; NO with $500 and $0; B; a second and a third visit; both blocked tiles.
- Paintings: NO and YES with $1999, then $999 (silent), each singly, the set with $2999 (no question), NO, B and YES with $3000 ($0 left).
- Billie from (3,4), (3,5) and (3,6).
- All doors both ways. `qa/walkability.ts --live` on five maps and three states: no differences. A in four directions from every tile of the houses and
  the Scoop, a third of the art shop.
- `qa/cotton-scoop-align.ts` now cancels the question once before it answers.
- Cayden's entry in `npcParties.ts` had a wrong monster (cataspike). The event gives the party, so the entry is gone.

## 2026-12-30: review, pass

- `QA.md` has what was checked.
- Rebased on `main`, which now has the cure of the fee by itself (4c8b6a0b). This story's file of the art shop wins as a whole. Saves with
  `paygallery:paid` go on well in both.
- No change of the engine, so `engine-audit.yaml` stays as it is.
