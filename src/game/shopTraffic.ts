// Spaced customer arrivals across the open day (07:00 – 19:00) and door-crack order notes
// left when customers drop by while the keeper is away from the shop.

import { NPCS, POTIONS, type NpcId } from '../types/game';
import { isNpcAvailableAtClock } from './npcSchedules';
import { getVisitTone, type VisitTone } from './shopVisit';
import { SHOP_CLOSE_MINUTE, SHOP_OPEN_MINUTE } from './timeSystem';

export type ShopArrivalStatus =
  | 'scheduled' // Scheduled for later today; has not come to the shop yet
  | 'knocking'  // Dropped by while the keeper was away; waiting briefly outside before leaving
  | 'present'   // Entered the shop while the keeper was in
  | 'missed';   // Left the empty shop while the keeper was away (with or without a door note)

export interface ScheduledShopVisit {
  npcId: NpcId;
  /** Clock minute (07:00..18:15) when this visitor comes to the shop. */
  arriveAt: number;
  /** Clock minute when they leave if the keeper is still away from the shop. */
  leaveIfAwayAt: number;
  status: ShopArrivalStatus;
  /** Whether they slip a handwritten order note into the door crack if missed while away. */
  willLeaveNote: boolean;
  /** Came back today because of yesterday's promise. */
  isPromise?: boolean;
}

export interface DoorNote {
  id: string;
  npcId: NpcId;
  /** Approximate clock minute they stopped by the empty shop. */
  visitedAt: number;
  /** Index into NPCS[npcId].orders. */
  orderIdx: number;
  /** Note text with standard {ta}/{ban} tokens. */
  message: string;
  /** False until the keeper picks up and reads the note in the shop. */
  read: boolean;
  /** True once the keeper delivers the order from this note. */
  fulfilled: boolean;
}

/** Latest arrival time so a late visitor still has time before 19:00 closing. */
const LATEST_ARRIVAL_MINUTE = SHOP_CLOSE_MINUTE - 45; // 18:15
/** Minimum quiet gap between wave anchor bands so visitors don't clump together. */
const DWELL_MIN_MINUTES = 25;
const DWELL_RANGE_MINUTES = 16; // 25..40 in-game minutes

const snap5 = (m: number) => Math.round(m / 5) * 5;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const NOTE_STANDARD: Record<VisitTone, string> = {
  warm: 'Ghé tiệm mà không thấy {ban} đâu, chắc {ban} đang đi hái thuốc rồi. {Ta} đang cần {potion} — khi nào về {ban} xem thử nhé, có thì mang qua giúp {ta} với!',
  neutral: '{Ta} ghé tiệm nhưng không gặp {ban}. Hôm nay {ta} cần mua {potion}. Lúc nào về tiện pha thì gửi giúp {ta} nhé.',
  reserved: 'Ghé tiệm không gặp. {Ta} cần {potion}. Lúc nào có, gửi {ta}.',
};

const NOTE_PROMISED: Record<VisitTone, string> = {
  warm: 'Như đã hẹn hôm qua {ta} có ghé tiệm, nhưng thấy cửa đóng. {Ta} vẫn đang cần {potion} nhé, khi nào về {ban} mang qua cho {ta} với!',
  neutral: 'Hôm qua hẹn hôm nay mà ghé tiệm không thấy {ban}. {Ta} vẫn đang cần {potion}.',
  reserved: 'Đúng hẹn nhưng không gặp. Vẫn cần {potion}.',
};

const NOTE_OVERRIDES: Partial<Record<NpcId, string>> = {
  ba_may:
    'Bà ghé qua mà không thấy cháu ở tiệm, chắc cháu ra rừng hái lá rồi. Bà đang cần {potion}, khi nào rảnh cháu pha cho bà một lọ nhé, đừng vội kẻo mệt.',
  ti_na:
    'Em ghé tiệm mà không thấy {chị|anh} đâu hết! Em cần mua {potion}, lúc nào {chị|anh} về thì mang cho em với nha!',
  linnea:
    'Em ghé tiệm mà không thấy {chị|anh} đâu hết! Em cần mua {potion}, lúc nào {chị|anh} về thì cho em biết với nha!',
};

