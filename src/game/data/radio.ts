/** The only station of the campaign, `station_route_rhythms`, in tenths of a MHz. From upstream's radio_data.yaml. */
const STATION = 947;
/** From here on there is no signal. */
const REACH = 2;

const ROOMS: Record<string, string> = {
  spyder_paper_rival_bedroom: "spyder_rivalbedroom_radio",
  spyder_leather_house1: "spyder_leatherhouse1_radio",
};

/** From 0 to 100, or undefined if the station is out of reach. At the edge its name shows, with 0. */
export function stationSignal(frequency: number): number | undefined {
  const distance = Math.abs(frequency - STATION);
  return distance > REACH ? undefined : 100 - (100 / REACH) * distance;
}

/** The key of what the station plays in a room now. */
export function broadcast(map: string, stageOfDay: string): string {
  const room = ROOMS[map];
  if (!room) return "radio_static_msgid";
  // Upstream has this text, but its list leaves it out, so there is only static in the afternoon.
  if (map === "spyder_leather_house1" && stageOfDay === "afternoon") return room;
  return `${room}_${stageOfDay}`;
}
