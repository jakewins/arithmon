# QA: animated tiles, 2026-12-30: PASS

The baseline is recorded by play: `capture.py screens` ran again and gave the same pictures and lengths.

| Checked | Result |
|---|---|
| Pixels on each frame, in Cotton Town (3 places), City Park (2), Route 2, Paper Town and water_end_of_desert | every visible animated tile moves, 150, 200 or 250 ms for each frame, all of one length on the same frame. Only (20,9) in Paper Town is still, under the roof (B10) |
| Rows of `drawOrder.ts` | the clocks of all layers are equal. The player on (16,10) and (16,11) looks as upstream, also the head in front of the panel on (16,11) |
| B7 lock, B8 door and battle | go on |
| Behind the pause menu, Options and the save slots | the tiles that can be seen move |
| Behind the shop, bag and party screens | nothing of the map can be seen. The clock runs on, and the tiles move after closing |
| 50 changes of map, by the debug bridge | one `prerender` listener, 18 layers, 21 objects each time. 18 updates a frame, so once for each layer, also in a menu and a battle. None for a layer of an old map |
| Speed with the CPU slowed 4 times, moving and still | Paper Town 3.7 to 4.1 ms and 3.7 to 3.8 ms, Cotton Town 4.0 to 4.2 ms and 3.7 to 3.8 ms |
| Seven maps of STORY-0238, merged | tiles move at 150 and 250 ms |

Not checked: a real slow computer. The journal's difference on Route 3 (nine tiles that upstream shows as drawn for the first 250 ms).
