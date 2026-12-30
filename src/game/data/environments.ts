interface Environment {
  /** File names in assets/ui/combat, without `.png`. */
  background: string;
  islands: string;
}

/**
 * What `set_environment` can choose in the campaign, from upstream's db/environment.
 * Upstream names no artist for the picture of `interior` and the islands of `night_grass`,
 * so `interior` shows grass, and the night has the islands of the day.
 */
const ENVIRONMENTS: Record<string, Environment> = {
  grass: { background: "grass_background", islands: "grass_island_sheet" },
  night_grass: { background: "night_grass_background", islands: "grass_island_sheet" },
  sand: { background: "sand_background", islands: "sand_island_sheet" },
  night_sand: { background: "night_sand_background", islands: "sand_island_sheet" },
  ocean: { background: "ocean_background", islands: "water_island_sheet" },
  night_ocean: { background: "night_ocean_background", islands: "water_island_sheet" },
  cave: { background: "cave_background", islands: "cave_island_sheet" },
};

/** The picture behind a battle. Grass for every other name. */
export const getEnvironment = (slug: string): Environment =>
  ENVIRONMENTS[slug] ?? ENVIRONMENTS.grass;
