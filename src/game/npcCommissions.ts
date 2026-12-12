import { FRIEND_DISCOUNT_MIN } from './affection';
import { getNpcScheduleStatus } from './npcSchedules';
import {
  GATHERING_SCENES_META,
  GatheringSceneId,
  HERBS,
  HerbId,
  IngredientSubType,
  NPCS,
  NpcId,
  PlayerGender,
  formatNpcDialogue,
  getIngredientAcquisition,
  getIngredientMapScene,
  getIngredientSubType,
} from '../types/game';
import { SHOP_CLOSE_MINUTE, SHOP_OPEN_MINUTE, formatDayRelativeTime, toDayRelativeMinute } from './timeSystem';

/** Minimum shop Reputation needed before villagers trust the player with gathering commissions. */
export const MIN_COMMISSION_REPUTATION = 3;

export interface NpcCommissionProfile {
  preferredBiomes: GatheringSceneId[];
  preferredSubTypes: IngredientSubType[];
  /** Highest acquisition tier the NPC can safely gather solo inside their comfort biomes. */
  soloMaxTier: 'easy' | 'medium' | 'rare';
  /** Biomes where this NPC can travel solo without escort when tier <= soloMaxTier. */
  soloComfortBiomes: GatheringSceneId[];
  /** If false (e.g. Thảo Chi), NPC remains at desk and brokers commissions to suitable gatherers for a fee. */
  canGatherDirectly?: boolean;
  /** Specialty note shown in UI / Grimoire. */
  specialtyNote: string;
}

const HAZARDOUS_BIOMES = new Set<GatheringSceneId>([
  'marsh',
  'mine',
  'cavern',
  'frost_peak',
  'harbor',
]);

