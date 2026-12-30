import { playMusic } from "../../audio";
import type { EventAction } from "../types";
import { registerAction } from "../registry";

/** `play_music <name>` fades to another tune. An unknown name gives silence, as upstream. */
class PlayMusicAction implements EventAction {
  type = "play_music";
  done = false;
  private key: string;

  constructor(args: string[]) {
    this.key = args[0];
  }

  start(): void {
    playMusic(this.key, { fadePrevious: true });
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("play_music", (args) => new PlayMusicAction(args));
