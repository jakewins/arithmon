# Journal

## 2026-12-31: built

- `qa/interactables.ts` (what to try comes from `qa/interactablesOf.ts`), `qa/screens.ts` (the reading of the pixels is in `qa/layout.ts`), `coverage.ts`, the inventory and the `qa` skill.
- `coverage.ts` wants a story for every screen, and one that names `qa/interactables.ts` for every map with signs (`signs:<map>`). This story has those of the finished maps. The open map stories got a criterion for it. It no longer complains that a finished story covers something that matches now.
- Both scripts stop if files in `src/` changed since the dev server started. The server then gives scripts a second copy of the session, and nothing that they set reaches the game.

Proof on old code:

- Before STORY-0400 (`ef11ecbc~1`): `FAILS | Sign for Rival House | 28,6→28,5 | the player stops on 28,5, not 28,6`. Today it works from 28,6 and 28,4.
- Before STORY-0403 (`71ed5539~1`): for Qetzlrokilus the description and "No evolution" overlap, and an edge goes through two lines. For Vivipere the evolutions leave the screen. Today none of 15 pages with the longest texts has a fault.

### Objects

43 maps, all that have a walkability baseline. Each number counts the sides from which an event was tried: 888 work, 8 fail, 39 not checked. Most maps take 10 to 60 seconds.

| Map | Works | Fails | Not checked |
| --- | --- | --- | --- |
| bedroom | 5 | 0 | 0 |
| brideswood | 0 | 0 | 0 |
| citypark | 50 | 0 | 2 |
| citypark_house1 | 4 | 0 | 1 |
| cotton_artshop | 33 | 0 | 1 |
| cotton_cafe | 37 | 0 | 0 |
| cotton_house1 | 8 | 0 | 0 |
| cotton_house2 | 8 | 0 | 0 |
| cotton_scoop | 5 | 0 | 1 |
| cotton_town | 37 | 0 | 1 |
| downstairs | 26 | 0 | 1 |
| flower_center | 0 | 0 | 0 |
| flower_city | 74 | 0 | 3 |
| flower_house1 | 9 | 0 | 0 |
| flower_house2 | 8 | 0 | 0 |
| flower_petshop | 10 | 0 | 0 |
| flower_scoop | 2 | 0 | 0 |
| healing_center | 11 | 0 | 0 |
| leather_center | 0 | 0 | 0 |
| leather_gym | 23 | 0 | 0 |
| leather_house1 | 11 | 0 | 0 |
| leather_house2 | 14 | 0 | 0 |
| leather_museum | 44 | 0 | 0 |
| leather_scoop | 2 | 0 | 2 |
| leather_shaft1 | 21 | 0 | 0 |
| leather_shaft2 | 15 | 0 | 0 |
| leather_town | 46 | 0 | 1 |
| omnichannel1 | 0 | 8 | 1 |
| paper_daycare | 22 | 0 | 0 |
| paper_manor | 3 | 0 | 0 |
| paper_rival_bedroom | 12 | 0 | 0 |
| paper_rival_downstairs | 7 | 0 | 0 |
| paper_rival_office | 2 | 0 | 0 |
| paper_scoop | 36 | 0 | 1 |
| paper_town | 60 | 0 | 0 |
| route1 | 4 | 0 | 3 |
| route2 | 31 | 0 | 4 |
| route3 | 63 | 0 | 8 |
| route4 | 43 | 0 | 4 |
| routea | 39 | 0 | 0 |
| tunnel_below | 13 | 0 | 0 |
| wayfarer_inn1 | 37 | 0 | 4 |
| wayfarer_inn2 | 13 | 0 | 1 |

The failures are all in Omnichannel 1, which is not built yet (STORY-0311).

Not checked:

| Map | Event | Side | Why |
| --- | --- | --- | --- |
| citypark | Sign: Leather Town | 0,12→1,12 | a door or a scene is on that tile |
| citypark | Talk Bobette | 15,17→16,17 | a door or a scene is on that tile |
| citypark_house1 | Talk Maniac1 | 2,2 | left out on purpose until STORY-0303: His mission has no end yet. It needs Candy Town and its boat, trading (STORY-0261) and the laboratory (STORY-0306). |
| cotton_artshop | Player Bought Billie | 3,4→3,3 | a door or a scene is on that tile |
| cotton_scoop | Open Shop | 1,8→1,7 | a door or a scene is on that tile |
| cotton_town | Sign: Cotton Town | 25,37→24,37 | a door or a scene is on that tile |
| downstairs | Home Sign | 0,1→1,1 | a door or a scene is on that tile |
| flower_city | Sign: Dojo | 34,17→35,17 | a door or a scene is on that tile |
| flower_city | Talk Monk no pass | 34,17→34,18 | a door or a scene is on that tile |
| flower_city | Talk Enforcer | 19,9→19,10 | a door or a scene is on that tile |
| leather_scoop | Open Shop | 1,6→1,7 | spyder_shopassistant stands there |
| leather_scoop | Open Shop | 1,6→2,6 | spyder_shopassistant stands there |
| leather_town | Sign: Route 3 | 5,0→5,1 | a door or a scene is on that tile |
| omnichannel1 | Talk Nurse | 2,16 | no side to stand on |
| paper_scoop | Potions | 11,6→11,5 | spyder_dante stands there |
| route1 | Talk Beachcomber | 13,12→13,11 14,11→13,11 12,11→13,11 | a door or a scene is on that tile |
| route2 | Talk roddick | 5,4→5,3 | a door or a scene is on that tile |
| route2 | Sign: Route 2 | 1,8→1,7 | a scene starts on arrival |
| route2 | Talk marion | 22,10→22,9 | a door or a scene is on that tile |
| route2 | Talk graf | 29,4→29,3 | a door or a scene is on that tile |
| route3 | Rookie Talk | 1,3→1,2 2,2→1,2 0,2→1,2 | a door or a scene is on that tile |
| route3 | Enforcer Talk | 17,9→16,9 | a door or a scene is on that tile |
| route3 | Novak Talk | 12,30→12,29 | a door or a scene is on that tile |
| route3 | Talk Wanda | 32,18→32,17 | a door or a scene is on that tile |
| route3 | Talk Twig | 25,15→26,15 | a door or a scene is on that tile |
| route3 | Talk Boulder | 32,6→32,7 | a door or a scene is on that tile |
| route4 | Talk Marshall | 3,29→2,29 | a door or a scene is on that tile |
| route4 | Talk Wulf | 2,13→2,12 | a door or a scene is on that tile |
| route4 | Talk Rosamund | 12,31→12,30 | a door or a scene is on that tile |
| route4 | Talk Beck | 4,20→3,20 | a door or a scene is on that tile |
| wayfarer_inn1 | Talk Maniac - Followup Yes | 8,2→8,3 7,3→8,3 | a scene starts on arrival |
| wayfarer_inn1 | Talk Victor | 12,2→13,2 | a door or a scene is on that tile |
| wayfarer_inn1 | Talk Morningstar | 2,3→2,2 | a door or a scene is on that tile |
| wayfarer_inn2 | Talk Bravo | 13,3→13,2 | a door or a scene is on that tile |

