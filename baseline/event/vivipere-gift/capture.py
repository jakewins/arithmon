"""capture.py gift|full|form <monster>|all|keep|backdoor: the keeper's Vivipere in the pet shop. See BASELINE.md."""

import signal
import sys

from driver import DriverError, Game

signal.alarm(280)  # SDL swallows a plain kill of a run that hangs.
which = sys.argv[1]
SHOP, KEEPER = "spyder_flower_petshop", "spyder_flowerpetshop_denzel"
FORMS = ("vivicinder", "vividactil", "viviphyta", "vivisource", "viviteel", "vivitrans", "vivitron")
party = [("rockitten", 12)] * (6 if which == "full" else 1)
if which == "form":
    party.append((sys.argv[2], 26))
if which in ("all", "keep"):
    party += [(form, 26) for form in (FORMS[:5] if which == "all" else FORMS[:1])]
g = Game(map=SHOP, tile=(5, 6), facing="up", party=party, variables=None if which in ("gift", "full") else {"flower_talkedpetshop": "yes"})
g.wait_free()


def show(what: str) -> None:
    boxes = g.player.monster_boxes
    print(" ", what, "party", [(m["slug"], m["level"]) for m in g.party()], "box", [m.slug for m in boxes.get_monsters("Kennel")] if boxes.has_box("Kennel", "monster") else None,
          {k: v for k, v in g.variables().items() if "morph" in k or "shows" in k or "petshop" in k}, "free", g.is_free())


def talk(shot: str | None = None) -> None:
    for _ in range(40):
        try:
            g.talk(KEEPER)
            break
        except DriverError:
            g.step(40)
    said = g.read_dialogs(shot=shot)
    for _ in range(4):  # What starts by itself afterwards.
        g.step(40)
        if g.dialog() is not None:
            said += ["/", *g.read_dialogs(shot=shot and f"{shot}-form")]
    print("keeper says", said)
    show("then")


talk(which if which in ("gift", "form") else None)
talk("later" if which == "gift" else None)
talk()
if which == "gift":
    vivipere = g.player.monsters[-1]
    print("vivipere", vivipere.gender.value, vivipere.current_hp, vivipere.hp, [t.slug for t in vivipere.moves.current_moves])
if which == "keep":
    # Out and in again: the front door sets check_vivipere_morph to no.
    g.walk_to(9, 7)
    g.key("down", True)
    g.wait_until(lambda: g.map != SHOP, "the door", 10)
    g.key("down", False)
    g.wait_free()
    show("outside")
    g.walk_one("u")
    g.wait_until(lambda: g.map == SHOP and g.is_free(), "the shop", 10)
    talk()
if which == "backdoor":
    # Asked once, out by the back door, and back with a Vivicinder.
    g.teleport(SHOP, (1, 6), "left")
    g.wait_free()
    g.key("left", True)
    g.wait_until(lambda: g.map != SHOP, "the back door", 10)
    g.key("left", False)
    g.wait_free()
    show("outside")
    g.action("add_monster", "vivicinder", 26)
    g.key("right", True)
    g.wait_until(lambda: g.map == SHOP, "the shop", 10)
    g.key("right", False)
    g.step(90)
    print("inside, without a talk:", g.read_dialogs())
    show("then")
print("errors", sorted(set(g.errors)))
