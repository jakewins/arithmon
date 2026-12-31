import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { transactions, transfer } from "../game/bank";
import { weakenContacts, type Contact } from "../game/contacts";
import { broadcast, stationSignal } from "../game/data/radio";
import { loadPO, t } from "../game/i18n";
import { session } from "../game/session";
import "./_windowStub";

const account = () => [session.player.money, session.bank, session.bills];

describe("the bank", () => {
  beforeEach(() => {
    session.player.money = 500;
    session.bank = 250;
    session.bills = { bill_cathedral: 120 };
  });

  it("offers what is possible", () => {
    expect(transactions(true)).toEqual(["deposit", "withdraw", "pay", "e_pay"]);
    expect(transactions(false)).toEqual(["deposit", "withdraw"]);
    session.player.money = 0;
    expect(transactions(true)).toEqual(["withdraw", "e_pay"]);
    session.bank = 0;
    expect(transactions(true)).toEqual([]);
  });

  it("moves money between the wallet and the bank", () => {
    transfer("deposit", 200);
    expect(account()).toEqual([300, 450, { bill_cathedral: 120 }]);
    transfer("withdraw", 400);
    expect(account()).toEqual([700, 50, { bill_cathedral: 120 }]);
  });

  it("pays no more than the bill", () => {
    transfer("pay", 100, "bill_cathedral");
    expect(account()).toEqual([400, 250, { bill_cathedral: 20 }]);
    transfer("e_pay", 200, "bill_cathedral");
    expect(account()).toEqual([400, 230, {}]);
  });
});

/** Seen upstream: baseline/ui/phone-contacts, `capture.py steps`. Steps when the app opens, Mom's strength, Dante's. */
const SEEN = [
  [499, 100, 80],
  [500, 100, 80],
  [25_000, 100, 80],
  [25_500, 100, 80],
  [50_000, 100, 80],
  [50_500, 100, 80],
  [101_000, 99, 79],
  [151_500, 98, 78],
  [1_000_000, 90, 61],
];

describe("the strength of a contact", () => {
  const contact = (relation: string, strength: number): Contact => ({
    slug: relation,
    relation,
    strength,
    steps: 0,
  });

  it("falls when the app opens after many steps", () => {
    const contacts = [contact("family", 100), contact("friend", 80)];
    const seen = SEEN.map(([walked]) => {
      weakenContacts(contacts, walked);
      return [walked, ...contacts.map((c) => c.strength)];
    });
    expect(seen).toEqual(SEEN);
  });

  it("is never below 0", () => {
    const contacts = [contact("family", 100), contact("friend", 80), contact("rival", 3)];
    weakenContacts(contacts, 100_000_000);
    expect(contacts.map((c) => c.strength)).toEqual([0, 0, 0]);
  });
});

describe("the radio", () => {
  it("has a signal close to 94.7", () => {
    expect([944, 945, 946, 947, 948, 949, 950].map(stationSignal)).toEqual([
      undefined,
      0,
      50,
      100,
      50,
      0,
      undefined,
    ]);
  });

  it("has a text for each time of the day in both rooms", () => {
    loadPO(readFileSync("public/assets/l10n/en_US.po", "utf8"));
    for (const room of ["spyder_paper_rival_bedroom", "spyder_leather_house1"]) {
      for (const stage of ["dawn", "morning", "afternoon", "dusk", "night"]) {
        expect(t(broadcast(room, stage))).toContain("song is playing");
      }
    }
    expect(t(broadcast("spyder_cotton_town", "night"))).toBe("The signal fades into static...");
  });
});
