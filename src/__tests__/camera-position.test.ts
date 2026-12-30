import { expect, it, vi } from "vitest";
import "../game/event/engine";
import { createAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";

it("refuses a tile outside the map, and the camera stays with the player", () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const main = {
    stopFollow: vi.fn(),
    centerOn: vi.fn(),
  };
  const collision = { width: 40, height: 20 };
  const ctx = { scene: { cameras: { main } }, collision } as unknown as EventContext;
  const move = (...tile: string[]) => createAction("camera_position", tile).start(ctx);

  move("40", "5");
  move("5", "20");
  move("-1", "3");
  expect(main.stopFollow).not.toHaveBeenCalled();
  expect(log).toHaveBeenCalledTimes(3);

  move("39", "19");
  expect(main.centerOn).toHaveBeenCalledWith(39 * 16 + 8, 19 * 16 + 8);
  log.mockRestore();
});
