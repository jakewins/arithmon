---
feature: Billie's bedroom, with the radio
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_paper_rival_bedroom.tmx
  - mods/tuxemon/maps/spyder_paper_rival_bedroom.yaml
  - tuxemon/states/phone_radio.py
  - mods/radio_data.yaml
  - mods/radio_map_lists.yaml
setup:
  map: spyder_paper_rival_bedroom
  tile: [2, 4]
  variables: driver default (`POST_INTRO`), listed in walkability.json
  party: [[rockitten, 5]]
---

# Billie's bedroom

## Summary

7x7 tiles with one door. A bed, a bookshelf, weights, a computer and a radio react. The radio plays another song
at each time of the day.

## Behavior

"Output" is what `capture.py <room|radio HOUR>` prints.

- **B1** The room looks like map.png, 112x112 pixels, black around it (bed-1.png). No character is in it.
- **B2** The steps the player may take are those in walkability.json. Each direction key was pressed on each of
  the 18 reachable tiles, with no difference (reach.json, `verified`).
- **B3** The music is `music_home` (output room).
- **B4** The one exit is (0,3), with the player facing left. It leads to `spyder_paper_rival_downstairs` (3,3),
  facing left (output "door"). The player arrives at (0,3), facing right
  (`baseline/map/spyder_paper_rival_downstairs`, Exits).

### Objects

A was pressed from each walkable tile in all four directions. Only this reacts, the same each time (output room):

| Object | Read from | What happens |
|---|---|---|
| Bed, (5,5) to (6,6) | (5,4) and (6,4) facing down, (4,5) and (4,6) facing right | "Bed is messy, but it looks like she's been sleeping well. There's a tuxemon plushie on her pillow." (bed-1.png) |
| Bookshelf, (5,2) and (6,2) | (5,3) and (6,3) facing up | "The bookshelf is filled with tuxemon strategy guides and training manuals." (shelf-1.png) |
| Weights, (1,6) | (1,5) facing down, (2,6) facing left | "There's a diagram on the wall nearby that shows how to use the weight to train a tuxemon's strength." (weights-1.png) |
| Computer, (2,3) | (2,4) facing up, (1,3) facing right | the menu of `baseline/map/spyder_bedroom` B10 to B12 |
| Radio, (0,5) | (0,4) facing down, (1,5) facing left | B6 to B11 |

- **B5** The cabinet with the lamp at (4,3) says nothing (output "pressed A").

### The radio

- **B6** A full screen on `gradient_blue` opens (radio.png), with "Radio Tuner" at the top left and again in the
  middle, "Tuning: Route 101 Rhythms", "Slide to tune into stations", a slider "Tuner" at 94.7 MHz between 88.0 and
  108.0, a green bar "Signal Strength" at 100 %, and "Play Radio". Tuner is chosen first (output radio).
- **B7** Up and down choose Tuner or Play Radio. Play Radio opens a dialog at the bottom (radio-plays.png) with the
  text for the time of the day, which the map change sets in `stage_of_day` (output radio, "play"):

  | Hours | `stage_of_day` | Hour tried | Text |
  |---|---|---|---|
  | 4 to 7 | dawn | 5 | "Dawn: A Metal song is playing. It's called "Dragon's Roar: Percussive Fury"." |
  | 8 to 11 | morning | 9 | "Morning: A Pop song is playing. It's called "Omni Love: A Journey Through Channels of the Heart"." |
  | 12 to 15 | afternoon | 12 | "Afternoon: A Rock song is playing. It's called "Rise to Dominate: The Ultimate Trainer's Anthem"." |
  | 16 to 19 | dusk | 17 | "Dusk: A Country song is playing. It's called "Breaking Chains, Finding Strength: From Fear to Enforcer"." |
  | 20 to 3 | night | 22 | "Night: A Techno song is playing. It's called "Bot Revolution: Rise of the Botbots"." |

  The hours are from source, not observed: tuxemon/time_handler.py:125.
- **B8** No song plays. `music_home` goes on (output "then").
- **B9** Right and left on Tuner move the slider by 0.1 MHz. One step away the strength is 50, two steps away 0 with
  the station still named, and three steps away the text is "The signal is full of static..." (output radio 12).
- **B10** Coming back to 94.7 opens the text of B7 by itself, after a time away or as the first move back (output
  radio 12, "tunes in"). Play Radio at 94.6 says "The signal fades into static..." (output radio 12, "play").
- **B11** After a text the radio is still open. The cancel key leaves it (output "then", "cancel").
- **B12** This is the only station that can be received here. From source, not observed: mods/radio_map_lists.yaml.

### Every event of the map

| Event | Here |
|---|---|
| Bed, Bookshelf, Weights, Use Computer | Objects |
| Radio | B6 to B12 |
| Go Downstairs, Route Music | B4, B3 |

## Looks like a fault upstream

- radio.png: the lowest frequency, "88.0 MHz", is drawn over the word "Tuner", and the title is there twice.

## Notes

- `cut_off_by_npcs` in reach.json lists (0,4), where the export put the player.

## Assets

Under upstream/mods/tuxemon/gfx/tilesets/: core_indoor_walls, core_indoor_floors, core_set pieces, Interiors_16x16. Ours are in public/assets/maps/ with the same names. They were not
compared.

## Reproduce

```bash
C="baseline/tools/run baseline/map/spyder_paper_rival_bedroom/capture.py"
$C room; for h in 5 9 12 17 22; do $C radio $h; done
baseline/tools/run baseline/tools/walkability.py spyder_paper_rival_bedroom --verify
```
