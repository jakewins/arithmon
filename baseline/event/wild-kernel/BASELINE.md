---
feature: The Kernel, and Billie after it
kind: event
campaign: spyder
upstream_commit: c6b44db11d2640d43dd5cf03aedd89ffa1eda235
upstream_sources:
  - mods/tuxemon/maps/spyder_datacenter.tmx
setup:
  map: spyder_datacenter
  tile: [2, 18]
  variables: driver default (`POST_INTRO`), kernelquest, bumpintomom, kernelquestbegin and routebbillie yes
  party: [[rockitten, 100], [nut, 100]], for a loss [[rockitten, 5]]
---

# The Kernel, and Billie after it

Pictures and script: `baseline/map/spyder_datacenter`. The battle's own rules: `baseline/mechanic/scripted-wild-battle`.

## Behavior

- **B1** A at (7,3), from (7,4): "Pid: 0, comm: swapper Tainted: T U" (kernel-1.png) / a row of dashes / "6.9.20-0420.el6.x86_64 #1" / "Call Trace:". Then a wild battle with a Kernel 50 (electrical_storm, time_crisis, terror, undertaker; battle.png).
- **B2** After a win, a run and a loss alike `kernelquest` is `done` (outputs `billie`, `billie run`, `billie lose`). The PCs work again: from source, not observed (they ask `not variable_set kernelquest:yes`).
- **B3** Billie at once, at (11,14), and does not come near: the player only turns right (billie-1.png, billie-4.png). "Great job, Red. Looks like Omnichannel let their AI out just to spite us." / "You know, you're making quite a habit of saving the region." / "You should take a break for a change." / "I hear there's a new walking trail that has opened up behind the old Mansion outside Flower City." / "Might be worth checking out." / "Me? I'm going to be a little busy over the next while." / "Let's just say they've finally let me into an exclusive club." / "Come on, you're not going to make me give up all my perks, are you?" Then gone. `datacenterbillie:yes`.
- **B4** The event has no tile, it needs only the map and `kernelquest:done`. So it comes before the player can take a step.
- **B5** After a loss Billie appears and is gone in the same moment, no page is seen, `datacenterbillie` is `yes`, and the player wakes at the place stored before. The words never come again.
- **B6** The computer can be used again, and the Kernel fights again (`baseline/mechanic/scripted-wild-battle`).

## Every event

PC2: B1, B2, B6. Billie: B3 to B5. There is no choice.

## Looks like a fault upstream

- B2 and B5: losing or running finishes the quest.
- B3: Billie should walk to (1,10), as "pathfind spyder_billie,1,10" says, but that is a wall, so they stay at (11,14), out of sight.
- The "walking trail": no map or text of the campaign that was searched speaks of it (`base.po`, the maps' names).

## Assets

- `mods/tuxemon/gfx/sprites/battle/kernel-sheet.png`

## Reproduce

`baseline/tools/run baseline/map/spyder_datacenter/capture.py billie`, the same with `billie run` and `billie lose`.
