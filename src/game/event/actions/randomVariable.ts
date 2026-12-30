import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";

/** Both ends are included. */
function randomInteger(low: number, high: number): number {
  return low + Math.floor(Math.random() * (high - low + 1));
}

/** One of `a:b:c`, each as likely as the others, or of `a=1:b=3` by weight. */
function randomWord(list: string): string {
  const words = list.split(":").map((entry) => {
    const [word, weight = "1"] = entry.split("=");
    return { word, weight: /^\d+$/.test(weight) ? Number(weight) : 1 };
  });
  let left = Math.random() * words.reduce((sum, { weight }) => sum + weight, 0);
  return (words.find(({ weight }) => (left -= weight) < 0) ?? words[words.length - 1]).word;
}

/** Stores what `roll` gives in the variable. Stores nothing if it gives undefined. */
class RandomVariableAction implements EventAction {
  done = false;

  constructor(
    readonly type: string,
    private variable: string,
    private roll: () => string | undefined,
  ) {}

  start(ctx: EventContext): void {
    const value = this.roll();
    if (value === undefined) console.warn(`${this.type} ${this.variable}: no such range`);
    else ctx.variables.set(this.variable, value);
    this.done = true;
  }

  update(): void {}
  cleanup(): void {}
}

// random_integer <variable>,<lowest>,<highest>
registerAction("random_integer", ([variable, low, high]) => {
  const [from, to] = [Number(low), Number(high)];
  const roll = () => (from <= to ? String(randomInteger(from, to)) : undefined);
  return new RandomVariableAction("random_integer", variable, roll);
});

// set_random_variable <variable>,<word>:<word>=<weight>
registerAction("set_random_variable", ([variable, list]) => {
  return new RandomVariableAction("set_random_variable", variable, () => randomWord(list));
});
