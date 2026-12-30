import { describe, expect, it } from "vitest";
import { clearPicture, showPicture, shownPicture } from "../game/event/actions/changeBgShared";

/** A scene that only knows how to draw the picture and to destroy its objects, as a restart does. */
function pictureScene() {
  const objects: { active: boolean }[] = [];
  const image = () => {
    const object = {
      active: true,
      setDepth: () => object,
      setScrollFactor: () => object,
      destroy: () => void (object.active = false),
    };
    objects.push(object);
    return object;
  };
  const scene = { add: { image }, textures: { exists: () => true } } as unknown as Phaser.Scene;
  return { scene, restart: () => objects.forEach((object) => (object.active = false)) };
}

describe("shownPicture", () => {
  it("gives the picture until it is cleared", () => {
    const { scene } = pictureScene();
    showPicture(scene, "gradient_blue");
    expect(shownPicture(scene)).toEqual({ background: "gradient_blue", picture: undefined });
    clearPicture(scene);
    expect(shownPicture(scene)).toBeUndefined();
  });

  it("forgets a picture that a restart of the scene destroyed", () => {
    const { scene, restart } = pictureScene();
    showPicture(scene, "gradient_blue");
    restart();
    expect(shownPicture(scene)).toBeUndefined();
  });
});
