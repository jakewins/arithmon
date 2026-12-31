---
feature: The security tape of the theft
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_scoop3.tmx
  - mods/tuxemon/l18n/en_US/LC_MESSAGES/base.po
setup:
  map: spyder_scoop3
  tile: [9, 4]
  variables: driver default (`POST_INTRO`)
  party: [[rockitten, 80]]
---

# The security tape

## Summary

A PC on floor 3 shows how Arachne stole the Extreme Restraints: twelve pages, a battle between Arachne and Reese that the player only watches, and three more pages. About a minute, without a way to skip it. It can be left out, and seen as often as one likes.

## Behavior

- **B1** A at the PC (10,3), from (10,4): "The PC contains a file named 'CCTV'. Would you like to watch it?", YES and NO, YES under the cursor (ask-1.png). NO and Back leave everything as it is, and the question comes again next time (outputs `no`, `cancel`).
- **B2** After YES the player is unseen and can't move, and the picture is brown (tape-1.png). Nash appears at (5,4) and Reese at (6,4), facing each other.
- **B3** The pages, before the battle (output `yes`):
  1. "Nash: The Extreme Restraints are our most secure containment system yet." / "With these manacles, even the strongest tuxemon won't be able to break free from the containment unit."
  2. "Reese: Good. We can't afford any more escapes, not with this disease outbreak spiraling out of control." / "These Restraints better be as effective as you claim."
  3. "Nash: I guarantee it. The materials and design are impenetrable." / "As long as we keep the tuxemon locked up tight in these Restraints, the disease won't be going anywhere."
  4. Arachne appears at (6,3) (tape-7.png): "Arachne: What do we have here? Looks like you've got quite the fancy set of restraints, don't you?"
  5. Both turn to Arachne. "Nash: Who are you? How did you get in here?"
  6. "Arachne: I'm here to relieve you of those lovely Extreme Restraints you've got. They'll make a fine addition to my collection."
  7. "Reese: Stop right there! Those Restraints are crucial to containing the tuxemon outbreak." / "You have no idea what kind of damage you could cause if you take them."
  8. "Arachne: Oh, I think I have a pretty good idea. And I don't really care about your little tuxemon problem. These Restraints are mine now."
- **B4** Then the battle screen: Reese's Rockat 35 against Arachne's Cardiwing 35, Spighter 35 and Abesnaki 35. It plays by itself; the player presses A for the texts only. It took 27 and 30 seconds.
- **B5** Arachne is gone. "Nash: No, come back! We can't let those Restraints fall into the wrong hands!" / "Reese: This is a disaster - without the Extreme Restraints, the containment unit is useless." / "The tuxemon could break free at any moment!" Both walk up one tile and are gone.
- **B6** The player is back at (10,4) in their own look and can walk, the colours are as before, `cctv_scoop` is `null`. Party and money are as before, and nothing is noted as a battle of the player (output `again`). So Arachne still fights upstairs.
- **B7** The same again at once (output `again`).

## Every event

| Event | Fact     |
| ----- | -------- |
| Intro | B1       |
| Watch | B2 to B6 |

## Notes

- Arachne won both times. Whether Reese can win wasn't seen; the events after it are the same.

## Assets

- `mods/tuxemon/gfx/sprites` of Nash, Reese and Arachne

## Reproduce

```bash
for m in yes no cancel again; do baseline/tools/run baseline/event/scoop-security-tape/capture.py $m; done
```
