import type { EventCondition, EventContext, EventDef } from "../types";
import { registerCondition } from "../registry";
import { canEnterWater } from "../../world/collision";
import { isOccupiedBy, restTile } from "../../world/walker";

/**
 * `char_facing_tile <character>[,surfable]`
 *
 * With `surfable` it asks about the water, wherever the event is. Not as upstream: true only if the player could
 * step in, or the question at the shore would lead nowhere.
 */
class CharFacingTileCondition implements EventCondition {
  type = "char_facing_tile";

  constructor(private args: string[]) {}

  test(ctx: EventContext, def: EventDef): boolean {
    if (this.args[1] === "surfable") {
      const { collision, player, npcs } = ctx;
      const isOccupied = isOccupiedBy([...npcs.values()]);
      return !!collision && canEnterWater(collision, restTile(player), player.facing, isOccupied);
    }
    if (def.x === undefined || def.y === undefined) return false;

    const { tileX, tileY, facing } = ctx.player;
    const w = def.width ?? 1;
    const h = def.height ?? 1;

    let facingX = tileX;
    let facingY = tileY;
    if (facing === "up") facingY -= 1;
    else if (facing === "down") facingY += 1;
    else if (facing === "left") facingX -= 1;
    else if (facing === "right") facingX += 1;

    return facingX >= def.x && facingX < def.x + w && facingY >= def.y && facingY < def.y + h;
  }
}

registerCondition("char_facing_tile", (args) => new CharFacingTileCondition(args));