/** What the customer says when the keeper brings the potion after reading their door note. */
export const DOOR_NOTE_DELIVERY_LINES: Record<VisitTone, string> = {
  warm: 'Ơ, {ban} đọc được mẩu giấy {ta} gài khe cửa rồi à? Cảm ơn {ban} cất công mang thuốc tới cho {ta} nhé!',
  neutral: '{Ban} thấy giấy nhắn {ta} gài ở cửa rồi à? Cảm ơn {ban} đã mang thuốc tới.',
  reserved: '{Ban} đọc được giấy nhắn rồi. Tốt. Cảm ơn {ban}.',
};

function formatOrderPotionNames(npcId: NpcId, orderIdx: number): string {
  const npc = NPCS[npcId];
  const order = npc.orders[orderIdx % npc.orders.length];
  const names = order.acceptedPotions
    .map((pid) => POTIONS[pid]?.name)
    .filter((name): name is string => Boolean(name));
  if (names.length === 0) return 'một lọ thuốc';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} hoặc ${names[1]}`;
  return `${names[0]}, ${names[1]} hoặc loại tương tự`;
}

export function buildDoorNoteMessage(npcId: NpcId, orderIdx: number, isPromise = false): string {
  const potionText = formatOrderPotionNames(npcId, orderIdx);
  const template = isPromise
    ? NOTE_PROMISED[getVisitTone(npcId)]
    : NOTE_OVERRIDES[npcId] ?? NOTE_STANDARD[getVisitTone(npcId)];
  return template.replace('{potion}', potionText);
}

/** Probability that an order-bearing visitor leaves a note when the shop is empty. */
export function doorNoteLeaveChance(npcId: NpcId, isPromise = false): number {
  if (isPromise) return 0.85;
  const tone = getVisitTone(npcId);
  if (tone === 'warm') return 0.75;
  if (tone === 'neutral') return 0.62;
  return 0.42;
}

/** Open-hour 5-minute ticks when this NPC is out and about. */
function getAvailableShopMinutes(npcId: NpcId, rarePresent: NpcId[]): number[] {
  const opts = { rarePresentNpcs: rarePresent };
  const mins: number[] = [];
  for (let m = SHOP_OPEN_MINUTE; m <= LATEST_ARRIVAL_MINUTE; m += 5) {
    if (isNpcAvailableAtClock(npcId, m, opts)) mins.push(m);
  }
  if (mins.length > 0) return mins;
  // Fallback if an NPC has no daytime out slot
  for (let m = SHOP_OPEN_MINUTE + 60; m <= LATEST_ARRIVAL_MINUTE - 30; m += 15) {
    mins.push(m);
  }
  return mins;
}

/** Partition `n` visitors into spaced wave sizes (1–2 each, never dumping all at once when n >= 3). */
function pickWaveSizes(n: number, isFirstDay: boolean, rng: () => number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [1];
  if (n === 2) {
    if (isFirstDay) return [1, 1];
    return rng() < 0.75 ? [1, 1] : [2];
  }
  if (n === 3) {
    if (isFirstDay) return rng() < 0.65 ? [1, 1, 1] : [1, 2];
    const r = rng();
    if (r < 0.5) return [1, 1, 1];
    if (r < 0.75) return [1, 2];
    return [2, 1];
  }
  if (n === 4) {
    const r = rng();
    if (r < 0.35) return [1, 2, 1];
    if (r < 0.7) return [2, 1, 1];
    return [1, 1, 2];
  }
  // 5+ visitors (e.g. busy day + promised returns): split into 3–4 waves of 1–2 (at most 3)
  const sizes: number[] = [];
  let rem = n;
  while (rem > 0) {
    if (rem <= 2) {
      sizes.push(rem);
      rem = 0;
    } else if (sizes.length >= 3) {
      sizes.push(rem);
      rem = 0;
    } else {
      const take = rng() < 0.55 ? 2 : 1;
      sizes.push(take);
      rem -= take;
    }
  }
  return sizes;
}

/** Time bands for W waves across 07:00 – 18:15 with genuine quiet gaps between waves. */
function getWaveBands(waveCount: number, isFirstDay: boolean): [number, number][] {
  if (waveCount <= 1) {
    return isFirstDay ? [[SHOP_OPEN_MINUTE, SHOP_OPEN_MINUTE + 5]] : [[440, 1020]];
  }
  if (waveCount === 2) {
    return isFirstDay
      ? [
          [SHOP_OPEN_MINUTE, SHOP_OPEN_MINUTE],
          [780, 1020],
        ]
      : [
          [435, 675],  // 07:15 – 11:15
          [815, 1065], // 13:35 – 17:45 (min gap 140m)
        ];
  }
  if (waveCount === 3) {
    return [
      isFirstDay ? [SHOP_OPEN_MINUTE, SHOP_OPEN_MINUTE] : [430, 585], // 07:00 or 07:10 – 09:45
      [705, 845],  // 11:45 – 14:05 (min gap 120m)
      [960, 1080], // 16:00 – 18:00 (min gap 115m)
    ];
  }
  // 4+ waves: evenly spaced bands with 75m gaps between them
  const totalSpan = LATEST_ARRIVAL_MINUTE - (SHOP_OPEN_MINUTE + 10);
  const gap = 75;
  const bandWidth = Math.max(40, Math.floor((totalSpan - gap * (waveCount - 1)) / waveCount));
  const bands: [number, number][] = [];
  for (let i = 0; i < waveCount; i++) {
    const start = SHOP_OPEN_MINUTE + 10 + i * (bandWidth + gap);
    const end = Math.min(LATEST_ARRIVAL_MINUTE, start + bandWidth);
    bands.push([isFirstDay && i === 0 ? SHOP_OPEN_MINUTE : start, isFirstDay && i === 0 ? SHOP_OPEN_MINUTE : end]);
  }
  return bands;
}

/**
 * Build a full-day spaced shop arrival schedule for today's visitors.
 * Visitors arrive in waves of 1–2 with quiet stretches in between, matching each NPC's schedule.
 */
export function buildShopArrivalSchedule(params: {
  visitors: NpcId[];
  orders: Record<NpcId, number | null>;
  rarePresent: NpcId[];
  promisedIds?: NpcId[];
  isFirstDay?: boolean;
  /** If the keeper starts the day inside the shop at `initialClockMinute`, visitors due now enter immediately. */
  initialInShop?: boolean;
  initialClockMinute?: number;
  rng?: () => number;
}): ScheduledShopVisit[] {
  const {
    visitors,
    orders,
    rarePresent,
    promisedIds = [],
    isFirstDay = false,
    initialInShop = false,
    initialClockMinute = SHOP_OPEN_MINUTE,
    rng = Math.random,
  } = params;

  if (visitors.length === 0) return [];

  const promisedSet = new Set(promisedIds);
  const waveSizes = pickWaveSizes(visitors.length, isFirstDay, rng);
  const bands = getWaveBands(waveSizes.length, isFirstDay);

  // Precompute available minutes per visitor
  const availMap = new Map<NpcId, number[]>();
  for (const id of visitors) {
    availMap.set(id, getAvailableShopMinutes(id, rarePresent));
  }

  const remaining = [...visitors];
  const waveBuckets: NpcId[][] = waveSizes.map(() => []);

  // Day 1: pin an order-bearing visitor who is awake at 07:00 to Wave 0 so Day 1 opens smoothly
  if (isFirstDay && remaining.length > 0 && waveSizes[0] > 0) {
    const openerIdx =
      remaining.findIndex((id) => orders[id] !== null && (availMap.get(id)?.includes(SHOP_OPEN_MINUTE) ?? false)) !== -1
        ? remaining.findIndex((id) => orders[id] !== null && (availMap.get(id)?.includes(SHOP_OPEN_MINUTE) ?? false))
        : remaining.findIndex((id) => orders[id] !== null);
    const pickIdx = openerIdx >= 0 ? openerIdx : 0;
    const [opener] = remaining.splice(pickIdx, 1);
    waveBuckets[0].push(opener);
  }

  // Assign remaining visitors to waves, placing narrower-schedule NPCs first so everyone lands in a valid band
  remaining.sort((a, b) => (availMap.get(a)?.length ?? 0) - (availMap.get(b)?.length ?? 0));

  for (const npcId of remaining) {
    const mins = availMap.get(npcId) ?? [];
    // Find open wave slots whose band overlaps this NPC's availability
    const compatibleWaveIdxs: number[] = [];
    const openWaveIdxs: number[] = [];
    for (let w = 0; w < waveSizes.length; w++) {
      if (waveBuckets[w].length >= waveSizes[w]) continue;
      openWaveIdxs.push(w);
      const [lo, hi] = bands[w];
      if (mins.some((m) => m >= lo && m <= hi)) compatibleWaveIdxs.push(w);
    }
    const pool = compatibleWaveIdxs.length > 0 ? compatibleWaveIdxs : openWaveIdxs;
    const chosenWave = pool[Math.floor(rng() * pool.length)] ?? 0;
    waveBuckets[chosenWave].push(npcId);
  }

  const entries: ScheduledShopVisit[] = [];

  for (let w = 0; w < waveBuckets.length; w++) {
    const members = waveBuckets[w];
    if (members.length === 0) continue;
    const [bandLo, bandHi] = bands[w];

    // Pick a base arrival minute for this wave inside [bandLo, bandHi]
    const anchorNpc = members[0];
    const anchorAvail = availMap.get(anchorNpc) ?? [];
    const inBand = anchorAvail.filter((m) => m >= bandLo && m <= bandHi);
    let waveBase: number;
    if (isFirstDay && w === 0) {
      waveBase = SHOP_OPEN_MINUTE;
    } else if (inBand.length > 0) {
      waveBase = inBand[Math.floor(rng() * inBand.length)];
    } else if (anchorAvail.length > 0) {
      // Closest available minute to the band midpoint
      const mid = (bandLo + bandHi) / 2;
      waveBase = anchorAvail.reduce((best, m) =>
        Math.abs(m - mid) < Math.abs(best - mid) ? m : best,
      );
    } else {
      waveBase = snap5(bandLo + rng() * Math.max(0, bandHi - bandLo));
    }

    members.forEach((npcId, idx) => {
      const avail = availMap.get(npcId) ?? [];
      let arriveAt: number;
      if (idx === 0) {
        arriveAt = clamp(snap5(waveBase), SHOP_OPEN_MINUTE, LATEST_ARRIVAL_MINUTE);
      } else {
        // Wave-mates arrive within 0–15 minutes of each other
        const offset = snap5(rng() * 15);
        const desired = clamp(waveBase + offset, SHOP_OPEN_MINUTE, LATEST_ARRIVAL_MINUTE);
        const nearAvail = avail.filter((m) => Math.abs(m - desired) <= 25);
        if (nearAvail.length > 0) {
          arriveAt = nearAvail[Math.floor(rng() * nearAvail.length)];
        } else {
          const bandAvail = avail.filter((m) => m >= bandLo && m <= bandHi);
          arriveAt =
            bandAvail.length > 0
              ? bandAvail[Math.floor(rng() * bandAvail.length)]
              : avail.length > 0
                ? avail[Math.floor(rng() * avail.length)]
                : desired;
        }
      }

      const dwell = DWELL_MIN_MINUTES + Math.floor(rng() * DWELL_RANGE_MINUTES);
      const leaveIfAwayAt = Math.min(SHOP_CLOSE_MINUTE, arriveAt + dwell);
      const isPromise = promisedSet.has(npcId);
      const hasOrder = orders[npcId] !== null;
      const willLeaveNote = hasOrder && rng() < doorNoteLeaveChance(npcId, isPromise);
      const startsPresent = initialInShop && initialClockMinute >= arriveAt;

      entries.push({
        npcId,
        arriveAt,
        leaveIfAwayAt,
        status: startsPresent ? 'present' : 'scheduled',
        willLeaveNote,
        isPromise,
      });
    });
  }

  entries.sort((a, b) => a.arriveAt - b.arriveAt);
  return entries;
}

export interface StepShopArrivalsResult {
  schedule: ScheduledShopVisit[];
  changed: boolean;
  /** Customers who just entered the shop while the keeper is inside. */
  justEntered: NpcId[];
  /** New door notes silently slipped into the door crack while the keeper was away. */
  newDoorNotes: DoorNote[];
  /** Visitors who stopped by while the keeper was away and left without any note. */
  missedWithoutNote: NpcId[];
}

/**
 * Advance customer arrivals as time progresses or the keeper enters/leaves the shop.
 * Completely pure so both runtime and unit tests share identical transitions.
 */
export function stepShopArrivals(params: {
  schedule: ScheduledShopVisit[];
  clockMinute: number;
  isShopOpenNow: boolean;
  inShop: boolean;
  isResting: boolean;
  orders: Record<NpcId, number | null>;
  departedNpcs: NpcId[];
  day: number;
}): StepShopArrivalsResult {
  const {
    schedule,
    clockMinute,
    isShopOpenNow,
    inShop,
    isResting,
    orders,
    departedNpcs,
    day,
  } = params;

  let changed = false;
  const justEntered: NpcId[] = [];
  const newDoorNotes: DoorNote[] = [];
  const missedWithoutNote: NpcId[] = [];

  const makeMissed = (v: ScheduledShopVisit): ScheduledShopVisit => {
    changed = true;
    const orderIdx = orders[v.npcId];
    if (v.willLeaveNote && orderIdx !== null) {
      newDoorNotes.push({
        id: `note_d${day}_${v.npcId}_${v.arriveAt}`,
        npcId: v.npcId,
        visitedAt: v.arriveAt,
        orderIdx,
        message: buildDoorNoteMessage(v.npcId, orderIdx, Boolean(v.isPromise)),
        read: false,
        fulfilled: false,
      });
    } else {
      missedWithoutNote.push(v.npcId);
    }
    return { ...v, status: 'missed' };
  };

  const nextSchedule = schedule.map((v): ScheduledShopVisit => {
    if (v.status === 'present' || v.status === 'missed') return v;
    if (departedNpcs.includes(v.npcId)) return v;

    if (!isShopOpenNow) {
      // Closing time arrived while they were waiting outside the empty shop
      if (v.status === 'knocking') {
        return makeMissed(v);
      }
      return v;
    }

    if (v.status === 'scheduled') {
      if (clockMinute < v.arriveAt) return v;
      if (inShop) {
        if (isResting) return v; // Closed sign hung while keeper rests inside
        changed = true;
        justEntered.push(v.npcId);
        return { ...v, status: 'present' };
      }
      // Keeper is away from the shop
      if (clockMinute >= v.leaveIfAwayAt) {
        return makeMissed(v);
      }
      changed = true;
      return { ...v, status: 'knocking' };
    }

    // v.status === 'knocking'
    if (inShop) {
      if (isResting) return v;
      changed = true;
      justEntered.push(v.npcId);
      return { ...v, status: 'present' };
    }
    if (clockMinute >= v.leaveIfAwayAt) {
      return makeMissed(v);
    }
    return v;
  });

  return {
    schedule: changed ? nextSchedule : schedule,
    changed,
    justEntered,
    newDoorNotes,
    missedWithoutNote,
  };
}

/**
 * Filter today's order map so the keeper NEVER magically knows about:
 * - future shop visitors who haven't arrived yet ('scheduled' / 'knocking')
 * - missed visitors who left no note
 * - missed visitors whose door-crack note hasn't been picked up and read yet!
 */
export function getVisibleNpcOrders(params: {
  npcOrders: Record<NpcId, number | null>;
  schedule: ScheduledShopVisit[];
  doorNotes: DoorNote[];
}): Record<NpcId, number | null> {
  const { npcOrders, schedule, doorNotes } = params;
  const visitByNpc = new Map<NpcId, ScheduledShopVisit>();
  for (const v of schedule) visitByNpc.set(v.npcId, v);
  const noteByNpc = new Map<NpcId, DoorNote>();
  for (const n of doorNotes) noteByNpc.set(n.npcId, n);

  const visible = { ...npcOrders };
  for (const [npcId, visit] of visitByNpc.entries()) {
    if (visit.status === 'present') continue;
    if (visit.status === 'scheduled' || visit.status === 'knocking') {
      visible[npcId] = null;
      continue;
    }
    // visit.status === 'missed'
    const note = noteByNpc.get(npcId);
    if (!note || !note.read || note.fulfilled) {
      visible[npcId] = null;
    }
  }
  return visible;
}

/** All text templates in this module, for automated token verification. */
export function allShopTrafficLines(): { key: string; text: string }[] {
  const out: { key: string; text: string }[] = [];
  for (const tone of Object.keys(NOTE_STANDARD) as VisitTone[]) {
    out.push({ key: `doorNote.std.${tone}`, text: NOTE_STANDARD[tone].replace('{potion}', 'Thuốc Hồi Sức') });
    out.push({ key: `doorNote.promise.${tone}`, text: NOTE_PROMISED[tone].replace('{potion}', 'Thuốc Hồi Sức') });
    out.push({ key: `doorNote.delivery.${tone}`, text: DOOR_NOTE_DELIVERY_LINES[tone] });
  }
  for (const [id, text] of Object.entries(NOTE_OVERRIDES)) {
    if (text) out.push({ key: `doorNote.override.${id}`, text: text.replace('{potion}', 'Thuốc Hồi Sức') });
  }
  return out;
}
