---
feature: Dante's warning at the door of Scoop, and the contacts app
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_timber_town.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_timber_town
  tile: [29, 25]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 60]]
---

# Dante's warning

## Summary

The first step onto the tile before the head office of Scoop brings Dante, who warns of the building and gives the contacts app. "Output `warn`" is what `capture.py warn` prints, and so on.

## Behavior

- **B1** On (29,23), from any side (outputs `warn`, `from`): Dante walks from (24,31) to (29,25), two tiles below the player, and says: "Hey buddy!" / "Are you planning to break into these HQ? Cool!" / "Make sure you're well prepared before you do, because it's difficult to get out once you're inside!" (dante-3.png) / "You'll need to call your mom to let her know you're safe. Use this app!" / "Contacts App"
- **B2** Then Dante walks back to (24,31). The bag has the contacts app, and the phone knows two people: Mom, family, strength 100, and Dante, friend, strength 80. `timberdantewarn` is `yes`.
- **B3** It doesn't happen again (output `warn`, "second time").
- **B4** The controls aren't locked while Dante is on the way, about four seconds. Someone who walks two tiles down gets the same scene there, and Dante comes only as far as (29,26) (output `away 29,25 uu dd`).
- **B5** **Someone who keeps walking up goes through the door before Dante arrives** (output `away 29,24 u u`): no word, no app, no contacts, `timberdantewarn` not set. Nothing is lost for good: Dante comes on the next step onto (29,23).

## Looks like a fault upstream

- B5: the scene is cut off for a player who holds the key. The warning is about this very door.

## Notes

- The player had a phone in these runs. What the app does: `baseline/ui/phone`.

## Reproduce

```bash
R="baseline/tools/run baseline/event/dante-warns/capture.py"
$R warn; $R from 28,23 r; $R away 29,25 uu dd; $R away 29,24 u u
```
