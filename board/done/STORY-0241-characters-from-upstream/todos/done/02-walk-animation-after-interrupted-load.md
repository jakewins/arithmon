# Todo: no walk animation after an interrupted load

- Fact: same criterion as todo 01.
- Map and tile: `spyder_route2`, all three trainers.
- Ours: `queueCharacterArt` makes the animations only when the file arrives, and skips a picture that is already loaded.
  If the scene restarts while files load, the picture arrives but the animations are never made, for the whole session.
- Who meets it: QA scripts that call `teleport` twice. A player's teleport only starts after loading, and 16 quick
  teleports of that kind on a slow network were all good.

1. Make the animations independent of the load, for example in `create_npc`. `createWalkAnims` already skips those that exist.
2. Show it with a slow network (300 ms, 40 KB/s, no cache): `teleport` to `spyder_route2`, after 350 ms to
   `qa_npc_stage`, then to `spyder_route2` again. `npc-walk-picnicker-up` must exist.
