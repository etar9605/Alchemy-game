// How a customer visit plays out at the counter: what the customer remembers about this visit,
// how they answer each farewell choice (by personality and closeness), when they notice a
// "sold out" that isn't true, and the next-day promise after "missing ingredients".
// Plan: docs/ke-hoach-khach-ghe-tiem.md
import type { NpcId, NpcShopGood, PlacedShopPotion, PotionId, PotionItem } from '../types/game';
import { NPCS } from '../types/game';
import { NPC_WARMTH, affectionLoss } from './affection';
import { SHOP_CLOSE_MINUTE, SHOP_OPEN_MINUTE } from './timeSystem';
import { isNpcAvailableAtClock } from './npcSchedules';

/** What happened in this customer's visit today (kept in memory, cleared each day). */
export interface ShopVisitLog {
  turns: number;
  waitingBrew: boolean;
  brewTries: number;
  sold: 'none' | 'match' | 'wrong';
  liedOutOfStock: boolean;
  nudged: boolean;
  /** Bottles brewed while this customer waited (clue 2). */
  brewedUids: string[];
  caughtLie: boolean;
  /** What the customer said when served (shown while they linger). */
  thanks?: string;
  /** The farewell choice used when they left without buying. */
  leftAfter?: FarewellChoice | 'patience' | 'closing';
  /** Waiting in the shop while the keeper runs out for vials or label paper:
   *  'told' = agreed to wait, keeper still inside; 'away' = keeper has left the shop. */
  supplyWait?: SupplyWait;
  /** Clock minute the keeper stepped out while this customer agreed to wait. */
  supplyLeftAt?: number;
  /** Was waiting for the supply run when the shop closed (late delivery ships free). */
  closedWhileSupplyWait?: boolean;
}

export type SupplyWait = 'none' | 'told' | 'away';

export const emptyVisitLog = (): ShopVisitLog => ({
  turns: 0,
  waitingBrew: false,
  brewTries: 0,
  sold: 'none',
  liedOutOfStock: false,
  nudged: false,
  brewedUids: [],
  caughtLie: false,
});

export type VisitTone = 'warm' | 'neutral' | 'reserved';
export type VisitBand = 'far' | 'known' | 'close';
export type FarewellChoice = 'A' | 'B' | 'C' | 'D' | 'E';

export function getVisitTone(npcId: NpcId): VisitTone {
  const w = NPC_WARMTH[npcId] ?? 1;
  return w >= 1.1 ? 'warm' : w <= 0.8 ? 'reserved' : 'neutral';
}

export function getVisitBand(points: number): VisitBand {
  return points >= 580 ? 'close' : points >= 150 ? 'known' : 'far';
}

type ToneBandTable = Record<VisitTone, Record<VisitBand, string>>;
type ToneTable = Record<VisitTone, string>;

// ---- MC lines (buttons) ----
export const MC_FAREWELL_LINES: Record<FarewellChoice, string> = {
  A: 'Xin lỗi {goi}, hôm nay tiệm chưa có loại thuốc đó{ạ}.',
  B: 'Mẻ này {xung} chưa đủ nguyên liệu, mai {goi} ghé lại nhé{ạ}?',
  C: 'Hôm nay {xung} hơi bận, {goi} thông cảm ghé lại sau nhé{ạ}.',
  D: '{Xung} chào {goi}{ạ}.',
  E: 'Tiệm vừa hết lọ thuốc với giấy nhãn rồi, để {xung} chạy đi mua thêm rồi mang giao lại cho {goi} sau nhé{ạ}!',
};
/** "Wait here while I run out for vials / label paper": the customer stays in the shop. */
export const MC_SUPPLY_WAIT_LINE =
  'Tiệm vừa hết lọ hay giấy nhãn rồi, {goi} đứng chờ {xung} chạy đi mua một lát, về {xung} pha ngay nhé{ạ}!';
export const MC_SEE_OFF_LINE = 'Cảm ơn {goi} đã ghé, {goi} đi cẩn thận nhé{ạ}!';
export const MC_CORRECT_LINE = 'À… {xung} nhầm mất, đúng là còn đây{ạ}!';
export const MC_CORRECT_SUSPECT_LINE = 'À đúng rồi, là nó đấy{ạ}!';
export const MC_KEEP_LINE = 'Lọ đó {xung} đã hứa để dành cho người khác rồi{ạ}.';
export const MC_DENY_LINE = 'Lọ đó khác loại{ạ}, {goi} nhìn nhầm rồi.';

