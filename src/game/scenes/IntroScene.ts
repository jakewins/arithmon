import { Scene } from "phaser";
import { playMusic } from "../audio";
import { debugBridge } from "../debug";
import { createGradientBlue } from "../event/actions/changeBgShared";
import { SCREEN_H, SCREEN_W } from "../screen";
import { onKeyPress } from "../ui/keys";
import { addText, BODY, TITLE, withColor } from "../ui/textStyle";

const NAME_Y = 16;

/**
 * The first screen, as upstream/tuxemon/states/intro_state.py: it waits for any key.
 * Upstream shows a moving park here. Nobody is named as its artist, so we do not use it.
 * Browsers allow no sound before a key press, so the tune starts with that key.
 */
export class IntroScene extends Scene {
  constructor() {
    super("IntroScene");
  }

  create() {
    playMusic("music_main_theme");
    createGradientBlue(this);
    this.add.image(0, 0, "gradient_blue").setOrigin(0);
    addName(this);
    addText(this, SCREEN_W / 2, SCREEN_H / 2, "Press Any Key", BODY).setOrigin(0.5, 0);

    debugBridge.setScene(this);
    debugBridge.emit("scene_started", { scene: "IntroScene" });
    const openTitle = () => {
      stopKeys();
      this.scene.start("TitleScene");
    };
    const stopKeys = onKeyPress(this, (event) => {
      if (!event.repeat) openTitle();
    });
    this.input.once("pointerdown", openTitle);
  }
}

export function addName(scene: Scene): Phaser.GameObjects.Text {
  const style = withColor(TITLE, "#1a1a1a");
  return addText(scene, SCREEN_W / 2, NAME_Y, "Arithmon", style).setOrigin(0.5, 0);
}
