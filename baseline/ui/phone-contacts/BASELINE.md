---
feature: Contacts app of the Nu Phone
kind: ui
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - tuxemon/states/phone_contacts.py
  - tuxemon/relationship.py
  - mods/relationships.yaml
  - tuxemon/event/actions/add_contacts.py
setup:
  map: spyder_timber_town
  tile: [29, 24]
  items: nu_phone, app_banking, app_map
  scale: 5
---

# Contacts app of the Nu Phone

## Summary

A page with everybody that the player can call, and how strong each relationship is. Nobody answers a call. Boxes are on the 256x144 screen.
Output `x` is what `capture.py x` prints.

## Behavior

- **B1** Dante's warning at (29,23) in Timber Town gives CONTACTS APP and two contacts: Mom, family, 100, and Dante, friend, 80 (given). The rest of
  that event is in `baseline/event/dante-warns`.
- **B2** Heading "Contacts App" on `gradient_blue`. In the middle, one contact below the other, 23 pixels apart, the block centred on the
  screen: the name [122,54,12,3], "Relationship Type: Family" [81,61,100,4] and "Strength: 100/100" [97,67,68,4] (given.png).
- **B3** The cursor is a thin black frame around a name. Up and down go around the ends with the cursor sound. Left and right do nothing (given).
- **B4** Confirm opens a menu with one line, "Call DANTE" or "Call MOM" (choice.png). Cancel closes it.
- **B5** Confirm there says "Phone keeps ringing but no answer!", all at once (ringing.png). Then the page is back, with the cursor where it was.
  This works on routes too, where the map of the phone has no signal (given, call).
- **B6** Cancel on the page goes back to the phone (given).
- **B7** Without contacts only the heading is there. Confirm and the arrows do nothing (empty).
- **B8** `add_contacts` leaves a contact that is there as it is. Without a kind and a strength it takes "unknown" and 50 (fresh).
- **B9** The strength changes only when the app opens. The loss is 0.01 for each whole 500 steps since the last time, times 0.5 for family, 1 for
  friends and 1.5 for rivals, and it is rounded. These steps then count as used, also if the loss was 0. So Dante loses nothing if the app
  opens again within 25,499 steps, and Mom nothing within 50,499 (steps).
- **B10** The strength never goes below 0. After 100,000,000 steps it says "Strength: 0/100" (zero.png). A call is the same as before.
  Nothing else in the campaign reads the strength (from source).