// ---- Customer answers ----
const REPLY_A: ToneBandTable = {
  warm: {
    far: 'Ồ, tiếc thật! Không sao đâu, hôm khác {ta} lại ghé.',
    known: 'Hết rồi à? Thôi, {ta} chờ được mà, có hàng nhớ để dành cho {ta} một lọ nhé!',
    close: 'Vậy để mai {ta} quay lại. {Ban} đừng lo, {ta} không giận đâu.',
  },
  neutral: {
    far: 'Vậy à. Thôi để hôm khác vậy.',
    known: 'Tiếc nhỉ. Khi nào có hàng {ban} nhắn {ta} một tiếng nhé.',
    close: 'Không sao, {ta} hiểu mà. Mai {ta} ghé lại.',
  },
  reserved: {
    far: '…Ừ. Hôm khác.',
    known: 'Hết thì thôi. {Ta} sẽ quay lại.',
    close: 'Được. {Ta} tin tiệm {ban} sẽ có sớm.',
  },
};

const REPLY_B: ToneTable = {
  warm: 'Ra là thiếu nguyên liệu! Vậy mai {ta} ghé lại, {ban} hái được gì hay nhớ kể {ta} nghe nhé.',
  neutral: 'Hiểu rồi. Mai {ta} quay lại.',
  reserved: 'Được. Mai.',
};

const REPLY_C: ToneBandTable = {
  warm: {
    far: 'À… vâng, vậy {ta} không làm phiền nữa.',
    known: 'Bận thế à? Thôi {ban} làm đi, {ta} về trước.',
    close: 'Đừng làm việc quá sức đấy nhé. Mai {ta} ghé.',
  },
  neutral: {
    far: 'Vậy {ta} về.',
    known: 'Ừ, thôi để lúc khác.',
    close: '{Ban} nghỉ tay chút đi. {Ta} về đây.',
  },
  reserved: {
    far: 'Hiểu.',
    known: '…Lần sau {ta} sẽ đến sớm hơn.',
    close: 'Đừng để mình kiệt sức.',
  },
};

const REPLY_D: ToneBandTable = {
  warm: {
    far: 'Ơ… {ta} còn chưa kịp mua gì mà… Thôi, chào {ban}.',
    known: 'Ơ kìa, {ban} quên {ta} đang chờ mua thuốc à? …Thôi được, {ta} về vậy.',
    close: '{Ban} hôm nay sao thế? Có chuyện gì thì kể {ta} nghe, đừng giữ trong lòng.',
  },
  neutral: {
    far: '…Vậy {ta} đi đây.',
    known: 'Tiệm hôm nay không bán cho {ta} à? Lạ thật.',
    close: 'Hôm nay {ban} có vẻ mệt. {Ta} về, mai ghé lại.',
  },
  reserved: {
    far: '(gật đầu, quay đi)',
    known: 'Hừm. {Ta} hiểu rồi.',
    close: '…{Ta} sẽ không hỏi. Nhưng lần sau, nói một câu cũng được.',
  },
};
const REPLY_D_ROMANCE = '{Ban} đuổi {ta} về thật đấy à? …Thôi được, tối nay {ta} ghé lại xem {ban} có ổn không.';

const REPLY_E: ToneTable = {
  warm: 'À, hết lọ với giấy nhãn hả? Không sao đâu, {ban} cứ chạy đi mua rồi mang giao cho {ta} sau cũng được nhé!',
  neutral: 'Hết lọ và giấy nhãn rồi à? Được, vậy {ban} mua thêm rồi giao cho {ta} nhé.',
  reserved: 'Hết lọ với giấy à? Được. Giao {ta} sau.',
};

