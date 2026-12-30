# Todo: `battle_last_trainer` is not set, and saved battles have two fields

- Facts: battle-results B8 and B9.
- Upstream: after a win and after a loss, `battle_last_trainer` is the trainer. Each saved battle has fighter, opponent,
  outcome, location, turns and time.
- Ours: the variable is never set (`src/game/event/actions/startBattle.ts`). A saved battle has opponent and outcome only.
- No event of the `spyder` campaign reads either.
- To do: set the variable. For the other saved fields, store them or record in the journal who agreed to leave them out.
- Shows it: `A.getState().session.variables` and `.battleResults` after a trainer battle.
