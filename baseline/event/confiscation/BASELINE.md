---
feature: The enforcer of Candy Town
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_candy_town.tmx
  - mods/tuxemon/maps/spyder_candy_cafe.yaml
setup:
  map: spyder_candy_town
  tile: [30, 1]
  variables: driver default (`POST_INTRO`), `kernelquest:yes` for `cafe kernel`
  party: [[rockitten, 30], [nut, 7]]
---

# The enforcer of Candy Town

## Summary

Henrik takes every infected monster away, once. What happens to healthy, partly and wholly infected parties, and what comes back in the hospital, is in `baseline/mechanic/quarantine`. Here: when it starts, and the ways out of the café.

"Output `ways`" is what `capture.py ways` prints, and so on.

## Behavior

- **B1** It starts on the row (14,3) to (35,3), so for everyone who comes from Route 6 on foot. Who comes from Candy Port or by sea can walk to the café, the hospital and Greenwash without it (output `ways`, computed). It then waits until the row is stepped on.
- **B2** Once only. After a healthy party was let go, a party infected later is left alone on the same row (output `again`).
- **B3** With the whole party infected and a monster in the shelter: the enforcer's words, then the café at (5,3), Nora's words, and the player is free with an empty party (output `cafe`). The PC offers PICK UP TUXEMON, MULTIPLAYER and LOG OFF.
- **B4** The café's door does nothing while the party is empty (output `cafe`).
- **B5** **The same with `kernelquest:yes`: the PC says only "Kernel panic - not syncing: Fatal Machine check" (pc-kernel.png), and the door stays shut (door-kernel.png). The player is stuck for good** (output `cafe kernel`). `kernelquest` is `yes` from the radio tower to the datacenter.

### What the player is told about the monsters

- **B6** In this order, before the hospital:
  1. Henrik, before he looks: "We are taking all infected tuxemon to the Hospital to be quarantined / until Greenwash develops a cure for the virus."
  2. Henrik, when he takes them: "Don't you even think of trying to steal your tuxemon back from the Hospital. / The scanners are set up to reject all known tuxemon and human DNA!"
  3. Nora, only if all were taken: "I guess all your tuxemon were infected, so the Enforcers took them to the Hospital!"

  **Nobody says that they come back.** The first who says that they are looked after is the scientist on the hospital's first floor, who gives one back in the same talk: "We didn't want these tuxemon to be seized, but while they're here we're going to look after them."

### Who kept a monster

- **B7** After the enforcer, _everybody_ who steps on (5,3) in the café gets Nora's scene, also with a healthy party. Without a shelter they are then locked for good, as in `baseline/mechanic/quarantine` (seen in a run with a healthy party of two and no PC opened yet).

## Every event

Entry Candy, Seen Candy + Not Infected, Seen Candy + Infected, Teleport all infected; in the café Quarantine, Box Empty, Box Not Empty: B1 to B6 and `baseline/mechanic/quarantine` B1 to B3.

## Looks like a fault upstream

- B5, B7, and the café without a shelter (`baseline/mechanic/quarantine`).

## Notes

- How B5 can come about, from source: the radio tower needs `hospitalcure`, so the player was in the hospital by way of the port, was cured, and later comes to the row with new, infected monsters only.
- Not observed: a monster taken out of the shelter and the way out after that.

## Assets

- the sprites of Henrik and Nora

## Reproduce

```bash
R="baseline/tools/run baseline/event/confiscation/capture.py"
$R ways; $R cafe; $R cafe kernel; $R again
```
