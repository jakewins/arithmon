import type { Scene } from "phaser";
import { playSound } from "../audio";
import type { Monster } from "../model/Monster";
import { ItemTargetView } from "./itemTargetView";
import type { MenuKey } from "./keys";
import { FirstLook, MOVE_SOUND } from "./pcScreens";
import type { View } from "./views";

/** The party, as the bag shows it. The cursor skips a monster that must stay. */
export class PartyList implements View {
  /** Index in the party. */
  result?: number | "back";
  private firstLook = new FirstLook();
  private view: ItemTargetView;

  constructor(scene: Scene, party: Monster[], canLeave: (monster: Monster) => boolean) {
    this.view = new ItemTargetView(scene, party, canLeave);
  }

  update(): void {
    this.firstLook.update();
  }

  press(key: MenuKey): void {
    if (!this.firstLook.isOver) return;
    if (key === "confirm") this.result ??= this.view.selected;
    else if (key === "back") this.result ??= "back";
    else if (key === "up" || key === "down") {
      if (this.view.move(key === "up" ? -1 : 1)) playSound(MOVE_SOUND);
    }
  }

  destroy(): void {
    this.view.destroy();
  }
}
