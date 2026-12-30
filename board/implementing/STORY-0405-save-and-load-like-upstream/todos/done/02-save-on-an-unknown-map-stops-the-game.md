# Todo: A save on a map that the game does not have stops the game

`loadGame` promises false for a save that we cannot read, and the journal says that a damaged save is not loaded. A save with a map key that is not in `MAP_REGISTRY` passes: `loadGame` gives true, the slot screen closes, and `getMapDef` throws `Unknown map key`. The title stays without a working menu until the page is reloaded. No save changes.

This can be a real save: the game saved at map changes from 2026-04-19, and the key `cotton_town` became another key on 2026-05-16 (2ccdf4a). `main` stops in the same way, so this is not new.

To see it: put a good save in `arithmon_save` with `location.mapKey` set to `cotton_town`, and choose it in Load.

Refuse such a save in `restoreParts`, like one with an unknown monster, and add it to the table test in `save.test.ts`.
