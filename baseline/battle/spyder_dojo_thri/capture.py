"""capture.py thri win|lose | billie <x> win|lose [billie_choice]: Riddler Thri, and Billie on the top floor. See BASELINE.md."""

import signal
import sys

from driver import Game
from timeline import follow
from trainers import team, where

signal.alarm(110)  # SDL swallows a plain kill of a run that hangs.
who = sys.argv[1]
x, result = (11, sys.argv[2]) if who == "thri" else (int(sys.argv[2]), sys.argv[3])
lose = result == "lose"
choice = sys.argv[4] if len(sys.argv) > 4 else ""
slug = f"spyder_{'dojo_thri' if who == 'thri' else 'billie'}"
variables = {"dojothrimonster": "yes", **({"billie_choice": choice} if choice else {})} if who == "billie" else None
g = Game(map="spyder_dojo4", tile=(x, 5), facing="up", party=[("rockitten", 5)] if lose else [("rockitten", 90), ("nut", 90)], variables=variables)
g.wait_free()
g.action("set_teleport_faint", "player", "spyder_flower_center.tmx", 6, 7)
if who == "thri":
    g.talk(slug)
    g.step(20)
else:
    g.key("down", True)
    g.wait_until(lambda: g.tile != (x, 5), "the step", 3)
    g.key("down", False)
follow(g, f"{who}-before" if x == 11 and not lose else "")
print("team", team(g, slug))
if not lose and x == 11:
    g.shot(f"{who}-battle")
if lose:
    for m in g.player.monsters:
        m.current_hp = 1
money = g.state()["money"]
print(g.play_battle(120))
if lose:
    g.wait_until(lambda: g.map == "spyder_flower_center", "the centre", 60)
    g.step(600)
    print("ten seconds later", g.brief(), "free", g.is_free(), "text", g.dialog(), "menu", g.menu())
    if who == "thri" and g.menu():
        g.shot("thri-lost")
        g.choose("STRENGTH")
        g.step(120)
        print("answered there: party", [(m["slug"], m["level"]) for m in g.party()], "free", g.is_free())
        g.action("set_monster_health")
        g.action("set_monster_status")
        g.teleport("spyder_dojo4", (11, 5), "up")
        g.step(60)
        print("back on the top floor", g.read_dialogs() if g.dialog() else "no text", [(m["slug"], m["level"]) for m in g.party()])
        g.step(60)
        g.talk(slug)
        g.step(60)
        print("Thri says", g.dialog())
        g.read_dialogs()
else:
    follow(g, f"{who}-after" if x == 11 else "", most=1 if who == "thri" else 0)
print("money", g.state()["money"] - money, "at", g.map, g.tile, slug, where(g, slug), "hp", [(m["hp"], m["max_hp"]) for m in g.party()])
print({k: g.variables().get(k) for k in ("dojobillie", "dojothrichoice", "dojothrimonster", "billie_choice")})
print("tuxepedia", {m: g.player.tuxepedia.is_seen(m) for m in ("eyesore", "cardiwing", "vivipere", "viviphyta", "eyenemy", "cardiling")})
print("errors", sorted(set(g.errors)))
