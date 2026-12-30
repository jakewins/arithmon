# Todo: four differences that the coordinator has not accepted

The journal calls two of these a choice, and does not name the first. The notes in STORY.md accept none of them. Follow upstream, or ask the coordinator to accept each one in STORY.md.

| Fact | Upstream | Ours |
|---|---|---|
| `ui/bubbles` B5 | during a step the bubble is already above the next tile | it moves with the character (`qa/bubbles-and-camera.png`, `walking`) |
| `ui/bubbles` B7 | the player keeps the bubble on the next map | it goes away |
| `ui/bubbles` B8 | after `remove_npc` the bubble stays; the baseline calls this a fault | it goes away |
| `event/spyder_intro` B7 | the last picture is still there after the change to the Scoop | it goes away when the map changes |

The reviewer's advice: accept B8. No campaign scene shows B5, B7 or B8. A player who watches the advert sees the last one, for a moment.
