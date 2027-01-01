# Journal

## 2027-01-01: built

- `scripts/credits.json` holds the credits, `scripts/write-credits.ts` writes the tables of `CREDITS.md` from it. The
  script compares each file with upstream by its bytes, and stops on a file without an entry. The prose above the tables
  is written by hand, and `scripts/import-audio.ts` still writes the music and sounds.
- All 689 pictures from Tuxemon are its files, byte for byte. Only `ui/dialog-border.png` is ours. `favicon.png` is from
  Phaser's project template.
- Of the 689, 475 have an artist and a licence, 17 have an artist and a licence for a part, 121 have an artist only, and
  76 have neither. So 214 still lack an artist or a full licence.
- Upstream's list names 66 of the 275 battle sheets, so 209 and not 192 lack an entry: 17 names in it are not in our game
  or are old names. The wiki gives 99 of the 209 an artist and a licence, 17 a part, 92 an artist only, `gladiatorbug`
  nothing. Six lines of the list perhaps mean an older picture: the table says so, and we do not use their licence.
- Wiki pages can credit another version of a picture. So we compared the fronts and backs of the battle sheets, the
  trainers and the map sprites with the wiki's pictures, pixel by pixel. The faces were not compared.
- No recorded licence forbids commercial use. LimeZu's two tilesets and Kelvin Shadewing's parts are unclear: see "Files
  to be careful with" in `CREDITS.md`.
- `CREDITS.md` said that Tuxemon's art is CC BY-SA 4.0 unless listed otherwise. No source says so: the line is gone.
- The wiki answers "500" for the full page of a monster, so those links open the source text of the version we read.
- The test failed with an unlisted picture in `public/assets/ui/`, and passes without it.
- Open: the reviewer's check of 30 entries.

## 2027-01-01: reviewed

- The review found 31 entries that said "not recorded" though the wiki or the list names an artist or a licence. They are
  mended. The counts are now: 499 with artist and licence, 17 in part, 127 with an artist only, 46 with neither. So 190
  still lack an artist or a full licence. See `QA.md`.
