/**
 * In-Game 24-Hour Clock & Shop Operating Hours System.
 * - Regular Shop Open Hours: 07:00 – 19:00 (villagers & customers can visit the shop).
 * - Night Rest Hours: 19:00 – 07:00 next day (shop closes for rest; no regular visitors,
 *   unless a special Late-Night Emergency Story Event occurs).
 * - Player Rest States:
 *   - 07:00 – 21:59: 'awake' (normal daytime / evening idle)
 *   - 22:00 – 23:59: 'sleepy' (late-night sleepy/yawning idle poses)
 *   - 00:00 – 06:59: 'sleeping' (lying asleep under blanket on the wooden bed)
 */

import { TimePhase } from '../types/game';

export const SHOP_OPEN_MINUTE = 7 * 60; // 07:00 (420)
export const SHOP_CLOSE_MINUTE = 19 * 60; // 19:00 (1140)
export const SLEEPY_START_MINUTE = 22 * 60; // 22:00 (1320)
export const SLEEP_START_MINUTE = 0; // 00:00 (0)
export const MINUTES_PER_DAY = 24 * 60; // 1440

export type PlayerRestState = 'awake' | 'sleepy' | 'sleeping';

/** Returns true during 07:00–18:59 when regular villagers may visit the shop. */
export function isShopOpenHours(clockMinute: number): boolean {
  const m = ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return m >= SHOP_OPEN_MINUTE && m < SHOP_CLOSE_MINUTE;
}

/**
 * Determine the protagonist's current rest posture from the 24-hour clock:
 * - 00:00 – 06:59 -> 'sleeping' (on the wooden bed until morning)
 * - 22:00 – 23:59 -> 'sleepy' (sleepy idle after 10 PM)
 * - 07:00 – 21:59 -> 'awake'
 */
export function getPlayerRestState(clockMinute: number): PlayerRestState {
  const m = ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  if (m < SHOP_OPEN_MINUTE) return 'sleeping'; // 00:00 – 06:59
  if (m >= SLEEPY_START_MINUTE) return 'sleepy'; // 22:00 – 23:59
  return 'awake'; // 07:00 – 21:59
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
 * 07:00 -> 12:00 -> 16:00 -> 19:00 (Đóng tiệm) -> 22:00 (Khuya buồn ngủ) -> 00:00 (Đi ngủ) -> 07:00 (Ngày mới).
 */
export function getNextClockMilestone(clockMinute: number): {
  nextMinute: number;
  crossesNewDay: boolean;
} {
  const m = ((Math.floor(clockMinute) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  if (m >= 7 * 60 && m < 12 * 60) {
    return { nextMinute: 12 * 60, crossesNewDay: false };
  }
  if (m >= 12 * 60 && m < 16 * 60) {
    return { nextMinute: 16 * 60, crossesNewDay: false };
  }
  if (m >= 16 * 60 && m < 19 * 60) {
    return { nextMinute: 19 * 60, crossesNewDay: false };
  }
  if (m >= 19 * 60 && m < 22 * 60) {
    return { nextMinute: 22 * 60, crossesNewDay: false };
  }
  if (m >= 22 * 60) {
    return { nextMinute: 0, crossesNewDay: false };
  }
  // During 00:00 – 06:59 -> advance to 07:00 morning of the next day
  return { nextMinute: SHOP_OPEN_MINUTE, crossesNewDay: true };
}
