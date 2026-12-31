import { Scene, TintModes } from "phaser";
import { pauseMusic, playSound, resumeMusic } from "../audio";
import { MONSTERS } from "../data/monsters";
import { debugBridge, type DebugStateProvider } from "../debug";
import { fill, t } from "../i18n";
import type { Monster } from "../model/Monster";
import { statsAt, traitsAfterEvolution, type StatName } from "../model/traits";
import { SCREEN_H, SCREEN_W } from "../screen";
import { ignoreKeysUntilDrawn, onMenuKey, type MenuKey } from "../ui/keys";
import { addLine, askYesNo, preloadPopupArt, showMessage } from "../ui/popup";
import { announceScreen } from "../ui/screens";

export interface EvolutionSceneData {
  monster: Monster;
  species: string;
  /** Called at the answer, before the pictures change. */
  onAnswer: (isYes: boolean) => void;
}

const STATS: [StatName, string][] = [
  ["armor", "ARMOUR"],
  ["dodge", "DODGE"],
  ["maxHp", "HP"],
  ["melee", "MELEE"],
  ["ranged", "RANGED"],
  ["speed", "SPEED"],
];
const PAPER = 0xf8f8f8;
const WHITE = 0xffffff;
const TITLE_Y = 10;
/** In two columns, above the window with NO and YES. */
const STATS_Y = 24;
const STATS_X = [68, 188];

/** Seconds at which the parts of the change end. baseline/ui/evolution */
const STAND_END = 1;
const WHITEN_END = 3;
const FLICKER_END = 6;
const END = 8;
const FLICKER = 0.25;

type Mode = "question" | "changing" | "message";

/** Asks if a monster may evolve, and shows how it does. NO comes first, so mashed keys change nothing. */
export class EvolutionScene extends Scene implements DebugStateProvider {
  private evolution!: EvolutionSceneData;
  /** The kind and the name before the change. */
  private old = { slug: "", name: "" };
  private mode: Mode = "question";
  private seconds = 0;
  private before!: ReturnType<EvolutionScene["addMonster"]>;
  private after!: ReturnType<EvolutionScene["addMonster"]>;
  private onKey: (key: MenuKey) => void = () => {};
  private stopKeys = () => {};

  constructor() {
    super("EvolutionScene");
  }

  preload() {
    preloadPopupArt(this);
  }

  create(evolution: EvolutionSceneData) {
    announceScreen(this);
    this.evolution = evolution;
    this.old = { slug: evolution.monster.slug, name: MONSTERS[evolution.monster.slug].name };
    this.mode = "question";
    this.seconds = 0;
    this.stopKeys = onMenuKey(this, (key) => this.onKey(key));
    this.ask();
  }

  private ask(): void {
    const { monster, species, onAnswer } = this.evolution;
    const back = this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, PAPER).setOrigin(0);
    const names = {
      name: monster.name.toUpperCase(),
      evolve: MONSTERS[species].name.toUpperCase(),
    };
    const traits = traitsAfterEvolution(monster.traits, species);
    const now = statsAt(species, monster.level, traits, monster.raised);
    const stats = STATS.map(([stat, label]) => {
      const change = now[stat] - monster[stat];
      return `${label}: ${monster[stat]} > ${now[stat]} (${change > 0 ? "+" : ""}${change})`;
    });
    const lines = [
      addLine(this, SCREEN_W / 2, TITLE_Y, fill("evolution_confirmation", names)),
      ...stats.map((text, i) =>
        addLine(this, STATS_X[i % 2], STATS_Y + 9 * Math.floor(i / 2), text),
      ),
    ];
    for (const line of lines) line.setOrigin(0.5, 0);
    const question = t("allow_evolution");
    debugBridge.emit("dialog_opened", { text: question });
    const answer = (isYes: boolean) => {
      onAnswer(isYes);
      if (!isYes) return this.close();
      for (const child of [back, ...lines]) child.destroy();
      this.start();
    };
    this.onKey = askYesNo(this, question, answer);
  }

  private start(): void {
    this.add.rectangle(0, 0, SCREEN_W, SCREEN_H, 0).setOrigin(0);
    this.before = this.addMonster(this.old.slug);
    this.after = this.addMonster(this.evolution.species);
    this.mode = "changing";
    pauseMusic();
    ignoreKeysUntilDrawn(this);
    this.onKey = (key) => {
      if (key === "confirm" || key === "back") this.seconds = END;
    };
    this.drawChange();
  }

  /** A picture, and its white shape in front of it. */
  private addMonster(slug: string) {
    const add = () => this.add.image(SCREEN_W / 2, SCREEN_H / 2, `${slug}-battle`, 0);
    return { picture: add(), shape: add().setTint(WHITE).setTintMode(TintModes.FILL).setAlpha(0) };
  }

  update(_time: number, delta: number) {
    if (this.mode !== "changing") return;
    this.seconds += delta / 1000;
    this.drawChange();
    if (this.seconds >= END) this.finish();
  }

  private drawChange(): void {
    const { before, after, seconds } = this;
    const isFlickering = seconds >= WHITEN_END && seconds < FLICKER_END;
    const isNewShown =
      seconds >= FLICKER_END ||
      (isFlickering && Math.floor((seconds - WHITEN_END) / FLICKER) % 2 === 1);
    const whiteness = (seconds - STAND_END) / (WHITEN_END - STAND_END);
    const share = (value: number) => Math.min(1, Math.max(0, value));
    before.picture.setVisible(!isNewShown);
    before.shape.setAlpha(isNewShown ? 0 : share(whiteness));
    after.picture.setVisible(isNewShown);
    // As upstream, the new one has its colours while they flicker, then comes out of the white.
    after.shape.setAlpha(isFlickering ? 0 : isNewShown ? share((END - seconds) / 2) : 0);
  }

  private finish(): void {
    this.mode = "message";
    playSound("sound_confirm");
    const text = fill("evolution_ended", {
      name: this.old.name,
      evolve: MONSTERS[this.evolution.species].name,
    });
    debugBridge.emit("dialog_opened", { text });
    this.onKey = showMessage(this, text, () => {
      resumeMusic();
      this.close();
    });
  }

  private close(): void {
    this.stopKeys();
    this.scene.stop();
  }

  getDebugState(): Record<string, unknown> {
    return { evolution: { mode: this.mode, seconds: this.seconds } };
  }
}
