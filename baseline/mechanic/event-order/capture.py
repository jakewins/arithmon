"""Run probe events on upstream's own event engine, then the same questions on campaign maps.

One Game per process: capture.py [order|input|choice|locks|teleport|reload|init|unknown|walk|events|turn|doors <map> <n>]
"""

import sys

from driver import Game

from collections import Counter

part = sys.argv[1] if len(sys.argv) > 1 else "order"
PLAIN = dict(map="spyder_paper_town", tile=(25, 9))


def add(g, name, conds, acts, kind="event"):
    """Put one event, written as in a map file, on the current map."""
    from tuxemon.db import BoundingBox
    from tuxemon.event.eventparser import EventParser

    event = EventParser().create_event_object(
        {"conditions": conds, "actions": acts}, name, BoundingBox(x=0, y=0, width=1, height=1)
    )
    manager = g.client.map_manager
    if kind == "init":
        manager.set_inits([*manager.inits, event])
    else:
        manager.set_events([*manager.events, event])


def count_starts(g):
    """Count each start, also those on back-to-back frames, which event_log merges."""
    starts = Counter()
    engine = g.client.event_engine
    inner = engine.start_event

    def start(event):
        if event.id not in engine.running_events:
            starts[event.name] += 1
        inner(event)

    engine.start_event = start
    return starts


def screens(g):
    return list(g.client.active_state_names)


def on_map(g, *names):
    return dict(Counter(e.name for e in g.client.map_manager.events if e.name in names))


if part == "order":
    g = Game(**PLAIN)
    starts = count_starts(g)
    add(g, "A", ["not variable_set a:yes"], ["set_variable a:yes", "wait 1", "set_variable a:no"])
    add(g, "B", ["not variable_set b:yes"], ["set_variable b:yes"])
    add(g, "sees A", ["is variable_set a:yes", "not variable_set seen:yes"], ["set_variable seen:yes"])
    add(g, "always", ["is char_exists player"], ["wait 0.5"])
    add(g, "every frame", ["is char_exists player"], ["set_variable tick:yes"])
    add(g, "no conditions", [], ["set_variable none:yes"])
    g.step()
    print("frame 1", dict(starts), {k: g.variables().get(k) for k in ("a", "b", "seen", "none")})
    g.step()
    print("frame 2", dict(starts), {k: g.variables().get(k) for k in ("a", "b", "seen", "none")})
    g.step(118)
    print("frame 120", dict(starts), g.variables().get("none"))
    # Walk while "always" waits.
    print("walk while an event waits", g.busy_events(), g.tile, g.walk_one("d"), g.tile)
    g.run_event("pathfind player,25,14", "set_variable arrived:yes")
    g.step(5)
    g.press("left", hold=20)
    g.wait_until(lambda: "driver" not in g.busy_events(), "the path to end")
    print("left held while an event walks the player to (25,14)", g.tile, g.variables().get("arrived"))

elif part == "input":
    g = Game(**PLAIN)
    starts = count_starts(g)
    add(g, "talk", ["is button_pressed INTERACT"], ["translated_dialog spyder_papertown_restinbed", "translated_dialog spyder_pay_cathedral", "set_variable talked:yes"])
    add(g, "in background", ["is char_exists player"], ["set_variable tick:yes"])
    g.press("a")
    print("opened", dict(starts), repr(g.dialog()), screens(g))
    frames = 0
    while not g.client.current_state.dialog_box.text or g.client.current_state.dialog_box.drawing_text:
        g.step()
        frames += 1
    print("frames until the text is complete", frames, repr(g.dialog()))
    ticks = starts["in background"]
    g.step(60)
    print("other events that started while the dialog was open", starts["in background"] - ticks)
    print("walk key while the dialog is open", g.tile, end=" ")
    g.press("down", hold=20)
    print(g.tile)
    g.next_page()
    g.step(5)
    print("after a press", dict(starts)["talk"], repr(g.dialog()))
    g.finish_text()
    g.next_page()
    g.step(30)
    print("after the last press", dict(starts)["talk"], repr(g.dialog()), g.variables().get("talked"))
    g.press("a")
    print("pressed again", dict(starts)["talk"], repr(g.dialog()))
    g.read_dialogs()
    # Two events that open a dialog on the same frame.
    for name, text in (("first", "spyder_pay_cathedral"), ("second", "spyder_papertown_restinbed")):
        add(
            g,
            name,
            ["is variable_set go:yes", f"not variable_set {name}:done"],
            [f"translated_dialog {text}", f"set_variable {name}:done"],
        )
    g.set_variables({"go": "yes"})
    g.step(5)
    print("two dialogs", dict(starts), screens(g), repr(g.dialog()))
    g.finish_text()
    g.shot("two-dialogs")
    g.next_page()
    done = {k: g.variables().get(k) for k in ("first", "second")}
    print("one press", screens(g), repr(g.dialog()), done)
    g.next_page()
    g.step(30)
    done = {k: g.variables().get(k) for k in ("first", "second")}
    print("two presses", screens(g), repr(g.dialog()), done, dict(starts))

