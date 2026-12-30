import type { EventAction, EventContext, Direction } from "../types";
import { registerAction } from "../registry";
import { getNpc, npcHasFacings } from "../../data/npcs";

const TILE_SIZE = 16;

const FACING_FRAMES: Record<Direction, number> = {
  down: 1,
  left: 4,
  right: 7,
  up: 10,
};

/**
 * Upstream's `create_npc` accepts an optional 4th argument that may be either
 * a facing direction (down/left/right/up) or a behavior keyword (wander, path,
 * none, etc.). Behaviors aren't implemented yet — we accept and ignore them so
 * the action doesn't crash and the NPC defaults to facing down.
 */
const KNOWN_DIRECTIONS = new Set<Direction>(["up", "down", "left", "right"]);

class CreateNpcAction implements EventAction {
  type = "create_npc";
  done = false;

  private slug: string;
  private tileX: number;
  private tileY: number;
  private facing: Direction;

  constructor(args: string[]) {
    this.slug = args[0];
    this.tileX = parseInt(args[1], 10);
    this.tileY = parseInt(args[2], 10);
    const fourth = args[3];
    if (fourth && KNOWN_DIRECTIONS.has(fourth as Direction)) {
      this.facing = fourth as Direction;
    } else {
      // Unknown/behavior keyword (e.g. "wander") — fall back to facing down.
      this.facing = "down";
    }
  }

  start(ctx: EventContext): void {
    const pixelX = this.tileX * TILE_SIZE + TILE_SIZE / 2;
    const npc = getNpc(this.slug);
    if (!npc) console.error(`create_npc: "${this.slug}" is not in the character registry`);
    // Phaser draws its own "missing" picture for a texture that it does not have.
    const texture = npc?.spritesheet ?? "__MISSING";

    const frame = npcHasFacings(this.slug) ? FACING_FRAMES[this.facing] : undefined;
    const sprite = ctx.scene.add.sprite(pixelX, this.tileY * TILE_SIZE, texture, frame);
    // As upstream (map/view.py, _position_surfaces): a picture starts at its tile's left edge, and
    // one taller than a tile starts half its height above the tile.
    sprite.setOrigin(TILE_SIZE / 2 / sprite.width, sprite.height > TILE_SIZE ? 0.5 : 0);
    sprite.setDepth(5);

    // Add a collision body so the player can't walk through the NPC
    let collisionBody: Phaser.GameObjects.Rectangle | undefined;
    if (ctx.collisionBodies) {
      const bodyY = this.tileY * TILE_SIZE + TILE_SIZE / 2;
      collisionBody = ctx.scene.add.rectangle(pixelX, bodyY, TILE_SIZE, TILE_SIZE);
      collisionBody.setVisible(false);
      ctx.collisionBodies.add(collisionBody);
    }

    ctx.npcs.set(this.slug, {
      slug: this.slug,
      tileX: this.tileX,
      tileY: this.tileY,
      facing: this.facing,
      sprite,
      collisionBody,
    });

    this.done = true;
  }

  update(): void {
    // single-frame
  }

  cleanup(): void {
    // NPC persists after action completes
  }
}

registerAction("create_npc", (args) => new CreateNpcAction(args));
