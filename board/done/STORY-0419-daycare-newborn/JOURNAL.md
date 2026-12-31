# Journal

## Built

- `model/newborn.ts`: who is a pair, and the newborn. `model/daycare.ts` counts the tiles, in `pairTiles` of the box, which the save keeps.
- `DaycareScene.ts` and `daycarePage.ts`: the row about the newborn, and "Collect Newborn".

## Compared with upstream's code

Upstream's `produce_newborn` made 3,000 newborns from random pairs. 1,346 of those pairs are of kinds that our game has. Kind, level and name were the same in 1,155. In the other 191 only the kind
differed. The cause is 18 kinds whose first form is not in our game (Volconey from Thumpurn, for example): the newborn is then the earliest form that we have.

## Names

The mix of all pairs of our kinds gives 19,830 different names (148 kinds). All were read, not only searched. 147 are rude, a slur, or sound like one when read aloud, and the filter takes them:

- As written or nearly so: names with "cock", "crap", "shat", "shart", "shag", "anus" or "nudie", and "Heroin".
- Only when read aloud: "Coch", "Fock", "Fokilus", "Coitel", "Coumchon", "Coaldiki", "Sheitan", "Ruptitel", "Pupaedilo", "Woankus".
- Slurs inside: "Ninjapi", "Spicran", "Spiki", "Wopi", "Dandyidi", "Agnignon", and names that end in "tard".

Left in, as they are not rude: "gay" (Dragaylion), "Crack", "Snotamos", "Heroine", and all that begin with "Nudi", as Nudikill and Nudimind are kinds of the game.

## Saves

- A save from before this story, loaded in the old and in the new version and walked for 301 tiles: the same in every field, but for the new count of a pair.
- A new save in an older version loads. That version drops the count, so it starts at 0 again.
- The hospital of `wip/candy` cures ill monsters that join later. A newborn is healthy, and Granny takes no ill parent, so nothing is needed here.

## Review

Passed. See `QA.md`. The filter for names had gaps, which the review closed: "Rabitch", "Tobitch", "Tourbitch", "Pupaki" and "Lolito" from two kinds, and "Bitch", "Nudickheye", "Propenis" and
"Hamporn8r" from parents that are newborns themselves. A newborn can be a parent once it has evolved, and it keeps its mixed name.
