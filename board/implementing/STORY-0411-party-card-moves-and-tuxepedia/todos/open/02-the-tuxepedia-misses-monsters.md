# Todo: the tuxepedia misses a trainer's later monsters

- Fact: only the first monster of an opponent counts as seen.
- Screen: a trainer with Rockitten, Nut and Lambert. When Nut comes out, only Rockitten is seen.
- Upstream: `tuxemon/combat/session.py`, `update_tuxepedia`: each monster that comes on the field.
- Ours: `CombatScene.ts`, `markSeen` once at the start of the battle.
- The same gap for an evolution: upstream's `monster/evolution.py` line 137 marks the new species as caught, our
  `event/actions/evolution.ts` does not. Fix it here, or name it in STORY-0258.
- Done when a test or a played battle has all three seen.