const REPLY_SUPPLY_WAIT: ToneTable = {
  warm: 'Được chứ! {Ban} cứ đi đi, {ta} đứng đây ngắm kệ thuốc chờ {ban} về.',
  neutral: 'Ừ, {ta} chờ ở đây. {Ban} đi nhanh nhé.',
  reserved: 'Được. {Ta} chờ.',
};
const SUPPLY_BACK: ToneTable = {
  warm: '{Ban} về rồi! Mua được lọ với giấy chưa? {Ta} vẫn chờ đây nè.',
  neutral: 'Về rồi à. {Ta} vẫn đợi lọ thuốc lúc nãy đây.',
  reserved: 'Về rồi. {Ta} vẫn chờ.',
};
const SUPPLY_BACK_READY = 'Về rồi à! Có thuốc cho {ta} rồi chứ?';

/** Back later than they hoped: a grumble. */
const SUPPLY_BACK_LATE: ToneTable = {
  warm: '{Ban} về rồi à… {Ta} chờ hơi lâu đấy nhé, mỏi cả chân. Lọ thuốc của {ta} sao rồi?',
  neutral: 'Đi đâu mà lâu thế? {Ta} đứng chờ mãi. Lọ thuốc của {ta} đâu?',
  reserved: 'Lâu đấy. {Ta} không thích phải chờ.',
};
/** Back far too late: annoyed, and it shows. */
const SUPPLY_BACK_LONG: ToneTable = {
  warm: 'Trời ơi, {ban} đi đâu mà mãi mới về? {Ta} tưởng {ban} quên {ta} luôn rồi… Buồn ghê.',
  neutral: 'Bảo đi mua lọ một lát mà đi cả buổi. {Ta} bỏ cả việc để đứng đây chờ {ban} đấy.',
  reserved: '{Ban} nói đi một lát. {Ta} đã chờ quá lâu rồi.',
};

export function supplyWaitReply(npcId: NpcId): string {
  return REPLY_SUPPLY_WAIT[getVisitTone(npcId)];
}

/** How long the customer was gone from the keeper's sight, in game minutes. */
export type SupplyLateness = 'ok' | 'late' | 'long';
/** Game minutes the run should take; the clock runs 2 game min per real second in the day. */
export const SUPPLY_GRACE_BASE_MINUTES = 60;
/** Warm people wait longer before they mind; guarded ones less (by personality). */
export function supplyGraceMinutes(npcId: NpcId): number {
  return Math.round(SUPPLY_GRACE_BASE_MINUTES * (NPC_WARMTH[npcId] ?? 1));
}
export function supplyLateness(npcId: NpcId, waitedMinutes: number): SupplyLateness {
  const grace = supplyGraceMinutes(npcId);
  if (waitedMinutes <= grace) return 'ok';
  return waitedMinutes <= grace * 2 ? 'late' : 'long';
}
/** Affection lost for keeping them waiting: 0 on time, otherwise 1..3 by personality. */
export function supplyLatePenalty(npcId: NpcId, lateness: SupplyLateness): number {
  if (lateness === 'ok') return 0;
  return affectionLoss(npcId, lateness === 'late' ? 1 : 2);
}
/** Minutes waited between stepping out and coming back (same shop day). */
export function supplyWaitedMinutes(leftAt: number | undefined, now: number): number {
  return leftAt === undefined ? 0 : Math.max(0, now - leftAt);
}

/** What a customer who waited says when the keeper walks back in. */
export function supplyBackLine(npcId: NpcId, hasMatchingPotion: boolean, lateness: SupplyLateness = 'ok'): string {
  if (lateness === 'late') return SUPPLY_BACK_LATE[getVisitTone(npcId)];
  if (lateness === 'long') return SUPPLY_BACK_LONG[getVisitTone(npcId)];
  return hasMatchingPotion ? SUPPLY_BACK_READY : SUPPLY_BACK[getVisitTone(npcId)];
}

