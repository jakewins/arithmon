import sys

from driver import Game

# One Game per process: no argument for the world, "battle" for a battle.
HEALERS = {
    "potion": "Potion", "super_potion": "Super Potion", "mega_potion": "Mega Potion",
    "imperial_potion": "Imperial Potion", "cureall": "Cureall", "restoration": "Restoration",
}  # fmt: skip
g = Game(
    party=[("rockitten", 100), ("budaye", 20)], items={slug: 9 for slug in HEALERS}, scale=5
)
first, second = g.player.monsters


def give_status(slug: str | None) -> None:
    from tuxemon.status.status import Status

    first.status.clear_status(g.session)
    if slug:
        first.status.add_status(Status.create(slug, first))


def try_item(slug: str, hp: int, status: str | None = None) -> None:
    first.current_hp = hp
    give_status(status)
    can = g.player.bag.find_item(slug).validate_monster(g.session, first)
    before = g.items()[slug]
    told = None
    if can:
        g.use_item(HEALERS[slug].lower(), on="rockitten")
        told = g.dialog()
        g.next_page()
        g.wait_free()
    left = g.party()[0]
    print(
        f"{slug}: hp {hp}/{left['max_hp']} status {status} -> allowed {can}, hp {left['hp']},"
        f" status {left['status']}, used up {before - g.items().get(slug, 0)}, told {told!r}"
    )


if "battle" in sys.argv:
    first.current_hp = 20
    g.start_wild("pairagrin", 5)
    print("before", g.combat()["player"]["party"][0])
    g.use_item("potion", on="rockitten")
    g.shot("battle_after")
    for line in g.dialog_log[-4:]:
        print("log", line)
    print("items", g.items()["potion"])
    second.current_hp = 1
    g.use_item("potion", on="budaye")
    print("on the bench", g.combat()["player"]["party"][1], g.items()["potion"])
    give_status("festering")
    first.current_hp = 20
    g.use_item("potion", on="rockitten")
    for line in g.dialog_log[-4:]:
        print("festering log", line)
    print("festering items", g.items()["potion"])
else:
    top = first.hp
    for slug in HEALERS:
        try_item(slug, 1)
    for slug in HEALERS:
        try_item(slug, top)
    try_item("potion", top - 5)
    try_item("potion", 0)
    for slug in ("restoration", "cureall", "potion"):
        try_item(slug, 1, "poison")
        try_item(slug, top, "poison")
    try_item("restoration", 1, "focused")
    try_item("potion", 1, "festering")
    first.current_hp = 20
    give_status(None)
    g.use_item("potion", on="rockitten")
    g.finish_text()
    g.shot("used")
print("errors", g.errors)
