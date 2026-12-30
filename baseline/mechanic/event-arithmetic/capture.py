"""Run every line of the campaign that does arithmetic or handles money on upstream's own code. Writes cases.json.

Each different line runs once for each start: a value of each variable that it names, and a sum of money.
"""

import json
import re
from itertools import product
from pathlib import Path

from driver import UPSTREAM, Game

NAMES = "variable_math|copy_variable|format_variable|modify_money|money_is"
LINE = re.compile(rf"((?:is |not )?(?:{NAMES}) [^\"\n]+)")
# As the campaign sets them: text from set_variable, numbers from the other actions. None is not set.
VALUES = {
    "party_lost_hp": [None, 0, 27, 100],
    "cathedral_share": [None, "0.5", 0.5],
    "cathedral_interest": [None, "0.1", 0.1],
    "cathedral_share_full": [None, 0.5, 50.0],
    "cathedral_interest_full": [None, 0.1, 10.0],
    "scoop_price": [None, 250.0, 400],
    "info_level": [None, "5", 8],
    "scoop_coeff": [None, "50"],
    "chad_points": [None, "0", 3, 4.0],
    "brad_points": [None, "0", 3, 4.0],
}


def campaign_lines() -> dict[str, list[str]]:
    lines: dict[str, set[str]] = {}
    maps = UPSTREAM / "mods/tuxemon/maps"
    for path in sorted([*maps.glob("spyder*.yaml"), *maps.glob("spyder*.tmx")]):
        for line in LINE.findall(path.read_text()):
            lines.setdefault(line.strip(), set()).add(path.name)
    return {line: sorted(files) for line, files in sorted(lines.items())}


def purses(line: str) -> list[int]:
    """Around the number of the line, and nothing at all."""
    number = re.search(r"\d+$", line)
    if not re.search("money", line):
        return [500]
    if not number:
        return [0, 26, 27, 28, 100, 500]
    return sorted({0, int(number[0]) - 1, int(number[0]), int(number[0]) + 1, 5000})


g = Game(map="spyder_paper_town", tile=(25, 9))
from tuxemon.db import BoundingBox  # noqa: E402
from tuxemon.event.eventparser import EventParser  # noqa: E402

wallet = g.player.money_controller.money_manager
cases = []
for line, files in campaign_lines().items():
    names = [name for name in VALUES if name in re.split(r"[ ,]", line)]
    for money, values in product(purses(line), product(*(VALUES[name] for name in names))):
        before = {name: value for name, value in zip(names, values) if value is not None}
        for name in VALUES:
            g.player.game_variables.remove(name)
        for name, value in before.items():
            g.player.game_variables.set(name, value)
        wallet.money = money
        case = {"line": line, "money": money, "before": before}
        try:
            if "money_is" in line:
                box = BoundingBox(x=0, y=0, width=1, height=1)
                event = EventParser().create_event_object({"conditions": [line], "actions": []}, "probe", box)
                case["holds"] = g._conditions_hold(event)
            else:
                action, params = line.split(" ", 1)
                g.action(action, *params.split(","))
                case["left"] = wallet.get_money()
                case["after"] = {n: v for n in VALUES if (v := g.variables().get(n)) is not None}
        except Exception as error:  # Upstream's game ends here.
            case["error"] = f"{type(error).__name__}: {error}"
        cases.append(case)

out = Path(__file__).with_name("cases.json")
out.write_text("[\n" + ",\n".join(json.dumps(case) for case in cases) + "\n]\n")
for line, files in campaign_lines().items():
    mine = [case for case in cases if case["line"] == line]
    print(line, files, f"{len(mine)} starts, {sum('error' in case for case in mine)} errors")
