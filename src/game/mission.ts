import type { GameSession } from "./session";

type Condition = [variable: string, value: string];

interface Mission {
  /** Also the key of its name. */
  slug: string;
  /** Key of its text. */
  description: string;
  /** Without this the mission is not given. */
  prerequisite: Condition;
  /** Each step needs all its conditions. Steps in one level are open at the same time. */
  levels: Condition[][][];
}

const FOSSILS: Condition = ["got_both_fossils", "yes"];
const SHAMMER: Condition = ["got_shammer", "yes"];

/** Upstream's db/mission, which has one mission for the campaign. */
const MISSIONS: Mission[] = [
  {
    slug: "spyder_maniac_achievement1",
    description: "spyder_maniac_achievement2",
    prerequisite: ["maniac_achievements", "yes"],
    levels: [
      [[["maniac_achievements", "yes"]]],
      [[FOSSILS], [SHAMMER]],
      // Upstream's data asks for one of the two others, but its code wants both.
      [[["catgirl_candy_hastraded", "yes"], FOSSILS, SHAMMER]],
    ],
  },
];

/** Give the player each mission that is ready and that they do not have. */
export function giveMissions({ player, missions }: GameSession): void {
  for (const { slug, prerequisite } of MISSIONS) {
    if (isMet(player, prerequisite) && !missions.includes(slug)) missions.push(slug);
  }
}

/** The missions that the menu shows: given, and not done. */
export function openMissions({ player, missions }: GameSession): Mission[] {
  return MISSIONS.filter(
    (mission) => missions.includes(mission.slug) && missionProgress(player, mission) < 100,
  );
}

/** In percent. It counts the levels with a completed step, as upstream. */
export function missionProgress(player: GameSession["player"], { levels }: Mission): number {
  const reached = levels.filter((steps) =>
    steps.some((conditions) => conditions.every((condition) => isMet(player, condition))),
  );
  return (reached.length / levels.length) * 100;
}

export function deleteMission(session: GameSession, slug: string): void {
  session.missions = session.missions.filter((given) => given !== slug);
}

function isMet({ gameVariables }: GameSession["player"], [variable, value]: Condition): boolean {
  return gameVariables.get(variable) === value;
}
