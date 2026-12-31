import { roundHalfToEven } from "./units";

/** Someone in the contacts app of the phone. The rules are in baseline/ui/phone-contacts. */
export interface Contact {
  /** Slug of the character, which is also the key of the name. */
  slug: string;
  /** Such as "family". Its text has the key `relation_family`. */
  relation: string;
  /** From 0 to MAX_STRENGTH. */
  strength: number;
  /** The player's steps up to which the strength is worked out. */
  steps: number;
}

export const MAX_STRENGTH = 100;

const STEPS_PER_LOSS = 500;
const LOSS = 0.01;
/** Other relations have 1. From upstream's mods/relationships.yaml. */
const LOSS_FACTORS: Record<string, number> = { family: 0.5, rival: 1.5 };

/** Those that Dante's warning in Timber Town adds. */
export const DANTES_CONTACTS: Omit<Contact, "steps">[] = [
  { slug: "spyder_papertown_mom", relation: "family", strength: 100 },
  { slug: "spyder_dante", relation: "friend", strength: 80 },
];

/**
 * When the app opens, each contact loses strength for the steps since the last time. As upstream, the loss is
 * rounded and the steps then count as used, so with less than 25,500 steps in between a friend loses nothing.
 */
export function weakenContacts(contacts: Contact[], steps: number): void {
  for (const contact of contacts) {
    const times = Math.floor((steps - contact.steps) / STEPS_PER_LOSS);
    if (times < 1) continue;
    const loss = roundHalfToEven(times * LOSS * (LOSS_FACTORS[contact.relation] ?? 1));
    contact.strength = Math.max(0, contact.strength - loss);
    contact.steps += times * STEPS_PER_LOSS;
  }
}
