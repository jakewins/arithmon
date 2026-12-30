import type { EventCondition, EventContext } from "../types";
import { registerCondition } from "../registry";
import { isInfected } from "../../model/plague";
import { partyOf } from "../monsterVariable";

/** `party_infected <character>,spyderbite,<all|some|none>`. For an empty party `all` and `none` hold, as upstream. */
class PartyInfectedCondition implements EventCondition {
  type = "party_infected";

  constructor(private args: string[]) {}

  test({ session }: EventContext): boolean {
    const [character, , value] = this.args;
    const party = partyOf(session, character);
    const infected = party.filter(isInfected).length;
    switch (value) {
      case "all":
        return infected === party.length;
      case "some":
        return infected > 0 && infected < party.length;
      case "none":
        return infected === 0;
      default:
        throw new Error(`party_infected: "${value}" is not all, some or none`);
    }
  }
}

registerCondition("party_infected", (args) => new PartyInfectedCondition(args));
