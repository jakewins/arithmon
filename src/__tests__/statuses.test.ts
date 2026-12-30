import { describe, it, expect } from "vitest";
import { Monster } from "../game/model/Monster";
import {
  applyStatus,
  clearStatus,
  gatesAction,
  hasStatus,
  meleeMultiplier,
  tickStatuses,
} from "../game/combat/statusHandler";

describe("statusHandler", () => {
  it("applies a status and prevents double-apply", () => {
    const m = Monster.spawn("rockitten", 5);
    expect(applyStatus(m, "poisoned")).toBe("Rockitten was poisoned!");
    expect(applyStatus(m, "poisoned")).toBeNull(); // already has it
    expect(m.status).toHaveLength(1);
  });

  it("ticks poison damage each turn until it wears off", () => {
    const m = Monster.spawn("rockitten", 5);
    applyStatus(m, "poisoned");
    const startHp = m.currentHp;
    const tickDmg = Math.max(1, Math.floor(m.maxHp / 8));

    // STORY-0233: tickStatuses returns events with deferred apply closures.
    // Helper that drains each batch the way the combat machine does.
    const runTick = () => {
      const evs = tickStatuses(m);
      for (const e of evs) e.apply();
      return evs;
    };

    const t1 = runTick();
    expect(t1.some((e) => e.type === "status_tick")).toBe(true);
    expect(m.currentHp).toBe(startHp - tickDmg);

    // Run remaining ticks: status starts at duration 4, one tick consumed.
    runTick(); // 3 → 2
    runTick(); // 2 → 1
    const final = runTick(); // 1 → 0 (wear off)
    expect(final.some((e) => e.type === "status_wear_off")).toBe(true);
    expect(hasStatus(m, "poisoned")).toBe(false);
  });

  it("gatesAction returns the sleep instance and clears nothing on its own", () => {
    const m = Monster.spawn("rockitten", 5);
    applyStatus(m, "sleep");
    const gated = gatesAction(m);
    expect(gated?.slug).toBe("sleep");
    // Status should not auto-clear from gating; only tickStatuses removes it.
    expect(hasStatus(m, "sleep")).toBe(true);
  });

  it("burn halves melee output via meleeMultiplier", () => {
    const m = Monster.spawn("rockitten", 5);
    expect(meleeMultiplier(m)).toBe(1);
    applyStatus(m, "burn");
    expect(meleeMultiplier(m)).toBe(0.5);
  });

  it("clearStatus removes only the named slug", () => {
    const m = Monster.spawn("rockitten", 5);
    applyStatus(m, "poisoned");
    applyStatus(m, "burn");
    clearStatus(m, "poisoned");
    expect(hasStatus(m, "poisoned")).toBe(false);
    expect(hasStatus(m, "burn")).toBe(true);
  });
});
