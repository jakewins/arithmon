# Todo: A fight lost while the controls are locked leaves every monster at 0

**Seen:** `spyder_route1`, Bjorn. Rockitten at 8 health, lost by real keys. The player stays at (13,13) on Route 1
with 0/45 health, no text, no way home. Talking to Bjorn again starts nothing, and there are no wild fights.
Only a bed or the nurse helps, and nothing says so. `main` does the same.

**Why:** `startBattle.ts` calls `triggerWhiteout` only if `!ctx.controls.locked`. Bjorn's event locks the controls, fights,
and unlocks them. From source, not played: Zoolander (Route 3), the hiker (Route 4), Zhao, Chad and Brad have the
same order. Also from source: with such a party, Billie on Route 2 is skipped, as `start_battle` gives up and the
event then sets `route2billie`.

**Upstream:** "Teleport Faint" in `mods/tuxemon/maps/spyder.yaml` tests `char_defeated player` in the world all the
time, not once at the end of a battle (B22 and the end of a battle in `battle/battle-flow`).

**Do:** After a loss under a lock, white out once the controls are free and the party is still out. Billie's first fight must stay as
it is: her event heals the party right after `unlock_controls`. Add a test for both, and check with Bjorn by real keys.
