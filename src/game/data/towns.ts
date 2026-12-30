/** A town on the map of the phone, as in upstream's nu_phone_map.yaml. */
export interface Town {
  /** Upstream's name of the map, and the key of the translation. */
  slug: string;
  /** Where the middle of the name is, from the middle of the screen, as a share of the width. */
  x: number;
  /** Where the top of the name is, as a share of the height. */
  y: number;
}

export const TOWNS: Town[] = [
  { slug: "leather_town", x: 0.2, y: 0.42 },
  { slug: "cotton_town", x: 0.2, y: 0.52 },
  { slug: "paper_town", x: 0.2, y: 0.62 },
  { slug: "candy_town", x: -0.15, y: 0.62 },
  { slug: "timber_town", x: -0.15, y: 0.42 },
  { slug: "flower_city", x: -0.15, y: 0.32 },
];
