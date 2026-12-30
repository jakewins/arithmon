import { Scene } from "phaser";
import { playSound } from "../audio";
import { debugBridge, type DebugStateProvider } from "../debug";
import { fill } from "../i18n";
import { canRelease, sortParty, type PartyOrder } from "../model/party";
import { session } from "../session";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { loadPartyView, PartyView } from "../ui/partyView";
import { askYesNo, openChoices, preloadPopupArt, showMessage } from "../ui/popup";
import type { MonsterPagesData } from "./PartyMonsterScene";
import { announceScreen, openAbove } from "../ui/screens";

// The party, as upstream/tuxemon/states/monster_menu.py. baseline/ui/party has the places and the keys.

const BOB = { y: "-=6", duration: 1000, yoyo: true, repeat: -1 };

const ORDERS: { label: string; order: PartyOrder }[] = [
  { label: "LEVEL", order: "level" },
  { label: "HIT POINTS", order: "hp" },
  { label: "NAME", order: "name" },
  { label: "ID", order: "id" },
];

type Mode = "slots" | "menu" | "sort" | "move" | "question" | "message" | "page";

export class PartyScreen extends Scene implements DebugStateProvider {
  private mode: Mode = "slots";
  private selected = 0;
  private view!: PartyView;
  private bob?: Phaser.Tweens.Tween;
  private onKey: (key: MenuKey) => void = () => {};
  private stopKeys = () => {};

  constructor() {
    super("PartyScreen");
  }

  preload() {
    preloadPopupArt(this);
    loadPartyView(this);
  }

  create() {
    announceScreen(this);
    this.selected = 0;
    this.bob = undefined;
    this.view = new PartyView(this, session.player.monsters);
    this.goToSlots();
    this.listen();
  }

  private listen(): void {
    this.stopKeys = onMenuKey(this, (key) => this.onKey(key));
  }

  private setMode(mode: Mode, onKey: (key: MenuKey) => void): void {
    this.mode = mode;
    this.onKey = onKey;
  }

  private draw(): void {
    this.bob?.destroy();
    this.view.draw(this.selected);
    this.bob = this.tweens.add({ targets: this.view.picture, ...BOB });
  }

  // --- The slots ---

  private goToSlots(): void {
    this.draw();
    this.setMode("slots", (key) => {
      if (key === "confirm") {
        playSound("sound_menu_select");
        this.openMenu();
      } else if (key === "back") {
        this.close();
      } else {
        this.moveCursor(key);
      }
    });
  }

  /** False if there is nobody else to move to. */
  private moveCursor(key: MenuKey): boolean {
    const count = session.player.monsters.length;
    if (count < 2) return false;
    const step = key === "up" || key === "left" ? -1 : 1;
    this.selected = (this.selected + step + count) % count;
    playSound("sound_menu_select");
    this.draw();
    return true;
  }

  private close(): void {
    this.stopKeys();
    this.scene.stop();
    this.scene.resume("PauseMenuScene");
  }

  // --- The menu of a monster ---

  private openMenu(): void {
    const party = session.player.monsters;
    const entries = [
      { label: "INFO", run: () => this.openPage("PartyMonsterScene") },
      { label: "TECH", run: () => this.openPage("TechniquesScene") },
    ];
    if (party.length > 1) {
      entries.push({ label: "MOVE", run: () => this.startMove() });
      entries.push({ label: "SORT", run: () => this.openSort() });
      if (canRelease(party, party[this.selected])) {
        entries.push({ label: "RELEASE", run: () => this.askToRelease() });
      }
    }
    const menu = openChoices(
      this,
      entries.map(({ label }) => label),
      (index) => {
        menu.close();
        entries[index].run();
      },
      () => {
        menu.close();
        this.goToSlots();
      },
    );
    this.setMode("menu", menu.press);
  }

  /** Pages turn to other monsters, but the cursor stays where it was. */
  private openPage(key: "PartyMonsterScene" | "TechniquesScene"): void {
    this.setMode("page", () => {});
    this.stopKeys();
    const data = { monsters: session.player.monsters, index: this.selected };
    openAbove(this, key, data satisfies MonsterPagesData, () => {
      this.goToSlots();
      this.listen();
    });
  }

  /** The monster goes along with the cursor. Upstream keeps it in hand after cancel. Ours goes back. */
  private startMove(): void {
    const party = session.player.monsters;
    const before = [...party];
    const from = this.selected;
    this.draw();
    this.setMode("move", (key) => {
      if (key === "confirm") return this.goToSlots();
      if (key === "back") {
        party.splice(0, party.length, ...before);
        this.selected = from;
        return this.goToSlots();
      }
      const old = this.selected;
      const count = party.length;
      const next = (old + (key === "up" || key === "left" ? count - 1 : 1)) % count;
      [party[old], party[next]] = [party[next], party[old]];
      this.moveCursor(key);
    });
  }

  private openSort(): void {
    const menu = openChoices(
      this,
      ORDERS.map(({ label }) => label),
      (index) => {
        sortParty(session.player.monsters, ORDERS[index].order);
        this.draw();
      },
      () => {
        menu.close();
        this.openMenu();
      },
    );
    this.setMode("sort", menu.press);
  }

  private askToRelease(): void {
    const party = session.player.monsters;
    const monster = party[this.selected];
    const name = monster.name.toUpperCase();
    const release = (isYes: boolean) => {
      if (!isYes) return this.goToSlots();
      party.splice(party.indexOf(monster), 1);
      this.selected = Math.min(this.selected, party.length - 1);
      debugBridge.emit("party_release", { slug: monster.slug });
      this.draw();
      const text = fill("tuxemon_released", { name });
      this.setMode(
        "message",
        showMessage(this, text, () => this.goToSlots()),
      );
    };
    this.setMode("question", askYesNo(this, fill("release_confirmation", { name }), release));
  }

  getDebugState(): Record<string, unknown> {
    return {
      partyScreen: {
        mode: this.mode,
        slotIndex: this.selected,
        partyOrder: session.player.monsters.map((m) => m.slug),
      },
    };
  }
}
