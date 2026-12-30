import random
import sys

from driver import Game

# One Game per process. The argument says which part to play; see BASELINE.md.
BALLS = {
    "tuxeball": "Tuxeball", "tuxeball_noble": "Noble Tuxeball", "tuxeball_lavish": "Lavish Tuxeball",
    "tuxeball_grand": "Grand Tuxeball", "tuxeball_majestic": "Majestic Tuxeball",
    "tuxeball_diurnal": "Diurnal Tuxeball", "tuxeball_nocturnal": "Nocturnal Tuxeball",
    "tuxeball_candy": "Candy Tuxeball",
}  # fmt: skip
part = sys.argv[1] if len(sys.argv) > 1 else "catch"


def show_log(g: Game, since: int = 0) -> None:
    for line in g.dialog_log[since:]:
        if "What will" not in line["text"]:
            print("log", line)


def catch() -> None:
    """Throw at a monster that is easy to catch, then at one that is hard."""
    g = Game(party=[("rockitten", 30)], items={"tuxeball": 40}, scale=5, seed=1)
    g.start_wild("budaye", 5)
    enemy = g.client.combat_session.players[1].monsters[0]
    enemy.catch_rate = 0.5  # Only here: a rate that lets us see failures. "rates" uses the real ones.
    before = g.items()["tuxeball"]
    seen = set()
    for _ in range(8):
        since = len(g.dialog_log)
        g.use_item("tuxeball")
        for line in g.dialog_log[since:]:
            if "apture failed" in line["text"] or "Not this time" in line["text"]:
                seen.add(line["text"])
    print("failures", sorted(seen))
    show_log(g, since)
    print("8 failed throws used up", before - g.items()["tuxeball"])
    enemy.catch_rate = 100.0
    enemy.current_hp = 7
    since = len(g.dialog_log)
    while True:
        g.open_bag()
        g.choose("tuxeball")
        g.step(60)
        g.shot("throw")
        g.step(60)
        g.shot("shake")
        if not g.wait_turn():
            break
    show_log(g, since)
    print("states when the battle closes", g.state()["states"])
    g.step(60)
    print("states a second later", g.state()["states"])
    g.shot("after")
    print("party", g.party())
    print("battle_last_result", g.variables().get("battle_last_result"), "money", g.state()["money"])


def full_party() -> None:
    g = Game(party=[("rockitten", 30)] * 6, items={"tuxeball": 40}, scale=5)
    g.start_wild("budaye", 5)
    g.client.combat_session.players[1].monsters[0].current_hp = 1
    since = len(g.dialog_log)
    while g.use_item("tuxeball"):
        pass
    show_log(g, since)
    print("party", [m["slug"] for m in g.party()])
    boxes = g.player.monster_boxes
    print("kennel", {k: [m.slug for m in boxes.get_monsters(k)] for k in boxes.get_box_ids("monster")})


def refused() -> None:
    """A trainer's monster and a monster of the threat species: the bag does not list the balls."""
    g = Game(party=[("rockitten", 30)], items={slug: 1 for slug in BALLS}, scale=5)
    g.run_event("create_npc spyder_billie,14,13", "add_monster budaye,5,spyder_billie,1,1")
    g.step(30)
    g.start_trainer("spyder_billie")
    print("menu", g.menu())
    g.choose("item")
    g.step(60)
    print("the bag lists", g.menu(), "in", g.state()["states"][0])
    g.shot("trainer")


def threat() -> None:
    g = Game(party=[("rockitten", 30)], items={slug: 1 for slug in BALLS}, scale=5)
    g.start_wild(sys.argv[2], 5)
    g.choose("item")
    g.step(60)
    print(sys.argv[2], "the bag lists", g.menu(), "in", g.state()["states"][0])


def candy() -> None:
    g = Game(party=[("rockitten", 30)], items={"tuxeball_candy": 40}, scale=5)
    g.start_wild("budaye", 5)
    g.client.combat_session.players[1].monsters[0].current_hp = 1
    since = len(g.dialog_log)
    try:
        while g.use_item("candy tuxeball"):
            pass
    finally:
        show_log(g, since)
        print("party", g.party(), "items", g.items())
        print("errors", g.errors)


def rates() -> None:
    """Let upstream's own code decide 4000 throws for each ball, species, HP, status and hour."""
    count = 4000
    g = Game(items={slug: 1 for slug in BALLS}, hour=int(sys.argv[2]))
    from tuxemon import formula
    from tuxemon.monster.monster import Monster
    from tuxemon.status.status import Status

    print("daytime", g.variables().get("daytime"), "throws in each row", count)
    random.seed(1)

    def row(slug: str, species: str, hp: float, status: str | None = None) -> None:
        ball = g.player.bag.find_item(slug)
        target = Monster.spawn_base(species, 20)
        target.current_hp = max(1, int(target.hp * hp))
        if status:
            target.status.add_status(Status.create(status, target))
        shakes = [0, 0, 0, 0]
        caught = 0
        for _ in range(count):
            by_status = formula.calculate_status_modifier(ball, target)
            by_ball = formula.calculate_capdev_modifier(ball, target, g.player)
            done, n = formula.capture(formula.shake_check(target, by_status, by_ball))
            caught += done
            shakes[n - 1] += not done
        print(
            f"{slug} {species} hp {target.current_hp}/{target.hp} {status}: caught {caught / count:.4f}"
            f" failed at shake 1-4 {shakes}"
        )

    for slug in BALLS:
        row(slug, "budaye", 1.0)
        row(slug, "budaye", 0.25)
    for species in ("pairagrin", "nut"):
        row("tuxeball", species, 1.0)
        row("tuxeball", species, 0.0)
    for status in ("poison", "focused", "noddingoff"):
        row("tuxeball", "budaye", 1.0, status)


{"catch": catch, "full": full_party, "trainer": refused, "threat": threat, "candy": candy, "rates": rates}[part]()
