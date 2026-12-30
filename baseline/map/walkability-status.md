# Walkability export: status of each spyder map

Made with `walkability.py <map> --verify` at upstream commit c6b44db11d2640d43dd5cf03aedd89ffa1eda235, for all 99
`spyder_*.tmx` files. A map is here because its file exists; that does not mean that the campaign gets there.

- "verified": the export worked, and pressing each direction key on each reachable tile gave the same
  answer. No map failed, and none is exported only.
- "Tiles" are those reachable on foot from any tile where a spyder teleport arrives; "steps" are the steps
  that the player could take between them.
- All with the driver's default variables (just after the intro) and with NPCs and events off. Where another
  variable opens or closes a way, export again with `--var`.

The JSON files are not kept, except for maps with a baseline. An export takes about 5 to 15 seconds.

| Map | Status | Tiles | Steps | Notes |
|---|---|---|---|---|
| spyder_bedroom | verified | 39 | 122 |  |
| spyder_brideswood | verified | 448 | 1356 |  |
| spyder_candy_cafe | verified | 77 | 246 | upstream error: a condition needs a Kennel, which does not exist yet |
| spyder_candy_center | verified | 119 | 408 |  |
| spyder_candy_hospital1 | verified | 236 | 726 |  |
| spyder_candy_hospital2 | verified | 221 | 638 |  |
| spyder_candy_hospital3 | verified | 60 | 206 |  |
| spyder_candy_house1 | verified | 55 | 184 |  |
| spyder_candy_house2 | verified | 43 | 124 |  |
| spyder_candy_house3 | verified | 51 | 152 |  |
| spyder_candy_inn1 | verified | 100 | 278 |  |
| spyder_candy_inn2 | verified | 77 | 184 |  |
| spyder_candy_port | verified | 213 | 648 |  |
| spyder_candy_scoop | verified | 68 | 204 |  |
| spyder_candy_town | verified | 800 | 2572 | 6 steps carry the player further |
| spyder_citypark_house1 | verified | 50 | 168 |  |
| spyder_citypark | verified | 772 | 2374 | 43 steps carry the player further |
| spyder_cotton_artshop | verified | 131 | 456 |  |
| spyder_cotton_cafe | verified | 83 | 274 |  |
| spyder_cotton_house1 | verified | 51 | 164 |  |
| spyder_cotton_house2 | verified | 53 | 162 |  |
| spyder_cotton_scoop | verified | 68 | 204 |  |
| spyder_cotton_town | verified | 832 | 2790 |  |
| spyder_cotton_tunnel | verified | 331 | 1002 |  |
| spyder_datacenter | verified | 156 | 376 |  |
| spyder_diamond_hill | verified | 16 | 38 |  |
| spyder_dojo1 | verified | 170 | 532 |  |
| spyder_dojo2 | verified | 146 | 518 |  |
| spyder_dojo3 | verified | 146 | 518 |  |
| spyder_dojo4 | verified | 146 | 524 |  |
| spyder_downstairs | verified | 40 | 120 |  |
| spyder_dragonscave | verified | 330 | 1014 |  |
| spyder_dryadsgrove | verified | 416 | 1374 |  |
| spyder_flower_center | verified | 79 | 260 |  |
| spyder_flower_city | verified | 813 | 2809 |  |
| spyder_flower_house1 | verified | 43 | 124 |  |
| spyder_flower_house2 | verified | 48 | 146 |  |
| spyder_flower_petshop | verified | 61 | 200 |  |
| spyder_flower_scoop | verified | 68 | 204 |  |
| spyder_greenwash_greenhouse | verified | 366 | 1264 |  |
| spyder_greenwash_level2 | verified | 271 | 880 |  |
| spyder_greenwash_level3 | verified | 85 | 258 |  |
| spyder_greenwash | verified | 303 | 1014 | 1 steps carry the player further |
| spyder_healing_center | verified | 79 | 260 |  |
| spyder_leather_center | verified | 79 | 260 |  |
| spyder_leather_gym | verified | 135 | 452 |  |
| spyder_leather_house1 | verified | 52 | 164 |  |
| spyder_leather_house2 | verified | 55 | 178 |  |
| spyder_leather_museum | verified | 171 | 564 | upstream error: spyder_leathermuseum_miner not found |
| spyder_leather_scoop | verified | 110 | 330 |  |
| spyder_leather_shaft1 | verified | 130 | 418 |  |
| spyder_leather_shaft2 | verified | 51 | 162 |  |
| spyder_leather_town | verified | 855 | 2896 |  |
| spyder_mansion_basement | verified | 266 | 798 |  |
| spyder_mansion | verified | 180 | 556 |  |
| spyder_mansion_top | verified | 225 | 672 |  |
| spyder_nimrod_bottom | verified | 219 | 672 |  |
| spyder_nimrod_middle | verified | 251 | 824 |  |
| spyder_nimrod_room | verified | 35 | 98 |  |
| spyder_nimrod_top | verified | 204 | 587 |  |
| spyder_omnichannel1 | verified | 122 | 368 |  |
| spyder_omnichannel2 | verified | 152 | 460 |  |
| spyder_omnichannel3 | verified | 148 | 434 |  |
| spyder_omnichannel4 | verified | 152 | 484 |  |
| spyder_paper_daycare | verified | 70 | 224 |  |
| spyder_paper_manor | verified | 49 | 148 |  |
| spyder_paper_rival_bedroom | verified | 18 | 48 |  |
| spyder_paper_rival_downstairs | verified | 51 | 142 |  |
| spyder_paper_rival_office | verified | 20 | 48 |  |
| spyder_paper_scoop | verified | 79 | 254 |  |
| spyder_paper_town | verified | 415 | 1332 |  |
| spyder_radiotower | verified | 213 | 772 |  |
| spyder_route1 | verified | 347 | 1020 | 42 steps carry the player further |
| spyder_route2 | verified | 506 | 1560 | 3 steps carry the player further |
| spyder_route3 | verified | 820 | 2394 | 35 steps carry the player further |
| spyder_route4 | verified | 411 | 1388 |  |
| spyder_route5 | verified | 543 | 1838 |  |
| spyder_route6 | verified | 331 | 1070 |  |
| spyder_routea | verified | 318 | 880 | 4 steps carry the player further |
| spyder_routeb | verified | 183 | 540 |  |
| spyder_routec | verified | 66 | 172 |  |
| spyder_routed | verified | 584 | 2058 | upstream error: Error loading music: Entry 'lunar_joyride.mp3' not found in table 'music'. |
| spyder_routee | verified | 44 | 116 |  |
| spyder_scoop1 | verified | 157 | 336 | 111 steps carry the player further |
| spyder_scoop2 | verified | 12 | 24 |  |
| spyder_scoop3 | verified | 84 | 243 | 6 steps carry the player further |
| spyder_scoop4 | verified | 168 | 486 |  |
| spyder_test_map | verified | 1518 | 5762 |  |
| spyder_timber_cafe | verified | 81 | 266 |  |
| spyder_timber_center | verified | 79 | 260 |  |
| spyder_timber_house | verified | 52 | 168 |  |
| spyder_timber_scoop | verified | 68 | 204 |  |
| spyder_timber_town | verified | 662 | 2177 |  |
| spyder_timber_walledgarden1 | verified | 110 | 342 |  |
| spyder_timber_walledgarden2 | verified | 110 | 328 |  |
| spyder_tunnel_below | verified | 353 | 1026 |  |
| spyder_tunnel | verified | 319 | 928 |  |
| spyder_wayfarer_inn1 | verified | 84 | 216 |  |
| spyder_wayfarer_inn2 | verified | 78 | 182 |  |
