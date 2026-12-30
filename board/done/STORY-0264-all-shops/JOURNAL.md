# STORY-0264 journal

## 2026-12-30: all eight shops

- `scripts/generate-shops.ts` writes `src/game/data/shops.json` from upstream's `db/economy`: items, monsters, both prices, stock and hours, for each shop that the inventory lists. That is eight. `spyder_paper_scoop` is gone: no map opens it.
- `src/game/item/shop.ts` has the rules: what is for sale, buying, selling, stock. `ShopScene` and `ui/shopScreens.ts` have the screens, as `baseline/ui/shop` and `baseline/ui/monster-shop`.
- What is left in a shop is in the save as `shopStock`, optional, so the version of a save stays 1. Only a changed stock is written.
- A monster goes through `giveMonster`: to the party, or to the shelter if the party is full.
- `open_shop <economy>`, our own short form, is gone. No map used it.

### Upstream and the story

- The story says that the stock "comes back as upstream does". Upstream never fills a stock by itself. It has one more only if the player sells the item back.
- Upstream asks no "are you sure?". What it has before a purchase is the number window, which starts at 1. Ours is the same, and takes no key before it was visible for 0.2 seconds and two frames.
- So a child who keeps pressing Space on the list still buys one each time the window opens, as upstream (B10). 40 presses in 3.2 seconds bought 5 potions at 150 ms a frame, 2 at 300 ms and 1 at 500 ms.

### Other than upstream

- The picture and the text belong to the line with the cursor. Upstream keeps those of the item that was sold out.
- A line that is too long gets smaller letters. Upstream's runs out of the panel.
- The number window says "Space: confirm", as at the PC, and has no arrow beside the minus.
- A bought monster counts as caught in the Tuxepedia, as each monster from `giveMonster`. Upstream forgets that.
- The bag has no limit. Upstream's is 99 kinds, and the campaign has 73.

### What changes in the shops that are live

| Shop | Before | Now |
| --- | --- | --- |
| Cotton Scoop | Potion 20, Revive 100, Tuxeball 50. One press buys one | Same items and prices. Asks BUY or SELL, then for a number |
| Cotton Scoop, tech | Five items, no end to them | Same prices. One TM: Avalanche and one TM: Blossom |
| Leather, Flower, Timber, Candy Scoop, Candy tech, pet shop | Nothing opened after "Welcome!" | Upstream's items and monsters |

What the shops pay is as before.

### Evidence

- `src/__tests__/shop.test.ts`: stock, save and old save, money, resale, day and night, party and shelter.
- `qa/shop-purchase-test.ts`, `qa/cotton-scoop-align.ts` and `qa/pixel-font-readability.ts`, with real keys.
- Slow frames of 150, 300 and 500 ms: six confirms at once on the list buy nothing. Right, right and five confirms buy three, once. Cancel and confirm in one frame buy nothing.
- A save from the game on `main`, with a TM bought there: money 3000 and the bag are the same, and the shop is full. After a purchase, a save and a reload it is still sold out. The game on `main` reads the new save too.
- Each shop was opened from each side of its counter, on this branch and after a trial merge with `wip/citypark`, `wip/cotton` and `wip/leather`. The shops open by the tile and not by the character, so how far talking reaches does not matter.
- That merge has conflicts with `wip/leather` in `shops.ts` and `engine-audit.yaml`. Take this branch's side of both.

## 2026-12-30: review, pass

- Rebased on `main`. `QA.md` has the facts and how each was checked.
- The line about the stock in `STORY.md` now says what upstream does: a stock never fills up by itself.
- A bought monster still counts as caught, other than upstream. `giveMonster` is right for its other callers, catching and `add_monster`.