elif part == "choice":
    # The same shape as "Confirm Monster" in spyder_paper_scoop.yaml.
    g = Game(**PLAIN)
    starts = count_starts(g)
    add(g, "ask", ["is variable_set phase:next"], ["translated_dialog_choice yes:no,sure"])
    add(g, "answer", ["is variable_set sure:yes", "is variable_set phase:next"], ["set_variable phase:done"])
    g.run_event("set_variable phase:next")
    g.step(30)
    print("open", dict(starts), screens(g))
    g.press("a")
    g.step(30)
    print("chosen", dict(starts), screens(g), {k: g.variables().get(k) for k in ("sure", "phase")})

elif part == "locks":
    g = Game(**PLAIN)
    starts = count_starts(g)
    add(g, "press", ["is button_pressed INTERACT"], ["set_variable pressed:yes"])
    g.run_event("lock_controls", "wait 1", "unlock_controls")
    g.run_event("lock_controls", "wait 2", "unlock_controls")
    g.step(5)
    print("two events lock", screens(g))
    g.press("a")
    g.press("down", hold=20)
    print("keys while locked", dict(starts), g.tile)
    g.step(60)
    print("the first unlocked", screens(g), "free", g.is_free())
    g.step(60)
    print("both unlocked", screens(g), "free", g.is_free())
    g.press("a")
    print("press after", dict(starts))
    g.run_event("translated_dialog spyder_pay_cathedral")
    g.step(2)
    g.run_event("lock_controls", "wait 3", "unlock_controls")
    g.finish_text()
    g.press("a")
    print("locked after the dialog opened: a press", repr(g.dialog()), screens(g))
    g.step(200)
    g.press("a")
    g.step(30)
    print("unlocked: a press", repr(g.dialog()), screens(g))
    # A battle inside a scene that holds the lock.
    g.run_event(
        "lock_controls",
        "set_environment grass",
        "create_npc spyder_route2_graf,0,0",
        "add_monster rockitten,2,spyder_route2_graf,10,10",
        "start_battle player,spyder_route2_graf",
        "wait 1",
        "unlock_controls",
    )
    g.wait_turn()
    print("in battle", screens(g))
    ticks = starts["press"]
    add(g, "always", ["is char_exists player"], ["set_variable tick:yes"])
    g.step(60)
    print("events that started in 60 frames of battle", starts["always"])
    print("result", g.play_battle(), screens(g))
    g.step(120)
    print("a second later", screens(g))

elif part == "teleport":
    g = Game(**PLAIN)
    starts = count_starts(g)
    add(g, "go", ["not variable_set gone:yes"], [
        "lock_controls",
        "transition_teleport player,spyder_bedroom.tmx,5,5,0.3",
        "char_face player,left",
        "set_variable gone:yes",
        "wait 1",
        "set_variable after_wait:yes",
        "unlock_controls",
    ])
    add(g, "during the fade", ["is variable_set gone:yes"], [
        "transition_teleport player,spyder_downstairs.tmx,3,3,0.3",
        "set_variable second_door:yes",
        "wait 5",
    ])
    g.step(5)
    print("5 frames", g.map, g.variables().get("gone"), dict(starts), g.busy_events())
    g.step(40)
    print("45 frames", g.map, g.tile, g.player.facing.value, g.busy_events(), screens(g))
    g.step(1200)
    v = g.variables()
    print("20 s later", g.map, screens(g), "free", g.is_free(), v.get("after_wait"), v.get("second_door"))

elif part == "reload":
    g = Game(map="spyder_healing_center", tile=(6, 8), money=50)
    names = ("Talk Nurse", "Heal Afford", "Heal Cannot Afford", "Go Outside")
    print("first visit", on_map(g, *names), [n["slug"] for n in g.npcs()])
    g.walk_to(5, 6)
    g.turn("up")
    g.press("a")
    g.step(10)
    print("talk", screens(g))
    print(g.read_dialogs(), g.menu())
    g.choose("no")
    g.wait_free()
    g.walk_to(6, 9)
    g.walk_one("d")
    g.wait_until(lambda: g.map == "spyder_cotton_town" and g.is_free(), "cotton town")
    print("outside", g.map, on_map(g, *names))
    g.teleport("spyder_healing_center", (6, 8))
    print("second visit", on_map(g, *names), [n["slug"] for n in g.npcs()])
    g.walk_to(5, 6)
    g.turn("up")
    g.press("a")
    g.step(10)
    print("talk", screens(g), g.busy_events())
    g.finish_text()
    g.shot("second-visit")

