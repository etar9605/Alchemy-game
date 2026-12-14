import { NPCS,
  npcTitle, NpcId } from '../types/game';
import { SHOP_CLOSE_MINUTE, SHOP_OPEN_MINUTE } from './timeSystem';

export type NpcSchedulePeriod = 'dawn' | 'day' | 'evening' | 'night';

export interface NpcScheduleStatus {
  available: boolean;
  period: NpcSchedulePeriod;
  shortTag: string;
  reasonText: string;
}

const EVENING_START = SHOP_CLOSE_MINUTE; // 19:00
const NIGHT_START = 21 * 60 + 15; // 21:15
const DAWN_START = 5 * 60 + 30; // 05:30

export function getSchedulePeriod(clockMinute: number): NpcSchedulePeriod {
  const m = ((Math.floor(clockMinute) % 1440) + 1440) % 1440;
  if (m >= SHOP_OPEN_MINUTE && m < EVENING_START) return 'day';
  if (m >= EVENING_START && m < NIGHT_START) return 'evening';
  if (m >= DAWN_START && m < SHOP_OPEN_MINUTE) return 'dawn';
  return 'night';
}

const h = (hh: number, mm = 0) => hh * 60 + mm;

/** A stretch of the day; `to` may pass midnight (e.g. 21:00 → 26:00 = 02:00). */
interface Slot {
  from: number;
  to: number;
  tag: string;
}
interface AwaySlot extends Slot {
  reason: string;
}

/**
 * Each villager's own day. Outside `out` they are not around: `away` explains where,
 * otherwise they are at home (evening) or asleep (night).
 */
interface NpcDay {
  out: Slot[];
  away?: AwaySlot[];
}

const child = (wakeTag: string): NpcDay => ({
  out: [{ from: h(7, 30), to: h(18), tag: wakeTag }],
  away: [{ from: h(18), to: h(20, 30), tag: 'Ở nhà ăn tối', reason: 'đã được gọi về nhà ăn tối, trẻ con không ra ngoài lúc trời tối.' }],
});

