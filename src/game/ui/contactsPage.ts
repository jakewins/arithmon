import type { Scene } from "phaser";
import { playSound } from "../audio";
import { MAX_STRENGTH, type Contact } from "../contacts";
import { t } from "../i18n";
import { SCREEN_W } from "../screen";
import type { ArrowKey } from "./keys";
import { HEADING_LETTER, MOVE_SOUND, PcScreen, SCREEN, SMALL_LETTER } from "./pcScreens";

const MIDDLE_Y = 77;
const CONTACT_H = 23;
/** From the top of a name to the two lines below it. */
const LINES = [7, 13];

/** The contacts app: a name and two lines for each. More than six do not fit. From baseline/ui/phone-contacts. */
export class ContactsPage extends PcScreen {
  /** Index of the contact to call. */
  result?: number | "back";
  private selected = 0;

  constructor(
    scene: Scene,
    private contacts: Contact[],
  ) {
    super(scene);
  }

  protected finish(key: "confirm" | "back"): void {
    if (key === "back") this.result ??= "back";
    else if (this.contacts.length > 0) this.result ??= this.selected;
  }

  protected move(arrow: ArrowKey): void {
    const count = this.contacts.length;
    if (arrow === "left" || arrow === "right" || count < 2) return;
    this.selected = (this.selected + (arrow === "up" ? count - 1 : 1)) % count;
    playSound(MOVE_SOUND);
  }

  protected paint(): void {
    this.canvas.paint(`${this.selected}`, (zoom) => this.draw(zoom));
  }

  private draw(zoom: number): void {
    this.background(SCREEN, zoom);
    this.text(t("app_contacts"), 1, 1, HEADING_LETTER, zoom);
    const middle = SCREEN_W / 2;
    for (const [i, { slug, relation, strength }] of this.contacts.entries()) {
      const top = MIDDLE_Y + (i - this.contacts.length / 2) * CONTACT_H;
      const name = t(slug);
      this.centered(name, middle, top, SMALL_LETTER, zoom);
      const lines = [
        `${t("relation_relationship")}: ${t(`relation_${relation}`)}`,
        `${t("relation_strength")}: ${strength}/${MAX_STRENGTH}`,
      ];
      for (const [row, line] of lines.entries()) {
        this.centered(line, middle, top + LINES[row], SMALL_LETTER, zoom);
      }
      if (i === this.selected) this.frame(name.length * SMALL_LETTER, middle, top, zoom);
    }
  }
}
