# QA: STORY-0424

Result: **PASS**, after the changes below. Checked on 2027-01-01 by a reviewer who did not build it.

## Entries checked

53 pictures picked at random (`random.seed(70424)`, by group). For each: the line of the list, the text of the wiki page,
and, where the wiki has the picture, a comparison with ours, pixel by pixel. 3 of 53 were wrong. All 3 said "not
recorded" although the wiki names an artist. No checked entry named a wrong artist or licence.

- Battle sheets with a credit from the wiki (18, all right): `snokari`, `nudimind`, `manosting`, `bursa`, `vivisource`,
  `tourbidi`, `grinflare`, `novaquarius`, `polyrock`, `spighter`, `angesnow`, and without a licence `tsushimi`, `rocktot`,
  `pythwire`, `wolffsky`, `tobishimi`, `av8r`, `lightmare`.
- "Artist not recorded" (8, **3 wrong**): `ui/icons/element/venom_type_small` (wrong), `sprites/boss_red` (wrong),
  `ui/combat/paper_island_sheet` (wrong), `ui/borders/borders-black`, `ui/background/spyder_monsters`,
  `sprites/tuxeball_red`, `ui/monster/filled_monster_slot_border`, `ui/icons/party/party_icon02`.
- "Licence not recorded" (6, all right): `sprites/disciple`, `sprites/rockitten-sheet`, `items/ancient_egg`,
  `sprites/trainers/` `cooldude`, `ceo`, `rogue`.
- Others (21, all right): `items/` `spyder_pass`, `monsters_eyes`, `sea_girdle`; `maps/` `core_outdoor_water`,
  `core_indoor_floors`, `Interiors_16x16`; `sprites/trainers/` `scientist`, `sludgehog`, `scientist_black`, `fisher_red`;
  `ui/bubbles/exclamation`; `ui/combat/` `sand_`, `stadium_`, `night_bridge_`, `night_valley_`, `beach_background`;
  `sprites/battle/` `xeon`, `allagon`, `selket`, `dracune`, `sludgehog`.

Then a script compared all entries with their sources: the names, licences and version numbers in the table against the
text of the list and of all 1,020 wiki pages that we name. It found no wrong name or licence.

## Mended

- 30 pictures that said "artist not recorded" and that the wiki credits, with the same pixels: 19 island sheets,
  `tm_generic` (two files), `boss_red`, `boss_orange`, `metal_berry`, `wood_berry`, `petrified_dung`, `app_tuxepedia`,
  `sprites/volcoli`, `venom_type_small`, `party_icon01`. The licence of `sprites/rockitten.png` was on line 552 of the list.
- LimeZu asks for a link: it is now under "What artists ask for". Two facts more in "Files to be careful with".
- The test passed when a table row was missing but the text named the file, and when a row named a file that we do not
  ship. Now it compares the two lists.
- On a phone, the column of file names was four letters wide.

## Other checks

- Unchanged pictures: the git hashes of all pictures, fonts and text files below `public/` are in upstream's tree at the
  pinned commit, except `ui/dialog-border.png` and `favicon.png`. The favicon is the one of Phaser's template.
- The test fails for an unlisted picture, a removed row and a stale row.
- `scripts/write-credits.ts` writes the same `CREDITS.md` again. `scripts/import-audio.ts`, run in a copy, also does, and
  its music and sounds are the same as ours.
- The two deleted ATTRIBUTION files: what they say is in `CREDITS.md`, except "CC BY-SA 4.0" for all of Tuxemon's art,
  which no source says.
- The credits page at 1366x768 and 390x844: readable, no sideways scroll of the page, no errors. Of 60 links tried, 58
  work. `limbusdev.org` is gone, as the text says, and `gnu.org` did not answer our script.

## Not checked

- The faces in the battle sheets. The 46 pictures without an artist were compared with about 660 pictures of the wiki or
  fewer, not with all 5,387. The old forum does not answer, so lines of the list that point there are not followed.
- The wiki gives `breem` and `duggot` two licences, CC BY-SA 4.0 and CC BY 4.0. The table names the stricter one.

## Second check of the 31 mended entries

Done on 2027-01-01 by the builder of the story, who had not seen them before. For each: the text of the named wiki page
or line, and our picture against the named one, pixel by pixel. For a map sprite, at least one frame of each walk.

- No artist and no licence of the 31 was wrong, and all pictures match. 28 stay as they were, 3 changed:
  - `sprites/boss_red` and `boss_orange` had no licence. Line 42 of the list has "Boss Sprite" by josepharaoh99 under
    CC BY-SA 4.0, and the wiki has that sprite: ours have its shape in other colors, with a few pixels of difference.
  - `venom_type_small`: the wiki page names the pack but not its licence. Line 1723 of the list, which has the pack as
    CC0, is now named too.
- LimeZu: the added sentence was wrong. The page of Modern Office from 2020 does show a licence, the badge of CC BY 4.0.
  The page of Modern Interiors showed the same badge, and CC BY-SA 4.0 in its details: the builder had missed the badge.
  Both are mended, and the table has CC BY 4.0 for the Office tileset.
- Kelvin Shadewing: the added sentence is right. The legal page has CC BY-SA 4.0 for the resources, and GPL v3 for use in
  software.
- The counts are now: 501 with artist and licence, 17 in part, 125 with an artist only, 46 with neither.
- Not checked: the old forum does not answer, so lines 42 and 552 of the list were matched by name and artist.
