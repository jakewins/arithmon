import type { ActionDef, EventAction, EventContext, EventDef, OpenScreen } from "./types";

const TEXTS = ["dialog", "translated_dialog"];

export class RunningEvent {
  readonly def: EventDef;
  private actions: ActionDef[];
  private nextIndex = 0;
  private closedScreen?: string;
  private updated = false;
  private _currentAction?: EventAction;
  private _done = false;
  private _isStopped = false;

  constructor(def: EventDef) {
    this.def = def;
    this.actions = def.actions;
  }

  get done(): boolean {
    return this._done;
  }

  get currentAction(): EventAction | undefined {
    return this._currentAction;
  }

  get isStopped(): boolean {
    return this._isStopped;
  }

  /** The actions after the current one. */
  get rest(): ActionDef[] {
    return this.actions.slice(this.nextIndex);
  }

  /** Go on without a word. */
  dropTexts(): void {
    this.actions = this.rest.filter(({ type }) => !TEXTS.includes(type));
    this.nextIndex = 0;
  }

  /** Do nothing more. The event does not count as done, so it cannot start again before the party is healed. */
  stop(ctx: EventContext): void {
    this._currentAction?.cleanup(ctx);
    this._currentAction = undefined;
    this._isStopped = true;
  }

  /** Give the key press of this frame to the open screen. The next actions wait for `step`. */
  handleInput(ctx: EventContext, dt: number): void {
    if (!this._currentAction) return;
    this.updateAction(this._currentAction, ctx, dt);
    this.updated = true;
  }

  /** Run actions until one needs more frames. */
  step(
    ctx: EventContext,
    dt: number,
    createAction: (def: ActionDef) => EventAction | undefined,
  ): void {
    const screens = ctx.screens ?? [];
    while (!this._done && !this._isStopped) {
      // Upstream waits until no screen of this kind is open, also if another event opened it.
      if (this.closedScreen && screens.some((s) => s.state === this.closedScreen)) return;
      this.closedScreen = undefined;

      let action = this._currentAction;
      if (!action) {
        const def = this.actions[this.nextIndex++];
        action = def && createAction(def);
        if (!action) {
          this._done = true;
          return;
        }
        action.start(ctx, this.def);
        this._currentAction = action;
        if (!action.done && action.screen) screens.push({ state: action.screen, action });
      }

      if (!this.updated) this.updateAction(action, ctx, dt);
      this.updated = false;
      if (!action.done) return;

      this._currentAction = undefined;
      if (action.endsEvent) this._done = true;
      // Go round again: the event may have to wait for another screen of the same kind.
    }
  }

  private updateAction(action: EventAction, ctx: EventContext, dt: number): void {
    if (!action.done) action.update(ctx, dt);
    if (!action.done) return;
    this.closeScreen(action, ctx.screens ?? []);
    action.cleanup(ctx);
  }

  private closeScreen(action: EventAction, screens: OpenScreen[]): void {
    const opened = screens.findIndex((s) => s.action === action);
    if (opened < 0) return;
    screens.splice(opened, 1);
    this.closedScreen = action.screen;
  }
}