export const NPC_COMMISSION_PROFILES: Record<NpcId, NpcCommissionProfile> = {
  rowan: {
    preferredBiomes: ['forest', 'mine', 'cavern'],
    preferredSubTypes: ['root', 'fungi', 'insect', 'mineral', 'plant'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['forest', 'mine', 'brook', 'meadow'],
    specialtyNote: 'Tuần tra rừng sâu, bìa mỏ cổ và bảo vệ lộ trình hiểm trở.',
  },
  gorm: {
    preferredBiomes: ['mine', 'cavern'],
    preferredSubTypes: ['mineral', 'insect'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['mine', 'cavern'],
    specialtyNote: 'Khai thác quặng sắt, than đá, lưu huỳnh và bọ giáp cứng.',
  },
  ti_na: {
    preferredBiomes: ['orchard', 'meadow', 'brook'],
    preferredSubTypes: ['fruit', 'seed', 'insect', 'flower'],
    soloMaxTier: 'easy',
    soloComfortBiomes: ['orchard', 'meadow', 'brook'],
    specialtyNote: 'Nhanh nhẹn hái quả vườn, nhặt hạt và bắt bọ nhỏ vùng an toàn.',
  },
  linnea: {
    preferredBiomes: ['meadow', 'brook'],
    preferredSubTypes: ['flower', 'plant', 'seed'],
    soloMaxTier: 'easy',
    soloComfortBiomes: ['meadow', 'brook'],
    specialtyNote: 'Nhận biết hoa đồng cỏ và thảo mộc dịu mát quanh bờ suối.',
  },
  ba_may: {
    preferredBiomes: ['forest', 'brook', 'orchard', 'meadow'],
    preferredSubTypes: ['plant', 'root', 'spice', 'fungi'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['forest', 'brook', 'orchard', 'meadow'],
    specialtyNote: 'Kinh nghiệm lâu năm tìm thảo mộc vườn rừng, rễ lành và mật ong.',
  },
  lyra: {
    preferredBiomes: ['marsh', 'cavern', 'frost_peak', 'harbor'],
    preferredSubTypes: ['mineral', 'flower', 'fungi', 'spice'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['cavern', 'frost_peak', 'marsh'],
    specialtyNote: 'Cảm nhận linh khí để thu bụi sao, bụi trăng và hoa ma lực.',
  },
  bram: {
    preferredBiomes: ['cavern', 'mine', 'frost_peak', 'marsh'],
    preferredSubTypes: ['mineral', 'insect', 'root', 'fungi'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['cavern', 'mine', 'frost_peak', 'marsh'],
    specialtyNote: 'Thám hiểm hang tinh thể, mỏ sâu, thu hóa thạch và nanh băng.',
  },
  aria: {
    preferredBiomes: ['forest', 'marsh', 'brook'],
    preferredSubTypes: ['plant', 'flower', 'fungi', 'insect'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['forest', 'brook', 'marsh'],
    specialtyNote: 'Cung thủ gác rừng thông thạo thảo dược giải độc và đầm lầy.',
  },
  kael: {
    preferredBiomes: ['forest', 'frost_peak', 'mine'],
    preferredSubTypes: ['insect', 'fruit', 'root', 'plant'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['forest', 'frost_peak', 'orchard'],
    specialtyNote: 'Theo dấu rừng sâu, thu lông vũ, kén tơ, bọ và quả núi lạnh.',
  },
  moc_lan: {
    preferredBiomes: ['meadow', 'orchard'],
    preferredSubTypes: ['flower', 'seed', 'spice', 'plant'],
    soloMaxTier: 'easy',
    soloComfortBiomes: ['meadow', 'orchard'],
    specialtyNote: 'Quen thuộc triền cỏ chăn cừu, hoa dại và hạt lành quanh vườn.',
  },
  luc_dien: {
    preferredBiomes: ['orchard', 'meadow'],
    preferredSubTypes: ['spice', 'root', 'seed', 'fruit'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['orchard', 'meadow'],
    specialtyNote: 'Chuyên gia cây gia vị, gừng quế tiêu, hạt giống và quả vườn.',
  },
  lao_thao: {
    preferredBiomes: ['harbor', 'orchard', 'mine', 'cavern'],
    preferredSubTypes: ['spice', 'mineral', 'insect', 'root', 'seed'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['harbor', 'orchard'],
    specialtyNote: 'Thu mua và săn tìm hàng thương buôn, muối biển, gia vị viễn xứ.',
  },
  lancel: {
    preferredBiomes: ['forest', 'meadow', 'brook'],
    preferredSubTypes: ['plant', 'fruit', 'flower', 'insect'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['forest', 'meadow', 'brook'],
    specialtyNote: 'Tuần tra cổng Nam, thu hái thảo mộc và quả mọng dọc đường mòn.',
  },
  garen: {
    preferredBiomes: ['mine', 'forest', 'cavern'],
    preferredSubTypes: ['mineral', 'root', 'insect'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['mine', 'forest'],
    specialtyNote: 'Bền bỉ khảo sát quặng bìa mỏ, gỗ sồi và rễ cây cổ thụ.',
  },
  linh_lan: {
    preferredBiomes: ['meadow', 'orchard', 'brook'],
    preferredSubTypes: ['flower', 'seed', 'insect'],
    soloMaxTier: 'easy',
    soloComfortBiomes: ['meadow', 'orchard', 'brook'],
    specialtyNote: 'Tìm hoa nhuộm vải, nhụy nghệ tây và kén tằm nhẹ nhàng.',
  },
  ba_tung: {
    preferredBiomes: ['forest', 'orchard', 'marsh'],
    preferredSubTypes: ['root', 'seed', 'plant', 'fungi'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['forest', 'orchard'],
    specialtyNote: 'Am hiểu vỏ cây, gỗ tuyết tùng, quả thông và rễ cây lâu năm.',
  },
  da_huong: {
    preferredBiomes: ['meadow', 'forest', 'frost_peak', 'brook'],
    preferredSubTypes: ['flower', 'plant'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['meadow', 'forest', 'brook'],
    specialtyNote: 'Phân biệt hàng chục loài hoa rừng, hoa đồng cỏ và cành thơm.',
  },
  huu_dien: {
    preferredBiomes: ['orchard', 'meadow'],
    preferredSubTypes: ['fruit', 'seed', 'spice', 'plant'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['orchard', 'meadow'],
    specialtyNote: 'Thu hoạch trái cây vườn nắng, nho vàng, bầu khô và mật ngọt.',
  },
  phong_vu: {
    preferredBiomes: ['marsh', 'forest', 'brook'],
    preferredSubTypes: ['plant', 'fungi', 'fruit', 'root'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['marsh', 'forest', 'brook'],
    specialtyNote: 'Trinh sát đầm lầy sương mù, dây leo ma lực và nấm phát sáng.',
  },
  tuyet_lan: {
    preferredBiomes: ['frost_peak', 'cavern', 'mine'],
    preferredSubTypes: ['flower', 'mineral', 'plant', 'insect'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['frost_peak', 'cavern'],
    specialtyNote: 'Chinh phục Đỉnh Tuyết Sương tìm sen băng, lan tuyết và băng tinh.',
  },
  thao_chi: {
    preferredBiomes: ['meadow', 'brook', 'forest', 'orchard'],
    preferredSubTypes: ['flower', 'plant', 'seed', 'fruit'],
    soloMaxTier: 'easy',
    soloComfortBiomes: ['meadow', 'brook'],
    canGatherDirectly: false,
    specialtyNote:
      'Lễ tân trực quầy Hội Mạo Hiểm Giả — không tự rời bàn nhưng có thể điều phối, môi giới đúng người chuyên trách cho mọi nguyên liệu kèm phí môi giới nhỏ.',
  },
  nguyet_linh: {
    preferredBiomes: ['forest', 'marsh', 'brook', 'frost_peak'],
    preferredSubTypes: ['plant', 'flower', 'fungi', 'insect'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['forest', 'marsh', 'brook'],
    specialtyNote: 'Cảm ứng thảo mộc cổ xưa, bào tử phát sáng và cánh côn trùng.',
  },
  thiet_hung: {
    preferredBiomes: ['mine', 'cavern', 'frost_peak', 'marsh'],
    preferredSubTypes: ['mineral', 'insect', 'root'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['mine', 'cavern', 'frost_peak'],
    specialtyNote: 'Mở đường vùng đá hiểm trở, lấy khoáng thạch nặng và rễ sâu.',
  },
  to_tam: {
    preferredBiomes: ['harbor', 'marsh', 'cavern'],
    preferredSubTypes: ['fungi', 'insect', 'mineral', 'flower'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['harbor', 'marsh', 'cavern'],
    specialtyNote: 'Lặn bến cảng sương mù và luồn lách vùng tối tìm hoa đêm, san hô.',
  },
  minh_khoi: {
    preferredBiomes: ['cavern', 'marsh', 'frost_peak'],
    preferredSubTypes: ['mineral', 'flower', 'fungi', 'root'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['cavern', 'marsh'],
    specialtyNote: 'Dò trường ma lực tinh thể; món cấp cao thường rủ thêm đồng đội.',
  },
  ayinviel: {
    preferredBiomes: ['cavern', 'marsh', 'frost_peak'],
    preferredSubTypes: ['mineral', 'flower', 'fungi'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['cavern', 'marsh', 'frost_peak'],
    specialtyNote: 'Thông thạo khe nứt linh khí, bụi tinh tú và kỳ thảo bóng đêm.',
  },
  illiasviel: {
    preferredBiomes: ['frost_peak', 'mine', 'cavern', 'forest'],
    preferredSubTypes: ['mineral', 'flower', 'plant', 'root'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['frost_peak', 'mine', 'cavern', 'forest'],
    specialtyNote: 'Chiến binh cô độc chinh phục đỉnh băng giá và hang sâu hiểm trở.',
  },
  ba_loc: {
    preferredBiomes: ['harbor', 'orchard', 'meadow'],
    preferredSubTypes: ['spice', 'seed', 'fruit', 'mineral'],
    soloMaxTier: 'medium',
    soloComfortBiomes: ['harbor', 'orchard', 'meadow'],
    specialtyNote: 'Thu gom gia vị viễn xứ, hạt béo, trái cây nắng và đá sa mạc.',
  },
  brorin: {
    preferredBiomes: ['mine', 'cavern', 'frost_peak'],
    preferredSubTypes: ['mineral', 'root', 'fungi', 'insect'],
    soloMaxTier: 'rare',
    soloComfortBiomes: ['mine', 'cavern', 'frost_peak'],
    specialtyNote: 'Chuyên gia khảo khoáng tầng sâu, hổ phách và hóa thạch hang đá.',
  },
};

/** Guaranteed biome-to-specialist list so every herb always maps to fitting gatherers. */
const BIOME_FALLBACK_GATHERERS: Record<GatheringSceneId, NpcId[]> = {
  forest: ['aria', 'kael', 'ba_may', 'nguyet_linh', 'rowan'],
  brook: ['ba_may', 'linnea', 'aria', 'phong_vu', 'ti_na'],
  meadow: ['da_huong', 'linnea', 'moc_lan', 'linh_lan', 'thao_chi'],
  orchard: ['huu_dien', 'luc_dien', 'ti_na', 'ba_tung', 'moc_lan'],
  marsh: ['phong_vu', 'nguyet_linh', 'to_tam', 'lyra', 'minh_khoi'],
  mine: ['gorm', 'brorin', 'thiet_hung', 'garen', 'rowan'],
  cavern: ['bram', 'brorin', 'minh_khoi', 'lyra', 'thiet_hung'],
  frost_peak: ['tuyet_lan', 'kael', 'bram', 'brorin', 'da_huong'],
  harbor: ['to_tam', 'lao_thao', 'ba_loc', 'lyra', 'bram'],
};

const ALL_NPC_IDS = Object.keys(NPCS) as NpcId[];

/** Required Shop Reputation (`save.reputation`) to unlock commissioning this herb. */
export function getHerbCommissionReputation(herbId: HerbId): number {
  const acq = getIngredientAcquisition(herbId);
  const herb = HERBS[herbId];
  const biome = getIngredientMapScene(herbId);

  if (acq.tier === 'easy') return MIN_COMMISSION_REPUTATION; // 3
  if (acq.tier === 'medium') {
    return HAZARDOUS_BIOMES.has(biome) ? 8 : 6;
  }
  if (acq.tier === 'npc_shop') {
    return herb.category === 'arcane' ? 14 : 10;
  }
  // rare
  return herb.category === 'arcane' ? 20 : 14;
}

function getDirectAffinityScore(npcId: NpcId, herbId: HerbId): number {
  const npc = NPCS[npcId];
  const profile = NPC_COMMISSION_PROFILES[npcId];
  const biome = getIngredientMapScene(herbId);
  const subType = getIngredientSubType(herbId);
  const acq = getIngredientAcquisition(herbId);

  let score = 0;

  // NPC directly sells or specializes in this ingredient via their shop goods
  if (npc.shopGoods?.some((g) => g.rewards.some((r) => r.herbId === herbId))) {
    score += 5;
  }

  const inPreferredBiome = profile.preferredBiomes.includes(biome);
  const inPreferredSub = profile.preferredSubTypes.includes(subType);

  if (inPreferredBiome && inPreferredSub) {
    score += 4;
  } else if (inPreferredBiome && acq.tier === 'easy') {
    score += 2;
  } else if (inPreferredBiome && profile.soloMaxTier === 'rare') {
    score += 1;
  }

  // Guild & specialist flavor boosts
  if (HERBS[herbId].category === 'arcane' && (npcId === 'lyra' || npcId === 'minh_khoi' || npcId === 'nguyet_linh' || npcId === 'ayinviel')) {
    score += 2;
  }
  if (biome === 'harbor' && (npcId === 'to_tam' || npcId === 'lao_thao' || npcId === 'ba_loc')) {
    score += 3;
  }
  if ((biome === 'mine' || biome === 'cavern') && npcId === 'brorin') {
    score += 2;
  }
  if (acq.tier === 'npc_shop' && (npcId === 'lao_thao' || npcId === 'ba_loc' || acq.vendorNpcId === npcId)) {
    score += 4;
  }

  return score;
}

/** Returns ordered list of regular NPCs capable of accepting a gathering commission for this herb (2-4 NPCs). */
export function getGatherersForHerb(herbId: HerbId): NpcId[] {
  const biome = getIngredientMapScene(herbId);
  const scored = ALL_NPC_IDS.filter(
    (npcId) => !NPCS[npcId].isUltraRare && NPC_COMMISSION_PROFILES[npcId].canGatherDirectly !== false,
  )
    .map((npcId) => ({
      npcId,
      score: getDirectAffinityScore(npcId, herbId),
    }))
    .filter((entry) => entry.score >= 3)
    .sort((a, b) => b.score - a.score);

  const selected: NpcId[] = scored.slice(0, 4).map((s) => s.npcId);

  // Guarantee at least 2 logical gatherers using biome specialists
  for (const fallbackNpc of BIOME_FALLBACK_GATHERERS[biome]) {
    if (selected.length >= 3) break;
    if (
      NPC_COMMISSION_PROFILES[fallbackNpc].canGatherDirectly !== false &&
      !selected.includes(fallbackNpc)
    ) {
      selected.push(fallbackNpc);
    }
  }
  return selected;
}

/** Returns all herbs that this specific NPC can be commissioned to gather (or broker for Thảo Chi). */
export function getNpcCommissionCatalog(npcId: NpcId): HerbId[] {
  const allHerbs = Object.keys(HERBS) as HerbId[];
  const isBroker = NPC_COMMISSION_PROFILES[npcId].canGatherDirectly === false;
  const isUltraRare = Boolean(NPCS[npcId].isUltraRare);
  return allHerbs
    .filter((herbId) =>
      isBroker
        ? true
        : isUltraRare
          ? getDirectAffinityScore(npcId, herbId) >= 3
          : getGatherersForHerb(herbId).includes(npcId),
    )
    .sort((a, b) => {
      const repA = getHerbCommissionReputation(a);
      const repB = getHerbCommissionReputation(b);
      if (repA !== repB) return repA - repB;
      return HERBS[a].name.localeCompare(HERBS[b].name, 'vi');
    });
}

function pickPartnerNpc(primaryNpcId: NpcId, herbId: HerbId): NpcId {
  const herb = HERBS[herbId];
  const biome = getIngredientMapScene(herbId);
  const candidates: NpcId[] = [];

  if (herb.category === 'arcane') {
    candidates.push('lyra', 'minh_khoi', 'nguyet_linh');
  }
  if (biome === 'frost_peak') candidates.push('tuyet_lan', 'kael', 'bram');
  else if (biome === 'mine') candidates.push('gorm', 'thiet_hung', 'bram', 'rowan');
  else if (biome === 'cavern') candidates.push('bram', 'minh_khoi', 'thiet_hung', 'lyra');
  else if (biome === 'marsh') candidates.push('phong_vu', 'nguyet_linh', 'to_tam', 'aria');
  else if (biome === 'harbor') candidates.push('to_tam', 'lao_thao', 'bram');
  else if (biome === 'forest') candidates.push('aria', 'kael', 'rowan', 'nguyet_linh');
  else if (biome === 'brook') candidates.push('aria', 'phong_vu', 'ba_may', 'lancel');
  else if (biome === 'orchard') candidates.push('luc_dien', 'huu_dien', 'ba_tung', 'kael');
  else candidates.push('da_huong', 'ba_may', 'kael', 'lancel');

  // Ensure universal reliable escorts at the end
  candidates.push('rowan', 'bram', 'lyra', 'thiet_hung');

  for (const cand of candidates) {
    if (cand !== primaryNpcId) return cand;
  }
  return primaryNpcId === 'rowan' ? 'bram' : 'rowan';
}

export function computeCommissionFailureChance(params: {
  gathererNpcId: NpcId;
  hasPartner: boolean;
  herbId: HerbId;
  startMinute: number;
  reputation: number;
  npcHearts: number;
}): { riskPct: number; riskNote: string } {
  const { gathererNpcId, hasPartner, herbId, startMinute, reputation, npcHearts } = params;
  const acq = getIngredientAcquisition(herbId);
  const herb = HERBS[herbId];
  const biome = getIngredientMapScene(herbId);
  const profile = NPC_COMMISSION_PROFILES[gathererNpcId];
  const reqRep = getHerbCommissionReputation(herbId);
  const m = ((Math.floor(startMinute) % 1440) + 1440) % 1440;
  const isNightDispatch = m >= SHOP_CLOSE_MINUTE || m < SHOP_OPEN_MINUTE;
  const isHazardous = HAZARDOUS_BIOMES.has(biome);

  // Safe local easy foraging during open hours is 100% reliable
  if (acq.tier === 'easy' && !isHazardous && !isNightDispatch) {
    return { riskPct: 0, riskNote: 'Độ an toàn cao (khu vực gần làng, hầu như không rủi ro)' };
  }

  let risk = 0;
  if (acq.tier === 'easy') {
    risk = isHazardous ? 4 : 0;
  } else if (acq.tier === 'medium') {
    risk = isHazardous ? 11 : 5;
  } else if (acq.tier === 'npc_shop') {
    risk = herb.category === 'arcane' ? 14 : 9;
  } else {
    // rare
    risk = herb.category === 'arcane' ? 22 : 16;
  }

  if (!profile.soloComfortBiomes.includes(biome) && !hasPartner) {
    risk += 7;
  }
  if (isNightDispatch) {
    risk += acq.tier === 'easy' ? 3 : 7;
  }
  if (hasPartner) {
    risk = Math.max(0, risk - 4);
  }
  risk -= Math.min(5, Math.floor(npcHearts / 100)); // affection points, 0..1000
  risk -= Math.min(4, Math.max(0, Math.floor((reputation - reqRep) / 4)));

  const clamped = Math.max(acq.tier === 'rare' ? 5 : 0, Math.min(34, Math.round(risk)));

  let riskNote = 'Chuyến đi tương đối ổn định';
  if (clamped === 0) {
    riskNote = 'An toàn tuyệt đối';
  } else if (clamped <= 8) {
    riskNote = isNightDispatch
      ? `Rủi ro nhẹ (~${clamped}%) do xuất phát muộn ngoài ${GATHERING_SCENES_META[biome].shortLabel}`
      : `Rủi ro nhẹ (~${clamped}%) theo địa hình ${GATHERING_SCENES_META[biome].shortLabel}`;
  } else if (clamped <= 16) {
    riskNote = `Có khả năng gặp trở ngại (~${clamped}%) tại ${GATHERING_SCENES_META[biome].name}`;
  } else {
    riskNote = `Địa hình hiểm trở, món rất hiếm (~${clamped}% nguy cơ trượt tay hoặc thu thiếu)`;
  }

  return { riskPct: clamped, riskNote };
}

export interface CommissionQuote {
  npcId: NpcId;
  assignedNpcId: NpcId;
  /** A gatherer or partner who is asleep or away right now, with why; the trip cannot start. */
  busyNpcId?: NpcId;
  busyReason?: string;
  brokerNpcId?: NpcId;
  isBrokeredByThaoChi: boolean;
  brokerFeeGold: number;
  herbId: HerbId;
  amount: number;
  requiredReputation: number;
  unlocked: boolean;
  requiresPartner: boolean;
  partnerNpcId?: NpcId;
  difficultyReason?: string;
  baseGoldPerUnit: number;
  partnerExtraPerUnit: number;
  baseTotalGold: number;
  partnerExtraTotalGold: number;
  totalGold: number;
  /** Lower deal if player has high trust/reputation. */
  negotiatedGold: number;
  /** Counter-offer if player doesn't quite meet high trust threshold. */
  counterOfferGold: number;
  canAcceptDirectDiscount: boolean;
  failureRiskPct: number;
  failureRiskNote: string;
  tripMinutes: number;
  dueDay: number;
  dueMinute: number;
  etaLabel: string;
}

export function computeCommissionDueTime(
  currentDay: number,
  currentClockMinute: number,
  tripMinutes: number,
): { dueDay: number; dueMinute: number; etaLabel: string } {
  const m = ((Math.floor(currentClockMinute) % 1440) + 1440) % 1440;

  // Daytime delivery if finishing before 19:00 closing hour
  if (m >= SHOP_OPEN_MINUTE && m + tripMinutes < SHOP_CLOSE_MINUTE) {
    const dueMinute = Math.ceil((m + tripMinutes) / 5) * 5;
    return {
      dueDay: currentDay,
      dueMinute,
      etaLabel: `Hôm nay ~${formatDayRelativeTime(dueMinute)}`,
    };
  }

  // Evening or pre-dawn requests arrive the next morning (note pre-dawn still shares previous day counter until 07:00)
  const morningOffset = tripMinutes >= 140 ? 60 : 30;
  const dueMinute = SHOP_OPEN_MINUTE + morningOffset;
  const dueDay = currentDay + 1;
  return {
    dueDay,
    dueMinute,
    etaLabel: `Ngày ${dueDay} lúc ${formatDayRelativeTime(dueMinute)}`,
  };
}

export function evaluateNpcCommission(params: {
  npcId: NpcId;
  herbId: HerbId;
  amount: number;
  reputation: number;
  npcHearts: number;
  currentDay: number;
  currentClockMinute: number;
}): CommissionQuote {
  const { npcId, herbId, amount, reputation, npcHearts, currentDay, currentClockMinute } = params;
  const safeAmount = Math.max(1, Math.min(5, Math.floor(amount)));
  const herb = HERBS[herbId];
  const acq = getIngredientAcquisition(herbId);
  const biome = getIngredientMapScene(herbId);
  const isBrokeredByThaoChi = NPC_COMMISSION_PROFILES[npcId].canGatherDirectly === false;
  const assignedNpcId: NpcId = isBrokeredByThaoChi
    ? getGatherersForHerb(herbId)[0] || 'rowan'
    : npcId;
  const profile = NPC_COMMISSION_PROFILES[assignedNpcId];
  const requiredReputation = getHerbCommissionReputation(herbId);
  const unlocked = reputation >= requiredReputation;

  // Determine whether the primary gatherer finds this too difficult/risky alone and calls a partner
  let requiresPartner = false;
  let difficultyReason: string | undefined;

  if (profile.soloMaxTier === 'easy' && acq.tier !== 'easy') {
    requiresPartner = true;
    difficultyReason = `${NPCS[assignedNpcId].name} nhận thấy món này nằm ngoài vùng an toàn quen thuộc nên cần gọi thêm người có kinh nghiệm đi cùng.`;
  } else if (profile.soloMaxTier === 'medium' && (acq.tier === 'rare' || acq.tier === 'npc_shop')) {
    requiresPartner = true;
    difficultyReason = `${herb.name} khá hiếm và khó tiếp cận một mình, nên cần ghép cặp thêm người am hiểu địa hình.`;
  } else if (
    acq.tier !== 'easy' &&
    HAZARDOUS_BIOMES.has(biome) &&
    !profile.soloComfortBiomes.includes(biome)
  ) {
    requiresPartner = true;
    difficultyReason = `Khu vực ${GATHERING_SCENES_META[biome].name} khá hiểm trở với ${NPCS[assignedNpcId].name}, cần có người dẫn đường hỗ trợ.`;
  } else if (herb.category === 'arcane' && assignedNpcId !== 'lyra') {
    requiresPartner = true;
    difficultyReason = `${herb.name} mang linh khí mạnh dễ thất thoát nếu thu sai cách, cần phối hợp cùng người giữ ổn định ma lực.`;
  } else if (acq.tier === 'rare' && herb.category === 'arcane' && assignedNpcId === 'lyra') {
    requiresPartner = true;
    difficultyReason = `Đoạn đường vào ${GATHERING_SCENES_META[biome].name} tìm ${herb.name} dễ đụng ma vật, chị cần thêm một người hộ tống bọc lót.`;
  }

  const partnerNpcId = requiresPartner ? pickPartnerNpc(assignedNpcId, herbId) : undefined;
  const busy = [assignedNpcId, partnerNpcId]
    .filter((id): id is NpcId => Boolean(id) && id !== npcId)
    .map((id) => ({ id, st: getNpcScheduleStatus(id, currentClockMinute) }))
    .find((x) => !x.st.available);

  // Per-unit gold cost commensurate with difficulty & rarity
  let baseGoldPerUnit = 11;
  if (acq.tier === 'easy') {
    baseGoldPerUnit = HAZARDOUS_BIOMES.has(biome) ? 14 : 10;
  } else if (acq.tier === 'medium') {
    baseGoldPerUnit = HAZARDOUS_BIOMES.has(biome) ? 22 : 17;
  } else if (acq.tier === 'npc_shop') {
    baseGoldPerUnit = herb.category === 'arcane' ? 34 : 25;
  } else if (acq.tier === 'rare') {
    baseGoldPerUnit = herb.category === 'arcane' ? 46 : 35;
  }

  const partnerExtraPerUnit = requiresPartner
    ? Math.max(6, Math.round(baseGoldPerUnit * 0.42))
    : 0;

  const baseTotalGold = baseGoldPerUnit * safeAmount;
  const partnerExtraTotalGold = partnerExtraPerUnit * safeAmount;
  const brokerFeeGold = isBrokeredByThaoChi
    ? Math.max(4, Math.min(12, Math.round((baseTotalGold + partnerExtraTotalGold) * 0.14)))
    : 0;
  const totalGold = baseTotalGold + partnerExtraTotalGold + brokerFeeGold;

  // Discount negotiation calculation
  const canAcceptDirectDiscount = reputation >= requiredReputation + 4 || npcHearts >= FRIEND_DISCOUNT_MIN;
  const negotiatedGold = Math.max(
    brokerFeeGold +
      baseTotalGold +
      (requiresPartner
        ? Math.max(2 * safeAmount, Math.floor(partnerExtraTotalGold * 0.45))
        : -Math.floor(baseTotalGold * 0.12)),
    Math.round(totalGold * 0.85),
  );
  const counterOfferGold = Math.max(negotiatedGold, Math.round((totalGold + negotiatedGold) / 2));

  const tripMinutes = (requiresPartner
    ? acq.tier === 'rare'
      ? 165
      : 135
    : acq.tier === 'easy'
      ? 85
      : 115) + (isBrokeredByThaoChi ? 15 : 0);

  const eta = computeCommissionDueTime(currentDay, currentClockMinute, tripMinutes);
  const risk = computeCommissionFailureChance({
    gathererNpcId: assignedNpcId,
    hasPartner: requiresPartner,
    herbId,
    startMinute: currentClockMinute,
    reputation,
    npcHearts,
  });

  return {
    npcId,
    assignedNpcId,
    brokerNpcId: isBrokeredByThaoChi ? npcId : undefined,
    isBrokeredByThaoChi,
    brokerFeeGold,
    herbId,
    amount: safeAmount,
    requiredReputation,
    unlocked,
    requiresPartner,
    partnerNpcId,
    busyNpcId: busy?.id,
    busyReason: busy?.st.reasonText,
    difficultyReason,
    baseGoldPerUnit,
    partnerExtraPerUnit,
    baseTotalGold,
    partnerExtraTotalGold,
    totalGold,
    negotiatedGold,
    counterOfferGold,
    canAcceptDirectDiscount,
    failureRiskPct: risk.riskPct,
    failureRiskNote: risk.riskNote,
    tripMinutes,
    dueDay: eta.dueDay,
    dueMinute: eta.dueMinute,
    etaLabel: eta.etaLabel,
  };
}

export function isCommissionDelivered(
  commission: { dueDay: number; dueMinute: number },
  currentDay: number,
  currentClockMinute: number,
): boolean {
  if (currentDay > commission.dueDay) return true;
  if (currentDay < commission.dueDay) return false;
  return toDayRelativeMinute(currentClockMinute) >= toDayRelativeMinute(commission.dueMinute);
}

export interface CommissionDialogueScript {
  playerRequestLine: string;
  primaryReplyLine: string;
  partnerReplyLine?: string;
  dealSummaryLine: string;
  acceptNegotiateLine: string;
  counterNegotiateLine: string;
}

/** What the NPC says when the shop's reputation is too low for this request. */
export function buildCommissionRefusalLine(
  quote: CommissionQuote,
  gender: PlayerGender,
  reputation: number,
): string {
  const herb = HERBS[quote.herbId];
  const say = (t: string) => formatNpcDialogue(t, gender, quote.npcId);
  if (quote.isBrokeredByThaoChi) {
    return say(
      `Hội chỉ nhận điều phối đơn ${herb.name} cho tiệm đã có tiếng trong làng thôi {ban} ạ. Tiệm mình cần thêm chút uy tín nữa thì {ta} mới dám cử người đi được.`,
    );
  }
  const gap = quote.requiredReputation - reputation;
  const lines =
    gap <= 2
      ? [
          `${herb.name} hả... Không phải {ta} không muốn giúp, nhưng chuyến này nguy hiểm mà tiệm {ban} còn mới quá. Đợi tiệm có tiếng hơn chút nữa rồi {ta} nhận nhé.`,
          `Chuyến này {ta} phải liều lắm đấy. Khi nào tiệm {ban} được làng biết đến nhiều hơn chút, {ta} nhận lời ngay.`,
        ]
      : [
          `Xin lỗi {ban}, ${herb.name} không phải thứ {ta} liều mạng đi lấy cho một tiệm còn chưa ai biết tên. {Ta} không nhận đâu.`,
          `Thôi, {ta} xin kiếu. Đi lấy ${herb.name} mà tiệm {ban} lại chưa có uy tín gì thì rủi ro quá.`,
        ];
  return say(lines[(herb.name.length + quote.npcId.length) % lines.length]);
}

export function buildCommissionDialogue(
  quote: CommissionQuote,
  gender: PlayerGender,
): CommissionDialogueScript {
  const npc = NPCS[quote.npcId];
  const assignedNpc = NPCS[quote.assignedNpcId];
  const herb = HERBS[quote.herbId];
  const biomeName = GATHERING_SCENES_META[getIngredientMapScene(quote.herbId)].name;
  const sayMain = (t: string) => formatNpcDialogue(t, gender, quote.npcId);

  if (quote.isBrokeredByThaoChi) {
    const partner = quote.partnerNpcId ? NPCS[quote.partnerNpcId] : null;
    const playerRequestLine = sayMain(
      `{Goi} ${npc.name} ơi, tiệm {xung} đang cần gấp ${quote.amount} phần ${herb.name} ở ${biomeName}. Ở Hội có ai nhận đi hái giúp {xung} không{ạ}?`,
    );
    const primaryReplyLine = partner
      ? sayMain(
          `{Ta} đang phải trực quầy tiếp tân Hội nên không rời vị trí tự đi được, nhưng ở đây có ${assignedNpc.name} chuyên địa bàn ${biomeName}! Vì ${herb.name} khá khó nên ${assignedNpc.name} sẽ ghép cặp cùng ${partner.name} đi cho an toàn.`,
        )
      : sayMain(
          `{Ta} trực bàn sổ sách của Hội nên không tự ra đồng được đâu, nhưng {ta} gọi ngay ${assignedNpc.name} (${assignedNpc.role}) — người quen nhất vùng ${biomeName} — nhận đơn cho {ban} nhé!`,
        );
    const partnerReplyLine = partner
      ? formatNpcDialogue(
          `Chị Thảo Chi đã dặn kỹ rồi! Tụi {ta} sẽ mang đủ dây an toàn và hộp bảo quản tới ${biomeName} lấy ${quote.amount} phần ${herb.name} về giao tận tiệm cho {ban}.`,
          gender,
          quote.partnerNpcId,
        )
      : formatNpcDialogue(
          `Chị Thảo Chi vừa gọi nên {ta} chạy tới nhận lời ngay! Đường qua ${biomeName} {ta} thuộc lòng rồi.`,
          gender,
          quote.assignedNpcId,
        );
    const dealSummaryLine = sayMain(
      `Tiền công cho ${partner ? `${assignedNpc.name} & ${partner.name}` : assignedNpc.name} là ${quote.baseTotalGold + quote.partnerExtraTotalGold} Vàng, cộng ${quote.brokerFeeGold} Vàng phí điều phối liên lạc của Hội → Tổng ${quote.totalGold} Vàng, giao khoảng ${quote.etaLabel}. ${quote.failureRiskPct > 0 ? `(${quote.failureRiskNote}.)` : ''}`,
    );
    const acceptNegotiateLine = sayMain(
      `Thấy {ban} là chỗ quen hay ủng hộ Hội, {ta} trích quỹ hỗ trợ nhẹ giảm còn ${quote.negotiatedGold} Vàng cho chuyến này nhé!`,
    );
    const counterNegotiateLine = sayMain(
      `Chuyến vào ${biomeName} đường xa khó đi lắm {ban} ơi, cả công đội lẫn phí gửi tin chốt sát mức ${quote.counterOfferGold} Vàng mới đủ trang trải nhé!`,
    );
    return {
      playerRequestLine,
      primaryReplyLine,
      partnerReplyLine,
      dealSummaryLine,
      acceptNegotiateLine,
      counterNegotiateLine,
    };
  }

  const playerRequestLine = sayMain(
    `{Goi} ${npc.name} ơi, dạo này tiệm {xung} đang cần ${quote.amount} phần ${herb.name} từ ${biomeName} mà chưa kịp rời quầy. Không biết {goi} có thể nhận lời đi thu thập giúp {xung} không{ạ}? Tiệm xin gửi thù lao đầy đủ và trà nước chu đáo.`,
  );

  if (!quote.requiresPartner || !quote.partnerNpcId) {
    const primaryReplyLine = sayMain(
      `Được chứ {ban}! Chỗ ${biomeName} thì {ta} rành đường lắm. Để {ta} thu gom đủ ${quote.amount} phần ${herb.name} chất lượng tốt mang về tiệm cho {ban}.`,
    );
    const dealSummaryLine = sayMain(
      `Tiền công đi đường và chọn lọc nguyên liệu tổng cộng là ${quote.totalGold} Vàng (${quote.baseGoldPerUnit} Vàng/phần), dự kiến giao lúc ${quote.etaLabel}. ${quote.failureRiskPct > 0 ? `${quote.failureRiskNote}. ` : ''}{Ban} thấy ổn chứ?`,
    );
    const acceptNegotiateLine = sayMain(
      `Thấy {ban} bận rộn mở tiệm chăm lo cho dân làng suốt, {ta} bớt nhẹ lấy ${quote.negotiatedGold} Vàng làm chỗ quen biết nhé!`,
    );
    const counterNegotiateLine = sayMain(
      `Chuyến này ${herb.name} cũng mất công tìm kỹ, nhưng nể {ban} mở lời thì {ta} lấy tròn ${quote.counterOfferGold} Vàng thôi nhé!`,
    );
    return {
      playerRequestLine,
      primaryReplyLine,
      dealSummaryLine,
      acceptNegotiateLine,
      counterNegotiateLine,
    };
  }

  const partner = NPCS[quote.partnerNpcId];
  const sayPartner = (t: string) => formatNpcDialogue(t, gender, quote.partnerNpcId);

  const primaryReplyLine = sayMain(
    `Ừm… thật lòng mà nói với {ban}, lấy ${quote.amount} phần ${herb.name} ở ${biomeName} một mình hơi quá sức với {ta} — ${quote.difficultyReason || 'địa hình khá hiểm trở và dễ hao tổn.'} Để {ta} rủ thêm ${partner.name} (${partner.role}) đi cùng hỗ trợ cho chắc chắn nhé!`,
  );

  const partnerReplyLine = sayPartner(
    `Chào {ban}! Nghe ${npc.name} nhờ nên {ta} chạy qua bàn luôn với {ban} cho rõ ràng. Đi ${biomeName} lấy ${herb.name} cần thêm dây thừng, lọ bảo quản và người canh chừng, nên ngoài phần công ${quote.baseTotalGold} Vàng của ${npc.name}, phần hỗ trợ thêm cho {ta} là ${quote.partnerExtraTotalGold} Vàng (tổng hai người là ${quote.totalGold} Vàng).`,
  );

  const dealSummaryLine = `Hai người sẽ xuất phát ngay và giao hàng khoảng ${quote.etaLabel}.${quote.failureRiskPct > 0 ? ` (${quote.failureRiskNote}.)` : ''} Bạn muốn chốt thù lao thế nào?`;

  const acceptNegotiateLine = sayPartner(
    `Nghe {ban} nói có lý đấy, vả lại uy tín tiệm thuốc cũng lớn — hai tụi {ta} chốt mức ${quote.negotiatedGold} Vàng để chia đều công sức nhé!`,
  );

  const counterNegotiateLine = sayPartner(
    `Đường vào ${biomeName} thật sự vất vả lắm {ban} ơi, tụi {ta} bàn nhau bớt hết cỡ xuống còn ${quote.counterOfferGold} Vàng để đủ phí trang bị, {ban} đồng ý chứ?`,
  );

  return {
    playerRequestLine,
    primaryReplyLine,
    partnerReplyLine,
    dealSummaryLine,
    acceptNegotiateLine,
    counterNegotiateLine,
  };
}

const BIOME_MISHAP_REASONS: Record<GatheringSceneId, string[]> = {
  forest: [
    'Mưa rừng bất chợt trút xuống khiến lối mòn Rừng Sương Mù trơn trượt, một số khóm cây bị ngập úng không hái kịp.',
    'Gặp bầy sói hoang lảng vảng quanh khu vực cây cổ thụ nên phải rút sớm để giữ an toàn.',
  ],
  brook: [
    'Nước đầu nguồn Suối Mát đổ về đột ngột làm dâng mực nước, cuốn trôi mất vài bụi thảo mộc ven bờ.',
    'Sương mù đặc quánh dọc triền đá rêu khiến tầm nhìn thu hẹp, khó soi đúng giống cây tươi.',
  ],
  meadow: [
    'Gió núi thổi giật mạnh qua Đồi Hoa làm rụng hết cánh hoa tươi trước khi kịp cho vào giỏ bảo quản.',
    'Đàn gia súc đi lạc dẫm lên vạt thảo dược vừa định hái nên không gom đủ số lượng.',
  ],
  orchard: [
    'Một trận dông lốc bất ngờ ghé qua Vườn Quả làm rụng trái non và gãy cành, số quả lành lặn còn lại rất ít.',
    'Bầy chim rừng kéo đến phá tổ quả chín từ sáng sớm nên không thu được phần ngon.',
  ],
  marsh: [
    'Sương độc dưới Đầm Lầy Sương Trắng bốc lên dày đặc kèm sụt lún bùn lầy, buộc phải quay đầu giữa đường.',
    'Lũ ma trơi lượn lờ quanh vùng nước sâu dẫn nhầm hướng, làm hao hụt thời gian lẫn đèn bảo hộ.',
  ],
  mine: [
    'Mạch đá phụ trong Hầm Mỏ Sắt bị rung chấn sạt nhẹ, bít mất lối vào tầng quặng chính.',
    'Bụi lưu huỳnh và hơi hầm bốc nồng nặc buộc phải thu dọn đồ nghề thoát ra sớm.',
  ],
  cavern: [
    'Đàn Bọ Giáp Đá thức giấc chặn ngang vòm Hang Tinh Thể nên không thể tiếp cận sâu thêm.',
    'Ánh phản quang trong hang pha lê bị nhiễu loạn làm nứt mất mẻ mẫu vừa tách khỏi vách.',
  ],
  frost_peak: [
    'Bão tuyết trên Đỉnh Tuyết Sương ập tới sớm hơn dự báo, gió rét buốt buộc phải tìm chỗ trú thay vì leo tiếp.',
    'Lớp băng mỏng trên sườn dốc nứt vỡ dưới chân, rất nguy hiểm nếu cố rướn người hái thêm.',
  ],
  harbor: [
    'Thủy triều lên nhanh bất thường ở Bến Cảng Sương nhấn chìm ghềnh đá trước khi kịp lặn vớt.',
    'Thuyền buôn ngoài vịnh đổi bến sớm do sóng lớn nên không gom kịp lô hàng theo hẹn.',
  ],
};

export interface CommissionResolution {
  outcomeKind: 'full' | 'partial' | 'failed';
  deliveredAmount: number;
  refundGold: number;
  failureReason?: string;
  returnDialogue: string;
}

export function resolveCommissionOutcome(params: {
  commission: {
    npcId: NpcId;
    partnerNpcId?: NpcId;
    herbId: HerbId;
    amount: number;
    paidGold: number;
    createdMinute: number;
    brokerNpcId?: NpcId;
  };
  reputation: number;
  npcHearts: number;
  gender: PlayerGender;
  rng?: () => number;
}): CommissionResolution {
  const { commission, reputation, npcHearts, gender, rng = Math.random } = params;
  const herb = HERBS[commission.herbId];
  const biome = getIngredientMapScene(commission.herbId);
  const biomeName = GATHERING_SCENES_META[biome].name;
  const say = (t: string) => formatNpcDialogue(t, gender, commission.npcId);
  const partner = commission.partnerNpcId ? NPCS[commission.partnerNpcId] : null;
  const { riskPct } = computeCommissionFailureChance({
    gathererNpcId: commission.npcId,
    hasPartner: Boolean(partner),
    herbId: commission.herbId,
    startMinute: commission.createdMinute,
    reputation,
    npcHearts,
  });

  const roll = rng() * 100;
  if (roll < riskPct) {
    const mishaps = BIOME_MISHAP_REASONS[biome];
    const failureReason = mishaps[Math.floor(rng() * mishaps.length)];
    const canPartial = commission.amount >= 2 && rng() < 0.48;

    if (canPartial) {
      const deliveredAmount = Math.max(1, Math.floor(commission.amount / 2));
      const refundGold = Math.max(2, Math.round(commission.paidGold * 0.35));
      const returnDialogue = partner
        ? say(
            `{Ban} ơi, {ta} và ${partner.name} vừa từ ${biomeName} quay về đây. Rất tiếc giữa đường gặp sự cố: ${failureReason} Hai tụi {ta} chỉ cố giữ lại được ${deliveredAmount}/${commission.amount} phần ${herb.name} lành lặn nhất, xin gửi lại {ban} cùng ${refundGold} Vàng hoàn bớt thù lao nhé!`,
          )
        : say(
            `Xin lỗi {ban}, chuyến đi ${biomeName} vừa rồi gặp trục trặc: ${failureReason} {Ta} chỉ kịp cứu được ${deliveredAmount}/${commission.amount} phần ${herb.name} đem về tiệm và xin hoàn lại {ban} ${refundGold} Vàng công chưa trọn nhé.`,
          );
      return {
        outcomeKind: 'partial',
        deliveredAmount,
        refundGold,
        failureReason,
        returnDialogue,
      };
    }

    const refundGold = Math.max(4, Math.round(commission.paidGold * 0.65));
    const returnDialogue = partner
      ? say(
          `Thật sự xin lỗi {ban}… {Ta} và ${partner.name} đã gắng hết sức tới ${biomeName} nhưng không mang được ${herb.name} về rồi. ${failureReason} Tụi {ta} xin gửi hoàn lại {ban} ${refundGold} Vàng tiền cọc (chỉ giữ lại chút phí đi đường & đồ bảo hộ bị hỏng thôi).`,
        )
      : say(
          `Thật lòng xin lỗi {ban}, lần này {ta} về tay trắng mất rồi… Ở ${biomeName}, ${failureReason.charAt(0).toLowerCase()}${failureReason.slice(1)} {Ta} xin trả lại {ban} ${refundGold} Vàng tiền ứng trước nhé.`,
        );
    return {
      outcomeKind: 'failed',
      deliveredAmount: 0,
      refundGold,
      failureReason,
      returnDialogue,
    };
  }

  const returnDialogue = partner
    ? say(
        `{Ban} ơi, {ta} và ${partner.name} đã từ ${biomeName} trở về đúng hẹn rồi đây! Nhờ phối hợp ăn ý nên thu được đủ trọn vẹn ${commission.amount} phần ${herb.name} còn tươi nguyên. Tiền thù lao ${commission.paidGold} Vàng {ban} gửi trước đã thanh toán đủ hết rồi, {ban} kiểm tra hàng giúp tụi {ta} nhé!`,
      )
    : commission.brokerNpcId
      ? say(
          `Chào {ban}! Chị Thảo Chi bên Hội cử {ta} tới ${biomeName} thu hoạch, nay {ta} mang đủ ${commission.amount} phần ${herb.name} giao tận tiệm đây. Phần công ${commission.paidGold} Vàng bên Hội đã tất toán sòng phẳng rồi nhé!`,
        )
      : say(
          `{Ban} ơi, {ta} đi ${biomeName} về đúng giờ rồi đây! Gửi {ban} đủ ${commission.amount} phần ${herb.name} chọn kỹ từng nhánh một. Thù lao ${commission.paidGold} Vàng hôm trước {ban} gửi đủ rồi nhé, chúc tiệm pha được mẻ thuốc ngon!`,
        );

  return {
    outcomeKind: 'full',
    deliveredAmount: commission.amount,
    refundGold: 0,
    returnDialogue,
  };
}
