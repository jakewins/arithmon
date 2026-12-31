---
feature: Nimrod, meeting room
kind: map
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_nimrod_room.tmx
  - mods/tuxemon/maps/spyder_nimrod_room.yaml
  - mods/tuxemon/maps/spyder_wayfarer_inn1.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_nimrod_room
  tile: [7, 3]
  facing: up
  variables: driver default (`POST_INTRO`), with `dojothrimonster:yes`
  party: [[rockitten, 60]]
---

# Nimrod, meeting room

## Summary

A room behind the hall with two papers to read. Two flashbacks also play here, with the player unseen: one is started on the middle floor, the other in the Wayfarer Inn, much later.

"Output `press`" is what `capture.py press` prints, and so on.

## Behavior

- **B1** Look: map.png. Nobody is in the room.
- **B2** Walkability: 35 tiles, every step walked, no mismatch, no one-way step.
- **B3** Door: (8,3) going right → spyder_nimrod_bottom (0,3), facing right.
- **B4** Papers, with A from (3,2) down: "Subject - Overseer #### by Dr. Orion - Mental Health Assessment", and from (6,2) down or (7,3) left: "Subject - Soldier #### by Dr. Elara - Mental Health Assessment", each several pages (output `press`; texts `spyder_nimrod_papers2` and `spyder_nimrod_papers1` in base.po). See Notes.
- **B5** Music `music_10_empire`, environment `interior`.
- **B6** The flashback of Argon and Zircon, with `zircon_argon:yes` (argon-1.png, argon-2.png, output `flashback argon`). The player comes from the middle floor to (8,6), can't be seen, and the picture is tinted brown. Argon stands at (2,5), Zircon walks (2,2) → (6,2) → (2,2). 23 pages, from "Argon: Zircon, it's good to see you again." to "Zircon: I agree, Argon. But we can't let that fear hold us back. We must continue to innovate and push the boundaries of what's possible."; Zircon's are at the top, Argon's at the bottom. Then both leave through the door, `zircon_argon` is `done`, and the player is back on the middle floor at (14,10): `baseline/event/argon-versus-zircon`.
- **B7** The flashback of the enforcers, with `enforcers_response:yes` (enforcers-1.png, output `flashback enforcers`). It is started by "A note from the Commander's office. Do you want to read it?" in the Wayfarer Inn. Thatcher (2,2), Mace (3,5), Honor (1,3) and Bowie (1,4) speak eleven pages, from "Commander: Look at this. A new disease has broken out at Scoop Farms. Multiple tuxemon are infected." to "Commander: Good. Dispatch them immediately. We can't afford to delay." They leave one after the other: Bowie, Honor, Mace, Thatcher. Then `enforcers_response` is `done` and the player stands in spyder_wayfarer_inn1 at (9,6), facing right, to be seen again and without a tint.

## Every event of the map

| Event                      | Fact |
| -------------------------- | ---- |
| Go Outside                 | B3   |
| Papers 1, Papers 2         | B4   |
| Environment, Music         | B5   |
| FlashBack Zircon and Argon | B6   |
| Enforcers Rapid Response   | B7   |

## Notes

- **For the user**: the papers are two medical reports about the minds of people at Nimrod. The soldier "has shown a significant decline in mental health, frequently expressing guilt and remorse over past missions" and "reports hearing voices of those lost during operations, indicating unresolved trauma and survivor's guilt"; the overseer shows "signs of significant emotional distress". Only who presses A at the papers sees them.

## Assets

- `mods/tuxemon/maps/spyder_nimrod_room.tmx`

## Reproduce

```bash
baseline/tools/run baseline/tools/walkability.py spyder_nimrod_room --verify
R="baseline/tools/run baseline/map/spyder_nimrod_room/capture.py"
$R map; $R press; $R flashback argon; $R flashback enforcers
```