/** Per-NPC lines that replace the table for that situation. */
const OVERRIDES: Partial<Record<NpcId, Partial<Record<'D' | 'certain' | 'keep', string>>>> = {
  ti_na: {
    D: 'Ơ… {chị|anh} không bán cho em à? …Em về hỏi mẹ vậy.',
    certain: 'Ơ, lọ trên quầy kia mà {chị|anh}! Em thấy rõ luôn!',
  },
  linnea: {
    D: 'Ơ… {chị|anh} không bán cho em à? …Em về hỏi mẹ vậy.',
    certain: 'Ơ, lọ trên quầy kia mà {chị|anh}! Em thấy rõ luôn!',
  },
  ba_may: {
    D: 'Cháu bận thì thôi, bà về. Nhớ ăn uống đầy đủ đấy nhé.',
    keep: 'Ừ, để dành cho người cần hơn là phải. Bà không sao.',
  },
  to_tam: {
    D: 'Hửm. Lần sau đừng để {ta} đứng đợi vô ích.',
    certain: 'Hửm. {Ban} nói dối kém lắm đấy.',
  },
  illiasviel: {
    certain: 'Lọ thuốc ấy đang ở trên quầy. {Ta} không trách. Nhưng hiệp sĩ ghét bị dối.',
  },
};

/** NPCs who never take offence at being sent off. */
const NEVER_OFFENDED: ReadonlySet<NpcId> = new Set<NpcId>(['ba_may']);

export const WRONG_KIND_LINES: ToneTable = {
  warm: 'Không đúng loại {ta} cần lắm, nhưng thôi {ta} cầm về dùng tạm. Cảm ơn {ban}!',
  neutral: 'Không phải loại {ta} hỏi… nhưng thôi, được rồi.',
  reserved: 'Không đúng. Nhưng {ta} lấy.',
};

export const NUDGE_LINE = 'À mà {ban} ơi, lọ thuốc lúc nãy {ta} hỏi ấy, tiệm có không?';
export const PATIENCE_OUT_LINES: ToneTable = {
  warm: 'Ối, nói chuyện vui quá mà quên mất giờ! {Ta} phải đi rồi, lọ thuốc để hôm khác nhé.',
  neutral: 'Thôi, {ta} phải đi rồi. Lọ thuốc để hôm khác vậy.',
  reserved: '{Ta} còn việc. Thuốc để sau.',
};
/** Talk turns before the customer brings the potion up again (decision 4). */
export const NUDGE_AFTER_TURNS = 3;
export function patienceLimit(npcId: NpcId): number {
  const tone = getVisitTone(npcId);
  return tone === 'warm' ? 6 : tone === 'reserved' ? 4 : 5;
}

export const BREW_BACK_READY = 'Xong rồi à? Nhanh thật đấy!';
export const BREW_BACK_NOT_YET = 'Chưa được à? Không sao, {ta} chờ thêm chút.';
export const BREW_BACK_GIVE_UP = 'Thôi, chắc mẻ này khó. Mai {ta} ghé lại nhé.';
export const WAIT_BREW_LINE = 'Được chứ, {ban} cứ thong thả nhóm lửa pha chế, {ta} đứng ngắm kệ thuốc chờ một chút cũng được!';

export const GATHER_WHILE_WAITING_LINE = 'Được thôi, nhưng lọ thuốc của {ta} thì {ban} tính sao?';
export const NO_ORDER_SILENT_FAREWELL = 'Ơ, {ta} mới ghé chào thôi mà… Thôi, chào {ban} nhé!';
export const WRONG_KIND_FAREWELL = 'Thôi {ta} dùng tạm vậy. Chào {ban} nhé!';
export const CLOSING_LINE = 'Tiệm đóng cửa rồi, mai {ta} ghé.';

export const LATE_DELIVERY_LINE = 'Ơ, {ban} mang tới tận nơi cho {ta} à? Cảm ơn nhiều nhé!';
export const LATE_DELIVERY_AFTER_D = 'Ơ… {ban} mang tới tận đây à? Thôi, chuyện lúc nãy {ta} bỏ qua. Cảm ơn {ban}.';
export const LATE_DELIVERY_CAUGHT = 'Hửm, lọ "để dành cho người khác" đây à? Thôi, {ta} nhận. Cảm ơn {ban}.';

