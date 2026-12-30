import { Scene } from "phaser";
import type { DebugStateProvider } from "../debug";
import { MONSTERS } from "../data/monsters";
import { fill, t } from "../i18n";
import type { Monster } from "../model/Monster";
import { countKnown } from "../model/tuxepedia";
import { session } from "../session";
import { roundHalfToEven } from "../units";
import { onMenuKey } from "../ui/keys";
import { addArrow, addLine, preloadPopupArt } from "../ui/popup";
import { announceScreen } from "../ui/screens";
import { addText, BODY, SMALL } from "../ui/textStyle";

// The player's card and the page about the party, as upstream/tuxemon/states/character.py and party.py.
// baseline/ui/player-card. Playtime, distances and bond need numbers that the game does not have (STORY-0246).

const TABLE = 0xd0d0d8;
const CARD = 0xd0d0b8;
const EDGE = 0x5878c0;
const PICTURE_BACK = 0xc8c8d8;

const TEXT_X = 126;
const LINE_H = 11;
const PARTY_X = 26;

export class PlayerCardScene extends Scene implements DebugStateProvider {
  private isParty = false;
  private page?: Phaser.GameObjects.Container;

  constructor() {
    super("PlayerCardScene");
  }

  preload() {
    preloadPopupArt(this);
  }

  create() {
    announceScreen(this);
    this.isParty = false;
    this.page = undefined;
    this.draw();
    const stopKeys = onMenuKey(this, (key) => {
      if (key === "confirm" || key === "back") {
        stopKeys();
        this.scene.stop();
        this.scene.resume("PauseMenuScene");
      } else if (key === (this.isParty ? "left" : "right") && session.player.monsters.length > 0) {
        this.isParty = !this.isParty;
        this.draw();
      }
    });
  }

  private draw(): void {
    this.page?.destroy();
    const paper = this.add.graphics();
    paper.fillStyle(TABLE).fillRect(0, 0, 256, 144);
    // The card goes on behind the edge that the other page is on.
    const x = this.isParty ? -10 : 16;
    paper.fillStyle(CARD).fillRoundedRect(x, 5, 250, 134, 4);
    paper.lineStyle(1, EDGE).strokeRoundedRect(x + 0.5, 5.5, 249, 133, 4);
    this.page = this.add.container(0, 0, [paper]);
    this.page.add(this.isParty ? this.drawParty() : this.drawPlayer());
  }

  private drawPlayer(): Phaser.GameObjects.GameObject[] {
    const { name, money, template, monsters } = session.player;
    const { seen, caught, all } = countKnown(session.monsterRegistry);
    const known = seen + caught;
    const isEmpty = known === 0;
    const results = session.battleResults;
    const count = (outcome: string) => results.filter((r) => r.outcome === outcome).length;

    const lines = [
      `${t("wallet")}: $${money}`,
      fill("tuxepedia_data_seen", { param: isEmpty ? "-" : known, all: isEmpty ? "-" : all }),
      fill("tuxepedia_data_caught", { param: isEmpty ? "-" : caught, all: isEmpty ? "-" : all }),
    ];
    if (results.length > 0) {
      const [won, draw, lost] = [count("won"), count("draw"), count("lost")];
      lines.push(fill("player_battles", { tot: results.length, won, draw, lost }));
    }
    const percent = isEmpty ? "-" : ((100 * known) / all).toFixed(1);
    const title = addText(this, TEXT_X, 27, name.toUpperCase(), BODY);
    const objects = [
      this.add.rectangle(24, 14, 94, 94, PICTURE_BACK).setOrigin(0),
      // The large picture of the player is not ours to use, so this is the one from the map.
      this.add.image(71, 61, template, 1).setScale(2.5),
      addLine(this, TEXT_X, 16, fill("tuxepedia_progress", { value: percent }).replace("!", "")),
      title,
      this.add.rectangle(TEXT_X, 36, title.width, 1, 0x1a1a1a).setOrigin(0),
      ...lines.map((line, i) => addLine(this, TEXT_X, 45 + i * LINE_H, line)),
    ];
    if (monsters.length === 0) return objects;
    const party = addLine(this, 236, 126, t("menu_party")).setOrigin(1, 0);
    return [...objects, party, addArrow(this, 246, 129)];
  }

  private drawParty(): Phaser.GameObjects.GameObject[] {
    const party = session.player.monsters;
    const levels = party.map(({ level }) => level);
    const average = roundHalfToEven(levels.reduce((a, b) => a + b, 0) / levels.length);
    const lines = [
      ["menu_party_level_highest", Math.max(...levels)],
      ["menu_party_level_average", average],
      ["menu_party_level_lowest", Math.min(...levels)],
      ["menu_party_alignment", t(mostCommonType(party))],
    ];
    const player = addText(this, 20, 122, session.player.name, SMALL);
    return [
      addText(this, PARTY_X, 22, t("menu_party"), BODY),
      ...lines.map(([key, value], i) =>
        addLine(this, PARTY_X, 38 + i * LINE_H, `${t(String(key))}: ${value}`),
      ),
      player,
      addArrow(this, 10, 129).setFlipX(true),
    ];
  }

  getDebugState(): Record<string, unknown> {
    return { playerCard: { page: this.isParty ? "party" : "player" } };
  }
}

/** The first one that the party has, if several are equally common. */
function mostCommonType(party: Monster[]): string {
  const counts = new Map<string, number>();
  for (const type of party.flatMap(({ slug }) => MONSTERS[slug].types)) {
    counts.set(type, (counts.get(type) ?? 0) + 1);
  }
  const most = Math.max(...counts.values());
  return [...counts].find(([, count]) => count === most)![0];
}
