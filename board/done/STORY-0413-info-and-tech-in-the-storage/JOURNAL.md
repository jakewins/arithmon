# STORY-0413 journal

## 2026-12-30: INFO and TECH for a stored monster

- Confirm on the name opens INFO and TECH, in this order. They open `PartyMonsterScene` and `TechniquesScene` with the monsters of that box.
- Left and right go through the box in the order the monsters came, not by slug as the page shows them. Upstream does that too (`pc_kennel.py`, `info` and `tech`).
- After cancel the cursor is on the name it was opened from, also if the player went to other monsters with the arrow keys.
- Fault found and repaired: for the last monster of a box the cursor came back on its picture. `StoragePage.show` took its name for a place that is gone.

### Evidence

- `qa/pc-storage-test.ts` now opens both pages, and compares the box before and after.
- With real keys, boxes of 1, 5 and 30 monsters with the five longest names, levels 1 to 100, fainted and poisoned ones: the right monster on both pages, next and previous, back to the same name and scroll place. Then 24 quick keys. Party and boxes are the same before and after.
- The same with a pause of 150 and of 500 ms in each frame, on the last row of each box: no failure.

## Question for the user: DISBAND and story items

DISBAND in the item locker throws items away for good, without a question, as upstream. Nothing is changed here.

Tried in the running upstream game: Dojo Pass, Surfboard, Sledgehammer, Spyder Pass and Aardant can be stored and disbanded. The locker takes only items that are `visible`. Our items have the same flags.

| Item | Can be stored | If it is gone |
| --- | --- | --- |
| Dojo Pass | yes | the monk shuts the dojo in Flower City. Before floor 4 is done, Nimrod stays shut too. Given once |
| Sledgehammer | yes | the boulder on Route 3 stays, if it is not broken yet. Given once, by Zoolander |
| Aardant | yes | no cure in the hospital of Candy Town, so the Omnichannel stays shut. Given once, by Looten |
| Surfboard | yes | no surfing, so no Routes C, D and E. Given once, by Mom |
| Spyder Pass | yes | the lift to the radio tower stays shut. Given once, by the nurse |
| Gold Pass | yes | the walled garden stays shut. The box in the datacenter comes back, so it can be had again |
| Fishing Rod, fossils, paintings | yes | not needed for the road |
| Phone, its apps (`app_tuxepedia`, map, contacts, banking), Friendship Scroll | no, the locker does not offer them | - |

So five items can block the story: Dojo Pass, Sledgehammer, Aardant, Surfboard and Spyder Pass. An item that is only stored blocks too, because events look in the bag, but the player can take it out again. The last column is read in upstream's events, not played.

## 2026-12-30: review passed

By a reviewer who did not write the change. No code changed in the review. Results and gaps are in QA.md. The question on
DISBAND above is still open for the user.
