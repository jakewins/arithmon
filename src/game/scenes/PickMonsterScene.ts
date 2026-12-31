import { Scene } from "phaser";
import { playSound } from "../audio";
import type { DebugStateProvider } from "../debug";
import type { Monster } from "../model/Monster";
import { session } from "../session";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { loadPartyView, PartyView } from "../ui/partyView";
import { announceScreen } from "../ui/screens";

export interface PickMonsterSceneData {
  /** The cursor skips the monsters for which this is false. It must be true for at least one. */
  canPick: (monster: Monster) => boolean;
  canGoBack: boolean;
  onPick: (monster: Monster) => void;
}

/** The party, to choose one monster for an event. baseline/ui/monster-picker */
export class PickMonsterScene extends Scene implements DebugStateProvider {
  private options!: PickMonsterSceneData;
  private selected = 0;
  private view!: PartyView;
  private stopKeys = () => {};

  constructor() {
    super("PickMonsterScene");
  }

  preload() {
    loadPartyView(this);
  }

  create(options: PickMonsterSceneData) {
    announceScreen(this);
    this.options = options;
    this.selected = session.player.monsters.findIndex(options.canPick);
    this.view = new PartyView(this, session.player.monsters);
    this.view.draw(this.selected);
    this.stopKeys = onMenuKey(this, (key) => this.press(key));
  }

  private press(key: MenuKey): void {
    if (key === "back") {
      if (this.options.canGoBack) this.close();
    } else if (key === "confirm") {
      playSound("sound_menu_select");
      this.options.onPick(session.player.monsters[this.selected]);
      this.close();
    } else {
      this.moveCursor(key === "up" || key === "left" ? -1 : 1);
    }
  }

  private moveCursor(step: number): void {
    const party = session.player.monsters;
    let next = this.selected;
    do next = (next + step + party.length) % party.length;
    while (!this.options.canPick(party[next]));
    if (next === this.selected) return;
    this.selected = next;
    playSound("sound_menu_select");
    this.view.draw(next);
  }

  private close(): void {
    this.stopKeys();
    this.scene.stop();
  }

  getDebugState(): Record<string, unknown> {
    const party = session.player.monsters;
    return {
      pickMonster: {
        slotIndex: this.selected,
        party: party.map((m) => m.slug),
        canPick: party.map(this.options.canPick),
      },
    };
  }
}
