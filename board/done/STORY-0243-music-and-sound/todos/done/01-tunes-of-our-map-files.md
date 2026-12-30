# Todo: Our map files ask for other tunes than upstream

Fact: music B10. Upstream's Route 4 has no tune. After a won battle there, `music_battle_loop` goes on (run again
in upstream, also after arriving with a tune). Ours goes back to `music_the_wild_places`, because
`public/assets/events/spyder_route4.yaml` has a `Play Music` event that upstream does not have.

A comparison of `play_music` in our YAML and in upstream's maps shows more of these:

- We have a tune, upstream none: route4, route6, cotton_house1, cotton_house2, cotton_tunnel.
- Another tune: flower_city (`music_07_town`), timber_town (`music_18_nighttide_waltz`), omnichannel1
  (`music_omnichannel`).
- Upstream has a tune, we have none: 31 maps, such as candy_cafe, the healing centers, the dojos, the mansion and
  Nimrod.

Correct the first two groups here. Agree with the coordinator if the third group is done here or in the map stories.
Then correct the journal: it says that Route 4 has no tune in our game.

Show it: win a battle at `spyder_route4` (10,10) and read `getState().audio.music` after 3 s.
