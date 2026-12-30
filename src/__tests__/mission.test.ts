import { beforeEach, expect, it } from "vitest";
import "../game/event/engine";
import { createAction } from "../game/event/registry";
import type { EventContext } from "../game/event/types";
import { deleteMission, missionProgress, openMissions } from "../game/mission";
import { resetSession, session } from "../game/session";

const BOOK = "spyder_maniac_achievement1";

const setMission = () =>
  createAction("set_mission", ["player"]).start({ session } as unknown as EventContext);
const set = (variable: string) => session.player.gameVariables.set(variable, "yes");
const shown = () =>
  openMissions(session).map((mission) => missionProgress(session.player, mission).toFixed(1));

beforeEach(() => {
  resetSession();
});

// baseline/ui/missions B7 and B8.
it.each([
  [
    ["got_shammer", "got_both_fossils", "catgirl_candy_hastraded"],
    ["66.7", "66.7"],
  ],
  [
    ["got_both_fossils", "got_shammer", "catgirl_candy_hastraded"],
    ["66.7", "66.7"],
  ],
  [
    ["catgirl_candy_hastraded", "got_shammer", "got_both_fossils"],
    ["33.3", "66.7"],
  ],
  [
    ["got_shammer", "catgirl_candy_hastraded", "got_both_fossils"],
    ["66.7", "66.7"],
  ],
])("the Book of Wishes moves on with %j, and then leaves the list", (variables, progress) => {
  set("maniac_achievements");
  setMission();
  expect(shown()).toEqual(["33.3"]);
  const seen = variables.map((variable) => {
    set(variable);
    return shown();
  });
  expect(seen).toEqual([...progress.map((percent) => [percent]), []]);
  setMission();
  expect(shown()).toEqual([]);
});

it("a mission comes only after the YES, once, and again if the player deleted it", () => {
  setMission();
  expect(session.missions).toEqual([]);
  set("maniac_achievements");
  setMission();
  setMission();
  expect(session.missions).toEqual([BOOK]);
  deleteMission(session, BOOK);
  expect(shown()).toEqual([]);
  setMission();
  expect(shown()).toEqual(["33.3"]);
});
