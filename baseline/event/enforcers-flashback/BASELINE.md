---
feature: The note on the counter and the enforcers' meeting
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_wayfarer_inn1.tmx
  - mods/tuxemon/maps/spyder_nimrod_room.yaml
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_wayfarer_inn1
  tile: [9, 6], facing right
  variables: driver default (`POST_INTRO`)
---

# The enforcers' meeting

## Summary

A note at the end of the inn's counter shows a scene from the past: the enforcers planned the quarantine. The player only reads, and comes back to the same tile.

"Output `yes`" is what `capture.py yes` prints, and so on.

## Behavior

- **B1** The note is read with A from (9,6), facing right. From (10,8), in front of the counter, A does nothing (output `sides`).
- **B2** "A note from the Commander's office. Do you want to read it?" (note-1.png), then NO or YES, with **NO first** (choice.png).
- **B3** NO: nothing more happens. `enforcers_response` is `no`, and the note asks again.
- **B4** YES: a fade to spyder_nimrod_room. The whole screen is tinted brown (102, 51, 0, half covered), the controls are locked and the player, on (8,6), can't be seen (meeting-1.png).
  Four people stand there: Commander Thatcher (2,2), Officer Honour (1,3), Bowie (1,4) and Mace (3,5).
- **B5** Eleven pages. Boxes at the top for the Commander, top left for the Officer, at the bottom for the Doc, bottom left for the Sergeant
  (meeting-1, -3, -6, -10, -11.png):
  1. "Commander: Look at this. A new disease has broken out at Scoop Farms. Multiple tuxemon are infected."
  2. "We need to contain this before it spreads. And we need to find out what's causing it."
  3. Honour and Bowie turn up: "Officer: Should we send a team immediately?"
  4. Thatcher turns down, the two turn right: "Commander: Yes. We need to move quickly. We have a confirmed outbreak of the Spyderbite at the Wayfarer Inn."
  5. "We need to assess the situation on the ground first. Is there any chance of containment within the inn?"
  6. "Doc: That's a possibility, but we need to be cautious."
  7. "The inn is isolated, but we can't rule out the possibility of visitors coming or going."
  8. "Commander: Then a full quarantine is necessary to prevent further spread."
  9. "We'll provide all necessary supplies and medical care. We'll also need to deploy a team to enforce the quarantine and monitor the situation."
  10. "Sergeant: I've already compiled a list of personnel who are trained in containment procedures and have experience dealing with diseases."
  11. "Commander: Good. Dispatch them immediately. We can't afford to delay."
- **B6** Then Bowie, Honour, Mace and Thatcher walk, one after the other, to (8,3) and are gone. This takes ten seconds. The screen goes black, and the player is back in the inn
  on (9,6), facing right and visible (after-yes.png). `enforcers_response` is `done`, `flashback` is `off`.
- **B7** No sound. The cathedral music of the inn goes on in the scene.
- **B8** The note can be read again after YES too: it asks as before (output `yes`, "again").

## Notes

- The other events of spyder_nimrod_room belong to STORY-0293.
- The player is made visible by an event of the inn, "Default Template", which needs `enforcers_response:done`.

## Reproduce

```bash
for a in yes no sides; do baseline/tools/run baseline/event/enforcers-flashback/capture.py $a; done
```