const NPC_DAYS: Record<NpcId, NpcDay> = {
  // Trẻ em: ra ngoài ban ngày, về nhà trước khi trời tối.
  ti_na: child('Chạy chơi quanh làng'),
  linnea: child('Hái hoa quanh làng'),
  moc_lan: {
    out: [{ from: h(7), to: h(17, 30), tag: 'Chăn cừu' }],
    away: [{ from: h(17, 30), to: h(20, 30), tag: 'Lùa cừu về chuồng', reason: 'đã lùa đàn cừu về chuồng và ở nhà với gia đình.' }],
  },
  // Thiếu niên
  lancel: {
    out: [
      { from: h(6), to: h(12), tag: 'Tập kiếm ở bãi' },
      { from: h(13), to: h(20, 30), tag: 'Gác cổng Nam' },
    ],
    away: [{ from: h(12), to: h(13), tag: 'Nghỉ trưa ở trại', reason: 'đang ăn trưa ở trại lính.' }],
  },
  ayinviel: {
    out: [{ from: h(10), to: h(23), tag: 'Lang thang' }],
    away: [{ from: h(5), to: h(10), tag: 'Ngủ nướng', reason: 'thức khuya quen nên giờ này vẫn còn ngủ.' }],
  },
  // Người lớn tuổi, nông dân, thợ: dậy sớm, nghỉ sớm.
  ba_may: {
    out: [
      { from: h(5, 30), to: h(12), tag: 'Chăm vườn thảo mộc' },
      { from: h(14), to: h(19, 30), tag: 'Ngồi hiên nhà' },
    ],
    away: [{ from: h(12), to: h(14), tag: 'Ngủ trưa', reason: 'đang ngủ trưa, chiều mới ra vườn lại.' }],
  },
  gorm: {
    out: [{ from: h(6), to: h(19, 30), tag: 'Bên lò rèn' }],
  },
  luc_dien: {
    out: [
      { from: h(5, 30), to: h(11), tag: 'Ngoài ruộng gia vị' },
      { from: h(13), to: h(18, 30), tag: 'Ngoài ruộng gia vị' },
    ],
    away: [{ from: h(11), to: h(13), tag: 'Về nhà nghỉ trưa', reason: 'về nhà tránh nắng trưa, đầu giờ chiều mới ra ruộng.' }],
  },
  huu_dien: {
    out: [
      { from: h(5, 30), to: h(11, 30), tag: 'Trong vườn nho' },
      { from: h(13), to: h(18, 30), tag: 'Trong vườn nho' },
    ],
    away: [{ from: h(11, 30), to: h(13), tag: 'Nghỉ trưa', reason: 'đang nghỉ trưa ở nhà.' }],
  },
  ba_tung: {
    out: [{ from: h(7), to: h(18, 30), tag: 'Ở xưởng mộc' }],
  },
  lao_thao: {
    out: [{ from: h(8, 30), to: h(17, 30), tag: 'Bày sạp dược liệu' }],
    away: [{ from: h(5), to: h(8, 30), tag: 'Đang trên đường tới', reason: 'đang dắt xe hàng từ trạm nghỉ tới làng.' }],
  },
  ba_loc: {
    out: [{ from: h(8), to: h(19), tag: 'Buôn bán' }],
  },
  garen: {
    out: [{ from: h(5, 30), to: h(21), tag: 'Chỉ huy vệ binh' }],
  },
  thiet_hung: {
    out: [{ from: h(7), to: h(22), tag: 'Ở Hội Mạo Hiểm' }],
  },
  brorin: {
    out: [
      { from: h(7), to: h(9), tag: 'Ở Hội Mạo Hiểm' },
      { from: h(15), to: h(24, 30), tag: 'Ở Hội Mạo Hiểm' },
    ],
    away: [{ from: h(9), to: h(15), tag: 'Đang dưới hang quặng', reason: 'đang chui dưới hang quặng, chiều mới lên.' }],
  },
  // Người lớn trẻ
  rowan: {
    out: [
      { from: h(5, 30), to: h(14), tag: 'Tuần tra cổng Bắc' },
      { from: h(19), to: h(26), tag: 'Tuần đêm' },
    ],
    away: [{ from: h(14), to: h(19), tag: 'Ngủ bù ca đêm', reason: 'đang ngủ bù để tối trực đêm.' }],
  },
  aria: {
    out: [{ from: h(10), to: h(26), tag: 'Gác chòi canh' }],
    away: [{ from: h(5), to: h(10), tag: 'Nghỉ sau ca đêm', reason: 'vừa đổi ca gác đêm, đang nghỉ ở trạm.' }],
  },
  lyra: {
    out: [{ from: h(10, 30), to: h(24, 30), tag: 'Quầy chiêm tinh' }],
    away: [{ from: h(4), to: h(10, 30), tag: 'Ngủ sau đêm ngắm sao', reason: 'thức trắng ngắm sao, giờ đang ngủ bù.' }],
  },
  bram: {
    out: [
      { from: h(6), to: h(8), tag: 'Chuẩn bị dây leo' },
      { from: h(14), to: h(25), tag: 'Về làng nghỉ chân' },
    ],
    away: [{ from: h(8), to: h(14), tag: 'Đang leo vách đá', reason: 'đang leo vách đá ngoài Hang Cổ, chiều mới về.' }],
  },
  kael: {
    out: [{ from: h(12), to: h(25, 30), tag: 'Về làng sau buổi săn' }],
    away: [{ from: h(4, 30), to: h(12), tag: 'Đi săn trong rừng', reason: 'đang đi săn sâu trong Rừng Sương, trưa mới về.' }],
  },
  linh_lan: {
    out: [{ from: h(8), to: h(21), tag: 'Ở tiệm may' }],
  },
  da_huong: {
    out: [
      { from: h(9), to: h(23), tag: 'Hái hoa' },
    ],
    away: [{ from: h(5), to: h(9), tag: 'Hái hoa sương sớm', reason: 'đang hái hoa sương sớm ngoài đồi, chưa về.' }],
  },
  phong_vu: {
    out: [{ from: h(13), to: h(24), tag: 'Về làng báo tin' }],
    away: [{ from: h(5), to: h(13), tag: 'Trinh sát rừng sâu', reason: 'đang trinh sát rừng sâu, đầu giờ chiều mới về.' }],
  },
  tuyet_lan: {
    out: [{ from: h(6), to: h(22), tag: 'Luyện kiếm' }],
  },
  thao_chi: {
    out: [
      { from: h(5, 30), to: h(12), tag: 'Trực quầy Hội' },
      { from: h(13), to: h(22), tag: 'Trực quầy Hội' },
    ],
    away: [{ from: h(12), to: h(13), tag: 'Nghỉ trưa', reason: 'treo biển nghỉ trưa, một giờ chiều mới trực lại.' }],
  },
  nguyet_linh: {
    out: [{ from: h(7), to: h(23), tag: 'Ở Hội Mạo Hiểm' }],
  },
  to_tam: {
    out: [{ from: h(14), to: h(27, 30), tag: 'Trinh sát đêm' }],
    away: [{ from: h(5), to: h(14), tag: 'Ngủ sau ca đêm', reason: 'đang ngủ sau chuyến trinh sát đêm qua.' }],
  },
  minh_khoi: {
    out: [{ from: h(8), to: h(22), tag: 'Nghiên cứu thực địa' }],
  },
  illiasviel: {
    out: [{ from: h(5, 30), to: h(23, 30), tag: 'Tuần hành lặng lẽ' }],
  },
};