// ---- Next-day promise (3.10) ----
export const PROMISE_ARRIVAL: ToneTable = {
  warm: 'Như đã hẹn, hôm nay {ta} ghé lấy thuốc đây! {Ban} kịp pha chưa?',
  neutral: 'Hôm qua {ban} hẹn hôm nay. {Ta} đến rồi đây.',
  reserved: 'Đúng hẹn.',
};
export const PROMISE_KEPT: ToneTable = {
  warm: 'Đúng hẹn thật! {Ban} giữ lời ghê.',
  neutral: 'Đúng hẹn thật! {Ban} giữ lời ghê.',
  reserved: 'Tốt. {Ban} giữ lời.',
};
export const PROMISE_BROKEN: ToneTable = {
  warm: 'Lại thiếu nữa à? Thôi không sao, {ta} tìm cách khác vậy. {Ban} đừng áy náy nhé.',
  neutral: 'Lại thiếu nữa à? Thôi, {ta} tìm cách khác vậy.',
  reserved: 'Vậy {ta} tìm chỗ khác.',
};
export const PROMISE_MAX_DAYS = 3;

export interface PromisedOrder {
  orderIdx: number;
  fromDay: number;
  tries: number;
}

// ---- Noticing a "sold out" that isn't true (3.9) ----
export type LieClueKind = 'counter' | 'brewed' | 'room';
export interface LieClue {
  kind: LieClueKind;
  certain: boolean;
}

/** Customers who know potions well enough to recognise one across the room. */
export const POTION_SAVVY_NPCS: ReadonlySet<NpcId> = new Set<NpcId>([
  'lao_thao', 'thao_chi', 'lyra', 'to_tam', 'nguyet_linh',
]);

/** The strongest thing in the shop that shows the customer the potion is not sold out.
 *  Only bottles of an accepted kind that the keeper still owns count: after the last one
 *  is sold, "sold out" is simply true. Bottles only in the bag are invisible. */
export function findLieClue(params: {
  npcId: NpcId;
  acceptedPotions: PotionId[];
  potions: PotionItem[];
  shelfPotionIds: (string | null)[];
  placedPotions: PlacedShopPotion[];
  brewedUids: string[];
  inShop: boolean;
}): LieClue | null {
  if (!params.inShop) return null;
  const owned = new Set(
    params.potions.filter((p) => params.acceptedPotions.includes(p.potionId)).map((p) => p.uid),
  );
  if (owned.size === 0) return null;
  if (params.shelfPotionIds.some((uid) => uid !== null && owned.has(uid))) return { kind: 'counter', certain: true };
  if (params.brewedUids.some((uid) => owned.has(uid))) return { kind: 'brewed', certain: true };
  if (params.placedPotions.some((pp) => owned.has(pp.potionUid))) {
    return { kind: 'room', certain: POTION_SAVVY_NPCS.has(params.npcId) };
  }
  return null;
}

const CLUE_LINES: Record<'counter' | 'brewed' | 'room' | 'roomSavvy', ToneTable> = {
  counter: {
    warm: 'Ơ, nhưng lọ trên quầy kia chẳng phải đúng loại {ta} cần sao?',
    neutral: 'Hết rồi à? Thế lọ đang bày trên quầy kia là gì vậy?',
    reserved: 'Lọ trên quầy. Ngay trước mặt {ta}.',
  },
  brewed: {
    warm: 'Ơ, {ta} vừa nghe vạc sôi ùng ục, thơm cả gian tiệm mà? Không phải mẻ đó sao?',
    neutral: 'Lạ nhỉ, {ban} vừa pha xong, mùi còn chưa tan.',
    reserved: 'Mùi thuốc mới pha còn đây. {Ta} không ngửi nhầm.',
  },
  room: {
    warm: 'Thế cái lọ trên kệ đằng kia… không phải loại đó à? Hay {ta} nhìn nhầm nhỉ?',
    neutral: 'Lọ trên bàn đằng kia trông giống lắm. Không phải sao?',
    reserved: 'Lọ ở góc kia. Giống.',
  },
  roomSavvy: {
    warm: 'Màu ấy, mùi ấy, {ta} không nhầm được đâu. Lọ trên kệ kia đúng là loại {ta} cần mà!',
    neutral: 'Màu ấy, mùi ấy, {ta} không nhầm được đâu. Lọ trên kệ kia đúng là loại {ta} cần mà!',
    reserved: 'Màu lọ đó. {Ta} biết loại đó.',
  },
};

export function clueLine(npcId: NpcId, clue: LieClue): string {
  const override = clue.certain ? OVERRIDES[npcId]?.certain : undefined;
  if (override) return override;
  const key = clue.kind === 'room' && clue.certain ? 'roomSavvy' : clue.kind;
  return CLUE_LINES[key][getVisitTone(npcId)];
}

