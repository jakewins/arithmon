# Todo: Holding Z opens the same dialog again and again

- Fact: B11 (the press that closes a dialog does not start the event again). `main` has the same fault.
- Upstream: a held key is one press.
- Ours: Phaser passes on the browser's key repeat for `keydown-Z`, and each repeat counts as a new press. In front of a
  sign, holding Z gave 60 opens and closes in 2.5 s. SPACE is fine, because a Key object exists for it.
- To do: ignore repeats (`event.repeat`) for the interact key in `OverworldScene.ts` and `CutsceneScene.ts`.
- Shows it: stand at a sign, hold Z for 2.5 s, count `dialog_opened` in `A.getEvents()`.
