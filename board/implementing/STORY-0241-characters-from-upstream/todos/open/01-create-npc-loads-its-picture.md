# Todo: a character created from outside the map's file has no picture

- Fact: story criterion "Sprites load when a map needs them". It worked before this story.
- Map and tile: any map. Seen on `qa_npc_stage` at (3,4), (5,4) and (7,4). Picture: `qa/misc.png`, "outside event".
- Upstream: `create_npc` draws the character, whichever file the event comes from.
- Ours: only the map's own events file is read for pictures. An event that `EventEngine.mergeEvents` adds, as
  `load_yaml` does, gives a black box with a green line, and no error in the log. No map of ours calls `load_yaml`
  today. Upstream's healing centers do (`spyder_cathedral`), and STORY-0237 and STORY-0239 bring such events.

1. Make `create_npc` load the picture if the game does not have it, and finish when the character stands there.
   `loadCharacterArt` does the loading. Conditions such as `not char_exists` must not start a second create meanwhile.
2. Do the same for `change_bg_char`, or show that it cannot happen there.
3. If the load fails, log an error.
4. Show it: on `qa_npc_stage`, call `mergeEvents` with `create_npc spyder_route6_richard,3,4`, whose picture is not
   loaded. Check the texture key, and that `npc-walk-magician_grey-up` exists.
