import type { EventAction } from "../types";
import { registerAction } from "../registry";

/** Registers an action that does nothing. It warns once, because events can repeat each frame. */
function stubAction(name: string): void {
  let warned = false;
  class StubAction implements EventAction {
    type = name;
    done = false;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    constructor(_args: string[]) {}

    start(): void {
      if (!warned) console.warn(`${name} (stub — not yet implemented)`);
      warned = true;
      this.done = true;
    }

    update(): void {}
    cleanup(): void {}
  }

  registerAction(name, (args) => new StubAction(args));
}

// Niche mechanics — stubbed with warning
stubAction("daycare");
stubAction("dojo_method");
stubAction("char_plague");
stubAction("quarantine");
stubAction("change_taste");
