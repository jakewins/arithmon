# STORY-0406: key-press-cancels-event-walk

## Description

When an event walks the player and controls are not locked, an arrow key cancels that walk upstream, and the event goes on with its next action. Ours ignores the arrow keys until the walk ends. The user wants upstream's behaviour. The coordinator deferred this from STORY-0237, because STORY-0400 rewrites movement.

Covers: mechanic:event-loop, action:pathfind, action:pathfind_to_char
Depends on: STORY-0237, STORY-0400
Touches: src/game/event/engine.ts, src/game/event/actions/pathfind.ts, src/game/event/actions/pathfindToChar.ts, src/game/scenes/OverworldScene.ts

## Baseline

`baseline/mechanic/event-order`, fact B7. Its `capture.py order` shows it: left held while an event walks the player from (25,10) to (25,14).

## Upstream sources

Below `upstream/tuxemon/`.

- `event/actions/pathfind.py`
- `entity/npc.py`

## What to build

- A walk of the player without a lock ends when an arrow key moves the player. The event's next action runs.
- A walk under `lock_controls` cannot be cancelled.
- `engine.blocking` no longer holds the player for such a walk (`movesPlayer`).
- Look at the events that walk the player without a lock: `Afford Pay`, `Cannot Afford` and `No Pay` (cotton_artshop), `Devices, explain` (cotton_scoop), `Reject Dragons Cave` (cotton_tunnel), `Spot Enforcer` (omnichannel1). They must not leave the player stuck, or on the wrong side of a gate where upstream does not.

## Acceptance Criteria

- [ ] B7: an arrow key held and released during an event's unlocked walk stops the player before the target, as in the baseline ((25,12), not (25,14)), and the event goes on.
- [ ] The same key press during a locked walk changes nothing.
- [ ] The events listed above were played with an arrow key held. The journal says what each does and what upstream does.
- [ ] The `qa` skill, run by someone who did not write the change, gives PASS for B7.
- [ ] `board/campaign/engine-audit.yaml` no longer lists the difference under `event-loop`.
- [ ] `npm run format:check && npm run lint && npx tsc --noEmit && npm test` passes.
