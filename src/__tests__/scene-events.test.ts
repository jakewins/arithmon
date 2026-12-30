import { EventEmitter } from "node:events";
import type { Scene } from "phaser";
import { describe, expect, it } from "vitest";
import { onSceneEvent } from "../game/sceneEvents";

/** A scene that starts again and again, as OverworldScene does for each map. Phaser keeps `events`. */
function restartingScene(create: (scene: Scene) => void) {
  const events = new EventEmitter();
  const scene = { events } as unknown as Scene;
  create(scene);
  return {
    events,
    restart: () => {
      events.emit("shutdown");
      create(scene);
    },
  };
}

describe("onSceneEvent", () => {
  it.each([0, 1, 2, 6])("is heard once after %d restarts", (restarts) => {
    const texts: string[] = [];
    const { events, restart } = restartingScene((scene) =>
      onSceneEvent(scene, "resume", (text: string) => texts.push(text)),
    );
    for (let i = 0; i < restarts; i++) restart();

    events.emit("resume", "It worked!");

    expect(texts).toEqual(["It worked!"]);
    expect(events.listenerCount("resume")).toBe(1);
    expect(events.listenerCount("shutdown")).toBe(1);
  });

  it("can be stopped earlier and leaves nothing behind", () => {
    const { events } = restartingScene((scene) => onSceneEvent(scene, "resume", () => {})());
    expect(events.eventNames()).toEqual([]);
  });
});
