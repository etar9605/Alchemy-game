/**
 * In-Game 24-Hour Clock & Shop Operating Hours System.
 * - Regular Shop Open Hours: 07:00 – 19:00 (villagers & customers can visit the shop).
 * - Night Rest Hours: 19:00 – 07:00 next day (shop closes for rest; no regular visitors,
 *   unless a special Late-Night Emergency Story Event occurs).
 * - Player Rest States (with a cozy randomized nightly bedtime between 23:15 and 00:30):
 *   - 07:00 – 21:59                 : 'awake' (normal daytime / evening idle)
 *   - 22:00 – (bedtime - 45 min)    : 'sleepy_cloak' (sleepy/yawning, still wearing hat & cloak)
 *   - (bedtime - 45 min) – bedtime  : 'sleepy_undressed' (took off hat & folded cloak onto a table/chair/shelf)
 *   - bedtime – 06:59               : 'sleeping' (lying asleep under blanket on the wooden bed; hat & cloak stay folded on furniture)
 */

import { TimePhase } from '../types/game';

export const SHOP_OPEN_MINUTE = 7 * 60; // 07:00 (420)
export const SHOP_CLOSE_MINUTE = 19 * 60; // 19:00 (1140)
export const SLEEPY_START_MINUTE = 22 * 60; // 22:00 (1320)
export const SLEEP_START_MINUTE = 0; // 00:00 (0)
export const DEFAULT_BEDTIME_DAY_MINUTE = 24 * 60; // 00:00 expressed in day-relative minutes
export const UNDRESS_LEAD_MINUTES = 45; // Undress & fold cloak/hat 45 in-game minutes before bedtime
export const MINUTES_PER_DAY = 24 * 60; // 1440

/** Nightly bedtime choices in day-relative minutes (23:15 to 00:30). */
const BEDTIME_CANDIDATES = [
  23 * 60 + 15, // 23:15
  23 * 60 + 30, // 23:30
  23 * 60 + 45, // 23:45
  24 * 60,      // 00:00
  24 * 60 + 15, // 00:15
  24 * 60 + 30, // 00:30
] as const;

export type PlayerRestState = 'awake' | 'sleepy_cloak' | 'sleepy_undressed' | 'sleeping';

/** Pick a cozy random bedtime between 23:15 and 00:30 for the current evening. */
export function pickDailyBedtimeDayMinute(rng: () => number = Math.random): number {
  const idx = Math.floor(rng() * BEDTIME_CANDIDATES.length);
  return BEDTIME_CANDIDATES[Math.max(0, Math.min(BEDTIME_CANDIDATES.length - 1, idx))];
}

/**
 * Convert a 24h clock minute (0..1439) to a day-relative minute anchored at 07:00:
 * - 07:00..23:59 -> 420..1439
 * - 00:00..06:59 -> 1440..1859
 */
export function toDayRelativeMinute(clockMinute: number): number {
  const m = ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return m < SHOP_OPEN_MINUTE ? m + MINUTES_PER_DAY : m;
}

