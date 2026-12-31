# STORY-0419: A newborn in the daycare

## Description

A male and a female in Granny Piper's care get a newborn after a long walk. STORY-0299 left this out.

## Sources

- `baseline/ui/daycare/BASELINE.md`, B12 to B17, and `ready.png`
- `upstream/tuxemon/entity/daycare.py`, `upstream/tuxemon/states/daycare.py`

## As upstream

- **Who:** one male and one female, of any two kinds. Not two of the same gender, and never a neuter one. A `basic` one is not taken into care, so it can't be a parent.
- **How long:** 10,000 steps, two to a tile: 5,000 tiles. It is free and needs no money.
- **Kind:** the first form of the parent with the higher stage. If both have the same, these decide in turn: the sum of the values, the share of HP, the elements, then chance.
- **Level:** the middle of the two, rounded down.
- **Name:** mixed from both names: Rockat and Propellercat give Rockaercat.
- **Techniques:** its own for its level, but one technique of the father, drawn by chance, takes the place of the first or second.
- **Tastes:** each from one of the parents, and now and then another.
- It is healthy, at full HP, and it is `bred`. It goes to the party, or to the box if the party is full. It counts as caught in the Tuxepedia.
- Who takes the parents back too early starts again from 0.

## Decisions

1. **The parents always come back** (the coordinator's decision, against B16). They come back as they were, with what they have learned in care.
2. **A pair still grows and pays as before.** In upstream's code a pair gets no EXP and pays nothing, though the comment there promises "breeding + training (EXP + cost + newborn)". Monsters in care in today's saves would stop growing if we did the same.
3. **When the newborn is ready, "Collect Newborn" is the only button.** Upstream shows "Withdraw All" next to it, and that loses the newborn. Ours gives all three.
4. **The page says "Take back, and it starts again."** Upstream says nothing.
5. **A bar and upstream's words** ("Not Ready Yet", "Halfway There", "Newborn Ready!") in place of "Progress: 0/10000".
6. **All is given before the first text**, so a reload while Granny speaks can't lose or double anybody.
7. The newborn takes the first free place, as upstream, then the parents. Granny names each one, and says who is in the box.
8. A technique that the newborn has already is not given a second time. Upstream does that in about one of four.
9. A name has 15 letters at most, as many as a player can give.
10. **A rude mixed name is not given** (the coordinator's decision). The newborn then has the name of its kind. The list is `RUDE_PARTS` in `model/newborn.ts`.

## Acceptance criteria

- [x] B12 to B17 as above.
- [x] Nobody is lost, changed or doubled: any size of party, a full box, no money, mashed keys, a reload at each moment.
- [x] Monsters in care in an old save grow and pay as before. Their count starts at 0.
- [x] No text overlaps with the longest names (`qa/screens.ts daycare`).

## Proposals, not built

The user decides about the sentence for Granny.

- B13: nobody tells the player when it is halfway or ready. A line on the map, or from Granny, would help.
- Nothing tells the player that a male and a female can get a newborn. Upstream has one sentence, for a breeder who is not in this campaign (`cotton_breeder0`): "if you leave a male and a female who are fully evolved enough, they might even produce a newborn!" Granny could say it.
