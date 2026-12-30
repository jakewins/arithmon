---
feature: Buying and selling items in a shop
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/event/actions/open_shop.py
  - tuxemon/event/actions/set_economy.py
  - tuxemon/states/shop_choice.py
  - tuxemon/states/shop_base.py
  - tuxemon/states/shop_item.py
  - tuxemon/states/quantity.py
  - tuxemon/economy/
  - mods/tuxemon/db/economy/spyder_scoops.yaml
setup:
  map: spyder_cotton_scoop (spyder_timber_scoop for B19)
  tile: [3, 6], or [3, 4] for the tech shop
  variables: driver default, `visitcottonmart:yes`
  money: 5000 (30 for "poor")
  scale: 5
---

# The item shop

## Summary

The keeper says "Welcome!", then a small window asks BUY or SELL. Both open a full screen with a list, a
picture and a description. Confirm on a line asks for a number. Confirm there buys or sells at once: there is
no other question, and no text afterwards.

## Behavior

Names in parentheses are parts of `capture.py`. Places are for the 256x144 screen.

- **B1** After "Welcome!" there is a window in the middle, 102x58 inside its border, with BUY above SELL. The
  cursor is on BUY (buy; choice.png). With an empty bag there is no SELL (sell; choice-empty-bag.png).
- **B2** BUY and SELL open the screen in buy-full.png and sell-full.png: `item_menu_bg.png`, the picture of the
  chosen item around (41, 65), and its description below.
- **B3** A line is the price in four places after "$", then the name: "$  20 Potion". Items are in the order of
  their names, capitals before small letters: "TM: Blossom" is above "Tea" (sell).
- **B4** Down on the last line goes to the first, and up on the first to the last. Each move plays
  `sound_menu_select`, and so does confirm on a line (buy).
- **B5** Confirm on a line opens "Select number" (amount-full.png): "Wallet: $5000", the keys, "- x 1 +" and the
  price of them all. It always starts at 1, also right after a purchase (buy).
- **B6** Right adds one, left takes one away, never below 1. Up and down change nothing. Held for half a second,
  right adds one in each frame (hold).
- **B7** The most is what the money is enough for: 250 potions for $5000 (hold). In SELL it is what the player has
  (sell).
- **B8** Confirm buys that many, closes the window and shows the list again, with the cursor on the same line. No
  text appears (buy: 2 potions, $5000 to $4960).
- **B9** Cancel in the number window buys nothing. Cancel in the list goes back to BUY and SELL, with the cursor
  where it was. Cancel there closes the shop, and the player is free (buy).
- **B10** Confirm pressed six times in a row on the first line buys three potions (buy).
- **B11** Too little money: the line looks like the others and can be chosen. The window has the number 1 and "You
  can't afford that yet" in place of the price. Confirm closes it, and nothing is bought (poor; poor-amount.png).
- **B12** An item with a stock has "x 1" after its name (stock; tech.png). The number cannot go above the stock.
- **B13** Bought out, it leaves the list (stock; tech-sold-out.png). It is still gone after the player went out and
  came back. In a save it is `shop_manager`; from source, not observed: economy/shop_manager.py:41.
- **B14** If the player sells it back, the shop has one again (stock). Nothing else fills a stock.
- **B15** SELL lists the items that are `resellable`, with how many the player has: "$   5 Potion x 3". The
  Sledgehammer is not there (sell; sell-full.png).
- **B16** A shop pays `cost` for what it stocks (Potion $5), and half the item's own price for the rest (Tea $150, TM:
  Blossom $1250 in the Scoop, but $200 in the tech shop) (sell).
- **B17** After the last line is sold the cursor goes to the line that took its place, or up to the last one. An
  empty list stays open; confirm does nothing there (sell; sold-all.png).
- **B18** A page has 11 lines. Right and left turn the page and keep the line, or take the last one of a shorter
  page. Nothing shows that there is another page (many; many.png, many-2.png).
- **B19** Timber Scoop and Candy Scoop have the Diurnal Tuxeball if the player came in by day, and the Nocturnal
  Tuxeball if by night (timber: in through the door at 12 and at 20; timber-12.png, timber-20.png).
- **B20** The bag takes 99 kinds. With 99, a new kind goes to the locker of the PC, without a text (full-bag).

## Looks like a fault upstream

- After an item is sold out, the picture and the description are still those of that item, while the cursor is on
  another line (tech-sold-out.png). On an empty list they stay too (sold-all.png).
- Long names run out of the panel: "$1250 Technical Manual (Earth) x 2" (many-2.png).
- With only items in the bag that no shop buys, SELL opens an empty list (sell).
- The window says "A: confirm", which is not a key on the keyboard.

## Not usable or not wanted for spyder

- `set_price_policy`, `both_monster`, `sell_monster`, `train_monster` and `heal_monster`: no map of the campaign has
  them (`grep -rnE "open_shop|set_price_policy" upstream/mods/tuxemon/maps/spyder*`).
- `spyder_paper_scoop` is in the data, but no map uses it.
- B20: the campaign has 73 kinds of item.

## Assets

- upstream/mods/tuxemon/gfx/ui/item/item_menu_bg.png, which we have as public/assets/ui/item/item_menu_bg.png

## Reproduce

`for p in buy sell poor stock full-bag many hold timber; do baseline/tools/run baseline/ui/shop/capture.py $p; done`
