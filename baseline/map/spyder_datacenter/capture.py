"""capture.py <mode> [args]: the data centre, its quiz and the Kernel. See BASELINE.md.

The modes of baseline/tools/tour.py, and
quiz <pc> <answer or cancel> [answer...] | escape <pc> <answer> | box | billie [run or lose] | wild | open | way.
--begin: the state of a player who came the way of the story."""

import signal
import sys

from driver import Game
from floor import calm
from timeline import follow, look
from tour import main, through
from trainers import fights

signal.alarm(115)  # SDL swallows a plain kill of a run that hangs.
args = sys.argv[1:]
HOME, START = "spyder_datacenter", (2, 18)
# PC: tile of the computer, variable, the screen that it opens.
PCS = {4: ((4, 8), "lightest", 5), 5: ((11, 8), "binary144", 6), 6: ((17, 8), "binary77", 7), 7: ((7, 13), "tallest", 3),
       8: ((14, 13), "smallest", 4), 9: ((11, 18), "heaviest", 1), 10: ((17, 18), "binary193", 2)}  # fmt: skip
weak = args[0] == "lose" or args[-1] == "lose"
variables = {"kernelquest": "yes", "bumpintomom": "yes", "kernelquestbegin": "yes", "routebbillie": "yes"}
if args[0] == "open":
    variables |= {f"datascreen{n}": "yes" for n in range(1, 8)}
g = Game(map=HOME, tile=START, facing="up", party=[("rockitten", 5)] if weak else [("rockitten", 100), ("nut", 100)], variables=variables)  # fmt: skip
g.action("set_teleport_faint", "player", "spyder_timber_center.tmx", 6, 7)
g.wait_free()


def screens() -> list[str]:
    return [n["slug"][-2:] for n in g.npcs() if n["slug"].startswith("spyder_datacenter_s")]


def stand(pc: int) -> None:
    (x, y), _, _ = PCS[pc]
    calm(g)
    for slug in fights(g):
        g.action("set_battle", "player", "won", slug)
    g.teleport(HOME, (x, y + 1), "up")
    g.wait_free()


def ask(pc: int, answer: str, shot: str | None = None) -> None:
    (x, y), name, _ = PCS[pc]
    g.press("a", after=30)
    print(f"PC{pc} at", (x, y), "from", g.tile, "says", g.dialog() or (g.menu() and g.menu()["options"]))
    pages = g.read_dialogs() if g.dialog() and not g.menu() else []
    g.step(30)
    menu = g.menu()
    print("  pages", pages, "menu", menu and (menu["options"], menu["selected"]))
    if not menu:
        return
    if shot:
        g.shot(shot)
    if answer == "cancel":
        g.press("b", after=60)
    else:
        g.choose(next(o for o in menu["options"] if o.lower().startswith(answer)))
    g.step(5)
    print("  answer", answer, "->", name, g.variables().get(name))


if args[0] == "quiz":
    pc = int(args[1])
    stand(pc)
    print("screens", screens())
    for answer in args[2:]:
        ask(pc, answer, f"pc{pc}" if answer == args[2] else None)
        heard = []
        for _ in range(8):
            g.wait_until(lambda: g.dialog() or g.combat() or g.is_free(), "something", 10)
            if g.dialog():
                heard.append(g.dialog())
                g.finish_text()
                g.press("a", after=20)
            elif g.combat():
                heard.append("BATTLE " + str([(m["slug"], m["level"]) for m in g.combat()["enemy"]["party"]]))
                break
            else:
                g.step(20)
        print("  then", heard, "screens", screens(), "free", g.is_free(), "running", g.busy_events(), g.tile)
        print("  set", {k: v for k, v in g.variables().items() if k.startswith("datascreen")})
        if g.combat():
            g.wait_turn()
            print("  ", g.play_battle())
            g.step(120)
            print("  after it", g.dialog(), "free", g.is_free(), "running", g.busy_events(), screens())
elif args[0] == "escape":
    # After a right answer: can the player walk, open the menu, leave?
    pc = int(args[1])
    stand(pc)
    ask(pc, args[2])
    count, free, tiles = 0, 0, {g.tile}
    g.key("down", True)
    for _ in range(1200):
        g.step()
        free += g.is_free()
        tiles.add(g.tile)
        if g.dialog():
            count += 1
            g.finish_text()
            if count == 3:
                g.shot(f"stuck{pc}")
            g.press("a", after=2)
    g.key("down", False)
    print("in 20 seconds", count, "texts, last", g.dialog(), "free frames", free, "tiles", tiles, "screens", screens(), "running", g.busy_events())
    print("  states", g.client.active_state_names)
elif args[0] == "box":
    calm(g)
    g.walk_to(1, 13)
    print("at", g.tile, [n for n in look(g)["npcs"] if "gold" in n[0]])
    g.turn("down")
    for _ in range(2):
        g.press("a", after=30)
        g.shot("box") if g.dialog() else None
        print("says", g.read_dialogs(), {k: v for k, v in g.items().items() if "pass" in k}, [n for n in look(g)["npcs"] if "gold" in n[0]])
    g.teleport("spyder_routeb", (6, 4), "down")
    g.wait_free()
    g.teleport(HOME, START, "up")
    g.wait_free()
    print("later", [n for n in look(g)["npcs"] if "gold" in n[0]])
elif args[0] == "billie":
    calm(g)
    end = args[1] if len(args) > 1 else "win"
    g.teleport(HOME, (7, 4), "up")
    g.wait_free()
    g.press("a", after=20)
    follow(g, "kernel" if end == "win" else "")
    g.wait_turn()
    print("fight", [(m["slug"], m["level"], m["max_hp"], m["techniques"]) for m in g.combat()["enemy"]["party"]])
    if end == "win":
        g.shot("battle")
    while end == "run" and g.combat():
        g.wait_turn()
        g.choose("run")
        g.wait_until(lambda: not g.combat() or g.menu(), "the end of the battle or a turn", 30)
    print(g.play_battle(120) if g.combat() else "ran")
    follow(g, "billie" if end == "win" else "")
    g.step(200)
    print("after", g.map, look(g)["player"], "free", g.is_free(), "running", g.busy_events(), {k: g.variables().get(k) for k in ("kernelquest", "datacenterbillie")})
elif args[0] == "wild":
    from collections import Counter

    seen, steps = Counter(), 0
    while steps < 200 and g.frame < 60 * 400:
        for key in ("right", "left"):
            for _ in range(5):
                if not g.is_free():
                    break
                g.walk_one(key[0])
                steps += 1
                g.step(3)
        g.wait_until(lambda: g.is_free() or g.combat(), "a step or a battle", 10)
        if g.combat():
            g.wait_turn()
            monster = g.combat()["enemy"]["party"][0]
            seen[(monster["slug"], monster["level"])] += 1
            g.play_battle()
            g.wait_free()
    print("steps", steps, "met", sum(seen.values()), seen)
elif args[0] == "way":
    # As it is meant: the three screens before the Kernel are open, and the trainers are fought.
    for n, screen in ((2, "s2"), (4, "s4"), (6, "s6")):
        g.set_variables({f"datascreen{n}": "yes"})
        g.action("remove_npc", f"spyder_datacenter_{screen}")
    calm(g)
    through(g, (7, 4))
elif args[0] == "open":
    print("screens", screens())
    main(g, START, [(7, 4), (2, 4), (14, 4), (1, 15)], ["ways"])
elif not main(g, START, [(7, 4), (1, 13), (12, 19), (18, 19)], args):
    raise SystemExit(f"no mode {args}")
print("errors", sorted(set(g.errors)))