elif part == "init":
    g = Game(map="spyder_timber_walledgarden1", tile=(7, 9))
    names = [e["name"] for e in g.event_log]
    print("first visit", names, g.state()["music"], "inits left", len(g.client.map_manager.inits))
    g.teleport("spyder_timber_town", (31, 8))
    print("outside", g.state()["music"])
    g.event_log.clear()
    g.teleport("spyder_timber_walledgarden1", (7, 9))
    names = [e["name"] for e in g.event_log]
    print("second visit", names, g.state()["music"])
    add(g, "later", ["is variable_set later:yes"], ["set_variable later:done"], kind="init")
    g.step(10)
    print("init whose condition is false", len(g.client.map_manager.inits))
    g.set_variables({"later": "yes"})
    g.step(2)
    print("its condition is true", g.variables().get("later"), len(g.client.map_manager.inits))
    g.set_variables({"later": "yes"})
    g.step(10)
    print("true again", g.variables().get("later"))

elif part == "unknown":
    g = Game(**PLAIN)
    add(g, "bad action", ["not variable_set x:done"], [
        "set_variable before:yes", "remove_noc p_one", "set_variable after:yes"])
    add(g, "bad condition", ["is no_such_condition player"], ["set_variable is_bad:yes"])
    add(g, "bad not condition", ["not no_such_condition player"], ["set_variable not_bad:yes"])
    add(g, "good", ["not variable_set good:yes"], ["set_variable good:yes"])
    starts = count_starts(g)
    g.step(10)
    v = g.variables()
    print({k: v.get(k) for k in ("before", "after", "is_bad", "not_bad", "good")}, dict(starts))
    print("busy", g.busy_events(), "walks", g.walk_one("d"))

elif part == "walk":
    # An arrow key while an event walks the player. "tap" comes up in mid-walk; "hold" stays down
    # from before the event until two seconds later.
    def play(g, key, how, *actions):
        g.run_event(*actions)
        if how == "tap":
            g.step(20)
            g.press(key, hold=6)
        else:
            g.key(key, True)
            g.step(120)
            print("  held for 2 s:", g.tile, "event went on:", g.variables().get("arrived"))
            g.key(key, False)
        for _ in range(600):
            g.step()
            if "driver" not in g.busy_events():
                break
        g.step(20)
        print(" ", how, key, "->", g.tile, g.player.facing.value, "event went on:", g.variables().get("arrived"))
        g.set_variables({"arrived": None})

    g = Game(**PLAIN)
    for how in ("tap", "hold"):
        for key in ("left", "down", "up"):
            g.teleport("spyder_paper_town", (25, 10))
            print("unlocked walk from (25,10) to (25,14)")
            play(g, key, how, "pathfind player,25,14", "set_variable arrived:yes")
    for how in ("tap", "hold"):
        g.teleport("spyder_paper_town", (25, 10))
        print("the same with locked controls")
        play(g, "left", how, "lock_controls", "pathfind player,25,14", "unlock_controls", "set_variable arrived:yes")
    g.teleport("spyder_paper_town", (25, 10))
    print("Shift in mid-walk")
    play(g, "b", "tap", "pathfind player,25,14", "set_variable arrived:yes")

