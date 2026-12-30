import type { EventAction, EventContext } from "../types";
import { registerAction } from "../registry";
import { loadEventsFromYaml } from "../loader";

/** Adds the events of a file to the current map, until the player leaves it. */
class LoadYamlAction implements EventAction {
  type = "load_yaml";
  done = false;

  private filename: string;

  constructor(args: string[]) {
    this.filename = args[0];
  }

  start(ctx: EventContext): void {
    this.done = true;
    const cacheKey = `events-${this.filename}`;
    const yamlText = ctx.scene.cache.text.get(cacheKey) as string | undefined;
    if (!yamlText) {
      console.warn(`load_yaml: "${this.filename}" not found in cache (key: ${cacheKey})`);
      return;
    }
    ctx.addEvents?.(loadEventsFromYaml(yamlText));
  }

  update(): void {}
  cleanup(): void {}
}

registerAction("load_yaml", (args) => new LoadYamlAction(args));
