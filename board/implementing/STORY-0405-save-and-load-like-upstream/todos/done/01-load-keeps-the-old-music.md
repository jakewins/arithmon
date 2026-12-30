# Todo: A load keeps the music of the game before it

Fact: `baseline/mechanic/saving` B11.

Upstream stops the music in `load_game.py` (`client.current_music.stop()`), and then the map's events start it. Seen upstream:

- Load on the same map (Paper Town): `stop`, `play music_town_theme`. The tune starts again.
- Load of a save in `spyder_cotton_house1`, which has no tune, from the bedroom: `stop`, and then silence.

Ours, with the Web Audio calls recorded on Load in the pause menu:

- Paper Town, load on the same map: no stop and no start. The tune goes on.
- `spyder_cotton_house1` from Paper Town: no stop. The town's tune goes on, while `session.musicPlaying` is null.

45 of our event files have no `play_music`, so the second case is common. Loads from the title are correct, because the title is silent.

Stop the tune at once on each load that succeeds, without a fade. Check both cases with the Web Audio calls.
