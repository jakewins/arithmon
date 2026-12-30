# A win over Billie on Route 2 must count for good

`correctRoute2Billie` in `src/game/save.ts` looks only at the last fight on Route 2. Who won, left while Billie walked away,
met Billie again and lost has a win in the save, but the load removes `route2billie`, and Billie comes back.

Seen with a real save, played with keys in the game of 5da5dc6d (on `main` today from 15:58):

- `battleResults`: Billie `won` on `spyder_route2`, then Billie `lost` on `spyder_route2`. `route2billie` is `yes`.
- `main` loads it: `route2billie` is `yes`, Billie does not come.
- This branch loads it: the variable is gone, Billie comes ("Hey cheapskate! ...").

The same happens without the variable, and if the last fight was a draw.

## To do

- [ ] If any result says `won` on `spyder_route2`, set the variable. Only without such a win may a loss remove it.
- [ ] Tests: won then lost on Route 2, with and without the variable; won then draw; won on Route 2 then lost on Route 4.
- [ ] Decide and write down the case where the save cannot tell: an old win without a map, then a loss on Route 2, and the variable is
      `yes`. The win may be the first fight or Route 2. Today the variable is removed. To keep it is the safe side: nothing
      else asks for `route2billie`.
