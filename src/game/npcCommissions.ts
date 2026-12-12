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
    specialtyNote: 'Quen địa bàn quanh Hội, hay kết nối đội mạo hiểm giả cho món khó.',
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
  const scored = ALL_NPC_IDS.filter((npcId) => !NPCS[npcId].isUltraRare)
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
    if (!selected.includes(fallbackNpc)) {
      selected.push(fallbackNpc);
    }
  }
  return selected;
}

/** Returns all herbs that this specific NPC can be commissioned to gather. */
export function getNpcCommissionCatalog(npcId: NpcId): HerbId[] {
  const allHerbs = Object.keys(HERBS) as HerbId[];
  const isUltraRare = Boolean(NPCS[npcId].isUltraRare);
  return allHerbs
    .filter((herbId) =>
      isUltraRare ? getDirectAffinityScore(npcId, herbId) >= 3 : getGatherersForHerb(herbId).includes(npcId),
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

export interface CommissionQuote {
  npcId: NpcId;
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
  const profile = NPC_COMMISSION_PROFILES[npcId];
  const requiredReputation = getHerbCommissionReputation(herbId);
  const unlocked = reputation >= requiredReputation;

  // Determine whether the primary NPC finds this too difficult/risky alone and calls a partner
  let requiresPartner = false;
  let difficultyReason: string | undefined;

  if (profile.soloMaxTier === 'easy' && acq.tier !== 'easy') {
    requiresPartner = true;
    difficultyReason = `${NPCS[npcId].name} nhận thấy món này nằm ngoài vùng an toàn quen thuộc nên cần gọi thêm người có kinh nghiệm đi cùng.`;
  } else if (profile.soloMaxTier === 'medium' && (acq.tier === 'rare' || acq.tier === 'npc_shop')) {
    requiresPartner = true;
    difficultyReason = `${herb.name} khá hiếm và khó tiếp cận một mình, nên cần ghép cặp thêm người am hiểu địa hình.`;
  } else if (
    acq.tier !== 'easy' &&
    HAZARDOUS_BIOMES.has(biome) &&
    !profile.soloComfortBiomes.includes(biome)
  ) {
    requiresPartner = true;
    difficultyReason = `Khu vực ${GATHERING_SCENES_META[biome].name} khá hiểm trở với ${NPCS[npcId].name}, cần có người dẫn đường hỗ trợ.`;
  } else if (herb.category === 'arcane' && npcId !== 'lyra') {
    requiresPartner = true;
    difficultyReason = `${herb.name} mang linh khí mạnh dễ thất thoát nếu thu sai cách, cần phối hợp cùng người giữ ổn định ma lực.`;
  } else if (acq.tier === 'rare' && herb.category === 'arcane' && npcId === 'lyra') {
    // Even Lyra brings a bodyguard into deep cavern/marsh/frost_peak for highest arcane items
    requiresPartner = true;
    difficultyReason = `Đoạn đường vào ${GATHERING_SCENES_META[biome].name} tìm ${herb.name} dễ đụng ma vật, chị cần thêm một người hộ tống bọc lót.`;
  }

  const partnerNpcId = requiresPartner ? pickPartnerNpc(npcId, herbId) : undefined;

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
  const totalGold = baseTotalGold + partnerExtraTotalGold;

  // Discount negotiation calculation
  const canAcceptDirectDiscount = reputation >= requiredReputation + 4 || npcHearts >= 3;
  const negotiatedGold = Math.max(
    baseTotalGold + (requiresPartner ? Math.max(2 * safeAmount, Math.floor(partnerExtraTotalGold * 0.45)) : -Math.floor(baseTotalGold * 0.12)),
    Math.round(totalGold * 0.85),
  );
  const counterOfferGold = Math.max(negotiatedGold, Math.round((totalGold + negotiatedGold) / 2));

  const tripMinutes = requiresPartner
    ? acq.tier === 'rare'
      ? 165
      : 135
    : acq.tier === 'easy'
      ? 85
      : 115;

  const eta = computeCommissionDueTime(currentDay, currentClockMinute, tripMinutes);

  return {
    npcId,
    herbId,
    amount: safeAmount,
    requiredReputation,
    unlocked,
    requiresPartner,
    partnerNpcId,
    difficultyReason,
    baseGoldPerUnit,
    partnerExtraPerUnit,
    baseTotalGold,
    partnerExtraTotalGold,
    totalGold,
    negotiatedGold,
    counterOfferGold,
    canAcceptDirectDiscount,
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

export function buildCommissionDialogue(
  quote: CommissionQuote,
  gender: PlayerGender,
): CommissionDialogueScript {
  const npc = NPCS[quote.npcId];
  const herb = HERBS[quote.herbId];
  const biomeName = GATHERING_SCENES_META[getIngredientMapScene(quote.herbId)].name;
  const sayMain = (t: string) => formatNpcDialogue(t, gender, quote.npcId);

  const playerRequestLine = sayMain(
    `{Goi} ${npc.name} ơi, dạo này tiệm {xung} đang cần ${quote.amount} phần ${herb.name} từ ${biomeName} mà chưa kịp rời quầy. Không biết {goi} có thể nhận lời đi thu thập giúp {xung} không{ạ}? Tiệm xin gửi thù lao đầy đủ và trà nước chu đáo.`,
  );

  if (!quote.requiresPartner || !quote.partnerNpcId) {
    const primaryReplyLine = sayMain(
      `Được chứ {ban}! Chỗ ${biomeName} thì {ta} rành đường lắm. Để {ta} thu gom đủ ${quote.amount} phần ${herb.name} chất lượng tốt mang về tiệm cho {ban}.`,
    );
    const dealSummaryLine = sayMain(
      `Tiền công đi đường và chọn lọc nguyên liệu tổng cộng là ${quote.totalGold} Vàng (${quote.baseGoldPerUnit} Vàng/phần), dự kiến giao lúc ${quote.etaLabel}. {Ban} thấy ổn chứ?`,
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

  const dealSummaryLine = `Hai người sẽ xuất phát ngay và giao hàng khoảng ${quote.etaLabel}. Bạn muốn chốt thù lao thế nào?`;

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
