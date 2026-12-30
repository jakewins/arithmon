import { Loader, Scene } from "phaser";
import { playMenuSound } from "../audio";
import { debugBridge, type DebugCommandHandler, type DebugStateProvider } from "../debug";
import { SCREEN_H, SCREEN_W } from "../screen";
import { BODY_LIGHT, addText } from "../ui/textStyle";
import { isMapLoaded, loadMap } from "../world/mapFiles";
import type { OverworldInitData } from "./OverworldScene";

/** Most maps load sooner, and then the player sees no message. */
const QUIET_MS = 500;
const DOTS_MS = 400;

// Same keys as the title screen.
const KEY_UP = 38;
const KEY_DOWN = 40;
const KEY_SPACE = 32;
const KEY_Z = 90;
const KEY_ENTER = 13;

const FAILURE_TEXT = "This place did not load.\n\nIs the internet on?";
const LINE_H = 12;

interface MapWaitData {
  mapKey: string;
  onLoaded: () => void;
  /** Where the player came from, if they can go back without harm to the story. */
  goBack?: OverworldInitData;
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
export function preloadMap(scene: Scene, mapKey: string, goBack?: OverworldInitData): void {
  if (isMapLoaded(mapKey)) {
    if (scene.scene.isActive("MapWaitScene")) scene.scene.stop("MapWaitScene");
    return;
  }
  const gate = new MapGate(scene.load, mapKey);
  scene.load.addFile(gate);
  const data: MapWaitData = { mapKey, goBack, onLoaded: () => gate.finish() };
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
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private wasDown: Record<string, boolean> = {};

  constructor() {
    super("MapWaitScene");
  }

  create(data: MapWaitData): void {
    this.request = data;
    this.keys = {
      up: this.input.keyboard!.addKey(KEY_UP),
      down: this.input.keyboard!.addKey(KEY_DOWN),
      confirm: this.input.keyboard!.addKey(KEY_SPACE),
      confirmZ: this.input.keyboard!.addKey(KEY_Z),
      confirmEnter: this.input.keyboard!.addKey(KEY_ENTER),
    };
    debugBridge.setScene(this);
    this.waitForMap();
  }

  update(): void {
    if (this.status !== "failed") return;
    const pressed = (name: string) => this.keys[name].isDown && !this.wasDown[name];
    const isConfirmed = pressed("confirm") || pressed("confirmZ") || pressed("confirmEnter");
    const move = Number(pressed("down")) - Number(pressed("up"));
    playMenuSound(this.keys, this.wasDown);
    this.noteKeys();
    if (move) this.select((this.selected + move + this.options.length) % this.options.length);
    if (isConfirmed) this.options[this.selected].run();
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
    const { goBack } = this.request;
    this.options = [
      { id: "try_again", label: "Try again", run: () => this.waitForMap() },
      goBack
        ? { id: "go_back", label: "Go back", run: () => this.goBack(goBack) }
        : { id: "title", label: "Title screen", run: () => void this.goToTitle() },
    ];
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
    // A key that was down before must not choose.
    this.noteKeys();
  }

  private select(index: number): void {
    this.selected = index;
    this.cursor?.setY(this.labels[index].y);
  }

  private noteKeys(): void {
    for (const [name, key] of Object.entries(this.keys)) this.wasDown[name] = key.isDown;
  }

  private clear(): void {
    this.time.removeAllEvents();
    this.children.removeAll(true);
    this.options = [];
    this.labels = [];
    this.cursor = undefined;
  }

  private goBack(data: OverworldInitData): void {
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
