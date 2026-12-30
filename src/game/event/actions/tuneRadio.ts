import type { RadioSceneData } from "../../scenes/RadioScene";
import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";

/** Opens the radio and waits until the player leaves it. Format: player,frequency */
class TuneRadioAction implements EventAction {
  type = "tune_radio";
  screen = "NuPhoneRadioTuner";
  done = false;

  constructor(private args: string[]) {}

  start({ scene }: EventContext): void {
    const data: RadioSceneData = { frequency: Number(this.args[1]) };
    scene.scene.launch("RadioScene", data);
    scene.scene.get("RadioScene").events.once("shutdown", () => (this.done = true));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("tune_radio", (args) => new TuneRadioAction(args));
