# Journal

## 2026-12-30: built

`scripts/generate-npcs.ts` writes `src/game/data/npcs.json` from upstream's `db/npc` for the 431 characters in
`board/campaign/inventory.json`, and copies their pictures. Two runs give the same file. Run it again when the
inventory or the upstream commit changes.

### Replaced or removed

- New: `spyder_flower_rockitten`, `spyder_flower_conileaf`, `spyder_flower_fisher`.
- Picture is now `box`: `spyder_mansion_potion`, `spyder_mansion_tea`, `spyder_mansion_tmiceshield`,
  `spyder_mansion_tmubuntu`. We had drawn the item in each box.
- Lines added to 193 characters. None had a wrong line; they had none.
- Removed, because no event of ours or of the campaign creates them: `hacker`, `greeter`, `cotton_town_monk`,
  `cotton_town_florist`, `spyder_citypark_ranger`, `spyder_papermart_rafael`, `spyder_cottonhouse1_lila`, and
  `spyder_tuxeball` with its `_green`, `_red`, `_violet` and `_yellow`.
- Kept by hand in `npcs.ts`: 19 characters that upstream does not have, used by our stand-in maps. STORY-0238
  removes the maps, and then the entries can go.

### Decisions

- Upstream has `spyder_shopassistant` in six files and `spyder_shopkeeper` in two, with different pictures. It
  uses the file it reads last, in the order of the disk. The game on this machine shows `shopkeeper` for the
  assistant. We take the last file by name, `spyder_unique_npcs.yaml`, which gives `shopassistant`, as before.
- No name key in the data: upstream's name is the translation of the slug (`entity/npc.py`), and so is ours.
- The battle pictures are copied to `public/assets/sprites/trainers/` and named in the data. Nothing shows them yet.
- Upstream's `char_talk` has no argument for where the dialog goes. Its third argument picks other lines for a
  map, and no campaign event uses it. There is nothing to add after STORY-0244.
- Objects larger than a tile were drawn centered on it. Upstream starts them at the left edge
  (`baseline/npc/spyder_drokoro`), and now we do too.
- A character we do not know gets Phaser's "missing" picture and one error in the log.
- Two lines in `en_US.po` differed from upstream: `spyder_dojo_sokka1`, `spyder_routea_joe2`. Fixed.

### Evidence

- Inventory run: 431 of 431 characters `matches`. Output not committed, see `board/TEAM.md`.
- Roddick, with real keys: B1 to B7 of the baseline agree, from the side and by walking into view.
- First load of the game up to Paper Town, dev server, before and after: 167 character sheets (426 KB) to 13
  (26 KB), of which 6 are the player's looks. All requests: 1225 to 919. The production script grows from 136.4 to
  139.0 KB with gzip, for the lines.
- Paper Town after Route 2 loads 6 sheets. Going back to Route 2 loads none.
- All 78 maps opened in one session: 69 characters, each with its own picture and walk animation, no failed request
  and no console error.

### For the reviewer

- B8 of Roddick **fails**: after the player loses, ours still says his line and leaves the player on Route 2.
  Upstream takes the player away first. That is the whiteout of STORY-0239. It was so before this story.
- The Flower City map is a stand-in without the Rockitten's events. Its picture, facings and B6 can be checked with
  `spawnNpc`; B1, B3, B4 and B5 need STORY-0238, 0245 and 0286.
- `qa/route2-trainers-test.ts` stops at Marion and at Graf with "Battle did not end within 30s". It does the same
  on `main` at f8de054.

## 2026-12-30: reviewed, needs fix

- `QA.md` has the evidence. The data is right: all 431 characters, their pictures and texts agree with upstream in a
  check that shares no code with the generator.
- Main reason: a character created by an event from outside the map's file shows as a black box. On main it is drawn
  (todo 01). Its criterion is no longer ticked.
- Smaller: animations after an interrupted load (02), attribution (03), a leftover party (04).
- For the coordinator: defer Drokoro B1 to STORY-0310, and decide on the picture of `spyder_shopassistant`.
