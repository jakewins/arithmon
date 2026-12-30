import { debugBridge, type DebugStateProvider } from "../debug";
import { DialogBox } from "../event/ui/dialogBox";
import { t } from "../i18n";
import { deleteMission, missionProgress, openMissions } from "../mission";
import { session } from "../session";
import { MissionDetails, MissionList } from "../ui/missionPages";
import { ViewScene } from "../ui/views";

/** MISSIONS in the pause menu, as upstream/tuxemon/states/mission.py. */
export class MissionScene extends ViewScene implements DebugStateProvider {
  constructor() {
    super("MissionScene");
  }

  create() {
    this.run(async () => {
      if (await this.showMissions()) {
        this.scene.resume("PauseMenuScene");
        return;
      }
      // As upstream, a deleted mission closes the pause menu too.
      debugBridge.emit("pause_menu_closed", {});
      this.scene.stop("PauseMenuScene");
      this.scene.resume("OverworldScene");
    });
  }

  getDebugState(): Record<string, unknown> {
    return { missions: { openViews: this.views.length } };
  }

  /** False if the player deleted a mission. */
  private async showMissions(): Promise<boolean> {
    const missions = openMissions(session).map((mission) => ({
      slug: mission.slug,
      name: t(mission.slug),
      description: t(mission.description),
      percent: missionProgress(session.player, mission),
    }));
    const lines = missions.map(
      ({ name, percent }, i) => `${i + 1}. ${name} (${percent.toFixed(1)}%)`,
    );
    const list = this.open(new MissionList(this, lines));
    for (;;) {
      const chosen = await this.result(list);
      if (chosen === "back") return true;
      const { slug, name, description, percent } = missions[chosen];
      const details = this.open(new MissionDetails(this, name, description, percent));
      while ((await this.result(details)) === "delete") {
        if (!(await this.askToDelete())) continue;
        deleteMission(session, slug);
        return false;
      }
      this.close(details);
    }
  }

  private async askToDelete(): Promise<boolean> {
    const text = t("mission_deletion");
    const box = new DialogBox(this, [text]);
    box.start();
    debugBridge.emit("dialog_opened", { text });
    const question = this.open({
      update: (dt) => {
        box.update(dt, false);
        box.finishPage();
      },
      destroy: () => box.destroy(),
    });
    const answer = await this.ask(["no", "yes"]);
    this.close(question);
    return answer === 1;
  }
}
