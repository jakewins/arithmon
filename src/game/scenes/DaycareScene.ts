import type { DebugStateProvider } from "../debug";
import { t } from "../i18n";
import { DAYCARE, DAYCARE_LIMIT, isTooYoung } from "../model/daycare";
import { createKennel, SHELTER, storeMonster } from "../model/kennels";
import { PARTY_LIMIT, type Monster } from "../model/Monster";
import { canRelease } from "../model/party";
import { isInfected } from "../model/plague";
import { session } from "../session";
import { DaycarePage } from "../ui/daycarePage";
import { loadItemTargetView } from "../ui/itemTargetView";
import { PartyList } from "../ui/partyList";
import { ViewScene } from "../ui/views";

const LEAVE = "Leave Tuxemon";
const TAKE_BACK = "Take back";

/** Granny Piper keeps up to two monsters, which grow while the player walks. The world is behind it. */
export class DaycareScene extends ViewScene implements DebugStateProvider {
  constructor() {
    super("DaycareScene");
  }

  preload() {
    loadItemTargetView(this);
  }

  create() {
    createKennel(session.kennels, DAYCARE, false, DAYCARE_LIMIT);
    this.run(() => this.showPage());
  }

  getDebugState(): Record<string, unknown> {
    return { daycare: { openViews: this.views.length } };
  }

  private async showPage(): Promise<void> {
    const { monsters } = session.kennels[DAYCARE];
    for (;;) {
      const buttons = [
        ...(monsters.length < DAYCARE_LIMIT ? [LEAVE] : []),
        ...(monsters.length > 0 ? [TAKE_BACK] : []),
      ];
      const page = this.open(new DaycarePage(this, monsters, session.player.money, buttons));
      const chosen = await this.result(page);
      if (chosen === "back") return this.close(page);
      if (buttons[chosen] === LEAVE) {
        // The page would be in front of the party.
        this.close(page);
        await this.leaveMonster();
      } else {
        const texts = takeAllBack();
        this.close(page);
        for (const text of texts) await this.say(text);
      }
    }
  }

  private async leaveMonster(): Promise<void> {
    const party = session.player.monsters;
    const list = this.open(new PartyList(this, party, () => true));
    for (;;) {
      const chosen = await this.result(list);
      const problem = chosen === "back" ? undefined : whyNot(party[chosen]);
      if (problem) {
        await this.say(problem);
        continue;
      }
      this.close(list);
      if (chosen !== "back") session.kennels[DAYCARE].monsters.push(...party.splice(chosen, 1));
      return;
    }
  }
}

/** What Granny says if she cannot take it. */
function whyNot(monster: Monster): string | undefined {
  if (!canRelease(session.player.monsters, monster)) return t("spyder_papertown_grannypiper9");
  if (isTooYoung(monster))
    return `${monster.name} is still too young. Come back when it has evolved.`;
  // As the boxes of the PC. A sick one would miss the cure, which comes only once.
  if (isInfected(monster)) return `${monster.name} is sick. Come back when it is well again.`;
  return undefined;
}

/** Everybody goes to the party, or to the shelter if it is full. Returns what the player reads. */
function takeAllBack(): string[] {
  const { kennels, player } = session;
  return kennels[DAYCARE].monsters.splice(0).map((monster) => {
    if (player.monsters.length < PARTY_LIMIT) {
      player.monsters.push(monster);
      return `${monster.name} is back with you. It is at level ${monster.level}.`;
    }
    storeMonster(kennels, monster);
    return `Your party is full. ${monster.name} is in the box ${t(SHELTER).toUpperCase()} of the computer.`;
  });
}
