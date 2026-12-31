import { Scene } from "phaser";
import { playSound } from "../audio";
import type { DebugStateProvider } from "../debug";
import type { Monster } from "../model/Monster";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { loadPartyView, PartyView } from "../ui/partyView";
import { preloadPopupArt, showMessage } from "../ui/popup";
import { announceScreen } from "../ui/screens";

export interface PickMonsterSceneData {
  party: Monster[];
  /** The cursor skips the monsters for which this is false. It must be true for at least one. */
  canPick: (monster: Monster) => boolean;
  /** Confirm only shows this text. */
  refusal?: string | null;
  canGoBack: boolean;
  onPick: (monster: Monster) => void;
}

/** Confirm must rest so long before it chooses, so mashing it does not pick a monster by accident. */
const REST_MS = 400;

/** The party, to choose one monster for an event or a battle. baseline/ui/monster-picker */
export class PickMonsterScene extends Scene implements DebugStateProvider {
  private options!: PickMonsterSceneData;
  private selected = 0;
  private view!: PartyView;
  private confirmedAt = 0;
  /** Gets the keys while a text is open. */
  private message: ((key: MenuKey) => void) | null = null;
  private stopKeys = () => {};

  constructor() {
    super("PickMonsterScene");
  }

  preload() {
    loadPartyView(this);
    preloadPopupArt(this);
  }

  create(options: PickMonsterSceneData) {
    announceScreen(this);
    this.options = options;
    this.message = null;
    this.confirmedAt = performance.now();
    this.selected = options.party.findIndex(options.canPick);
    this.view = new PartyView(this, options.party);
    this.view.draw(this.selected);
    this.stopKeys = onMenuKey(this, (key) => this.press(key));
  }

  private press(key: MenuKey): void {
    if (this.message) return this.message(key);
    if (key === "back") {
      if (this.options.canGoBack) this.close();
    } else if (key === "confirm") {
      this.confirm();
    } else {
      this.confirmedAt = 0;
      this.moveCursor(key === "up" || key === "left" ? -1 : 1);
    }
  }

  private confirm(): void {
    const now = performance.now();
    const isMashed = now - this.confirmedAt < REST_MS;
    this.confirmedAt = now;
    if (isMashed) return;
    playSound("sound_menu_select");
    const { party, refusal, onPick } = this.options;
    if (refusal) {
      this.message = showMessage(this, refusal, () => (this.message = null));
      return;
    }
    onPick(party[this.selected]);
    this.close();
  }

  private moveCursor(step: number): void {
    const { party } = this.options;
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
    const { party } = this.options;
    return {
      pickMonster: {
        slotIndex: this.selected,
        party: party.map((m) => m.slug),
        canPick: party.map(this.options.canPick),
      },
    };
  }
}
