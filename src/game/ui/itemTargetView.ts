import type { Scene } from "phaser";
import type { Monster } from "../model/Monster";
import { PartyView } from "./partyView";

export { loadPartyView as loadItemTargetView } from "./partyView";

const DEPTH = 40;

/** The monster screen that asks who gets the item. The cursor skips those it cannot help. */
export class ItemTargetView {
  /** Index in the party. */
  selected: number;
  private view: PartyView;

  constructor(
    scene: Scene,
    private party: Monster[],
    private canSelect: (monster: Monster) => boolean,
  ) {
    this.view = new PartyView(scene, party);
    this.view.content.setDepth(DEPTH);
    this.selected = party.findIndex(canSelect);
    this.view.draw(this.selected);
  }

  /** False if there is nobody else to move to. */
  move(step: 1 | -1): boolean {
    const count = this.party.length;
    const previous = this.selected;
    do {
      this.selected = (this.selected + step + count) % count;
    } while (!this.canSelect(this.party[this.selected]));
    this.view.draw(this.selected);
    return this.selected !== previous;
  }

  /** False if the item cannot help that monster. */
  select(index: number): boolean {
    const monster = this.party[index];
    if (!monster || !this.canSelect(monster)) return false;
    this.selected = index;
    this.view.draw(this.selected);
    return true;
  }

  destroy(): void {
    this.view.content.destroy();
  }
}
