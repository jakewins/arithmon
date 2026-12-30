import { beforeEach, describe, expect, it } from "vitest";
import "../game/event/engine";
import { createAction } from "../game/event/registry";
import { restoreLook } from "../game/event/playerLook";
import type { EventContext } from "../game/event/types";
import { resetSession, session } from "../game/session";

const ctx = { scene: {}, session, player: { facing: "down" } } as unknown as EventContext;

function setTemplate(look: string): string {
  createAction("set_template", ["player", look]).start(ctx);
  return session.player.template;
}

describe("the look of the player", () => {
  beforeEach(() => resetSession());

  it.each([
    ["black_female", "brownheroine_brown"],
    ["black_male", "adventurerblack"],
    ["white_female", "heroine"],
    ["white_male", "adventurer"],
    ["gender_enby", "enbyasian"],
    ["gender_whatever", "penguin"],
    [undefined, "adventurer"],
  ])("comes back after a scene that hides the player: %s", (race, look) => {
    if (race) session.player.gameVariables.set("race_choice", race);
    expect(setTemplate("invisible")).toBe("invisible");
    expect(setTemplate("default")).toBe(look);
  });

  // "default" is what the game once saved after each flashback.
  it.each([
    ["invisible", "penguin"],
    ["default", "penguin"],
    ["heroine", "heroine"],
  ])("on a new map, %s becomes %s", (saved, look) => {
    session.player.gameVariables.set("race_choice", "gender_whatever");
    session.player.template = saved;
    restoreLook(session.player);
    expect(session.player.template).toBe(look);
  });
});
