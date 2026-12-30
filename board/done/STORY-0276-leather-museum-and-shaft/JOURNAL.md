# STORY-0276: journal

## 2026-12-30: built

STORY-0238 had converted the maps already. This story cures the faults of the museum's data, all through `scripts/campaign/left-out-events.yaml`.
All was played in the running game, coming in through the town's doors.

- **Ticket line**: 12 cases ($0 to $500, both prices, YES and NO) from each of the three tiles. The purse never loses more than the price.
- **Museum**: 12 plaques, 6 people, music, doors from (1,10) and (2,10). **Shafts**: A pressed from every reachable tile (130 and 51, without the
  door tiles), texts as in the baselines, doors both ways. `qa/walkability.ts`: no differences on the three maps.
- `qa/walkability.ts baseline/map/spyder_leather_town --live 5` exits 0 now (it was 2).
- **Saves** in 14 places (ticket line, all three maps, on the wall of Shaft 1, $0 to $99): all get out with their money. The player's place was written
  into the save by hand.
- `src/__tests__/museum.test.ts` runs the ticket line and checks who wanders.

### Different from upstream on purpose

- **Davie wanders** (0.6). Upstream names someone who does not exist.
- **NO to the $100 leads out with any purse.** Upstream asks for at least $100 there, which is always true by its fault. With our
  `money_is`, a player with less stayed on the line with `paymuseum:no`, and was never asked again. Old saves in that state are led out on loading.
- **The five who wander stay right of x 2.** With a person on (1,8) the walk of a player who pays fails, and the question starts again with
  YES chosen. In a try, a player who kept pressing lost $500 in ten payments. Upstream has no such box. Nobody looked if it has the fault.
- With too little money YES leads out, as decided.

### Not as upstream, and not cured here

- **B6 within a visit**: a player who stands on the line, looks down and then holds up is not asked for the $100. Ours turns and leaves the tile
  in one frame, so no event sees the player there facing up. Upstream asks. This is in the walking of the whole game.

### Seen in upstream now

- From the side tiles, a refused player ends on (1,10) sideways and stays inside, before the line. Ours does the same.

## 2026-12-30: review, pass

- `QA.md` has what was checked. The decision on the wall of Shaft 1 is now in STORY.md in place of the old one.
- Upstream does charge again and again when somebody stands on (1,8).
- A cure in the ticket line itself would be simpler than boxes for five people: STORY-0266 (on `wip/cottonhouses`) sets the variable of the
  art shop to `paid` before the walk, and clears it once the player is off the line.
- The walk past the question is STORY-0416.
