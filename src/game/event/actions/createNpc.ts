import type { EventAction, EventContext, Direction, NpcState } from "../types";
import { registerAction } from "../registry";
import { getNpc, npcHasFacings } from "../../data/npcs";
import { ART_WAIT, createWalkAnims, hasCharacterArt, loadCharacterArt } from "../characterArt";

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

/** Phaser's own "missing" picture. */
const NO_PICTURE = "__MISSING";

/** Draws the character as it is now: it may have turned or moved since it was created. */
function showNpc(scene: Phaser.Scene, npc: NpcState): void {
  const { sprite } = npc;
  const sheet = hasCharacterArt(scene, npc.slug) ? getNpc(npc.slug)!.spritesheet : NO_PICTURE;
  if (sheet !== NO_PICTURE && npcHasFacings(npc.slug)) {
    createWalkAnims(scene, `npc-walk-${sheet}`, sheet);
    sprite.setTexture(sheet, FACING_FRAMES[npc.facing]);
  } else {
    sprite.setTexture(sheet);
  }
  // As upstream (map/view.py, _position_surfaces): a picture starts at its tile's left edge, and
  // one taller than a tile starts half its height above the tile.
  sprite.setOrigin(TILE_SIZE / 2 / sprite.width, sprite.height > TILE_SIZE ? 0.5 : 0);
  sprite.setVisible(true);
}

class CreateNpcAction implements EventAction {
  type = "create_npc";
  done = false;

  private slug: string;
  private tileX: number;
  private tileY: number;
  private facing: Direction;
  private waited = 0;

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
    if (ctx.npcs.has(this.slug)) {
      this.done = true;
      return;
    }
    const pixelX = this.tileX * TILE_SIZE + TILE_SIZE / 2;
    const sprite = ctx.scene.add.sprite(pixelX, this.tileY * TILE_SIZE, NO_PICTURE);
    sprite.setDepth(5).setVisible(false);

    // Add a collision body so the player can't walk through the NPC
    let collisionBody: Phaser.GameObjects.Rectangle | undefined;
    if (ctx.collisionBodies) {
      const bodyY = this.tileY * TILE_SIZE + TILE_SIZE / 2;
      collisionBody = ctx.scene.add.rectangle(pixelX, bodyY, TILE_SIZE, TILE_SIZE);
      collisionBody.setVisible(false);
      ctx.collisionBodies.add(collisionBody);
    }

    const npc: NpcState = {
      slug: this.slug,
      tileX: this.tileX,
      tileY: this.tileY,
      facing: this.facing,
      sprite,
      collisionBody,
    };
    // The character is on its tile from here on, also while its picture loads.
    ctx.npcs.set(this.slug, npc);

    if (hasCharacterArt(ctx.scene, this.slug)) {
      showNpc(ctx.scene, npc);
      this.done = true;
      return;
    }
    void loadCharacterArt(ctx.scene, this.slug).then((loaded) => {
      if (!loaded) {
        const why = getNpc(this.slug)
          ? "its picture did not load"
          : "not in the character registry";
        console.error(`create_npc: "${this.slug}": ${why}`);
      }
      if (ctx.npcs.get(this.slug) === npc) showNpc(ctx.scene, npc);
      this.done = true;
    });
  }

  update(_ctx: EventContext, dt: number): void {
    this.waited += dt;
    if (this.waited >= ART_WAIT) this.done = true;
  }

  cleanup(): void {
    // NPC persists after action completes
  }
}

registerAction("create_npc", (args) => new CreateNpcAction(args));