/** Narration when the customer walks in and a right bottle is in plain sight. */
export function clueForewarning(npcName: string, clue: LieClue | null): string | null {
  if (!clue) return null;
  if (clue.kind === 'counter') return `(${npcName} liếc nhìn mấy lọ thuốc trên quầy.)`;
  if (clue.kind === 'room') return `(${npcName} ngắm mấy lọ thuốc trên kệ.)`;
  return null;
}

export type CaughtResponse = 'correct' | 'keep' | 'deny';
const CAUGHT_REPLIES: Record<CaughtResponse, ToneTable> = {
  correct: {
    warm: 'Hì, {ta} biết ngay mà! Cảm ơn {ban} nhé.',
    neutral: 'Vậy thì tốt quá.',
    reserved: 'Ừ.',
  },
  keep: {
    warm: 'À, ra vậy. Thế thì {ta} không giành đâu, hôm khác nhé!',
    neutral: 'Vậy à. Thôi được.',
    reserved: 'Hiểu rồi.',
  },
  deny: {
    warm: 'Ơ thế à, chắc mắt {ta} kém rồi. Hì!',
    neutral: 'Vậy à, chắc {ta} nhìn nhầm.',
    reserved: '…Vậy à.',
  },
};
const KEEP_CLOSE: ToneTable = {
  warm: 'Lần sau cứ nói thẳng với {ta} là được, {ta} không giận đâu.',
  neutral: 'Lần sau cứ nói thẳng với {ta} là được, {ta} không giận đâu.',
  reserved: 'Lần sau nói thẳng. {Ta} không giận.',
};

export function caughtReply(npcId: NpcId, points: number, response: CaughtResponse): string {
  const tone = getVisitTone(npcId);
  if (response === 'keep') {
    const override = OVERRIDES[npcId]?.keep;
    if (override) return override;
    if (getVisitBand(points) === 'close') return KEEP_CLOSE[tone];
  }
  return CAUGHT_REPLIES[response][tone];
}

export interface FarewellContext {
  npcId: NpcId;
  points: number;
  isRomance: boolean;
  /** The customer came back today on yesterday's promise. */
  onPromise: boolean;
  /** First "D" of day 1 is forgiven while the player learns the ropes. */
  forgiveD: boolean;
}

export interface FarewellResult {
  line: string;
  /** 0 or negative: only D lowers affection (decision 1). */
  affectionDelta: number;
  /** What to do with the order and the promise. */
  promise: 'create' | 'clear' | 'keep';
  clearOrder: boolean;
}

export function resolveFarewell(choice: FarewellChoice, ctx: FarewellContext): FarewellResult {
  const tone = getVisitTone(ctx.npcId);
  const band = getVisitBand(ctx.points);
  if (choice === 'A') return { line: REPLY_A[tone][band], affectionDelta: 0, promise: 'clear', clearOrder: false };
  if (choice === 'B') {
    if (ctx.onPromise) {
      // A second "missing ingredients": they stop waiting on this shop for it.
      return { line: PROMISE_BROKEN[tone], affectionDelta: 0, promise: 'clear', clearOrder: true };
    }
    return { line: REPLY_B[tone], affectionDelta: 0, promise: 'create', clearOrder: false };
  }
  if (choice === 'C') return { line: REPLY_C[tone][band], affectionDelta: 0, promise: 'clear', clearOrder: false };
  if (choice === 'E') return { line: REPLY_E[tone], affectionDelta: 0, promise: 'create', clearOrder: false };
  const line = OVERRIDES[ctx.npcId]?.D ?? (ctx.isRomance ? REPLY_D_ROMANCE : REPLY_D[tone][band]);
  let loss = 0;
  if (!ctx.forgiveD && !NEVER_OFFENDED.has(ctx.npcId)) {
    loss = ctx.isRomance || band === 'close' ? 1 : affectionLoss(ctx.npcId, 2);
  }
  return { line, affectionDelta: loss ? -loss : 0, promise: 'clear', clearOrder: false };
}

