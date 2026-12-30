import { Scene } from "phaser";
import { ChoiceMenu } from "../event/ui/choiceMenu";
import { DialogBox } from "../event/ui/dialogBox";
import { debugBridge } from "../debug";
import { t } from "../i18n";
import { onMenuKey, type MenuKey } from "./keys";
import { announceScreen } from "./screens";

/** A menu, page or text. The last one that is open gets the keys. */
export interface View {
  update(dt: number, hasFocus: boolean): void;
  press?(key: MenuKey): void;
  destroy(): void;
}

interface Menu {
  /** The next line that the player chooses, or undefined for cancel. */
  next(): Promise<number | undefined>;
  close(): void;
}

/** A scene that shows views on top of each other, and waits for what the player does in them. */
export abstract class ViewScene extends Scene {
  protected views: View[] = [];
  /** Asked in each frame until it returns true. */
  private wait?: () => boolean;
  private stopKeys = () => {};

  /** Call it in `create`. The scene stops when `story` has ended. */
  protected run(story: () => Promise<void>): void {
    this.views = [];
    this.wait = undefined;
    announceScreen(this);
    this.listen();
    void story().finally(() => {
      this.stopKeys();
      this.scene.stop();
    });
  }

  update(_time: number, delta: number) {
    const top = this.views[this.views.length - 1];
    for (const view of this.views) view.update(delta / 1000, view === top);
    if (this.wait?.()) this.wait = undefined;
  }

  private listen(): void {
    this.stopKeys = onMenuKey(this, (key) => this.views[this.views.length - 1]?.press?.(key));
  }

  protected open<V extends View>(view: V): V {
    this.views.push(view);
    return view;
  }

  protected close(view: View): void {
    this.views = this.views.filter((open) => open !== view);
    view.destroy();
  }

  /** Wait for the player's next choice in a view. */
  protected result<T>(view: { result?: T }): Promise<T> {
    view.result = undefined;
    return new Promise((resolve) => {
      this.wait = () => {
        if (view.result === undefined) return false;
        resolve(view.result);
        return true;
      };
    });
  }

  protected openMenu(lines: string[], canCancel = true): Menu {
    return this.openLabels(
      lines.map((line) => t(line).toUpperCase()),
      canCancel,
    );
  }

  private openLabels(labels: string[], canCancel: boolean): Menu {
    const menu = new ChoiceMenu(this, labels, canCancel);
    const view = this.open({
      update: (dt, hasFocus) => menu.update(dt, hasFocus, false),
      destroy: () => menu.destroy(),
    });
    return {
      next: async () => ((await this.result(menu)) === "cancelled" ? undefined : menu.selected),
      close: () => this.close(view),
    };
  }

  /** A menu for one choice. */
  protected ask(lines: string[]): Promise<number | undefined> {
    return this.askOnce(this.openMenu(lines));
  }

  /** The same, with the texts as they are, not in capitals. */
  protected askLabels(labels: string[]): Promise<number | undefined> {
    return this.askOnce(this.openLabels(labels, true));
  }

  private async askOnce(menu: Menu): Promise<number | undefined> {
    const chosen = await menu.next();
    menu.close();
    return chosen;
  }

  /** Show a text until the player confirms. Cancel shows the rest of it, but does not close it. */
  protected async say(text: string, atOnce = false): Promise<void> {
    const box = new DialogBox(this, [text]);
    box.start();
    debugBridge.emit("dialog_opened", { text });
    const view = this.open({
      update: (dt) => {
        box.update(dt, false);
        if (atOnce) box.finishPage();
      },
      press: (key) => {
        if (key === "confirm") box.update(0, true);
        else if (key === "back") box.finishPage();
      },
      destroy: () => box.destroy(),
    });
    await new Promise<void>((resolve) => {
      this.wait = () => {
        if (box.isDone) resolve();
        return box.isDone;
      };
    });
    this.close(view);
  }

  /** Open a scene in front of this one, and wait until it closes. */
  protected async openScene(key: string, data: object): Promise<void> {
    this.stopKeys();
    this.scene.launch(key, data);
    await new Promise((resolve) => this.scene.get(key).events.once("shutdown", resolve));
    this.listen();
  }
}
