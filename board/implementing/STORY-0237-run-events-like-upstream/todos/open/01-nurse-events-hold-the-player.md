# Todo: The player can walk away from a nurse and is not healed

- Fact: new on this branch, not on `main`. Seen in `spyder_healing_center` (6,6), `spyder_timber_center` (6,5) and
  `spyder_cotton_cafe` (1,5).
- Upstream: `Heal Afford` in `spyder_cathedral.yaml` heals first, then `lock_controls`, `wait 1`, `play_sound`,
  `unlock_controls`. The player stands still.
- Ours: our own nurse events have `wait` or `screen_transition` before the heal and no lock. The old engine held the player
  during any event. The new one does not (B6). Hold Down after "Let me take care of your monsters..." and the player walks
  out of the door with 1/48 HP. The map change drops the rest of the event (B21), so there is no heal at all.
  In the café, the interact key during the heal opens the barmaid's talk again, on top of the heal.
- Same pattern, from reading the files: `spyder_candy_cafe` (Talk Barista), `spyder_candy_center`,
  `spyder_flower_center`, `spyder_leather_center`.
- To do: heal first and lock around the wait, as upstream does, in all seven files. Check each with a held arrow key and with
  a mashed interact key.
- Shows it: talk to the nurse with real keys, hold ArrowDown when the second dialog closes, then read the party's HP.