/** Is this NPC out and about at some point during shop hours (so they can keep a promise)? */
export function canVisitShopToday(npcId: NpcId): boolean {
  if (NPCS[npcId].isUltraRare) return true; // a promise is reason enough to show up
  for (let m = SHOP_OPEN_MINUTE; m < SHOP_CLOSE_MINUTE; m += 30) {
    if (isNpcAvailableAtClock(npcId, m)) return true;
  }
  return false;
}

/** Puts customers who promised to come back into today's schedule with their old order,
 *  and drops promises older than PROMISE_MAX_DAYS. Returns what to keep in the save. */
export function applyPromisedVisits<S extends { visitors: NpcId[]; orders: Record<NpcId, number | null>; rarePresent: NpcId[] }>(
  schedule: S,
  promises: Partial<Record<NpcId, PromisedOrder>>,
  day: number,
  canVisit: (npcId: NpcId) => boolean = canVisitShopToday,
): { schedule: S; promises: Partial<Record<NpcId, PromisedOrder>> } {
  const visitors = [...schedule.visitors];
  const orders = { ...schedule.orders };
  const rarePresent = [...schedule.rarePresent];
  const kept: Partial<Record<NpcId, PromisedOrder>> = {};
  for (const [id, p] of Object.entries(promises) as [NpcId, PromisedOrder][]) {
    if (!p || p.fromDay >= day) {
      if (p) kept[id] = p;
      continue;
    }
    if (day - p.fromDay > PROMISE_MAX_DAYS) continue;
    kept[id] = p;
    if (!canVisit(id)) continue;
    if (!visitors.includes(id)) visitors.push(id);
    orders[id] = p.orderIdx;
    if (NPCS[id].isUltraRare && !rarePresent.includes(id)) rarePresent.push(id);
  }
  return { schedule: { ...schedule, visitors, orders, rarePresent }, promises: kept };
}

// ---- Running out for vials / label paper while customers wait ----

/** A good that restocks empty vials or label paper. */
export function isSupplyGood(good: Pick<NpcShopGood, 'supplyRewards'>): boolean {
  const s = good.supplyRewards;
  if (!s) return false;
  const byType = s.emptyVialsByType ? Object.values(s.emptyVialsByType).some((n) => (n || 0) > 0) : false;
  return byType || (s.emptyVials || 0) > 0 || (s.labelPaper || 0) > 0;
}

/** Sells vials or label paper. */
export function isSupplyVendor(npcId: NpcId): boolean {
  return (NPCS[npcId].shopGoods ?? []).some(isSupplyGood);
}

/** Why the keeper leaves the shop: a supply run to a vial / paper seller, or anything else. */
export type ShopLeavePurpose = 'supply' | 'other';

/** Customers in the shop who stop the keeper from leaving. Once a customer agreed to wait,
 *  the keeper may go out (supply run or any other errand); taking too long costs affection
 *  when the keeper comes back (supplyLateness). */
export function shopLeaveBlockers(
  waiting: NpcId[],
  logs: Partial<Record<NpcId, ShopVisitLog>>,
  // Kept for callers; every errand is allowed once the customer agreed to wait.
  _purpose: ShopLeavePurpose = 'other',
): NpcId[] {
  return waiting.filter((id) => {
    const w = logs[id]?.supplyWait;
    return !(w === 'told' || w === 'away');
  });
}

/** Where the keeper and an NPC are. The keeper can only buy supplies from a seller standing
 *  in the same place: in the shop (as a customer) or at their stall in the plaza / guild. */
export function isNpcWithKeeper(params: {
  npcId: NpcId;
  scene: string;
  /** The NPC is a customer waiting in the shop right now. */
  inShopWaiting: boolean;
  /** The NPC is out and about at this hour (their schedule). */
  available: boolean;
  /** The NPC already said goodbye at their stall today. */
  departedOutdoor: boolean;
}): boolean {
  const { npcId, scene, inShopWaiting, available, departedOutdoor } = params;
  if (scene === 'shop') return inShopWaiting;
  if (scene !== 'plaza' && scene !== 'guild') return false;
  if (inShopWaiting || !available || departedOutdoor) return false;
  const home = NPCS[npcId].homeScene === 'guild' ? 'guild' : 'plaza';
  return home === scene;
}

