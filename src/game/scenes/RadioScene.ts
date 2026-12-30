import { timeFacts } from "../clock";
import { broadcast } from "../data/radio";
import { t } from "../i18n";
import { session } from "../session";
import { RadioTuner } from "../ui/radioTuner";
import { ViewScene } from "../ui/views";

export interface RadioSceneData {
  /** In MHz. */
  frequency: number;
}

/** A radio in a room. The songs are only told, as upstream. */
export class RadioScene extends ViewScene {
  constructor() {
    super("RadioScene");
  }

  create({ frequency }: RadioSceneData) {
    this.run(() => this.listenToRadio(Math.round(frequency * 10)));
  }

  private async listenToRadio(frequency: number): Promise<void> {
    const tuner = this.open(new RadioTuner(this, frequency));
    for (;;) {
      const heard = await this.result(tuner);
      if (heard === "back") return;
      const song = broadcast(session.mapKey, timeFacts().stage_of_day);
      await this.say(t(heard === "play" ? song : "radio_static_msgid"), true);
    }
  }
}
