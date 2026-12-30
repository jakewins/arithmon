let fixedTime: Date | undefined;

/** For QA: stop the clock at this time. Without a time it follows the computer again. */
export function setClock(time?: Date): void {
  fixedTime = time;
}

export const now = (): Date => fixedTime ?? new Date();

/** Upstream's `daytime`: 6:00 to 17:59. The tint and `stage_of_day` have other hours. */
export function isDaytime(): boolean {
  const hour = now().getHours();
  return hour >= 6 && hour < 18;
}

/** Counts the midnights of the computer's clock. The first day of the year 1 is 1, as upstream. */
export function dayNumber(): number {
  const time = now();
  return Date.UTC(time.getFullYear(), time.getMonth(), time.getDate()) / 86_400_000 + 719_163;
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const STAGES = ["night", "dawn", "morning", "afternoon", "dusk", "night"];

function seasonOf(dayOfYear: number): string {
  if (dayOfYear < 81) return "winter";
  if (dayOfYear < 173) return "spring";
  if (dayOfYear < 265) return "summer";
  return dayOfYear < 356 ? "autumn" : "winter";
}

/** What upstream knows about the time, under its names (time_handler.py). */
export function timeFacts(): Record<string, string> {
  const time = now();
  const [year, month, day] = [time.getFullYear(), time.getMonth(), time.getDate()];
  const dayOfYear = Math.round((Date.UTC(year, month, day) - Date.UTC(year, 0, 0)) / 86_400_000);
  return {
    hour: String(time.getHours()),
    day_of_year: String(dayOfYear),
    year: String(year),
    weekday: WEEKDAYS[time.getDay()],
    leap_year: String(new Date(year, 1, 29).getDate() === 29),
    daytime: String(isDaytime()),
    stage_of_day: STAGES[Math.floor(time.getHours() / 4)],
    season: seasonOf(dayOfYear),
  };
}