/** Every line here, for the story page. */
export function allShopVisitLines(): { key: string; who: 'mc' | 'npc' | 'narr'; text: string }[] {
  const out: { key: string; who: 'mc' | 'npc' | 'narr'; text: string }[] = [];
  const tb = (key: string, t: ToneBandTable) => {
    for (const tone of Object.keys(t) as VisitTone[]) for (const band of Object.keys(t[tone]) as VisitBand[]) out.push({ key: `${key}.${tone}.${band}`, who: 'npc', text: t[tone][band] });
  };
  const tt = (key: string, t: ToneTable) => {
    for (const tone of Object.keys(t) as VisitTone[]) out.push({ key: `${key}.${tone}`, who: 'npc', text: t[tone] });
  };
  for (const c of ['A', 'B', 'C', 'D', 'E'] as FarewellChoice[]) out.push({ key: `mc.${c}`, who: 'mc', text: MC_FAREWELL_LINES[c] });
  out.push(
    { key: 'mc.supplyWait', who: 'mc', text: MC_SUPPLY_WAIT_LINE },
    { key: 'mc.seeOff', who: 'mc', text: MC_SEE_OFF_LINE },
    { key: 'mc.correct', who: 'mc', text: MC_CORRECT_LINE },
    { key: 'mc.correctSuspect', who: 'mc', text: MC_CORRECT_SUSPECT_LINE },
    { key: 'mc.keep', who: 'mc', text: MC_KEEP_LINE },
    { key: 'mc.deny', who: 'mc', text: MC_DENY_LINE },
  );
  tb('replyA', REPLY_A);
  tt('replyB', REPLY_B);
  tb('replyC', REPLY_C);
  tb('replyD', REPLY_D);
  out.push({ key: 'replyD.romance', who: 'npc', text: REPLY_D_ROMANCE });
  tt('replyE', REPLY_E);
  tt('supplyWait', REPLY_SUPPLY_WAIT);
  tt('supplyBack', SUPPLY_BACK);
  tt('supplyBackLate', SUPPLY_BACK_LATE);
  tt('supplyBackLong', SUPPLY_BACK_LONG);
  out.push({ key: 'supplyBackReady', who: 'npc', text: SUPPLY_BACK_READY });
  tt('promiseArrival', PROMISE_ARRIVAL);
  tt('promiseKept', PROMISE_KEPT);
  tt('promiseBroken', PROMISE_BROKEN);
  tt('wrongKind', WRONG_KIND_LINES);
  out.push({ key: 'nudge', who: 'npc', text: NUDGE_LINE });
  tt('patienceOut', PATIENCE_OUT_LINES);
  out.push(
    { key: 'waitBrew', who: 'npc', text: WAIT_BREW_LINE },
    { key: 'brewReady', who: 'npc', text: BREW_BACK_READY },
    { key: 'brewNotYet', who: 'npc', text: BREW_BACK_NOT_YET },
    { key: 'brewGiveUp', who: 'npc', text: BREW_BACK_GIVE_UP },
    { key: 'gatherWhileWaiting', who: 'npc', text: GATHER_WHILE_WAITING_LINE },
    { key: 'silentFarewell', who: 'npc', text: NO_ORDER_SILENT_FAREWELL },
    { key: 'wrongKindFarewell', who: 'npc', text: WRONG_KIND_FAREWELL },
    { key: 'closing', who: 'npc', text: CLOSING_LINE },
    { key: 'late', who: 'npc', text: LATE_DELIVERY_LINE },
    { key: 'lateAfterD', who: 'npc', text: LATE_DELIVERY_AFTER_D },
    { key: 'lateCaught', who: 'npc', text: LATE_DELIVERY_CAUGHT },
  );
  for (const k of Object.keys(CLUE_LINES) as (keyof typeof CLUE_LINES)[]) tt(`clue.${k}`, CLUE_LINES[k]);
  for (const k of Object.keys(CAUGHT_REPLIES) as CaughtResponse[]) tt(`caught.${k}`, CAUGHT_REPLIES[k]);
  tt('caught.keepClose', KEEP_CLOSE);
  for (const [id, o] of Object.entries(OVERRIDES)) {
    for (const [k, text] of Object.entries(o ?? {})) out.push({ key: `override.${id}.${k}`, who: 'npc', text: text as string });
  }
  return out;
}