elif part == "events":
    # The campaign events that walk the player without a lock, each with keys up, tapped and held.
    # "Cannot Affort" is left out: it never starts, and "Afford Pay" with too little money crashes.
    CASES = [
        ("Afford Pay", "spyder_cotton_artshop", (2, 9), "paygallery:yes", 500),
        ("No Pay", "spyder_cotton_artshop", (2, 9), "paygallery:no", 500),
        ("Devices, explain", "spyder_cotton_scoop", (2, 4), "heardcapture:no", 500),
        ("Reject Teleport to Dragon's Cave", "spyder_cotton_tunnel", (3, 15), None, 500),
        ("Spot Enforcer", "spyder_omnichannel1", (2, 11), None, 500),
    ]
    if len(sys.argv) > 2:
        CASES = [case for case in CASES if sys.argv[2] in case[0]]
    g = Game(**PLAIN)
    for name, map_name, tile, start, money in CASES:
        for how in ("none", "tap up", "tap left", "hold up", "hold down", "hold left", "hold right"):
            g.set_variables({"paygallery": None, "heardcapture": None})
            g.action("set_money", "player", money)
            g.teleport("spyder_paper_town", (20, 13))
            g.teleport(map_name, tile)
            g.read_dialogs()
            manager = g.client.map_manager
            manager.set_events([e for e in manager.events if e.name != "Encounters"])
            log = len(g.event_log)
            kind, _, key = how.partition(" ")
            if start:
                g.set_variables(dict([start.split(":")]))
            else:
                g.key("down", True)
                g.step(8)
                g.key("down", False)
            path, released = [g.tile], None
            if kind == "hold" and start:
                g.key(key, True)
            for frame in range(1500):
                g.step()
                if g.tile != path[-1]:
                    path.append(g.tile)
                    if kind == "hold" and len(path) == 2 and not start:
                        g.key(key, True)
                    if kind == "tap" and len(path) == 2 + (start is None):
                        g.key(key, True)
                        released = g.frame + 6
                if g.frame == released:
                    g.key(key, False)
                if g.dialog() is not None and g.client.current_state.name == "DialogState" and frame % 20 == 0:
                    g.finish_text()
                    g.next_page()
                if frame == 900:
                    held = g.tile, list(g.busy_events())
                    if kind == "hold":
                        g.key(key, False)
            g.key(key, False) if key else None
            g.step(30)
            started = [e["name"] for e in g.event_log[log:] if not e["name"].startswith(("Create", "Play", "Env"))]
            print(name, "|", how, "|", path[:12], len(path), "| after 15 s", held, "| end", g.map, g.tile, g.player.facing.value, "busy", g.busy_events(), "| money", g.player.money_controller.money_manager.get_money(), {k: g.variables().get(k) for k in ("paygallery", "heardcapture")}, "npcs", [n["slug"] for n in g.npcs() if "enforcer" in n["slug"]], started[:8], flush=True)



def seen_from(g, tile, rests, key, event=None):
    """Rest on a tile, hold a key that points another way, and tell what the events and the player do."""
    g.teleport(g.map, tile, rests)
    g.wait_free()
    g.step(5)
    here = g.map
    g.key(key, True)
    for frame in range(1, 25):
        g.step()
        started = g.map != here or g.dialog() is not None or not g.is_free() or event in g.busy_events()
        if started:
            break
    at = (frame, g.tile, g.player.facing.value) if started else None
    g.step(40)
    g.key(key, False)
    g.wait_until(lambda: not g.session.world.transition_manager.in_transition, "the fade")
    print(here, tile, f"rests {rests}, holds {key}: event at (frame, tile, facing)", at, "ends", g.map, g.tile)


if part == "turn":
    g = Game(**PLAIN)
    for key, rests in {"up": "left", "right": "up", "down": "right", "left": "down"}.items():
        # The second event takes no control, so the player walks on from the tile.
        for name, action in ((f"locks {key}", "lock_controls"), (f"waits {key}", "wait 1")):
            flag = name.replace(" ", "_")
            add(g, name, [f"is char_facing player,{key}", f"not variable_set {flag}:yes"], [f"set_variable {flag}:yes", action])
            other = flag.replace("locks", "waits") if "locks" in name else flag.replace("waits", "locks")
            g.set_variables({flag: None, other: "yes"})
            seen_from(g, (25, 9), rests, key, name)
            if action == "lock_controls":
                g.action("unlock_controls")
            g.step(80)

if part == "doors":
    SCENES = {"spokencottonhacker": "yes", "visitedcottoncafe": "yes", "spokenmomcotton": "yes"}
    TILES = {
        "town": ("spyder_cotton_town", ((30, 34), "right"), ((20, 26), "right"), ((16, 16), "left")),
        "flower": ("spyder_flower_city", ((19, 9), "right"), ((10, 27), "left")),
        "artshop": ("spyder_cotton_artshop", ((2, 9), "right"), ((1, 9), "down")),
        "museum": ("spyder_leather_museum", ((1, 9), "down"), ((2, 9), "right")),
    }
    start, *tiles = TILES[sys.argv[2]]
    tile, rests = tiles[int(sys.argv[3])]
    g = Game(map=start, tile=tile, facing=rests, money=500, variables=SCENES)
    seen_from(g, tile, rests, "up")

print("errors", len(g.errors), sorted(set(g.errors))[:6])