const inSlot = (m: number, s: Slot) => {
  const to = s.to;
  return (m >= s.from && m < Math.min(to, 1440)) || (to > 1440 && m < to - 1440);
};

export function getNpcScheduleStatus(
  npcId: NpcId,
  clockMinute: number,
  options?: {
    rarePresentNpcs?: NpcId[];
    inShopWaiting?: boolean;
  },
): NpcScheduleStatus {
  const m = ((Math.floor(clockMinute) % 1440) + 1440) % 1440;
  const period = getSchedulePeriod(m);
  const npc = NPCS[npcId];

  // Someone already standing in the shop can be talked to.
  if (options?.inShopWaiting) {
    return { available: true, period, shortTag: 'Đang ở Tiệm', reasonText: '' };
  }
  // Ultra-rare wanderers only appear when rolled for the day.
  if (npc?.isUltraRare && !(options?.rarePresentNpcs ?? []).includes(npcId)) {
    return {
      available: false,
      period,
      shortTag: 'Biệt tích hôm nay',
      reasonText: `${npcTitle(npcId)} hôm nay không xuất hiện quanh Làng Sương.`,
    };
  }

  const day = NPC_DAYS[npcId];
  const out = day?.out.find((s) => inSlot(m, s));
  if (out) return { available: true, period, shortTag: out.tag, reasonText: '' };

  const away = day?.away?.find((s) => inSlot(m, s));
  if (away) {
    return { available: false, period, shortTag: away.tag, reasonText: `${npcTitle(npcId)} ${away.reason}` };
  }
  const asleep = m >= h(21, 30) || m < h(6);
  if (asleep) {
    return { available: false, period, shortTag: 'Đang ngủ', reasonText: `${npcTitle(npcId)} đang ngủ ở nhà.` };
  }
  return m < h(12)
    ? { available: false, period, shortTag: 'Chưa ra ngoài', reasonText: `${npcTitle(npcId)} còn ở nhà, lát nữa mới ra ngoài.` }
    : { available: false, period, shortTag: 'Đã về nhà', reasonText: `${npcTitle(npcId)} đã về nhà nghỉ ngơi.` };
}

export function isNpcAvailableAtClock(
  npcId: NpcId,
  clockMinute: number,
  options?: { rarePresentNpcs?: NpcId[]; inShopWaiting?: boolean },
): boolean {
  return getNpcScheduleStatus(npcId, clockMinute, options).available;
}
