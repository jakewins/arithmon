import { Scene } from "phaser";
import { showPicture, type FullScreenPicture } from "../event/actions/changeBgShared";

/**
 * Holds the picture of `change_bg` while the map changes below it. As upstream, the picture does not
 * fade, and it stays until the first events of the next map have run.
 */
export class PictureScene extends Scene {
  constructor() {
    super("PictureScene");
  }

  create({ background, picture }: FullScreenPicture) {
    showPicture(this, background, picture);
  }
}
