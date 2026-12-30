import { Loader, Scene } from "phaser";
import { playSound } from "../audio";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { SCREEN_H, SCREEN_W } from "../screen";
import { onMenuKey, type MenuKey } from "../ui/keys";
import { BODY_LIGHT, addText } from "../ui/textStyle";
import { isMapLoaded, loadMap, stopLoadingAhead } from "../world/mapFiles";
import type { OverworldInitData } from "./OverworldScene";

/** Most maps load sooner, and then the player sees no message. */
const QUIET_MS = 500;
const DOTS_MS = 400;

const FAILURE_TEXT = "This place did not load.\n\nIs the internet on?";
const LINE_H = 12;

/**
 * What the player can do besides trying again. Back to where they came from, if that does no harm
 * to the story. To the title screen, if that loses nothing. Otherwise there is only "Try again".
 */
type Exit = OverworldInitData | "title" | undefined;

interface MapWaitData {
  mapKey: string;
  onLoaded: () => void;
  exit: Exit;
}

interface Option {
  id: "try_again" | "go_back" | "title";
  label: string;
  run: () => void;
}

/** Keeps the loader of a scene busy until `finish`, so that the scene does not start before that. */
class MapGate extends Loader.File {
  constructor(loader: Loader.LoaderPlugin, mapKey: string) {
    super(loader, { type: "map-gate", key: mapKey, url: mapKey, cache: false });
  }

  load(): void {
    // `finish` ends it.
  }

  finish(): void {
    // The scene can have stopped in the meantime.
    if (this.loader?.inflight?.has(this)) this.loader.nextFile(this, true);
  }
}

/** Call in preload(). The scene starts when the map is there. Until then MapWaitScene is on top. */
export function preloadMap(scene: Scene, mapKey: string, exit: Exit): void {
  stopLoadingAhead();
  if (isMapLoaded(mapKey)) {
    if (scene.scene.isActive("MapWaitScene")) scene.scene.stop("MapWaitScene");
    return;
  }
  const gate = new MapGate(scene.load, mapKey);
  scene.load.addFile(gate);
  const data: MapWaitData = { mapKey, exit, onLoaded: () => gate.finish() };
  scene.scene.launch("MapWaitScene", data);
}

/** Loads a map while the screen is black. Says so if it takes long, and what to do if it fails. */
export class MapWaitScene extends Scene implements DebugStateProvider, DebugCommandHandler {
  private request!: MapWaitData;
  private status: "loading" | "failed" = "loading";
  private options: Option[] = [];
  private labels: Phaser.GameObjects.Text[] = [];
  private cursor?: Phaser.GameObjects.Text;
  private selected = 0;
  private stopKeys = () => {};

  constructor() {
    super("MapWaitScene");
  }

  create(data: MapWaitData): void {
    this.request = data;
    this.events.once("shutdown", () => this.stopKeys());
    debugBridge.setScene(this);
    this.waitForMap();
  }

  getDebugState(): Record<string, unknown> {
    const { mapKey } = this.request;
    const options = this.options.map((option) => option.id);
    return { mapWait: { mapKey, status: this.status, options, selected: this.selected } };
  }

  debugIsBlocking(): boolean {
    return true;
  }

  debugSelectChoice(index: number): void {
    this.options[index]?.run();
  }

  private waitForMap(): void {
    const { request } = this;
    this.clear();
    this.status = "loading";
    this.time.delayedCall(QUIET_MS, () => this.showLoading());
    loadMap(this.game, request.mapKey).then(
      () => {
        // Another map can have taken this one's place.
        if (this.request !== request || !this.scene.isActive()) return;
        this.scene.stop();
        request.onLoaded();
      },
      (error) => {
        if (this.request !== request || !this.scene.isActive()) return;
        console.error(error);
        this.showFailure();
      },
    );
  }

  private showLoading(): void {
    debugBridge.emit("map_load_slow", { map: this.request.mapKey });
    const width = 88;
    const left = (SCREEN_W - width) / 2;
    this.add.rectangle(SCREEN_W / 2, SCREEN_H / 2, width, 20, 0x000000);
    const text = addText(this, left + 8, SCREEN_H / 2 - 4, "Loading", BODY_LIGHT);
    let dots = 0;
    this.time.addEvent({
      delay: DOTS_MS,
      loop: true,
      callback: () => text.setText("Loading" + ".".repeat(++dots % 4)),
    });
  }

  private showFailure(): void {
    this.clear();
    this.status = "failed";
    debugBridge.emit("map_load_failed", { map: this.request.mapKey });
    const { exit } = this.request;
    this.options = [{ id: "try_again", label: "Try again", run: () => this.waitForMap() }];
    if (exit === "title") {
      this.options.push({ id: "title", label: "Title screen", run: () => void this.goToTitle() });
    } else if (exit) {
      this.options.push({ id: "go_back", label: "Go back", run: () => this.goBack(exit) });
    }
    this.add.rectangle(SCREEN_W / 2, SCREEN_H / 2, SCREEN_W, SCREEN_H, 0x000000);
    addText(this, SCREEN_W / 2, 32, FAILURE_TEXT, { ...BODY_LIGHT, align: "center" }).setOrigin(
      0.5,
      0,
    );
    this.labels = this.options.map(({ label }, i) =>
      addText(this, 88, 84 + i * LINE_H, label, BODY_LIGHT),
    );
    this.cursor = addText(this, 76, 84, "▶", BODY_LIGHT);
    this.select(0);
    this.stopKeys = onMenuKey(this, (key) => this.handleKey(key));
  }

  private handleKey(key: MenuKey): void {
    const { length } = this.options;
    if (key === "confirm") {
      playSound("sound_menu_select");
      this.options[this.selected].run();
    } else if ((key === "up" || key === "down") && length > 1) {
      playSound("sound_menu_select");
      this.select((this.selected + (key === "down" ? 1 : -1) + length) % length);
    }
  }

  private select(index: number): void {
    this.selected = index;
    this.cursor?.setY(this.labels[index].y);
  }

  private clear(): void {
    this.stopKeys();
    this.time.removeAllEvents();
    this.children.removeAll(true);
    this.options = [];
    this.labels = [];
    this.cursor = undefined;
  }

  private goBack(data: OverworldInitData): void {
    this.stopKeys();
    this.scene.stop("OverworldScene");
    this.scene.start("OverworldScene", data);
  }

  /** Loads the page again, which also gets the files of a newer version of the game. */
  private async goToTitle(): Promise<void> {
    this.clear();
    this.status = "loading";
    const isOnline = await fetch("./", { cache: "no-store" }).then(
      (response) => response.ok,
      () => false,
    );
    // Without the internet the browser would show an error in place of the game.
    if (isOnline) window.location.reload();
    else this.showFailure();
  }
}
