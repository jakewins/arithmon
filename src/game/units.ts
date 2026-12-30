export type Units = "metric" | "imperial";

const KEY = "arithmon_units";
const POUNDS_PER_KG = 2.2046;
const FEET_PER_CM = 0.032808399;
const MILES_PER_KM = 0.6213711922;

/** An option of this browser, not of a save. */
export function getUnits(): Units {
  try {
    return localStorage.getItem(KEY) === "imperial" ? "imperial" : "metric";
  } catch {
    return "metric";
  }
}

export function setUnits(units: Units): void {
  try {
    localStorage.setItem(KEY, units);
  } catch {
    // The storage is blocked, so the choice is lost.
  }
}

/** Python's rounding, which upstream uses: 0.5 gives 0, and 3.5 gives 4. */
export function roundHalfToEven(value: number): number {
  return value % 1 === 0.5 ? 2 * Math.round(value / 2) : Math.round(value);
}

export function weightText(kg: number): { value: number; unit: string } {
  if (getUnits() === "imperial") return { value: roundHalfToEven(kg * POUNDS_PER_KG), unit: "lb" };
  return { value: roundHalfToEven(kg), unit: "kg" };
}

export function heightText(cm: number): { value: number; unit: string } {
  if (getUnits() === "imperial") return { value: roundHalfToEven(cm * FEET_PER_CM), unit: "ft" };
  return { value: roundHalfToEven(cm), unit: "cm" };
}

/** A step is a metre. As upstream, at least one digit after the point and at most two. */
export function distanceText(steps: number): { value: string; unit: string } {
  const round = (value: number) => roundHalfToEven(value * 100) / 100;
  const km = round(steps / 1000);
  const isImperial = getUnits() === "imperial";
  const value = isImperial ? round(km * MILES_PER_KM) : km;
  return {
    value: value % 1 === 0 ? value.toFixed(1) : String(value),
    unit: isImperial ? "mi" : "km",
  };
}
