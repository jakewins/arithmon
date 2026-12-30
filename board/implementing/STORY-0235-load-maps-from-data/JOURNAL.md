# STORY-0235 Journal

## 2026-12-30: Implemented

A map's files load on the way into it. `src/game/data/maps.json` lists the maps, and `scripts/list-maps.ts` writes it from `public/assets`. Size, tilesets, `inside`, type, slug and neighbours come from the map file. `src/game/world/mapFiles.ts` loads a map, `src/game/scenes/MapWaitScene.ts` is on screen if that takes long or fails.

### Add a map

1. Put `<key>.json` and its tileset images in `public/assets/maps/`, with the tilesets embedded in the JSON.
2. Put `<key>.yaml` in `public/assets/events/`. Without one, the events in the map file are used.
3. Run `npx tsx scripts/list-maps.ts`. It refuses a map that would not load, and says why.
4. The battle background is `grass`. To change it, edit the line in `maps.json`; the script keeps it. A renamed map starts at `grass` again.

### Evidence

- All 78 maps opened in the old and the new build, with the same tile, and compared: tiles, layer depths, characters, battle background and screenshot. 77 are the same. `water_end_of_desert` (not in the spyder campaign) now runs the events in its map file, which never loaded before, and logs that `water_picnicker` is not a character we have.
- Drop-in: two new maps, one with its own tileset image and a yaml, one with events in the map file. After the script, `A.teleport` opened the first and its door led to the second. Removed again.
- `location_type`: 20 maps had no type before, Paper Town and Route 1 among them. Lists such as `town:shop` and `all` work as in B8. No event that we ship uses it yet.
- Unknown map: `loadMap` and `A.teleport` throw `There is no map "x"`. A door shows "This way is not open yet." and the player steps back, checked at the two such places (Cotton Town west, Citypark house). Upstream breaks here (B5), so this is ours.
- Existing QA scripts pass: smoke, bedroom-intro, downstairs, paper-town-buildings, daycare, manor, scoop-intro, citypark, route2-environment, cotton-town-east-road, omnichannel-kickout, title-screen, brideswood, route2-encounters. `spyder-downstairs-test` fails now and then: `waitForEvent` starts to listen after the press and can miss the dialog. It does that on the old code too (2 of 36 presses, 6 of 36 on this one); no press was lost on either.
- `inventory.ts` runs. Its output is not in this commit (TEAM.md). Maps that match go from 8 to 10.

### Times

A server like GitHub Pages (HTTP/2, gzip, `/arithmon/`). Fast is 20 ms and 50 Mbit, slow is 150 ms and 1.6 Mbit. One of two runs, which agree within 0.2 s except the page on slow (9.1 and 10.9 s after).

| | Before | After | After, without loading ahead |
| --- | --- | --- | --- |
| Title to map, requests | 448 | 294 | 292 |
| Title to map, MB | 3.05 | 1.92 | 1.92 |
| Title to map, fast | 2.2 s | 1.5 s | 1.6 s |
| Title to map, slow | 17.6 s | 11.7 s | 11.2 s |
| Door 0.7 s after the first map opens, fast | 0.48 s | 0.44 s | 0.45 s |
| The same, slow | 0.67 s | 1.26 s | 1.97 s |
| Next doors, slow | 0.38 to 0.54 s | 0.35 to 0.38 s | 0.36 to 0.42 s |

Door times include the 0.3 s fade. Loading ahead costs one frame of about 70 ms just after the first map opens. With the processor slowed 4 times there are a few of 100 to 240 ms.

### Failure cases

`qa/local/map-faults.ts` against the production config: slow file, 404, no answer, broken connection, missing character picture, three doors in a row, a second map during a load, reload during a load, a save on a map that fails, a new game whose first map fails, no internet, keys held since the door. Each ends with a player who can walk.

## 2026-12-30: Review, needs fix

`QA.md` has the evidence. All 78 maps are as on `main`, and no failure of a file leaves the player stuck. Three todos: an old tab can lock the player after a deploy (01, the one that matters), the failure menu loses quick presses (02), `list-maps.ts` says too little (03). A press during the fade can leave an event half done, as upstream does: noted in STORY-0404.
