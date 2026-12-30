# STORY-0265: journal

## 2026-12-30: part 1, the phone and its map

NU PHONE is in the pause menu as soon as the player has the phone. It shows the apps, and MAP APP opens the map of the towns.
Baselines: `baseline/ui/phone` and `baseline/ui/phone-map`, both new.

- `PhoneScene` and `ui/phoneScreens.ts` are the screens. What `StorageScene` had for views on top of each other is now in
  `ui/views.ts`, for both.
- `add_tracker` and `tracker` keep the towns in `session.seenTowns`, which is saved.
- `Seen Leather` and `Seen Flower` are back. The events of Timber Town and Candy Town also open a boat, so they wait for
  their towns.
- A save without `seenTowns` gets Cotton Town and Paper Town if the phone is in the bag. Any other town is marked if the save
  names one of its maps: where the player stands, where they last healed, or where a battle was. Loading writes nothing.

### Deliberate differences

- **The picture of the map is our own**, drawn in code. Nobody is named as the artist of upstream's `spyder_map.png`, so we may not
  use it. Names stand where upstream's do. The towns follow `nu_phone_map.yaml`, the roads the doors between the maps.
- Only the town where the player stands is underlined. Upstream also underlines each town that was marked after it, which
  its own comment calls wrong.
- Mom marks the towns before she walks away. Upstream does it after that, and the map stays empty for whoever leaves before.
- An app shows only when its screen exists. BANK APP came with part 2, CONTACTS APP waits for STORY-0415.
- With no app the phone opens an empty page. Upstream's line then does nothing.
- The small letters are 4 pixels, not 3, so that they can be read.

## 2026-12-30: part 1 reviewed, passed

By an agent that did not write it: `QA.md`. One small fault is fixed: with the phone and no app, confirm stopped the game.

## 2026-12-30: part 2, the bank and the radio

New baselines: `baseline/ui/phone-banking` and `baseline/ui/radio`. The contacts are split off as STORY-0415: only an event in Timber Town gives
that app. Nothing in the campaign gives RADIO APP, so it is not built.

- `bank.ts` moves the money, `session.bank` holds it and is saved. A save without it has 0.
- `NumberPicker` got a title, a lowest number and a step.
- `RadioScene` and `ui/radioTuner.ts` are the radio, which `tune_radio` opens.

### Deliberate differences

- After a payment the phone is there again. Upstream leaves the menu with the paid bill open.
- Letters in the middle of the bank page all have the same middle. Upstream's lines are 3 pixels to the right of its buttons.
- The parts of the radio stand further apart, because upstream draws "88.0 MHz" over "Tuner". The second "Radio Tuner" is left out.
- In the afternoon the radio in Leather Town plays the song that upstream has a text for but leaves out (decided in STORY-0274).
- The song follows the clock. Upstream's follows the time at which the player came into the room.

As upstream: money moves in hundreds, so the rest below 100 stays where it is.

### Result for each fact

| Baseline                       | Same                         | Differs on purpose                                    | Not built or not checked                                                       |
| ------------------------------ | ---------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------ |
| ui/phone                       | B1, B2, B3 (order), B6 to B9 | B4 and B5 (letters), B10                              | the other two apps in B3, B5, B11                                              |
| ui/phone-map                   | B2 to B4, B6 to B9           | B1 (picture), B5 (one underline), B3 (when Mom marks) | B4 for Timber Town and Candy Town, whose events are left out; B5 inside houses |
| ui/phone-banking               | B1 to B7                     | the menu after a payment                              |                                                                                |
| ui/radio                       | B1 to B5                     | the layout                                            | B6                                                                             |
| map/spyder_paper_rival_bedroom | B7, B9 to B11                | B6 (layout)                                           | B8, B12                                                                        |

### Not checked

- The real save of the player. Old saves were made by taking the new fields out of a new one.
- Sounds were not listened to.
- On the smallest windows (256x144, 400x300) the small letters are hard to read. Nothing overlaps or is cut off.

## 2026-12-30: part 2 reviewed, passed

By an agent that did not write it: `QA.md`. In the merge with the shops, `NumberPicker` keeps the window that the shops share. The story is done.