/** Format a day-relative minute (e.g. 1440 -> "00:00", 1455 -> "00:15", 1410 -> "23:30"). */
export function formatDayRelativeTime(dayMinute: number): string {
  const normalized = ((Math.floor(dayMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Returns true during 07:00–18:59 when regular villagers may visit the shop. */
export function isShopOpenHours(clockMinute: number): boolean {
  const m = ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return m >= SHOP_OPEN_MINUTE && m < SHOP_CLOSE_MINUTE;
}

/**
 * Determine the protagonist's current rest posture from the 24-hour clock & tonight's bedtime:
 * - 07:00 – 21:59                  -> 'awake'
 * - 22:00 – (bedtime - 45 min)     -> 'sleepy_cloak' (sleepy still wearing hat & cloak)
 * - (bedtime - 45 min) – bedtime   -> 'sleepy_undressed' (hat & cloak folded on table/chair/shelf)
 * - bedtime – 06:59                -> 'sleeping' (asleep in bed until morning)
 */
export function getPlayerRestState(
  clockMinute: number,
  bedtimeDayMinute: number = DEFAULT_BEDTIME_DAY_MINUTE,
): PlayerRestState {
  const rel = toDayRelativeMinute(clockMinute);
  if (rel >= bedtimeDayMinute) return 'sleeping';
  if (rel >= Math.max(SLEEPY_START_MINUTE + 15, bedtimeDayMinute - UNDRESS_LEAD_MINUTES)) {
    return 'sleepy_undressed';
  }
  if (rel >= SLEEPY_START_MINUTE) return 'sleepy_cloak';
  return 'awake';
}

/** Map clock minute (0..1439) to the 4 visual lighting & forage forecast phases. */
export function getTimePhaseFromMinute(clockMinute: number): TimePhase {
  const m = ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  if (m >= 7 * 60 && m < 12 * 60) return 'MORNING'; // 07:00 – 11:59
  if (m >= 12 * 60 && m < 16 * 60) return 'AFTERNOON'; // 12:00 – 15:59
  if (m >= 16 * 60 && m < 19 * 60) return 'DUSK'; // 16:00 – 18:59
  return 'NIGHT'; // 19:00 – 06:59
}

/** Format clock minute as 24h "HH:MM", rounded down to 5-minute display ticks for clean readability. */
export function formatClockTime(clockMinute: number): string {
  const normalized =
    ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const snapped = Math.floor(normalized / 5) * 5;
  const hh = Math.floor(snapped / 60);
  const mm = snapped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/**
 * Advance clock by `deltaMinutes` and detect if we crossed 07:00 (new morning) or 19:00 (shop closing).
 */
export function advanceClockMinute(
  prevMinute: number,
  deltaMinutes: number,
): {
  nextMinute: number;
  crossedNewMorning: boolean;
  crossedClosingTime: boolean;
} {
  const prev = ((prevMinute % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const rawNext = prev + deltaMinutes;
  const nextMinute = rawNext % MINUTES_PER_DAY;

  const crossedClosingTime = prev < SHOP_CLOSE_MINUTE && rawNext >= SHOP_CLOSE_MINUTE;
  // New day triggers when passing from pre-dawn (< 07:00) into 07:00+
  const crossedNewMorning =
    (prev < SHOP_OPEN_MINUTE && rawNext >= SHOP_OPEN_MINUTE) ||
    rawNext >= MINUTES_PER_DAY + SHOP_OPEN_MINUTE;

  return {
    nextMinute,
    crossedNewMorning,
    crossedClosingTime,
  };
}

/**
 * Jump to the next major time-of-day milestone when the player clicks the HUD clock:
 * 07:00 -> 12:00 -> 16:00 -> 19:00 (Đóng tiệm) -> 22:00 (Buồn ngủ)
 * -> bedtime - 45m (Cởi mũ & gấp áo choàng) -> bedtime (Đi ngủ) -> 07:00 (Ngày mới).
 */
export function getNextClockMilestone(
  clockMinute: number,
  bedtimeDayMinute: number = DEFAULT_BEDTIME_DAY_MINUTE,
): {
  nextMinute: number;
  crossesNewDay: boolean;
} {
  const rel = toDayRelativeMinute(clockMinute);
  const undressDayMinute = Math.max(SLEEPY_START_MINUTE + 15, bedtimeDayMinute - UNDRESS_LEAD_MINUTES);
  const milestones = [
    12 * 60,
    16 * 60,
    19 * 60,
    SLEEPY_START_MINUTE,
    undressDayMinute,
    bedtimeDayMinute,
  ];

  for (const targetRel of milestones) {
    if (rel < targetRel) {
      return {
        nextMinute: targetRel % MINUTES_PER_DAY,
        crossesNewDay: false,
      };
    }
  }
  // Already past bedtime -> advance to 07:00 morning of the next day
  return { nextMinute: SHOP_OPEN_MINUTE, crossesNewDay: true };
}