A thing that is drawn like one with an event, but has none, has none upstream either: the check reads upstream's events.

### Screens

| Screen | Steps | With faults |
| --- | --- | --- |
| bag | 7 | 0 |
| battle | 16 | 5 |
| card | 2 | 0 |
| choose | 1 | 0 |
| dialog | 6 | 0 |
| journal | 21 | 0 |
| levelup | 1 | 0 |
| load | 2 | 0 |
| map | 1 | 0 |
| math | 12 | 0 |
| menu | 2 | 0 |
| missions | 3 | 0 |
| monster | 10 | 0 |
| name | 2 | 0 |
| options | 4 | 0 |
| party | 5 | 0 |
| phone | 4 | 0 |
| radio | 2 | 0 |
| save | 3 | 0 |
| shop | 6 | 0 |
| skills | 37 | 3 |
| species | 15 | 0 |
| storage | 10 | 0 |
| title | 2 | 0 |
| trade | 3 | 0 |

- `battle`: the list of monsters runs off the right and lower edge, so monsters 5 and 6 cannot be seen. The fourth technique stands on the frame. Both were known and are in STORY-0408.
- `skills`: a fourth line of text touched the frame at three skills. Fixed here in a commit of its own.

Pictures looked at by eye, not only by the check. A level 100 touches the edge of the name plate in battle, also for STORY-0408.

### Not checked

- What comes after the first question, battle, shop or change of map of an event.
- An event is tried in one state that makes it hold. Where upstream runs two events at once, both texts are accepted.
- The questions about evolution and about a fifth technique, the daycare and the new-game question about the look have no step in `qa/screens.ts`.
- A picture over a picture, which only a person sees.
- The numbers for objects are from before STORY-0414 and STORY-0416 landed. After them only Paper Town was run again: 60 work, 0 fail.
- `coverage.ts` still ends with 9 problems that were there before: `mechanic:character-paths`, `mechanic:draw-order` and 7 items have no story.

## 2026-12-31: the mansion, after a rebase

STORY-0289 landed in the meantime, so the mansion belongs to the finished maps here: 78 work, 1 fails, 2 not checked.

- The ground floor has 28 that work, the cellar 27 and the top floor 23.
- The failure is a slip of the check, not of the game: `Talk Josephine before`, 12,21→12,20, gets a line of Catholi. In the check, Catholi's fight was probably started on the way (13,19 to 13,21 start it). Played by hand from 12,21, Josephine offers to heal.
- Not checked: Josephine from 13,20, where that fight starts.

## 2026-12-31: review: PASS, with three fixes

Broken on purpose, and each was reported: a sign that works from one side only, a sign that is gone, a text with no translation, an item given twice, a text off the screen, and two texts over each other. The item was only reported after a fix here.

Fixed in the review:

- The check compares the items that a thing gives. Money is not compared, and neither are events with a question, battle or screen before the item.
- Josephine from 12,21: the check held the key too long and walked on into Catholi's fight. It walks one tile now, and this side works.
- Tall grass was taken for a scene, so three sides of the beachcomber on Route 1 were left out. They work.

All maps with a baseline: 970 work, 38 not checked. The only 8 failures are on `spyder_omnichannel1`, our old invented map, which STORY-0311 ports. The ten maps that landed since (dojo, Nimrod, Route D, the grove), run after the rebase: 225 work, 0 fail, 51 not checked. Route D has nothing to press.

The reason "a door or a scene is on that tile" was compared with upstream's data for each side on the first maps: an event is there each time: a door, a trainer's fight or a scene. Not checked for want of support: `check_party_parameter`, `char_healed`, `battle_outcome_count` and too little money.

After a second rebase, Route 5 and Timber Town with its four rooms: 95 work, 0 fail, 7 not checked.
