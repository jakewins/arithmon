import { Scene, TintModes } from "phaser";
import { pauseMusic, playSound, resumeMusic } from "../audio";
import { MONSTERS } from "../data/monsters";
import type { DebugStateProvider } from "../debug";
import { fill } from "../i18n";
import type { Monster } from "../model/Monster";
import { canRelease } from "../model/party";
import { SCREEN_H, SCREEN_W } from "../screen";
import { session } from "../session";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { askYesNo, preloadPopupArt, showMessage } from "../ui/popup";
import { announceScreen } from "../ui/screens";

export interface TradeSceneData {
  sent: Monster;
  /** The kind of monster that the player gets. */
  received: string;
  /** Called at the YES, before the pictures change. */
  onTrade: () => void;
}

const LEFT = SCREEN_W / 4;
const MIDDLE = SCREEN_W / 2;
const RIGHT = (SCREEN_W * 3) / 4;
const WHITE = 0xffffff;

/** Seconds at which the parts of the change end. baseline/mechanic/trading */
const STAND_END = 1;
const WHITEN_END = 3;
const FLICKER_END = 6;
const END = 8;
const FLICKER = 0.25;

type Mode = "question" | "refused" | "changing" | "message";

/**
 * Asks if the player really wants to trade, and shows how one monster turns into the other. Upstream does not ask.
 * NO comes first, so keys that a child mashes trade nothing.
 */
export class TradeScene extends Scene implements DebugStateProvider {
  private trade!: TradeSceneData;
  private mode: Mode = "question";
  private seconds = 0;
  private sent!: ReturnType<TradeScene["addMonster"]>;
  private received!: ReturnType<TradeScene["addMonster"]>;
  private onKey: (key: MenuKey) => void = () => {};
  private stopKeys = () => {};

  constructor() {
    super("TradeScene");
  }

  preload() {
    preloadPopupArt(this);
  }

  create(trade: TradeSceneData) {
    announceScreen(this);
    this.trade = trade;
    this.seconds = 0;
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0).setOrigin(0);
    this.sent = this.addMonster(trade.sent.slug, LEFT);
    this.received = this.addMonster(trade.received, RIGHT);
    this.stopKeys = onMenuKey(this, (key) => this.onKey(key));
    this.ask();
  }

  /** A picture, and its white shape in front of it. */
  private addMonster(slug: string, x: number) {
    const add = () => this.add.image(x, SCREEN_H / 2, `${slug}-battle`, 0);
    return { picture: add(), shape: add().setTint(WHITE).setTintMode(TintModes.FILL).setAlpha(0) };
  }

  private ask(): void {
    const { sent, received } = this.trade;
    const name = sent.name.toUpperCase();
    if (!canRelease(session.player.monsters, sent)) {
      this.mode = "refused";
      const text = `${name} is your only monster that can fight. You need one more to trade.`;
      this.onKey = showMessage(this, text, () => this.close());
      return;
    }
    this.mode = "question";
    const question = `Trade ${name}, level ${sent.level}, for ${MONSTERS[received].name.toUpperCase()}?`;
    this.onKey = askYesNo(this, question, (isYes) => (isYes ? this.start() : this.close()));
  }

  private start(): void {
    this.trade.onTrade();
    this.mode = "changing";
    pauseMusic();
    this.onKey = (key) => {
      if (key === "confirm" || key === "back") this.seconds = END;
    };
    this.drawChange();
  }

  update(_time: number, delta: number) {
    if (this.mode !== "changing") return;
    this.seconds += delta / 1000;
    this.drawChange();
    if (this.seconds >= END) this.finish();
  }

  private drawChange(): void {
    const { sent, received, seconds } = this;
    for (const image of [sent.picture, sent.shape])
      image.setX(seconds < WHITEN_END ? MIDDLE : LEFT);
    if (seconds < FLICKER_END) {
      const isFlickering = seconds >= WHITEN_END;
      const isSentTurn = Math.floor((seconds - WHITEN_END) / FLICKER) % 2 === 0;
      const whiteness = (seconds - STAND_END) / (WHITEN_END - STAND_END);
      sent.picture.setVisible(!isFlickering);
      sent.shape.setAlpha(isFlickering ? Number(isSentTurn) : Math.max(0, whiteness));
      received.picture.setVisible(false);
      received.shape.setAlpha(isFlickering && !isSentTurn ? 1 : 0);
    } else {
      sent.picture.setVisible(false);
      sent.shape.setAlpha(0);
      received.picture.setVisible(true);
      received.shape.setAlpha(Math.max(0, (END - seconds) / (END - FLICKER_END)));
    }
  }

  private finish(): void {
    this.mode = "message";
    playSound("sound_confirm");
    const names = {
      sent: MONSTERS[this.trade.sent.slug].name,
      received: MONSTERS[this.trade.received].name,
    };
    this.onKey = showMessage(this, fill("trade_completed", names), () => {
      resumeMusic();
      this.close();
    });
  }

  private close(): void {
    this.stopKeys();
    this.scene.stop();
  }

  getDebugState(): Record<string, unknown> {
    return { trade: { mode: this.mode, seconds: this.seconds } };
  }
}
