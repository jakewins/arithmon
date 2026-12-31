import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { isSwimmable } from "../../world/collision";

/** `char_in player,surfable`: the player is on a water tile. The campaign asks for nothing else. */
class CharInCondition implements EventCondition {
  type = "char_in";

  constructor(private args: string[]) {}

  test({ collision, player: { tileX, tileY } }: EventContext): boolean {
    if (this.args[0] !== "player" || this.args[1] !== "surfable") return false;
    return !!collision && isSwimmable(collision, { x: tileX, y: tileY });
  }
}

registerCondition("char_in", (args) => new CharInCondition(args));
