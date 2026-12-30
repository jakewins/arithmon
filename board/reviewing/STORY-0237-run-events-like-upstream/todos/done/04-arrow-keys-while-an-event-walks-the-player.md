# Todo: Decide on B7, the arrow keys while an event walks the player

- Fact: event-order B7.
- Upstream: an arrow key held and released cancels the walk of an unlocked event. The player stops at (25,12), not (25,14).
- Ours: the arrow keys do nothing until the walk ends, as on `main`. The player ends at (25,14).
- Nothing in the browser forces this and no story removes it, and the user asked us not to invent mechanics.
- To do: follow upstream, or get the user's agreement and write it in the journal. The reviewer would keep ours: a cancelled
  walk leaves the player on the wrong tile for the rest of the scene.
