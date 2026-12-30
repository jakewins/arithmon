# Todo: Upstream greys TUXEMON when the party has only two monsters

`can_swap_any` in `tuxemon/states/combat_menus.py` compares the party with the monsters of both sides in battle:
`len(character.monsters) <= len(active)`. With two monsters against one, both standing, the menu was
`FIGHT True, TUXEMON False` in the running game. With three it was open. B13 in `battle/battle-flow` gives only the
other reason, and its capture used three.

Ours lets a party of two swap.

**Do:** complete B13. List the difference in the journal, or follow upstream: the coordinator decides.
