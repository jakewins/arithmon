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
  /** From when confirm chooses, by the clock of the key events. */
  private confirmsFrom = 0;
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
    this.restConfirm();
    this.selected = options.party.findIndex(options.canPick);
    this.view = new PartyView(this, options.party);
    this.view.draw(this.selected);
    this.stopKeys = onMenuKey(this, (key, event) => this.press(key, event));
  }

  private press(key: MenuKey, event: KeyboardEvent): void {
    if (this.message) return this.message(key);
    if (key === "back") {
      if (this.options.canGoBack) this.close();
    } else if (key === "confirm") {
      if (event.timeStamp >= this.confirmsFrom) this.confirm();
      else this.restConfirm();
    } else {
      this.confirmsFrom = 0;
      this.moveCursor(key === "up" || key === "left" ? -1 : 1);
    }
  }

  /** Counts from the next picture: in slow frames the keys before it come late or not at all. */
  private restConfirm(): void {
    this.confirmsFrom = Infinity;
    this.game.events.once("postrender", () => (this.confirmsFrom = performance.now() + REST_MS));
  }

  private confirm(): void {
    playSound("sound_menu_select");
    const { party, refusal, onPick } = this.options;
    if (refusal) {
      this.message = showMessage(this, refusal, () => {
        this.message = null;
        this.restConfirm();
      });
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
