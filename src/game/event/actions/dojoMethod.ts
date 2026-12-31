import { playSound } from "../../audio";
import { MONSTERS } from "../../data/monsters";
import { t } from "../../i18n";
import type { Monster } from "../../model/Monster";
import { markCaught } from "../../model/monsterRegistry";
import type { TechniquesSceneData } from "../../scenes/TechniquesScene";
import { partyMonsterInVariable } from "../monsterVariable";
import { registerAction } from "../registry";
import type { EventAction, EventContext } from "../types";
import { ChoiceMenu } from "../ui/choiceMenu";

/**
 * What the monks of the dojo sell. `dojo_method <variable>,monster,<price>` turns the monster back into the form before.
 * `dojo_method <variable>,technique,<price>,<done>` exchanges one of its techniques, and sets the variable `done` to
 * `yes`. The price is ours: the player pays only when the monster has changed. Going back costs nothing.
 */
class DojoMethodAction implements EventAction {
  type = "dojo_method";
  screen = "ChoiceState";
  done = false;

  private monster?: Monster;
  private forms: string[] = [];
  private menu?: ChoiceMenu;

  constructor(private args: string[]) {}

  private get price(): number {
    return Number(this.args[2]);
  }

  start(ctx: EventContext): void {
    this.monster = partyMonsterInVariable(ctx, this.args[0]);
    if (!this.monster || ctx.session.player.money < this.price) this.done = true;
    else if (this.args[1] === "technique") this.exchangeTechnique(ctx, this.monster);
    else this.askForForm(ctx, this.monster);
  }

  update(ctx: EventContext, dt: number): void {
    if (!this.menu) return;
    this.menu.update(dt, ctx.hasFocus ?? false, ctx.interactPressed);
    if (!this.menu.result) return;
    if (this.menu.result === "chosen") this.turnBack(ctx, this.forms[this.menu.selected]);
    this.done = true;
  }

  cleanup(): void {
    this.menu?.destroy();
  }

  private askForForm(ctx: EventContext, { slug }: Monster): void {
    this.forms = MONSTERS[slug].evolvesFrom;
    if (this.forms.length === 0) this.done = true;
    else this.menu = new ChoiceMenu(ctx.scene, this.forms.map(t));
  }

  private turnBack({ session }: EventContext, form: string): void {
    this.monster!.evolveInto(form);
    markCaught(session.monsterRegistry, form);
    session.player.money -= this.price;
    playSound("sound_confirm");
  }

  private exchangeTechnique(ctx: EventContext, monster: Monster): void {
    if (monster.learnable().length === 0) {
      this.done = true;
      return;
    }
    const data: TechniquesSceneData = {
      monsters: [monster],
      index: 0,
      onExchange: (old, learned) => {
        const kept = monster.techniques.filter((technique) => technique !== old);
        monster.techniques = [...kept, learned];
        ctx.session.player.money -= this.price;
        ctx.variables.set(this.args[3], "yes");
        playSound("sound_confirm");
      },
    };
    const { scene } = ctx.scene;
    scene.pause();
    scene.launch("TechniquesScene", data);
    scene.get("TechniquesScene").events.once("shutdown", () => {
      scene.resume();
      this.done = true;
    });
  }
}

registerAction("dojo_method", (args) => new DojoMethodAction(args));
