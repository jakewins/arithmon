# Journal

## 2026-12-30: the random part and the tastes

- `src/game/model/traits.ts` draws a random part and two tastes for each new monster and computes its stats, in upstream's
  order: random part, cold taste, warm taste, with Python's rounding. `traits.test.ts` compares with the 14 values that
  upstream's running game gave (`baseline/mechanic/taste`, B1 and B2) and checks the shares of the draws (B3, B4).
- Health changes by 5 percent for a taste, up and down, as measured in B1.
- Upstream draws a new random part when a monster evolves. B3 and this story say that the part is for life, so ours stays.
- Old saves: a saved monster has no id, because our ids are new on each page load. The traits come from the name of the
  player, the kind of monster, and how many of the kind come before it in the save. So another order of the party gives
  the same traits, except among monsters of one kind.
- A cold taste that would lower a value is lifted by a random part of up to 15. Where 15 is too little, the monster
  has only a warm taste. This is common from about level 10.
- The page of a monster has the tastes with a plus and a minus, drawn by us: upstream names no source for its pictures.
  Its types are now icons without a word beside the tastes, where upstream has them.
- Tests that need fixed stats use `PLAIN_TRAITS`. The tests with monsters ran ten times without a failure.
