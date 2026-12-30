# QA: Nu Phone, part 1: the phone in the pause menu and its map

**Verdict for part 1: PASS.** The story stays open for part 2: bank, contacts and radio.

- Baseline: baseline/ui/phone, baseline/ui/phone-map
- Our commit: part 1 of STORY-0265 on `main` 32e9b79c, with the small fixes in the commit of this file
- QA by: the reviewer agent, who did not write the change

Real keys in headless Chromium. "Hangs" are stops of 150 to 500 ms, about one each 0.8 s.

| Fact                        | Result      | Evidence                                                                                                           |
| --------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------ |
| phone B1 fourth line        | pass        | qa/menu.png. Without the phone the line is not there                                                               |
| phone B2 heading            | pass        | Cotton Town has the network; a house there, Route 1 and Route 2 have "No Signal"                                   |
| phone B3, B4 apps           | pass        | qa/phone.png. MAP APP only, until part 2                                                                           |
| phone B5 description        | pass        | of MAP APP                                                                                                         |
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

## Fixed by the reviewer

- A phone without an app takes only cancel. No save of the campaign should have one.
- Two comments were over 200 characters.

## Not checked

Sound by ear, touch, other browsers, and the child's real save.
