# QA: Nu Phone: the menu, the map, the bank and the radio

**Verdict: PASS.** The contacts are STORY-0415.

- Baseline: baseline/ui/phone, phone-map, phone-banking, radio, and the radios of baseline/map/spyder_paper_rival_bedroom and spyder_leather_house1
- Our commit: part 1 as it went to `main`, and part 2 on `main` c99ce788
- QA by: the reviewer agent, who did not write the change

Real keys in headless Chromium. "Hangs" are stops of 150 to 500 ms, about one each 0.8 s.

| Fact                        | Result      | Evidence                                                                                                           |
| --------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| phone B1 fourth line        | pass        | qa/menu.png. Without the phone the line is not there                                                               |
| phone B2 heading            | pass        | Cotton Town has the network; a house there, Route 1 and Route 2 have "No Signal"                                   |
| phone B3, B4 apps           | pass        | qa/phone.png: BANK APP, then MAP APP                                                                               |
| phone B5 description        | pass        | of both apps                                                                                                       |
| phone B6 cursor             | pass        | picture, name, and round again                                                                                     |
| phone B7, B8 texts          | pass        | "GPS tracker not updating." and "Unable to uninstall the app.", then the phone with the cursor in its place        |
| phone B9 cancel             | pass        | back to NU PHONE                                                                                                   |
| phone B10 no app            | pass        | after a fix: confirm at once stopped the game with a black screen                                                  |
| phone B11 who has which app | not checked | only Mom's two                                                                                                     |
| phone-map B1 picture        | pass        | our own drawing, accepted. The pictures in the baseline have a grey block                                          |
| phone-map B2, B3 names      | pass        | the same places as all.png: qa/map-six-towns.png                                                                   |
| phone-map B4 marks          | pass        | Leather Town and Flower City by walking in, not in the middle of the town. Timber and Candy wait for their stories |
| phone-map B5 underline      | pass        | qa/map.png. Only the town of the player, accepted                                                                  |
| phone-map B6, B7 keys       | pass        | the order of the marks, round at the ends; left, right and confirm do nothing                                      |
| phone-map B8 no town        | pass        | see phone B7                                                                                                       |
| phone-map B9 saved          | pass        | save, reload and load keep the towns and their order                                                               |
| phone-banking B1 to B3 page | pass        | qa/bank.png. Only the buttons that are possible. Without a bill, no line and no button for one                     |
| phone-banking B4 amount     | pass        | qa/bank-amount.png. From 450 at most 400, from 50 or 80 nothing                                                    |
| phone-banking B5 move       | pass        | 450 and 0 became 50 and 400, and the phone is there again                                                          |
| phone-banking B6 bills      | not checked | nothing in our game makes a bill, as healing is free. Unit tests pay one                                           |
| radio B1 to B5              | pass        | qa/radio.png, keys as recorded                                                                                     |
| radio B6 app                | not checked | nothing gives it, not built                                                                                        |
| rival's radio B6 to B11     | pass        | the text for 5, 9, 13, 17, 22 and 2 o'clock; 94.6, 94.4, and the text by itself on the way back                    |
| Leather Town's radio B7     | pass        | the same hours. The afternoon has its song, decided in STORY-0274                                                  |

## A save from before

With phone, bank app, map app and Tuxepedia app in the bag, in Cotton Town, in a house there, on Route 1 and on Route 2: the load
gives Cotton Town and Paper Town. The stored save is the same letter for letter, and bag, party, money and place are unchanged. Menu, phone and
map open, and close step by step to the same place.

The rule marks no town that the player never saw. The maps of Leather, Flower and Timber are entered only from the town itself. Candy Port
can also be entered from Route C and Diamond Hill, or by boat, but there is no way on foot to the sea at Paper Town, and the boat there
needs Candy Town first.

A town that such a save does not name is marked at its east entrance. Who stands inside it, or comes in on another side, has no mark until then, as
upstream.

## Other checks

- Mom's scene tapped, held, mashed, with hangs, and with the player leaving the map while Mom walks away: four texts, one of each item, both towns, and
  no second gift after coming back.
- Two random runs of 50 s on the phone and the map, one with hangs, with tapped, held and mashed keys: nothing changed, no error, and the player could walk.
- Each other line of the pause menu opens its screen and comes back to its line, with and without the phone. All ten lines fit at 256x144.
- No text overlaps or is cut off with six towns at 256x144, 400x300, 375x667, 1280x720 and 1920x1080. At one screen pixel for each game
  pixel, the letters of 4 pixels are hard to read.
- A key in the first 0.2 seconds of the phone or the map is dropped, so that no key from before counts. The next one always worked: 12 tries at
  full speed and 12 with a processor eight times slower.
- `qa/pc-storage-test`, because the storage now shares `ui/views.ts`: OK.
- The mouse does nothing here, as in the other menus.

## The bank

- Two random runs of 55 s from the same start, one with hangs, tapped, held and mashed: wallet and bank together stayed the same at each step, none went
  below 0, and money moved only in hundreds.
- A save without a bank loads with 0 there and its wallet unchanged. 300 put away is still there after save, reload and load.
- `$999999999` fits in both lines. Outside towns, clinics and shops BANK APP says "No Signal".
- The shops, `ShopScene` and `item/shop.ts`, never read the bank.
- `qa/shop-purchase-test` and `qa/pc-storage-test`, which use the same number window: OK.

## The radio

Nothing overlaps or is cut off, with and without the longest texts, at 256x144, 400x300, 375x667, 768x432 and 1920x1080. After 25 s of mashed keys with hangs the
player could leave and walk.

## Fixed by the reviewer

- A phone without an app takes only cancel. No save of the campaign should have one.
- Two comments were over 200 characters.

## Not checked

Sound by ear, touch, other browsers, and the child's real save.
