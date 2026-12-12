import { NPCS, NpcId } from '../types/game';
import { SHOP_CLOSE_MINUTE, SHOP_OPEN_MINUTE } from './timeSystem';

export type NpcSchedulePeriod = 'dawn' | 'day' | 'evening' | 'night';

export interface NpcScheduleStatus {
  available: boolean;
  period: NpcSchedulePeriod;
  shortTag: string;
  reasonText: string;
  isNightPatrol?: boolean;
  isLateAdventurer?: boolean;
}

const EVENING_START = SHOP_CLOSE_MINUTE; // 19:00 (1140)
const NIGHT_START = 21 * 60 + 15; // 21:15 (1275)
const DAWN_START = 5 * 60 + 30; // 05:30 (330)

export function getSchedulePeriod(clockMinute: number): NpcSchedulePeriod {
  const m = ((Math.floor(clockMinute) % 1440) + 1440) % 1440;
  if (m >= SHOP_OPEN_MINUTE && m < EVENING_START) return 'day';
  if (m >= EVENING_START && m < NIGHT_START) return 'evening';
  if (m >= DAWN_START && m < SHOP_OPEN_MINUTE) return 'dawn';
  return 'night';
}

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
  const rarePresent = options?.rarePresentNpcs ?? [];
  const inShopWaiting = Boolean(options?.inShopWaiting);

  // Ultra-rare wanderers only appear when rolled for the day
  if (npc?.isUltraRare && !inShopWaiting && !rarePresent.includes(npcId)) {
    return {
      available: false,
      period,
      shortTag: 'Biệt tích hôm nay',
      reasonText: 'Hành tung bí ẩn — hôm nay không thấy xuất hiện quanh Làng Sương.',
    };
  }

  // Daytime (07:00 – 18:59): Regular village & guild schedule
  if (period === 'day') {
    return {
      available: true,
      period,
      shortTag: npc?.homeScene === 'guild' ? 'Tại Hội Mạo Hiểm' : 'Đang hoạt động',
      reasonText: '',
    };
  }

  // Early Dawn (05:30 – 06:59): Early risers, farmers & morning shift guards
  if (period === 'dawn') {
    const earlyRisers = new Set<NpcId>([
      'ba_may',
      'luc_dien',
      'huu_dien',
      'rowan',
      'lancel',
      'garen',
      'gorm',
      'thao_chi',
      'bram',
      'ayinviel',
      'illiasviel',
    ]);
    if (earlyRisers.has(npcId)) {
      return {
        available: true,
        period,
        shortTag: npc?.homeScene === 'guild' ? 'Trực sớm ở Hội' : 'Dậy sớm làm việc',
        reasonText: '',
      };
    }
    return {
      available: false,
      period,
      shortTag: 'Nghỉ đến 07:00',
      reasonText: `${npc.name} vẫn đang nghỉ sớm, 07:00 sáng mới mở sạp / ra ngoài.`,
    };
  }

  // Evening (19:00 – 21:14): Shopkeepers head home; guards, stargazer & guild folks stay out
  if (period === 'evening') {
    if (npcId === 'rowan' || npcId === 'lancel' || npcId === 'garen' || npcId === 'aria') {
      return {
        available: true,
        period,
        shortTag: 'Tuần tra tối',
        reasonText: '',
        isNightPatrol: true,
      };
    }
    if (npcId === 'lyra') {
      return {
        available: true,
        period,
        shortTag: 'Ngắm sao tối',
        reasonText: '',
      };
    }
    if (npcId === 'thao_chi') {
      return {
        available: true,
        period,
        shortTag: 'Trực quầy tối',
        reasonText: '',
      };
    }
    if (
      npc?.homeScene === 'guild' ||
      npcId === 'bram' ||
      npcId === 'kael' ||
      npcId === 'phong_vu' ||
      npcId === 'tuyet_lan' ||
      npcId === 'ayinviel'
    ) {
      return {
        available: true,
        period,
        shortTag: 'Sinh hoạt tối',
        reasonText: '',
        isLateAdventurer: true,
      };
    }
    return {
      available: false,
      period,
      shortTag: 'Đã đóng sạp về nhà',
      reasonText: `${npc.name} đã thu dọn sạp hàng về nhà ăn tối và nghỉ ngơi.`,
    };
  }

  // Deep Night (21:15 – 05:29): Only night patrols, nocturnal stargazer (until 00:30), & late-returning adventurers
  if (npcId === 'rowan' || npcId === 'lancel') {
    return {
      available: true,
      period,
      shortTag: 'Tuần đêm ở Làng',
      reasonText: '',
      isNightPatrol: true,
    };
  }

  if (npcId === 'aria') {
    const onWatch = m >= NIGHT_START || m < 2 * 60;
    return onWatch
      ? {
          available: true,
          period,
          shortTag: 'Gác đêm bìa rừng',
          reasonText: '',
          isNightPatrol: true,
        }
      : {
          available: false,
          period,
          shortTag: 'Đổi ca nghỉ đêm',
          reasonText: 'Aria vừa đổi ca gác đêm với Rowan và về trạm nghỉ.',
        };
  }

  if (npcId === 'lyra') {
    const stargazing = m >= NIGHT_START || m < 30;
    return stargazing
      ? {
          available: true,
          period,
          shortTag: 'Quan sát tinh tú đêm',
          reasonText: '',
        }
      : {
          available: false,
          period,
          shortTag: 'Đang ngủ say',
          reasonText: 'Lyra đã xếp bản đồ sao và về phòng nghỉ ngơi sau nửa đêm.',
        };
  }

  if (npcId === 'thao_chi') {
    const lateDesk = m >= NIGHT_START && m < 22 * 60;
    return lateDesk
      ? {
          available: true,
          period,
          shortTag: 'Trực muộn ở Hội',
          reasonText: '',
        }
      : {
          available: false,
          period,
          shortTag: 'Phòng trực đóng cửa',
          reasonText: 'Thảo Chi đã khóa sổ bảng ủy thác và nghỉ đêm tại Hội (mở lại lúc 05:30).',
        };
  }

  if (npcId === 'bram') {
    const returning = m >= NIGHT_START || m < 60;
    return returning
      ? {
          available: true,
          period,
          shortTag: 'Về Làng muộn',
          reasonText: '',
          isLateAdventurer: true,
        }
      : {
          available: false,
          period,
          shortTag: 'Đang ngủ say',
          reasonText: 'Bram đã cất cuốc mỏ và ngủ say đến sáng.',
        };
  }

  if (npcId === 'kael') {
    const returning = m >= NIGHT_START || m < 90;
    return returning
      ? {
          available: true,
          period,
          shortTag: 'Đi săn về khuya',
          reasonText: '',
          isLateAdventurer: true,
        }
      : {
          available: false,
          period,
          shortTag: 'Đang ngủ say',
          reasonText: 'Kael đã trở về lều trại nghỉ ngơi.',
        };
  }

  if (npcId === 'to_tam') {
    const nightScout = m >= NIGHT_START || m < 3 * 60 + 30;
    return nightScout
      ? {
          available: true,
          period,
          shortTag: 'Trinh sát về đêm',
          reasonText: '',
          isLateAdventurer: true,
        }
      : {
          available: false,
          period,
          shortTag: 'Đang nghỉ ngơi',
          reasonText: 'Tố Tâm đang nghỉ ngơi sau chuyến trinh sát đêm.',
        };
  }

  if (npcId === 'brorin') {
    const lateTavern = m >= NIGHT_START || m < 30;
    return lateTavern
      ? {
          available: true,
          period,
          shortTag: 'Về Hội muộn',
          reasonText: '',
          isLateAdventurer: true,
        }
      : {
          available: false,
          period,
          shortTag: 'Đang ngủ say',
          reasonText: 'Brorin đã ngủ khò trong phòng trọ Hội Mạo Hiểm Giả.',
        };
  }

  if (npcId === 'ayinviel' || npcId === 'illiasviel') {
    return {
      available: true,
      period,
      shortTag: npcId === 'ayinviel' ? 'Lang thang đêm khuya' : 'Tuần hành lặng lẽ',
      reasonText: '',
      isLateAdventurer: true,
    };
  }

  return {
    available: false,
    period,
    shortTag: 'Đang ngủ say',
    reasonText: `${npc.name} đang ngủ say ở nhà trong đêm khuya (07:00 sáng mới gặp lại).`,
  };
}

export function isNpcAvailableAtClock(
  npcId: NpcId,
  clockMinute: number,
  options?: { rarePresentNpcs?: NpcId[]; inShopWaiting?: boolean },
): boolean {
  return getNpcScheduleStatus(npcId, clockMinute, options).available;
}
