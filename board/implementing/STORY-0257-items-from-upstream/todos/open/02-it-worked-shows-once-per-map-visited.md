# "It worked!" shows once for every map visited

Blocking. New in this story, and already there in the first review, which missed it.

After an item is used in the world, "It worked!" opens as many times as maps were loaded since the game started.
The player cannot walk until each one is pressed away. Real keys, from Paper Town through the door of the shop and back:

| Doors walked through | Texts opened | Presses before the player can walk |
| -------------------- | ------------ | ---------------------------------- |
| start of the script  | 1            | 1                                  |
| after one teleport   | 2            | 2                                  |
| and 2 doors          | 4            | 4                                  |
| and 4 doors          | 6            | 6                                  |
| and 6 doors          | 8            | 8                                  |

`OverworldScene.create` calls `this.events.on("resume", …)`. Each map is a restart of the same scene, and Phaser
keeps the listeners of a scene when it stops. On `main` the extra listeners are harmless: they only call
`debugBridge.setScene`. Here each one calls `showText`.

- [ ] One text for each item used, however many maps were visited, also after a rebase on STORY-0400.
- [ ] A check that fails on 4f917a2. `qa/local/v2_doors.ts` is here to start from.

Not blocking, in the same go:

- [ ] The comment of `onKeyPress` says that only one listener in the whole game gets a press: the first one. `onMenuKey`
      takes also the keys that it ignores, so a text field that is open at the same time gets no letters.
