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
- An app shows only when its screen exists. BANK APP comes with part 2.
- The small letters are 4 pixels, not 3, so that they can be read.

## 2026-12-30: part 1 reviewed, passed

By an agent that did not write it: `QA.md`. One small fault is fixed: with the phone and no app, confirm stopped the game. Part 2 is open.
