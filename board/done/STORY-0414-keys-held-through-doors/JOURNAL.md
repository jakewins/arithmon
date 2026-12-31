# STORY-0414: journal

## 2026-12-30: built

`WalkKeys` holds the arrow and run keys of a map. The scene makes it as it starts, before the map loads, and takes over what was down on the map
before a door. So a key that comes up in the fade or while the map loads is up.

- **Upstream** (`baseline/mechanic/keys-through-doors`, new): a held key walks on from every door, with or without `char_face`, on the frame on which the
  player gets control. The café in the story's table stood because of Mom's scene.
- **Ours before**: a real keyboard repeats a held key, and Phaser takes the first repeat for a press. So the live game walks on already. Only a
  key without repeats, as tests send it, stood still. A held run key was lost if it was not the key that repeats.
- **Real keys**, 16 cases with hangs of 0, 100, 300 and 500 ms (13 of them at 100 to 500), and with repeats at 0 ms: walks on, stands and
  turns as the baseline, but for the differences below. Let go in the fade out or after the arrival: stands. Another key in the fade: that one counts.
- **Time** from the new map to the first tile: 1338 and 1341 ms down (upstream 82 frames, 1367 ms), 1071 and 1112 ms up (67 frames, 1117 ms).
- **Rhythm** against `main`, as in STORY-0416: 54 runs on 9 maps, 33208 frames, all the same to the pixel.

- **Scripts in `qa/` that walk**: 25 of 27 pass. `indoor-camera-follow` (at the art shop) and `paper-rival-test` (`access_pc` in the bedroom) fail,
  and fail in the same way on `main` 84f13e42. `qa/walkability.ts --live 24`: no differences in Cotton Town, Paper Town and on Route 2.

### Different from upstream on purpose (asked for by the coordinator)

- **Nobody goes back through the door they came in by.** On arrival a held key does nothing until the next press if it points behind the player, or
  onto a door beside them. Upstream, and `main` with a real keyboard, go in and out without end at Cotton Tunnel with up held. In all maps,
  a held key leads straight back from 357 pairs of door and key by the first rule, and from 7 more by the second.
  A player who arrives with such a key down also does not turn (`stairs-up`: upstream turns up, ours still looks down).
- **A question that was answered does not come again because the key is still down.** An arrow key that is down while a choice is open does nothing
  until the next press. On `main` with up held and repeats, the museum's refusals and the gallery's NO asked 4 times in 14 s, by way of the
  town. Now each asks once (13 cases, with NO, with YES and too little money, and from the side tiles of the museum's line).
  The price: after YES the player stands at the goal too, until the next press.

### Trainers and scenes

None starts from another tile. A held key leads on into what is in front, as upstream: from Cotton Town to Billie on Route 2 (1,8). `main` did that
too with a real keyboard.

## 2026-12-31: review passed

See `QA.md`.
