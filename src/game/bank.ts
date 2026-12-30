import { session } from "./session";

export type Transaction = "deposit" | "withdraw" | "pay" | "e_pay";

/** What the player can do at the bank now, in upstream's order. */
export function transactions(hasBill: boolean): Transaction[] {
  const hasMoney = session.player.money > 0;
  const hasSavings = session.bank > 0;
  const all: [Transaction, boolean][] = [
    ["deposit", hasMoney],
    ["withdraw", hasSavings],
    ["pay", hasBill && hasMoney],
    ["e_pay", hasBill && hasSavings],
  ];
  return all.filter(([, isPossible]) => isPossible).map(([transaction]) => transaction);
}

/** Move money of the session. The wallet or the bank must hold `amount`. A bill takes no more than it asks. */
export function transfer(transaction: Transaction, amount: number, bill = ""): void {
  const { player, bills } = session;
  if (transaction === "deposit") {
    player.money -= amount;
    session.bank += amount;
  } else if (transaction === "withdraw") {
    session.bank -= amount;
    player.money += amount;
  } else {
    const paid = Math.min(amount, bills[bill]);
    if (transaction === "pay") player.money -= paid;
    else session.bank -= paid;
    bills[bill] -= paid;
    if (bills[bill] === 0) delete bills[bill];
  }
}
