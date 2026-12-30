---
feature: Nu Phone
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/phone.py
  - mods/tuxemon/db/item/nu_phone.yaml and app_*.yaml
setup:
  map: spyder_cotton_town, or spyder_route1 (outside)
  tile: [31, 18]
  items: nu_phone, app_banking, app_map
  scale: 5
---

# Nu Phone

## Summary

NU PHONE in the pause menu opens a full screen with one column for each app: its picture, its name and what it does. Boxes are left, top,
width and height on the 256x144 screen. Output `x` is what `capture.py x` prints.

## Behavior

- **B1** The entry NU PHONE needs the item `nu_phone` and is the fourth line: `baseline/ui/pause-menu` B4.
- **B2** The background is `gradient_blue`. The heading at the top left is "Omnichannel Mobile 4G" on maps of type town, clinic and shop,
  else "No Signal" (given.png, outside.png). Seen in Cotton Town and on Route 1.
- **B3** An app shows if its item is in the bag. The apps stand in the order in which the player got them: Mom's are BANK APP, then MAP APP
  (given; apps.png has another order). TUXEPEDIA is not on the phone. It is a line of the pause menu.
- **B4** Four columns of 64 pixels from the left. An app has a picture of 24x24, its name in capitals and its description, together in the
  middle of the height. With Mom's apps: the pictures at x 20 and 84, y 52, names at y 78, descriptions from y 85, letters of 3 pixels (given).
- **B5** The descriptions: "Access your funds here whenever you're in a town.", "Use this on your phone to see where you are.", "Call your
  friends and battle the people of your choice.", "Tune in to local broadcasts, quest updates, and ambient chatter from across the region."
  (apps).
- **B6** The cursor is a thin black frame around a picture or a name. It starts on the first picture (given.png). Down goes picture, name, next
  picture, next name, and from the last to the first; up the other way, both with the cursor sound. Right and left go to the same line of the
  next column, around the ends, without a sound (keys, apps).
- **B7** Confirm on a picture opens the app. BANK APP says "No Signal" where the heading does (outside). MAP APP says "GPS tracker not updating."
  as long as no town is marked (keys). The text stands in a dialog box, and the phone is there again after it, with the cursor in its place.
- **B8** Confirm on a name says "Unable to uninstall the app." (keys).
- **B9** Cancel and the menu key go back to the pause menu, on NU PHONE (keys).
- **B10** Without an app nothing opens: `baseline/ui/pause-menu`, faults. In the campaign the phone comes with two.
- **B11** Who has which app: Mom gives BANK APP and MAP APP (`baseline/event/mom-and-the-phone`), an event in Timber Town CONTACTS APP. Nothing in the
  campaign gives RADIO APP. From source, not observed: `grep app_ maps/spyder*`.

## Notes

- The other screens: `baseline/ui/phone-map`, `baseline/ui/phone-banking` and `baseline/ui/radio`.
- CONTACTS APP and RADIO APP have the same picture.

## Assets

- `mods/tuxemon/gfx/items/{nu_phone,app_banking,app_map,app_contacts}.png`: `public/assets/items/`

## Reproduce

```bash
for part in given apps keys outside; do baseline/tools/run baseline/ui/phone/capture.py $part; done
```
