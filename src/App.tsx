/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DialogBackdrop } from './components/DialogBackdrop';
import { hasWallLook } from './game/wallDecor';
import { findPotionShelfSpot } from './game/potionSlots';
import {
  BED_DECOR_IDS,
  DEFAULT_CAULDRON_PLACEMENT,
  DEFAULT_PLAYER_PLACEMENT,
  DEFAULT_SHOP_DECOR,
  isBedDecorId,
  GATHERING_SCENES_META,
  GatheringSceneId,
  GuildQuestId,
  GuildQuestState,
  HERBS,
  HerbId,
  INITIAL_SAVE,
  SHOP_LAYOUT_VERSION,
  wideShopX,
  NPCS,
  npcTitle,
  NpcGatheringCommission,
  NpcId,
  POTION_QUALITY_META,
  PlacedShopItem,
  PlacedShopPotion,
  PlayerGender,
  PotionId,
  PotionItem,
  RECIPE_LIST,
  RelicId,
  SHOP_DECOR_CATALOG,
  STARTER_DECOR_IDS,
  SaveData,
  SceneId,
  ShopRoomId,
  ShopEntityPlacement,
  TimePhase,
  UPGRADES,
  UpgradeId,
  VIALS,
  VIAL_ORDER,
  VialShapeId,
  buildOwnedDecorFromPlaced,
  formatNpcDialogue,
  getPotionDisplay,
  normalizePotionQuality,
} from './types/game';
import { soundEngine } from './game/audio';
import { isCommissionDelivered, resolveCommissionOutcome } from './game/npcCommissions';
import { getAllScheduledDecorSpots, getAllScheduledSpots } from './game/forecast';
import {
  GUILD_QUEST_DEFS,
  GUILD_QUEST_ORDER,
  computeContractAcceptSchedule,
  evaluateContractAppeal,
  formatPartyNames,
  getPartyGoldTargets,
  getQuestRewardSummaryText,
  isContractAcceptedBySchedule,
  rollD100OutdoorEncounter,
} from './game/guildQuests';
import { VILLAGE_GUILD_POSTINGS } from './game/villageGuildBoard';
import { getNpcScheduleStatus, isNpcAvailableAtClock } from './game/npcSchedules';
import { buildDirectRequestDeal, isDirectRequestStage } from './game/guildDirectRequest';
import {
  CLOSING_LINE,
  LATE_DELIVERY_AFTER_D,
  LATE_DELIVERY_CAUGHT,
  LATE_DELIVERY_LINE,
  PROMISE_KEPT,
  WRONG_KIND_LINES,
  applyPromisedVisits,
  emptyVisitLog,
  getVisitTone,
  isNpcWithKeeper,
  isSupplyGood,
  isSupplyVendor,
  resolveFarewell,
  shopLeaveBlockers,
  supplyLatePenalty,
  supplyLateness,
  supplyWaitedMinutes,
  type FarewellChoice,
  type ShopLeavePurpose,
  type ShopVisitLog,
} from './game/shopVisit';
import {
  DOOR_NOTE_DELIVERY_LINES,
  buildShopArrivalSchedule,
  getVisibleNpcOrders,
  stepShopArrivals,
  type DoorNote,
  type ScheduledShopVisit,
} from './game/shopTraffic';
import {
  SHOP_CLOSE_MINUTE,
  SHOP_OPEN_MINUTE,
  advanceClockMinute,
  formatClockTime,
  formatDayRelativeTime,
  getNextClockMilestone,
  getPlayerRestState,
  getTimePhaseFromMinute,
  isShopOpenHours,
  pickDailyBedtimeDayMinute,
  toDayRelativeMinute,
} from './game/timeSystem';
import {
  canCampAt,
  getAutoReturnLines,
  getBedtimePromptLines,
  getCampEvent,
  getCampMorningLines,
  getCampSetupLines,
  getNightWalkHomeLines,
  resolveCampEffect,
  rollCampNight,
} from './game/overnight';
import { OvernightDialogue, OvernightScript } from './components/OvernightDialogue';
import {
  ActiveNightEmergency,
  NIGHT_EMERGENCY_DEFS,
  NIGHT_EMERGENCY_ORDER,
  NightEmergencyId,
} from './game/nightEmergencies';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { AlchemyModal } from './components/AlchemyModal';
import { DialogueShopModal } from './components/DialogueShopModal';
import { ActiveEncounter, EncounterModal } from './components/EncounterModal';
import { GrimoireModal, GrimoireTabId } from './components/GrimoireModal';
import { GuildHouseModal } from './components/GuildHouseModal';
import { HerbalistNotebookPanel } from './components/HerbalistNotebookPanel';
import { NpcDirectoryPanel } from './components/NpcDirectoryPanel';
import { DecorForageSpot, ForageSpot, VisualNovelStage } from './components/VisualNovelStage';
import { goToEtarbox, insideEtarbox } from './game/etarbox';
import {
  AFFECTION_MAX,
  HEART_POINTS,
  affectionGain,
  emergencyHeartGain,
  emergencySecondaryGain,
  postingHeartGain,
  storyListenGain,
  clampAffection,
  getRomancePartner,
  type StoryResult,
} from './game/affection';

/** "+3♥ Rowan, +1♥ Lyra": the exact points each person just got. */
const formatHeartGains = (gains: [NpcId, number][]) =>
  gains.map(([id, g]) => `${npcTitle(id)} +${g}♥`).join(', ');

const STORAGE_KEY = 'mistwood_witch_apothecary_v1';
// While the shop is closed to rest manually, the day clock runs this many times slower.
const REST_SLOWDOWN = 8;
const DAILY_MEAL_COST = 10;
const DAILY_GUARD_TAX = 6;

/** What the overnight dialogue is showing right now (docs/ke-hoach-qua-dem-ngoai-map.md). */
type OvernightStage =
  | { kind: 'prompt'; scene: GatheringSceneId }
  | { kind: 'walk_home'; scene: GatheringSceneId }
  | { kind: 'auto_home'; scene: SceneId }
  | { kind: 'camp_setup'; scene: GatheringSceneId }
  | { kind: 'event'; scene: GatheringSceneId; eventId: string; d100: number }
  | {
      kind: 'event_result';
      scene: GatheringSceneId;
      eventId: string;
      d100: number;
      choiceId: string;
      summary: string;
      rewardToastLines?: string[];
      hasHerbGain?: boolean;
    }
  | { kind: 'morning'; scene: GatheringSceneId; hadEvent: boolean; wakeMinute?: number };

/** A night spent camping on a gathering map. */
interface CampNight {
  day: number;
  scene: GatheringSceneId;
  d100: number;
  eventId: string | null;
  /** Day-relative minute the night event happens. */
  atDayMinute: number;
  eventDone: boolean;
  wakeMinute?: number;
}
const REMOVED_DECOR_IDS = new Set(['treasure_chest', 'shelf']);
// The old counter was replaced by the wooden table; its drawn size was 148px against the table's 130px.
const COUNTER_TO_TABLE_SCALE = 148 / 130;
const migrateCounter = (item: PlacedShopItem): PlacedShopItem =>
  item.decorId === 'wood_counter'
    ? { ...item, decorId: 'wood_table', scale: Math.min(3.5, item.scale * COUNTER_TO_TABLE_SCALE) }
    : item;
// The curved-headboard bed was taken out: a placed one becomes the front-view wooden bed.
const migrateOldBed = (item: PlacedShopItem): PlacedShopItem =>
  item.decorId === 'wood_bed' ? { ...item, decorId: 'wood_bed_front' } : item;
// Pieces whose wall look was taken out go back to their normal view; a right-wall piece is mirrored.
const dropLostWallLook = (item: PlacedShopItem): PlacedShopItem => {
  if (!item.wallSide || hasWallLook(item.decorId)) return item;
  const { wallSide, flipped: _f, ...rest } = item;
  return wallSide === 'right' ? { ...rest, flipped: true } : rest;
};
const ALL_RECIPE_IDS: PotionId[] = RECIPE_LIST.map((r) => r.id);

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED';
type ActiveModal =
  | { type: 'none' }
  | { type: 'alchemy' }
  | { type: 'counter' }
  | { type: 'npc'; npcId: NpcId; initialTab?: 'order' | 'shop' | 'story' | 'gather'; initialHerbId?: HerbId }
  | { type: 'grimoire'; tab: GrimoireTabId }
  | { type: 'guild'; focusQuestId?: GuildQuestId; initialTab?: 'mine' | 'village' };

const SCENE_LABELS: Record<SceneId, string> = {
  shop: 'Tiệm Thuốc Rừng Sương (Quầy & Vạc)',
  plaza: 'Quảng Trường Làng Sương',
  guild: 'Hội Mạo Hiểm Giả Làng Sương (Lễ tân Thảo Chi)',
  forest: `${GATHERING_SCENES_META.forest.name} (${GATHERING_SCENES_META.forest.specialty})`,
  brook: `${GATHERING_SCENES_META.brook.name} (${GATHERING_SCENES_META.brook.specialty})`,
  meadow: `${GATHERING_SCENES_META.meadow.name} (${GATHERING_SCENES_META.meadow.specialty})`,
  cavern: `${GATHERING_SCENES_META.cavern.name} (${GATHERING_SCENES_META.cavern.specialty})`,
  mine: `${GATHERING_SCENES_META.mine.name} (${GATHERING_SCENES_META.mine.specialty})`,
  marsh: `${GATHERING_SCENES_META.marsh.name} (${GATHERING_SCENES_META.marsh.specialty})`,
  frost_peak: `${GATHERING_SCENES_META.frost_peak.name} (${GATHERING_SCENES_META.frost_peak.specialty})`,
  orchard: `${GATHERING_SCENES_META.orchard.name} (${GATHERING_SCENES_META.orchard.specialty})`,
  harbor: `${GATHERING_SCENES_META.harbor.name} (${GATHERING_SCENES_META.harbor.specialty})`,
};


function sanitizeEntityPlacement(
  raw: Partial<ShopEntityPlacement> | undefined,
  fallback: ShopEntityPlacement,
): ShopEntityPlacement {
  if (!raw || typeof raw.xPercent !== 'number' || typeof raw.yPercent !== 'number') {
    return { ...fallback };
  }
  const rotation =
    typeof raw.rotation === 'number' && Number.isFinite(raw.rotation)
      ? Math.round(((((raw.rotation + 180) % 360) + 360) % 360) - 180)
      : fallback.rotation;
  const zOrder =
    typeof raw.zOrder === 'number' && Number.isFinite(raw.zOrder)
      ? Math.max(1, Math.min(4900, Math.round(raw.zOrder)))
      : fallback.zOrder;
  return {
    xPercent: Math.max(-60, Math.min(160, raw.xPercent)),
    yPercent: Math.max(-60, Math.min(160, raw.yPercent)),
    scale:
      typeof raw.scale === 'number' && Number.isFinite(raw.scale)
        ? Math.max(0.2, Math.min(3.5, raw.scale))
        : fallback.scale,
    flipped: typeof raw.flipped === 'boolean' ? raw.flipped : fallback.flipped,
    ...(typeof rotation === 'number' && rotation !== 0 ? { rotation } : {}),
    ...(typeof zOrder === 'number' ? { zOrder } : {}),
    ...(raw.locked === true ? { locked: true } : {}),
  };
}

function loadSave(): SaveData | null {
  return parseSave(localStorage.getItem(STORAGE_KEY));
}

// Set while an imported save is being written, so the autosave can't overwrite it before the reload.
let importingSave = false;

function sumVials(map: Partial<Record<VialShapeId, number>>): number {
  return VIAL_ORDER.reduce((acc, id) => acc + Math.max(0, Math.floor(map[id] || 0)), 0);
}

function normalizeEmptyVialsByType(
  raw: Partial<Record<VialShapeId, number>> | undefined,
  legacyTotal: number,
): Record<VialShapeId, number> {
  if (raw && typeof raw === 'object') {
    const out: Record<VialShapeId, number> = { round: 0, teardrop: 0, gourd: 0, star: 0 };
    let hasValid = false;
    for (const id of VIAL_ORDER) {
      const val = raw[id];
      if (typeof val === 'number' && Number.isFinite(val)) {
        out[id] = Math.max(0, Math.floor(val));
        hasValid = true;
      }
    }
    if (hasValid) return out;
  }
  return {
    round: Math.max(0, Math.floor(legacyTotal)),
    teardrop: 0,
    gourd: 0,
    star: 0,
  };
}

function parseSave(raw: string | null): SaveData | null {
  try {
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed.gold !== 'number') return null;

    // Saves from the narrow 1280px room keep their layout: shift positions into the middle of the wide room.
    const isNarrowLayout = parsed.shopLayoutVersion !== SHOP_LAYOUT_VERSION;
    const widenX = <T extends { xPercent?: number }>(p: T): T =>
      isNarrowLayout && typeof p.xPercent === 'number' ? { ...p, xPercent: wideShopX(p.xPercent) } : p;

    const cleanedDecor =
      Array.isArray(parsed.shopDecor) && parsed.shopDecor.length > 0
        ? parsed.shopDecor
            .filter((item) => !REMOVED_DECOR_IDS.has(item.decorId))
            .map(migrateCounter)
            .map(migrateOldBed)
            .map(dropLostWallLook)
            .map(widenX)
        : DEFAULT_SHOP_DECOR;
    let finalDecor = cleanedDecor.length > 0 ? cleanedDecor : DEFAULT_SHOP_DECOR;

    const placedCounts = buildOwnedDecorFromPlaced(finalDecor);
    const mergedOwnedDecor: Record<string, number> = { ...placedCounts };
    if (parsed.ownedDecor && typeof parsed.ownedDecor === 'object') {
      for (const [decorId, qty] of Object.entries(parsed.ownedDecor)) {
        if (REMOVED_DECOR_IDS.has(decorId) || typeof qty !== 'number') continue;
        if (decorId === 'wood_bed') {
          // The curved-headboard bed was taken out: it counts as a front-view wooden bed.
          mergedOwnedDecor.wood_bed_front = Math.max(mergedOwnedDecor.wood_bed_front || 0, Math.floor(qty));
          continue;
        }
        if (decorId === 'wood_counter') {
          // The counter became a table: keep every owned copy, on top of the tables already owned.
          const tables = (parsed.ownedDecor as Record<string, number>).wood_table || 0;
          mergedOwnedDecor.wood_table = Math.max(
            mergedOwnedDecor.wood_table || 0,
            Math.floor(qty) + Math.floor(tables),
          );
          continue;
        }
        mergedOwnedDecor[decorId] = Math.max(mergedOwnedDecor[decorId] || 0, Math.floor(qty));
      }
    }

    // Ensure returning players automatically receive wooden beds (including angle variants)
    // and starter personal gear (silver witch hat & starry cloak). Only auto-place a bed if the
    // legacy save didn't already own one, so players who intentionally remove beds stay bed-free.
    const hadAnyBedOwned = BED_DECOR_IDS.some((bedId) => (mergedOwnedDecor[bedId] || 0) > 0);
    for (const bedId of BED_DECOR_IDS) {
      if (!(mergedOwnedDecor[bedId] > 0)) {
        mergedOwnedDecor[bedId] = 1;
      }
    }
    for (const starterId of STARTER_DECOR_IDS) {
      if (!(mergedOwnedDecor[starterId] > 0)) {
        mergedOwnedDecor[starterId] = 1;
      }
    }
    if (!hadAnyBedOwned && !finalDecor.some((d) => isBedDecorId(d.decorId))) {
      finalDecor = [
        ...finalDecor,
        { uid: 'd_bed_1', decorId: 'wood_bed_front', xPercent: wideShopX(84), yPercent: 72, scale: 1.05 },
      ];
    }

    const legacyVialCount =
      typeof parsed.emptyVials === 'number' && Number.isFinite(parsed.emptyVials)
        ? Math.max(0, Math.floor(parsed.emptyVials))
        : INITIAL_SAVE.emptyVials;
    const normalizedVialsByType = normalizeEmptyVialsByType(
      parsed.emptyVialsByType,
      legacyVialCount,
    );

    const normalizedPotions: PotionItem[] = Array.isArray(parsed.potions)
      ? parsed.potions.map((p) => ({
          ...p,
          quality: normalizePotionQuality(p.quality),
        }))
      : [];
    const validPotionUids = new Set(normalizedPotions.map((p) => p.uid));

    const cleanedPlacedPotions: PlacedShopPotion[] = Array.isArray(parsed.placedPotions)
      ? parsed.placedPotions.filter((pp) => validPotionUids.has(pp.potionUid)).map(widenX)
      : [];

    return {
      ...INITIAL_SAVE,
      ...parsed,
      gender: parsed.gender === 'male' ? 'male' : 'female',
      potions: normalizedPotions,
      placedPotions: cleanedPlacedPotions,
      herbs: {
        ...INITIAL_SAVE.herbs,
        ...(parsed.herbs || {}),
      },
      emptyVials: sumVials(normalizedVialsByType),
      emptyVialsByType: normalizedVialsByType,
      labelPaper:
        typeof parsed.labelPaper === 'number' && Number.isFinite(parsed.labelPaper)
          ? Math.max(0, Math.floor(parsed.labelPaper))
          : INITIAL_SAVE.labelPaper,
      discoveredPotions: ALL_RECIPE_IDS,
      npcHearts: (() => {
        const stored: Partial<Record<NpcId, number>> = {
          // Linnea used to share one card with her brother: she starts with his hearts.
          ...(parsed.npcHearts?.ti_na !== undefined ? { linnea: parsed.npcHearts.ti_na } : {}),
          ...(parsed.npcHearts || {}),
        };
        // Older saves counted whole hearts: move them onto the 0..1000 scale.
        const factor = parsed.affectionScale === AFFECTION_MAX ? 1 : HEART_POINTS;
        const scaled = Object.fromEntries(
          Object.entries(stored).map(([id, v]) => [id, clampAffection((Number(v) || 0) * factor)]),
        );
        return { ...INITIAL_SAVE.npcHearts, ...scaled };
      })(),
      affectionScale: AFFECTION_MAX,
      npcRomance: { ...(parsed.npcRomance || {}) },
      npcHeartScenes: { ...(parsed.npcHeartScenes || {}) },
      npcStoryIndex: {
        ...INITIAL_SAVE.npcStoryIndex,
        ...(parsed.npcStoryIndex || {}),
      },
      npcStoryDay: { ...(parsed.npcStoryDay || {}) },
      shopDecor: finalDecor,
      ownedDecor: mergedOwnedDecor,
      playerPlacement: sanitizeEntityPlacement(
        parsed.playerPlacement && widenX(parsed.playerPlacement),
        DEFAULT_PLAYER_PLACEMENT,
      ),
      cauldronPlacement: sanitizeEntityPlacement(
        parsed.cauldronPlacement && widenX(parsed.cauldronPlacement),
        DEFAULT_CAULDRON_PLACEMENT,
      ),
      shopLayoutVersion: SHOP_LAYOUT_VERSION,
      notebookChecks:
        parsed.notebookChecks && typeof parsed.notebookChecks === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.notebookChecks).filter(
                ([, val]) => typeof val === 'boolean',
              ),
            )
          : {},
      unlockedRelics: Array.isArray(parsed.unlockedRelics)
        ? parsed.unlockedRelics.filter(
            (id): id is RelicId => id === 'hat_cauldron' || id === 'levitation_sphere',
          )
        : [],
      guildQuests:
        parsed.guildQuests && typeof parsed.guildQuests === 'object'
          ? (parsed.guildQuests as Partial<Record<GuildQuestId, GuildQuestState>>)
          : {},
      completedVillagePostings:
        parsed.completedVillagePostings && typeof parsed.completedVillagePostings === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.completedVillagePostings).filter(
                ([, val]) => typeof val === 'number' && Number.isFinite(val),
              ),
            )
          : {},
      completedNightEmergencies: Array.isArray(parsed.completedNightEmergencies)
        ? parsed.completedNightEmergencies.filter((id): id is string => typeof id === 'string')
        : [],
      npcGatheringCommissions: Array.isArray(parsed.npcGatheringCommissions)
        ? parsed.npcGatheringCommissions.filter(
            (c): c is NpcGatheringCommission =>
              Boolean(
                c &&
                  typeof c.id === 'string' &&
                  c.npcId in NPCS &&
                  c.herbId in HERBS &&
                  typeof c.amount === 'number' &&
                  c.amount > 0 &&
                  typeof c.dueDay === 'number' &&
                  typeof c.dueMinute === 'number',
              ),
          )
        : [],
      musicEnabled: parsed.musicEnabled === true,
    };
  } catch {
    return null;
  }
}

interface DailySchedule {
  visitors: NpcId[];
  orders: Record<NpcId, number | null>;
  rarePresent: NpcId[];
}

/**
 * Generates realistic daily village activity:
 * - Not every day brings potion customers (some quiet days have 0–1 visitors, normal days 2–4).
 * - Even among visiting NPCs or villagers in the plaza, only some actually need a potion today;
 *   others simply stop by to chat or trade materials from their stalls.
 * - Ultra-rare mysterious travelers (Ayinviel, Illiasviel) have a very slim daily appearance chance (~3.5%).
 */
function generateDailySchedule(isFirstDay = false): DailySchedule {
  const allIds = Object.keys(NPCS) as NpcId[];
  // Keep Receptionist Thảo Chi stationed at the Guild House desk and exclude ultra-rare travelers from regular pool
  const visitorPool = allIds.filter((id) => id !== 'thao_chi' && !NPCS[id].isUltraRare);
  const shuffled = [...visitorPool].sort(() => Math.random() - 0.5);

  let visitorCount: number;
  if (isFirstDay) {
    visitorCount = 3;
  } else {
    const roll = Math.random();
    if (roll < 0.18) visitorCount = 0; // Quiet peaceful day with no shop visitors
    else if (roll < 0.42) visitorCount = 1;
    else if (roll < 0.72) visitorCount = 2;
    else if (roll < 0.90) visitorCount = 3;
    else visitorCount = 4;
  }

  const visitors: NpcId[] = shuffled.slice(0, visitorCount);

  // On Day 1, guarantee at least 1 visitor is awake at 07:00 so the shop opens smoothly with 1 customer
  if (isFirstDay && visitors.length > 0 && !visitors.some((id) => isNpcAvailableAtClock(id, SHOP_OPEN_MINUTE))) {
    const morningCandidate = shuffled.find(
      (id) => !visitors.includes(id) && isNpcAvailableAtClock(id, SHOP_OPEN_MINUTE),
    );
    if (morningCandidate) visitors[0] = morningCandidate;
  }

  // Roll ultra-rare travelers (~3.5% each on days after Day 1, max 1 ultra-rare per day)
  const rarePresent: NpcId[] = [];
  if (!isFirstDay) {
    const ultraRarePool = allIds.filter((id) => NPCS[id].isUltraRare);
    const shuffledRare = [...ultraRarePool].sort(() => Math.random() - 0.5);
    for (const rareId of shuffledRare) {
      if (Math.random() < 0.035) {
        rarePresent.push(rareId);
        // 45% chance the rare traveler visits the shop directly; otherwise appears at their outdoor hangout
        if (Math.random() < 0.45) {
          visitors.push(rareId);
        }
        break;
      }
    }
  }

  const orders = {} as Record<NpcId, number | null>;

  allIds.forEach((id) => {
    if (NPCS[id].isUltraRare && !rarePresent.includes(id)) {
      orders[id] = null;
      return;
    }
    const isShopVisitor = visitors.includes(id);
    // Only ~55% of shop visitors & ~25% of plaza villagers need to buy a potion today
    const buyChance = NPCS[id].isUltraRare ? 0.7 : isShopVisitor ? 0.55 : 0.25;
    if (Math.random() < buyChance) {
      orders[id] = Math.floor(Math.random() * NPCS[id].orders.length);
    } else {
      orders[id] = null;
    }
  });

  // On Day 1, ensure the opening 07:00 visitor needs a potion so the player can test selling right away
  if (isFirstDay && visitors.length > 0) {
    const opener = visitors.find((id) => isNpcAvailableAtClock(id, SHOP_OPEN_MINUTE)) ?? visitors[0];
    if (orders[opener] === null) orders[opener] = 0;
  }

  return { visitors, orders, rarePresent };
}

export default function App() {
  const [existingSave] = useState<SaveData | null>(() => loadSave());
  const [save, setSave] = useState<SaveData>(() => existingSave || INITIAL_SAVE);
  const [selectedGender, setSelectedGender] = useState<PlayerGender>(
    () => existingSave?.gender || 'female',
  );
  const [gamePhase, setGamePhase] = useState<GamePhase>('TITLE_MENU');
  const [scene, setScene] = useState<SceneId>('shop');
  const [initialDayPlan] = useState(() => {
    const schedule = generateDailySchedule(true);
    const arrivals = buildShopArrivalSchedule({
      visitors: schedule.visitors,
      orders: schedule.orders,
      rarePresent: schedule.rarePresent,
      isFirstDay: true,
      initialInShop: true,
      initialClockMinute: SHOP_OPEN_MINUTE,
    });
    return { schedule, arrivals };
  });
  const [plannedShopVisitors, setPlannedShopVisitors] = useState<NpcId[]>(
    initialDayPlan.schedule.visitors,
  );
  const [shopArrivalSchedule, setShopArrivalSchedule] = useState<ScheduledShopVisit[]>(
    initialDayPlan.arrivals,
  );
  const [doorNotes, setDoorNotes] = useState<DoorNote[]>([]);
  const doorNotesRef = useRef<DoorNote[]>(doorNotes);
  doorNotesRef.current = doorNotes;
  const dailyShopVisitors = useMemo(
    () => shopArrivalSchedule.filter((v) => v.status === 'present').map((v) => v.npcId),
    [shopArrivalSchedule],
  );
  const [rarePresentNpcs, setRarePresentNpcs] = useState<NpcId[]>(initialDayPlan.schedule.rarePresent);
  const [npcOrders, setNpcOrders] = useState<Record<NpcId, number | null>>(
    initialDayPlan.schedule.orders,
  );
  const visibleNpcOrders = useMemo(
    () =>
      getVisibleNpcOrders({
        npcOrders,
        schedule: shopArrivalSchedule,
        doorNotes,
      }),
    [npcOrders, shopArrivalSchedule, doorNotes],
  );
  const readDoorNoteNpcIds = useMemo(
    () => doorNotes.filter((n) => n.read && !n.fulfilled).map((n) => n.npcId),
    [doorNotes],
  );
  const [activeNpcId, setActiveNpcId] = useState<NpcId | null>(
    initialDayPlan.arrivals.find((v) => v.status === 'present')?.npcId || null,
  );
  const [departedNpcs, setDepartedNpcs] = useState<NpcId[]>([]);
  // What happened in each customer's visit today (docs/ke-hoach-khach-ghe-tiem.md 3.1).
  const [visitLogs, setVisitLogs] = useState<Partial<Record<NpcId, ShopVisitLog>>>({});
  // A farewell picked in the dialogue window, played out by the visual-novel stage.
  const [farewellRequest, setFarewellRequest] = useState<{ npcId: NpcId; choice: FarewellChoice; seq: number } | null>(null);
  const [departedOutdoorNpcs, setDepartedOutdoorNpcs] = useState<NpcId[]>([]);
  const [isDecoratingShop, setIsDecoratingShop] = useState<boolean>(false);
  const [shopRoom, setShopRoom] = useState<ShopRoomId>('shop');
  const [isPanoramic, setIsPanoramic] = useState<boolean>(false);
  // The notebook opens beside the cauldron every time the brewing window opens.
  const [brewNotebookOpen, setBrewNotebookOpen] = useState<boolean>(true);
  const [isNpcDirectoryOpen, setIsNpcDirectoryOpen] = useState<boolean>(false);
  const [harvestedSpotIds, setHarvestedSpotIds] = useState<string[]>([]);
  const [harvestedDecorSpotIds, setHarvestedDecorSpotIds] = useState<string[]>([]);
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  useEffect(() => {
    if (modal.type === 'alchemy') setBrewNotebookOpen(true);
  }, [modal.type]);
  const [clockMinute, setClockMinute] = useState<number>(SHOP_OPEN_MINUTE);
  const [bedtimeDayMinute, setBedtimeDayMinute] = useState<number>(() =>
    pickDailyBedtimeDayMinute(),
  );
  const timePhase: TimePhase = getTimePhaseFromMinute(clockMinute);
  const clockText = formatClockTime(clockMinute);
  const isShopOpenNow = isShopOpenHours(clockMinute);
  const isNightClosed = !isShopOpenNow;
  const playerRestState = getPlayerRestState(clockMinute, bedtimeDayMinute);
  const [activeNightEmergency, setActiveNightEmergency] = useState<ActiveNightEmergency | null>(
    null,
  );
  const [isResting, setIsResting] = useState(false);
  // Overnight away from the shop: where the keeper spends tonight, and the dialogue on screen.
  const [overnightNight, setOvernightNight] = useState<{ day: number; choice: 'camp' | 'home' } | null>(null);
  const [overnightStage, setOvernightStage] = useState<OvernightStage | null>(null);
  const [campNight, setCampNight] = useState<CampNight | null>(null);
  // Bedtime came while the keeper is still out: they stay on the map, awake, until they decide.
  const isOutAtBedtime =
    playerRestState === 'sleeping' && !isResting && scene !== 'shop' && overnightNight?.day !== save.day;
  const isPlayerAsleep = isResting || (playerRestState === 'sleeping' && !isOutAtBedtime);
  const campScene = campNight?.day === save.day ? campNight.scene : null;
  const [pendingGuildArrivals, setPendingGuildArrivals] = useState<GuildQuestId[]>([]);
  const [muted, setMuted] = useState<boolean>(false);
  // Background music defaults to OFF on boot and syncs to player save data when entering/toggling.
  const [musicOn, setMusicOn] = useState<boolean>(false);
  // Notices stack as a short faded list (same look as the cauldron's -1 lọ / giấy / nguyên liệu list).
  const [toasts, setToasts] = useState<
    { id: number; text: string; key?: string; exit: { x: number; y: number } }[]
  >([]);
  const [activeEncounter, setActiveEncounter] = useState<ActiveEncounter | null>(null);

  const toastTimersRef = useRef<Map<number, number>>(new Map());
  const toastSeqRef = useRef<number>(0);
  const dayRef = useRef<number>(save.day);
  dayRef.current = save.day;
  const emergencyRolledDayRef = useRef<number>(-1);
  const activeNightEmergencyRef = useRef<ActiveNightEmergency | null>(activeNightEmergency);
  activeNightEmergencyRef.current = activeNightEmergency;
  // The clock waits while the keeper decides where to sleep or reads the night's dialogue.
  const overnightHoldRef = useRef(false);
  overnightHoldRef.current = Boolean(overnightStage) || isOutAtBedtime;
  // The day clock also waits while a window covers the scene, so reading costs no time.
  const isWindowOpen = modal.type !== 'none' || Boolean(activeEncounter);
  const windowOpenRef = useRef(false);
  windowOpenRef.current = isWindowOpen;
  const campNightRef = useRef<CampNight | null>(campNight);
  campNightRef.current = campNight;
  // Tracks the single daily outdoor encounter roll per gathering map (max 1 event/map, or 0 if peaceful).
  const resolvedMapEventsRef = useRef<Partial<Record<GatheringSceneId, 'none' | 'triggered'>>>({});
  const statusCheckCountsRef = useRef<Partial<Record<GuildQuestId, number>>>({});

  const hasStarChime = save.upgrades.includes('star_chime');
  const hasHatCauldron =
    (save.unlockedRelics || []).includes('hat_cauldron') ||
    (save.ownedDecor.hat_cauldron || 0) > 0 ||
    save.shopDecor.some((d) => d.decorId === 'hat_cauldron');
  const hasLevitationRelic =
    (save.unlockedRelics || []).includes('levitation_sphere') ||
    (save.ownedDecor.levitation_sphere || 0) > 0 ||
    save.shopDecor.some((d) => d.decorId === 'levitation_sphere');

  // Deterministic scarce map spawns that match the Grimoire Forecast 100%
  const forageSpots: ForageSpot[] = useMemo(() => {
    const harvestedSet = new Set(harvestedSpotIds);
    return getAllScheduledSpots(save.day, timePhase, hasStarChime).map((spot) => ({
      id: spot.id,
      scene: spot.scene,
      herbId: spot.herbId,
      xPercent: spot.xPercent,
      yPercent: spot.yPercent,
      available: !harvestedSet.has(spot.id),
    }));
  }, [save.day, timePhase, hasStarChime, harvestedSpotIds]);

  // Free outdoor botanical decor spots (not potion ingredients; added directly to ownedDecor)
  const decorForageSpots: DecorForageSpot[] = useMemo(() => {
    const harvestedSet = new Set(harvestedDecorSpotIds);
    return getAllScheduledDecorSpots(save.day, timePhase, forageSpots).map((spot) => ({
      id: spot.id,
      scene: spot.scene,
      decorId: spot.decorId,
      xPercent: spot.xPercent,
      yPercent: spot.yPercent,
      available: !harvestedSet.has(spot.id),
    }));
  }, [save.day, timePhase, forageSpots, harvestedDecorSpotIds]);

  // Clear harvested spot list whenever day or time phase advances
  useEffect(() => {
    setHarvestedSpotIds([]);
    setHarvestedDecorSpotIds([]);
  }, [save.day, timePhase]);

  const TOAST_DURATION_MS = 7200;
  const TOAST_MAX = 6;

  const clearToastTimer = useCallback((id: number) => {
    const t = toastTimersRef.current.get(id);
    if (t) {
      clearTimeout(t);
      toastTimersRef.current.delete(id);
    }
  }, []);

  const dismissToast = useCallback(
    (id: number, exitOffset: { x: number; y: number } = { x: 0, y: -10 }) => {
      clearToastTimer(id);
      // Set the swipe direction first, then remove the row, so it leaves the way it was swiped.
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exit: exitOffset } : t)));
      window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 0);
    },
    [clearToastTimer],
  );

  const scheduleToastDismiss = useCallback(
    (id: number, delayMs = TOAST_DURATION_MS) => {
      clearToastTimer(id);
      toastTimersRef.current.set(
        id,
        window.setTimeout(() => {
          toastTimersRef.current.delete(id);
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, delayMs),
      );
    },
    [clearToastTimer],
  );

  const addToastRow = useCallback(
    (msg: string, key?: string) => {
      toastSeqRef.current += 1;
      const id = toastSeqRef.current;
      // The same notice again moves to the bottom instead of showing twice; the oldest rows
      // drop off once the list is full. Timers of rows that are gone are harmless no-ops.
      setToasts((prev) => {
        const row = { id, text: msg, key, exit: { x: 0, y: -10 } };
        const at = key ? prev.findIndex((t) => t.key === key) : -1;
        if (at >= 0) return prev.map((t, i) => (i === at ? row : t));
        return [...prev.filter((t) => t.text !== msg), row].slice(-TOAST_MAX);
      });
      scheduleToastDismiss(id, TOAST_DURATION_MS);
    },
    [scheduleToastDismiss],
  );

  /**
   * Adds notice rows. Give a list to put each kind (what happened, Vàng, ♥, Uy tín...) on its
   * own row; empty entries are skipped. `key`: a row with the same key is replaced in place
   * (e.g. "đang rời đi" becomes "đã rời đi"); it applies to the first row only.
   */
  const showToast = useCallback(
    (msg: string | (string | false | null | undefined)[], key?: string) => {
      const lines = (Array.isArray(msg) ? msg : [msg]).filter((l): l is string => Boolean(l));
      lines.forEach((text, i) => addToastRow(text, i === 0 ? key : undefined));
    },
    [addToastRow],
  );

  useEffect(() => {
    // Nothing is written from the title screen: opening the game must never touch the save.
    if (importingSave || gamePhase === 'TITLE_MENU') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }, [save, gamePhase]);

  const saveRef = useRef(save);
  saveRef.current = save;

  const handleExportSave = useCallback(() => {
    const current = saveRef.current;
    const blob = new Blob([JSON.stringify(current, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `tiem-thuoc-rung-suong-ngay-${current.day}-${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const handleImportSave = useCallback(async (file: File) => {
    let text: string;
    try {
      text = await file.text();
    } catch {
      window.alert('Không đọc được tệp này.');
      return;
    }
    const incoming = parseSave(text);
    if (!incoming) {
      window.alert('Tệp này không phải bản lưu của Tiệm Thuốc Rừng Sương.');
      return;
    }
    const hasCurrent = localStorage.getItem(STORAGE_KEY) !== null;
    const current = saveRef.current;
    const question = hasCurrent
      ? `Nhập bản lưu Ngày ${incoming.day} (${incoming.gold} vàng)? Tiến trình đang có (Ngày ${current.day}, ${current.gold} vàng) sẽ bị thay thế. Nên xuất bản lưu hiện tại trước nếu muốn giữ lại.`
      : `Nhập bản lưu Ngày ${incoming.day} (${incoming.gold} vàng)?`;
    if (!window.confirm(question)) return;
    importingSave = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
    } catch {
      importingSave = false;
      window.alert('Không ghi được bản lưu, có thể bộ nhớ trình duyệt đã đầy.');
      return;
    }
    window.location.reload();
  }, []);

  const advanceToNextDay = useCallback(
    (isAuto: boolean) => {
      const nextDayNum = dayRef.current + 1;
      const prevSave = saveRef.current;
      // Flat daily cost: reputation only matters for gathering commissions.
      const mealCost = DAILY_MEAL_COST;
      const guardTax = DAILY_GUARD_TAX;
      const totalLivingExpense = mealCost + guardTax;
      const actualPaid = Math.min(prevSave.gold, totalLivingExpense);
      const expenseSummary =
        actualPaid > 0
          ? `-${actualPaid} Vàng sinh hoạt phí (ăn uống ${mealCost}g, thuế vệ binh ${guardTax}g)`
          : `Sinh hoạt phí: 0 Vàng (miễn thuế do quỹ tiệm đang cạn)`;

      const promised = applyPromisedVisits(
        generateDailySchedule(false),
        prevSave.promisedOrders ?? {},
        nextDayNum,
      );
      const schedule = promised.schedule;
      const promisedIds = (Object.keys(promised.promises) as NpcId[]).filter(
        (id) => (promised.promises[id]?.fromDay ?? nextDayNum) < nextDayNum,
      );
      const camp = campNightRef.current;
      const wakeMinute = camp?.wakeMinute ?? SHOP_OPEN_MINUTE;
      const nextArrivals = buildShopArrivalSchedule({
        visitors: schedule.visitors,
        orders: schedule.orders,
        rarePresent: schedule.rarePresent,
        promisedIds,
        isFirstDay: false,
        initialInShop: !camp,
        initialClockMinute: wakeMinute,
      });
      const openingPresent = nextArrivals
        .filter((v) => v.status === 'present')
        .map((v) => v.npcId);

      setVisitLogs({});
      setDoorNotes([]);
      // After a night at camp the keeper wakes there, later if the night was rough.
      setClockMinute(wakeMinute);
      if (camp) {
        setCampNight(null);
        setOvernightStage({
          kind: 'morning',
          scene: camp.scene,
          hadEvent: Boolean(camp.eventId),
          wakeMinute: camp.wakeMinute,
        });
      }
      setOvernightNight(null);
      setBedtimeDayMinute(pickDailyBedtimeDayMinute());
      resolvedMapEventsRef.current = {};
      setActiveNightEmergency(null);
      setHarvestedSpotIds([]);
      setHarvestedDecorSpotIds([]);
      setPlannedShopVisitors(schedule.visitors);
      setShopArrivalSchedule(nextArrivals);
      setRarePresentNpcs(schedule.rarePresent);
      setNpcOrders(schedule.orders);
      setDepartedNpcs([]);
      setDepartedOutdoorNpcs([]);
      setActiveNpcId(openingPresent[0] || null);
      setSave((prev) => {
        const paid = Math.min(prev.gold, totalLivingExpense);
        return {
          ...prev,
          day: prev.day + 1,
          gold: Math.max(0, prev.gold - paid),
          promisedOrders: promised.promises,
        };
      });

      const rareNotice =
        schedule.rarePresent.length > 0
          ? `✦ Lời đồn hiếm gặp: Hình như ${npcTitle(schedule.rarePresent[0], false)} vừa xuất hiện quanh Làng Sương hôm nay!`
          : '';
      const openerText =
        openingPresent.length > 0
          ? ` ${openingPresent.map((id, i) => npcTitle(id, i === 0)).join(', ')} vừa ghé tiệm từ sáng sớm.`
          : '';
      showToast([
        `${isAuto ? 'Trời đã sang' : 'Bình minh'} Ngày ${nextDayNum} (07:00)! Tiệm mở cửa đón khách (07:00 – 19:00).${openerText}`,
        expenseSummary,
        rareNotice,
      ]);
    },
    [showToast],
  );

  // Automatic 24-hour clock (3× stretched day duration):
  // - 07:00–19:00: Shop open for regular village customers (+2 game min/sec)
  // - 19:00–07:00: Automatic Night Rest Hours (+10/3 game min/sec); pauses during an active emergency
  const isRestingRef = useRef(isResting);
  isRestingRef.current = isResting;
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      if (activeNightEmergencyRef.current) return;
      if (overnightHoldRef.current || windowOpenRef.current) return;
      setClockMinute((prev) => {
        const baseStep = isShopOpenHours(prev) ? 2 : 10 / 3;
        const delta = isRestingRef.current ? baseStep / REST_SLOWDOWN : baseStep;
        const res = advanceClockMinute(prev, delta);
        if (res.crossedClosingTime) {
          window.setTimeout(() => {
            showToast(
              'Đã 19:00 tối — Tiệm bước vào giờ nghỉ đêm (19:00 – 07:00). Khách thường sẽ ghé lại từ 07:00 sáng mai!',
            );
          }, 0);
        }
        if (res.crossedNewMorning) {
          window.setTimeout(() => advanceToNextDay(true), 0);
          return SHOP_OPEN_MINUTE;
        }
        return res.nextMinute;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [gamePhase, advanceToNextDay, showToast]);

  // Resolve matured NPC gathering commissions so the gatherer visits the shop for roleplay delivery/refund
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    const pending = saveRef.current.npcGatheringCommissions || [];
    if (pending.length === 0) return;

    const ready = pending.filter(
      (c) => (c.status ?? 'active') === 'active' && isCommissionDelivered(c, save.day, clockMinute),
    );
    if (ready.length === 0) return;

    const readyIds = new Set(ready.map((c) => c.id));
    soundEngine.playTalk();
    setSave((prev) => {
      const currentList = prev.npcGatheringCommissions || [];
      let changed = false;
      const nextList = currentList.map((c): NpcGatheringCommission => {
        if (!readyIds.has(c.id) || (c.status ?? 'active') !== 'active') return c;
        changed = true;
        const outcome = resolveCommissionOutcome({
          commission: c,
          reputation: prev.reputation,
          npcHearts: prev.npcHearts[c.npcId] || 0,
          gender: prev.gender,
        });
        return {
          ...c,
          status: 'returned',
          outcomeKind: outcome.outcomeKind,
          deliveredAmount: outcome.deliveredAmount,
          refundGold: outcome.refundGold,
          failureReason: outcome.failureReason,
          returnDialogue: outcome.returnDialogue,
        };
      });
      return changed ? { ...prev, npcGatheringCommissions: nextList } : prev;
    });

    const summary = ready
      .map((c) => {
        const who = c.partnerNpcId
          ? `${npcTitle(c.npcId)} & ${npcTitle(c.partnerNpcId, false)}`
          : npcTitle(c.npcId);
        return `${who} (${HERBS[c.herbId].name})`;
      })
      .join(' · ');
    showToast(`${summary} đã xong chuyến thu thập và ghé Tiệm Thuốc báo kết quả!`);
  }, [clockMinute, gamePhase, save.day, showToast]);

  // Scheduled transition for posted Guild contracts when adventurers read the board and accept
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    const quests = save.guildQuests || {};
    const readyQuestIds = GUILD_QUEST_ORDER.filter((qId) => {
      const st = quests[qId];
      return (
        st?.stage === 'posted' &&
        st.contract &&
        isContractAcceptedBySchedule(st.contract, qId, save.day, clockMinute)
      );
    });
    if (readyQuestIds.length === 0) return;

    soundEngine.playTalk();
    setSave((prev) => {
      const prevQuests = prev.guildQuests || {};
      const nextQuests = { ...prevQuests };
      let changed = false;
      for (const qId of readyQuestIds) {
        const st = nextQuests[qId];
        if (st?.stage === 'posted') {
          nextQuests[qId] = { ...st, stage: 'accepted' };
          changed = true;
        }
      }
      return changed ? { ...prev, guildQuests: nextQuests } : prev;
    });

    setPendingGuildArrivals((prev) => {
      const next = [...prev];
      for (const qId of readyQuestIds) {
        if (!next.includes(qId)) next.push(qId);
      }
      return next;
    });

    const firstId = readyQuestIds[0];
    const firstDef = GUILD_QUEST_DEFS[firstId];
    const contract = quests[firstId]?.contract;
    const partyIds: NpcId[] =
      contract?.acceptedNpcIds && contract.acceptedNpcIds.length > 0
        ? contract.acceptedNpcIds
        : [contract?.acceptedNpcId || firstDef.adventurerNpcId];
    showToast(
      `Tin từ Hội: ${formatPartyNames(partyIds, true)} vừa ký nhận ủy thác "${firstDef.relicName}" và đang chờ gặp bạn!`,
    );
  }, [clockMinute, gamePhase, save.day, save.guildQuests, showToast]);

  // Late-Night Emergency Story Event trigger (after-hours exception during 19:00 – 07:00)
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    if (!isNightClosed) return;
    if (activeNightEmergency) return;
    if (emergencyRolledDayRef.current === save.day) return;
    // Nobody is home to answer the door while the keeper camps out.
    if (campNightRef.current) return;

    // Wait briefly after 19:00 (from 19:20 onward, or pre-dawn) so the player first sees the 19:00 closing notice
    const pastClosingBuffer = clockMinute >= SHOP_CLOSE_MINUTE + 20 || clockMinute < SHOP_OPEN_MINUTE;
    if (!pastClosingBuffer) return;

    emergencyRolledDayRef.current = save.day;
    // Night emergencies roll d100 (1–100): only trigger when d100 < 10 (rolls 1–9)
    const d100Roll = Math.floor(Math.random() * 100) + 1;
    if (d100Roll >= 10) return;

    const completed = saveRef.current.completedNightEmergencies || [];
    const unseenId = NIGHT_EMERGENCY_ORDER.find((id) => !completed.includes(id));
    const chosenId: NightEmergencyId =
      unseenId || NIGHT_EMERGENCY_ORDER[completed.length % NIGHT_EMERGENCY_ORDER.length];
    const def = NIGHT_EMERGENCY_DEFS[chosenId];

    soundEngine.playTalk();
    setIsResting(false);
    setActiveNightEmergency({
      id: chosenId,
      triggeredDay: save.day,
      triggeredTimeText: formatClockTime(clockMinute),
      d100Roll,
      storyStep: 0,
      storyCompleted: false,
      wokeFromSleep: playerRestState === 'sleeping' && !isOutAtBedtime,
    });
    showToast(`[d100: ${d100Roll}] ${def.knockToast}`);
  }, [activeNightEmergency, clockMinute, gamePhase, isNightClosed, isOutAtBedtime, playerRestState, save.day, showToast]);

  // Spaced customer arrivals across 07:00–19:00: customers enter when the keeper is in the shop,
  // or silently leave (optionally slipping an order note into the door crack) when the keeper is away.
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    const step = stepShopArrivals({
      schedule: shopArrivalSchedule,
      clockMinute,
      isShopOpenNow,
      inShop: scene === 'shop',
      isResting,
      orders: npcOrders,
      departedNpcs,
      day: save.day,
    });
    if (!step.changed) return;

    setShopArrivalSchedule(step.schedule);
    if (step.newDoorNotes.length > 0) {
      // Silently slipped into the door crack while away — no toast or notification outside!
      setDoorNotes((prev) => {
        const existingIds = new Set(prev.map((n) => n.id));
        const added = step.newDoorNotes.filter((n) => !existingIds.has(n.id));
        return added.length > 0 ? [...prev, ...added] : prev;
      });
    }
    if (step.missedWithoutNote.length > 0) {
      // Visitor left without leaving a note — clear their hidden order so MC never magically learns it.
      setNpcOrders((prev) => {
        const next = { ...prev };
        for (const id of step.missedWithoutNote) next[id] = null;
        return next;
      });
    }
    if (step.justEntered.length > 0) {
      soundEngine.playTalk();
      const names = step.justEntered.map((id, i) => npcTitle(id, i === 0)).join(', ');
      showToast(`Chuông cửa rung nhẹ — ${names} vừa ghé tiệm!`);
      const currentPresent = step.schedule
        .filter((v) => v.status === 'present' && !departedNpcs.includes(v.npcId))
        .map((v) => v.npcId);
      if (!isDecoratingShop) setShopRoom('shop');
      setActiveNpcId((prev) =>
        prev && currentPresent.includes(prev) ? prev : step.justEntered[0],
      );
    }
  }, [
    clockMinute,
    departedNpcs,
    gamePhase,
    isDecoratingShop,
    isResting,
    isShopOpenNow,
    npcOrders,
    save.day,
    scene,
    shopArrivalSchedule,
    showToast,
  ]);

  const handleStartResting = useCallback(() => {
    if (campNightRef.current) {
      showToast('Bạn đang cắm trại qua đêm, chưa về tiệm được.');
      return;
    }
    soundEngine.playTalk();
    setModal({ type: 'none' });
    setActiveEncounter(null);
    setIsDecoratingShop(false);
    setIsNpcDirectoryOpen(false);
    setScene('shop');
    setIsResting(true);
    showToast(`Đã đóng tiệm nghỉ ngơi. Thời gian trôi chậm ${REST_SLOWDOWN} lần, không có khách ghé.`);
  }, [showToast]);

  const handleReopenShop = useCallback(() => {
    soundEngine.playTalk();
    setIsResting(false);
    const waiting = dailyShopVisitors.filter((id) => !departedNpcs.includes(id));
    // The customer who was at the counter before closing comes back first.
    setActiveNpcId((prev) => (prev && waiting.includes(prev) ? prev : waiting[0] || null));
    showToast('Tiệm mở cửa trở lại.');
  }, [dailyShopVisitors, departedNpcs, showToast]);

  // Harvest Sickle upgrade gently regrows a depleted spot within the current window
  useEffect(() => {
    if (gamePhase !== 'PLAYING' || !save.upgrades.includes('harvest_sickle')) return;
    const id = window.setInterval(() => {
      setHarvestedSpotIds((prev) => {
        if (prev.length === 0) return prev;
        return prev.slice(1);
      });
    }, 26000);
    return () => window.clearInterval(id);
  }, [gamePhase, save.upgrades]);

  // Keyboard shortcuts (strictly disabled while typing in any input/textarea/IME)
  useEffect(() => {
    const isEditableElement = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (el.isContentEditable) return true;
      return Boolean(el.closest('input, textarea, select, [contenteditable="true"]'));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (gamePhase === 'TITLE_MENU') return;
      if (e.isComposing || e.keyCode === 229) return;

      const typingInField =
        isEditableElement(e.target) || isEditableElement(document.activeElement);

      if (e.code === 'Escape') {
        if (typingInField) {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          return;
        }
        if (activeEncounter) {
          setActiveEncounter(null);
        } else if (modal.type !== 'none') {
          setModal({ type: 'none' });
        } else if (isNpcDirectoryOpen) {
          setIsNpcDirectoryOpen(false);
        } else if (isDecoratingShop) {
          setIsDecoratingShop(false);
        } else if (isPanoramic) {
          setIsPanoramic(false);
        } else {
          setGamePhase((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        }
        return;
      }

      if (typingInField || e.ctrlKey || e.metaKey || e.altKey) return;

      if (gamePhase === 'PLAYING' && modal.type === 'none' && !activeEncounter && !isDecoratingShop) {
        if (e.code === 'KeyB') {
          soundEngine.playBubble();
          setModal({ type: 'alchemy' });
        } else if (e.code === 'KeyG') {
          setModal({ type: 'grimoire', tab: 'recipes' });
        } else if (e.code === 'KeyH') {
          setIsPanoramic((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeEncounter, gamePhase, isDecoratingShop, isNpcDirectoryOpen, isPanoramic, modal.type]);

  const handleSelectGender = useCallback((gender: PlayerGender) => {
    setSelectedGender(gender);
  }, []);

  const startContinue = useCallback(() => {
    // Continue with the save as it is stored right now, gender and music preference included.
    const stored = loadSave();
    const resolvedSave = stored || saveRef.current;
    const savedMusic = resolvedSave.musicEnabled === true;
    // Customers who promised to come back today are in the shop again after a reload.
    const promised = applyPromisedVisits(
      { visitors: plannedShopVisitors, orders: npcOrders, rarePresent: rarePresentNpcs },
      resolvedSave.promisedOrders ?? {},
      resolvedSave.day,
    );
    const promisedIds = (Object.keys(promised.promises) as NpcId[]).filter(
      (id) => (promised.promises[id]?.fromDay ?? resolvedSave.day) < resolvedSave.day,
    );
    const rebuiltArrivals = buildShopArrivalSchedule({
      visitors: promised.schedule.visitors,
      orders: promised.schedule.orders,
      rarePresent: promised.schedule.rarePresent,
      promisedIds,
      isFirstDay: resolvedSave.day === 1,
      initialInShop: true,
      initialClockMinute: clockMinuteRef.current,
    });
    const openingPresent = rebuiltArrivals
      .filter((v) => v.status === 'present')
      .map((v) => v.npcId);
    setPlannedShopVisitors(promised.schedule.visitors);
    setShopArrivalSchedule(rebuiltArrivals);
    setDoorNotes([]);
    setNpcOrders(promised.schedule.orders);
    setRarePresentNpcs(promised.schedule.rarePresent);
    setActiveNpcId(openingPresent[0] ?? null);
    setSave({
      ...resolvedSave,
      discoveredPotions: ALL_RECIPE_IDS,
      musicEnabled: savedMusic,
      promisedOrders: promised.promises,
    });
    soundEngine.setMusicEnabled(savedMusic);
    setMusicOn(savedMusic);
    setGamePhase('PLAYING');
    showToast('Chào mừng trở lại Tiệm Thuốc Rừng Sương!');
  }, [showToast, plannedShopVisitors, npcOrders, rarePresentNpcs]);

  const startNew = useCallback(() => {
    const existing = loadSave();
    if (
      existing &&
      !window.confirm(
        `Bắt đầu ván mới? Tiến trình đang có (Ngày ${existing.day}, ${existing.gold} vàng) sẽ bị xóa và không lấy lại được.`,
      )
    ) {
      return;
    }
    const schedule = generateDailySchedule(true);
    const arrivals = buildShopArrivalSchedule({
      visitors: schedule.visitors,
      orders: schedule.orders,
      rarePresent: schedule.rarePresent,
      isFirstDay: true,
      initialInShop: true,
      initialClockMinute: SHOP_OPEN_MINUTE,
    });
    const openingPresent = arrivals.filter((v) => v.status === 'present').map((v) => v.npcId);
    setSave({
      ...INITIAL_SAVE,
      gender: selectedGender,
      discoveredPotions: ALL_RECIPE_IDS,
      musicEnabled: false,
    });
    setPlannedShopVisitors(schedule.visitors);
    setShopArrivalSchedule(arrivals);
    setDoorNotes([]);
    setRarePresentNpcs(schedule.rarePresent);
    setNpcOrders(schedule.orders);
    setHarvestedSpotIds([]);
    setHarvestedDecorSpotIds([]);
    setDepartedNpcs([]);
    setDepartedOutdoorNpcs([]);
    setVisitLogs({});
    setActiveEncounter(null);
    setActiveNightEmergency(null);
    emergencyRolledDayRef.current = -1;
    resolvedMapEventsRef.current = {};
    setIsDecoratingShop(false);
    setScene('shop');
    setActiveNpcId(openingPresent[0] || null);
    setClockMinute(SHOP_OPEN_MINUTE);
    setBedtimeDayMinute(pickDailyBedtimeDayMinute());
    soundEngine.setMusicEnabled(false);
    setMusicOn(false);
    setGamePhase('PLAYING');
    showToast('Hành trình mới bắt đầu (07:00 sáng)! Giờ mở cửa tiệm là 07:00 – 19:00 mỗi ngày.');
  }, [selectedGender, showToast]);

  const maybeTriggerOutdoorEncounter = useCallback(
    (targetScene: GatheringSceneId, fromHarvest: boolean) => {
      if (gamePhase !== 'PLAYING' || modal.type !== 'none' || activeEncounter) return;
      // Strict per-map limit: at most 1 event per map per day (and 0 if the map rolled peaceful).
      if (resolvedMapEventsRef.current[targetScene] !== undefined) return;

      // On first arrival, roll immediately half the time; otherwise wait until the player harvests here.
      if (!fromHarvest && Math.random() < 0.5) return;

      const quests = saveRef.current.guildQuests || {};
      const unlocked = saveRef.current.unlockedRelics || [];
      const rolled = rollD100OutdoorEncounter({
        targetScene,
        guildQuests: quests,
        unlockedRelics: unlocked,
      });

      resolvedMapEventsRef.current[targetScene] = rolled.kind === 'none' ? 'none' : 'triggered';

      if (rolled.kind === 'relic') {
        // Permanently mark this relic as 'encountered' on its single fixed biome & guardian:
        // skipping/detouring will NEVER respawn it with another monster or on another map.
        setSave((prev) => ({
          ...prev,
          guildQuests: {
            ...(prev.guildQuests || {}),
            [rolled.questId]: {
              stage: 'encountered',
              discoveredScene: rolled.scene,
              discoveredDay: prev.day,
            },
          },
        }));
        setActiveEncounter({
          kind: 'relic',
          questId: rolled.questId,
          scene: rolled.scene,
          d100Roll: rolled.d100Roll,
        });
        return;
      }

      if (rolled.kind === 'wild') {
        const bountyStage = quests[rolled.event.bountyQuestId]?.stage || 'undiscovered';
        // Seeing the danger again reopens a bounty that was already dealt with.
        if (bountyStage === 'undiscovered' || bountyStage === 'completed') {
          setSave((prev) => ({
            ...prev,
            guildQuests: {
              ...(prev.guildQuests || {}),
              [rolled.event.bountyQuestId]: {
                stage: 'encountered',
                discoveredScene: rolled.scene,
                discoveredDay: prev.day,
              },
            },
          }));
        }
        setActiveEncounter({
          kind: 'wild',
          event: rolled.event,
          scene: rolled.scene,
          d100Roll: rolled.d100Roll,
        });
      }
    },
    [activeEncounter, gamePhase, modal.type],
  );

  const handleHarvestSpot = useCallback(
    (spotId: string) => {
      const target = forageSpots.find((s) => s.id === spotId && s.available);
      if (!target) return;
      if (campNightRef.current) {
        showToast('Bạn đang ngủ bên đống lửa trại. Sáng mai hẵng hái tiếp nhé.');
        return;
      }

      soundEngine.playForage();
      const bonusDouble = save.upgrades.includes('herb_satchel') && Math.random() < 0.35;
      const gain = bonusDouble ? 2 : 1;

      setHarvestedSpotIds((prev) => (prev.includes(spotId) ? prev : [...prev, spotId]));
      setSave((prev) => {
        const nextChecks = { ...(prev.notebookChecks || {}) };
        // Clear any manual uncheck override for this newly collected herb so it auto-ticks if sufficient
        for (const k of Object.keys(nextChecks)) {
          if (k.endsWith(`:${target.herbId}`) && nextChecks[k] === false) {
            delete nextChecks[k];
          }
        }
        return {
          ...prev,
          herbs: {
            ...prev.herbs,
            [target.herbId]: (prev.herbs[target.herbId] || 0) + gain,
          },
          notebookChecks: nextChecks,
        };
      });
      showToast(
        `+${gain} ${HERBS[target.herbId].name}${bonusDouble ? ' (Nhờ giỏ phép thuật!)' : ''}`,
      );
      maybeTriggerOutdoorEncounter(target.scene, true);
    },
    [forageSpots, maybeTriggerOutdoorEncounter, save.upgrades, showToast],
  );

  const handleHarvestDecorSpot = useCallback(
    (spotId: string) => {
      const target = decorForageSpots.find((s) => s.id === spotId && s.available);
      if (!target) return;
      const def = SHOP_DECOR_CATALOG.find((d) => d.id === target.decorId);
      if (!def) return;

      soundEngine.playForage();
      setHarvestedDecorSpotIds((prev) => (prev.includes(spotId) ? prev : [...prev, spotId]));
      setSave((prev) => ({
        ...prev,
        ownedDecor: {
          ...prev.ownedDecor,
          [target.decorId]: (prev.ownedDecor[target.decorId] || 0) + 1,
        },
      }));
      showToast(`+1 ${def.name} (Đã cất vào túi đồ trang trí tiệm!)`);
      maybeTriggerOutdoorEncounter(target.scene, true);
    },
    [decorForageSpots, maybeTriggerOutdoorEncounter, showToast],
  );

  const handleBrewComplete = (usedHerbs: HerbId[], result: PotionItem) => {
    const disp = getPotionDisplay(result);
    const qMeta = POTION_QUALITY_META[normalizePotionQuality(result.quality)];
    const vialDef = VIALS[result.vial];
    const sparedHerb =
      hasHatCauldron && usedHerbs.length > 0 && Math.random() < 0.25
        ? usedHerbs[Math.floor(Math.random() * usedHerbs.length)]
        : null;

    setSave((prev) => {
      const currentVials = normalizeEmptyVialsByType(prev.emptyVialsByType, prev.emptyVials);
      if ((currentVials[result.vial] || 0) < 1 || prev.labelPaper < 1) return prev;
      const nextVials: Record<VialShapeId, number> = {
        ...currentVials,
        [result.vial]: Math.max(0, (currentVials[result.vial] || 0) - 1),
      };
      const nextHerbs = { ...prev.herbs };
      for (const h of usedHerbs) {
        nextHerbs[h] = Math.max(0, (nextHerbs[h] || 0) - 1);
      }
      if (sparedHerb) {
        nextHerbs[sparedHerb] = (nextHerbs[sparedHerb] || 0) + 1;
      }

      // Automatically place newly brewed bottle onto an open spot in the shop if room allows
      let nextPlacedPotions = prev.placedPotions;
      // Stand the new bottle on a free table or wooden shelf; with none free it stays in the bag.
      const spot = findPotionShelfSpot(
        prev.shopDecor.filter((d) => !d.room),
        prev.placedPotions,
        prev.cauldronPlacement,
      );
      if (spot) {
        nextPlacedPotions = [...prev.placedPotions, { potionUid: result.uid, ...spot }];
      }

      return {
        ...prev,
        herbs: nextHerbs,
        emptyVials: sumVials(nextVials),
        emptyVialsByType: nextVials,
        labelPaper: prev.labelPaper - 1,
        potions: [...prev.potions, result],
        placedPotions: nextPlacedPotions,
        discoveredPotions: ALL_RECIPE_IDS,
        totalBrewed: prev.totalBrewed + 1,
      };
    });
    // Customers waiting by the counter hear and smell this brew (lie clue 2).
    setVisitLogs((prev) => {
      const next = { ...prev };
      for (const [id, log] of Object.entries(prev) as [NpcId, ShopVisitLog][]) {
        if (log?.waitingBrew) next[id] = { ...log, brewedUids: [...log.brewedUids, result.uid] };
      }
      return next;
    });
    const matchesEmergency = Boolean(
      activeNightEmergency &&
        NIGHT_EMERGENCY_DEFS[activeNightEmergency.id]?.acceptedPotions.includes(result.potionId),
    );
    if (matchesEmergency) {
      setActiveNightEmergency((prev) => (prev ? { ...prev, storyCompleted: true } : null));
    }

    // The vial / label paper used up already show in the cauldron's own list.
    showToast([
      `Đã đóng ${vialDef.name} & dán nhãn ${disp.name} (${qMeta.label})!`,
      sparedHerb && `Vạc Đội Mũ giữ lại 1 ${HERBS[sparedHerb].name}!`,
      matchesEmergency && 'Khớp đơn khẩn cấp đêm khuya — quay lại quầy giao ngay nhé!',
    ]);
    return sparedHerb;
  };

  const handleSellPotionToNpc = (npcId: NpcId, potionUid: string) => {
    const item = save.potions.find((p) => p.uid === potionUid);
    if (!item) return;
    const npc = NPCS[npcId];
    const orderIdx = visibleNpcOrders[npcId];
    if (orderIdx === null) return;
    const order = npc.orders[orderIdx % npc.orders.length];
    const isMatch = order.acceptedPotions.includes(item.potionId);
    // Served in the shop: the customer lingers to thank you (VN stage sees them off).
    const lingers =
      scene === 'shop' &&
      isShopOpenNow &&
      dailyShopVisitors.includes(npcId) &&
      !departedNpcs.includes(npcId);
    const lateDelivery = departedNpcs.includes(npcId);
    const fromDoorNote = doorNotes.some((n) => n.npcId === npcId && n.read && !n.fulfilled);
    const visitLog = visitLogs[npcId];
    const promise = save.promisedOrders?.[npcId];
    const keptPromise = Boolean(promise && promise.fromDay < save.day);
    const tone = getVisitTone(npcId);
    const thanks = !isMatch
      ? WRONG_KIND_LINES[tone]
      : fromDoorNote
        ? DOOR_NOTE_DELIVERY_LINES[tone]
        : lateDelivery
          ? visitLog?.leftAfter === 'D'
            ? LATE_DELIVERY_AFTER_D
            : visitLog?.caughtLie
              ? LATE_DELIVERY_CAUGHT
              : LATE_DELIVERY_LINE
          : keptPromise
            ? PROMISE_KEPT[tone]
            : order.thankYouText;
    const lanternBonus = save.upgrades.includes('forest_lanterns') ? 3 : 0;
    const broomBonus = save.upgrades.includes('enchanted_broom') ? 4 : 0;
    const leftAfter = visitLog?.leftAfter;
    const shippingWaived = Boolean(
      !lingers &&
        (promise ||
          fromDoorNote ||
          leftAfter === 'A' ||
          leftAfter === 'B' ||
          leftAfter === 'C' ||
          leftAfter === 'E' ||
          visitLog?.closedWhileSupplyWait),
    );
    const shippingFee =
      !lingers && !shippingWaived && item.sellPrice > 0
        ? Math.max(1, Math.round(item.sellPrice * 0.1))
        : 0;
    const earned = Math.max(
      0,
      item.sellPrice + (isMatch ? order.rewardBonus : 0) + lanternBonus + broomBonus - shippingFee,
    );
    const heartGain = isMatch ? affectionGain(npcId, 3) + (lateDelivery ? affectionGain(npcId, 1) : 0) : 0;
    // Gold and hearts each get their own notice row.
    const goldRow = `+${earned} Vàng${
      shippingFee > 0 ? ` (phí ship -${shippingFee})` : !lingers && shippingWaived ? ' (miễn phí ship)' : ''
    }`;
    const heartRow = heartGain > 0 ? `${npcTitle(npcId)} +${heartGain}♥` : null;

    setSave((prev) => ({
      ...prev,
      gold: prev.gold + earned,
      reputation: prev.reputation + (isMatch ? 2 : 1),
      potions: prev.potions.filter((p) => p.uid !== potionUid),
      placedPotions: prev.placedPotions.filter((pp) => pp.potionUid !== potionUid),
      shelfPotionIds: prev.shelfPotionIds.map((id) => (id === potionUid ? null : id)),
      npcHearts: {
        ...prev.npcHearts,
        [npcId]: clampAffection((prev.npcHearts[npcId] || 0) + heartGain),
      },
      promisedOrders: Object.fromEntries(
        Object.entries(prev.promisedOrders ?? {}).filter(([id]) => id !== npcId),
      ),
      totalSold: prev.totalSold + 1,
    }));

    setNpcOrders((prev) => ({ ...prev, [npcId]: null }));
    if (fromDoorNote) {
      setDoorNotes((prev) =>
        prev.map((n) => (n.npcId === npcId ? { ...n, fulfilled: true } : n)),
      );
    }
    setVisitLogs((prev) => ({
      ...prev,
      [npcId]: {
        ...(prev[npcId] ?? emptyVisitLog()),
        sold: isMatch ? 'match' : 'wrong',
        waitingBrew: false,
        supplyWait: 'none',
        thanks,
      },
    }));
    setModal({ type: 'none' });
    if (lingers) {
      // The thanks line already shows in the dialogue box, so the notice keeps only the numbers.
      showToast([`${npcTitle(npcId)} đã nhận thuốc.`, goldRow, heartRow]);
    } else if (lateDelivery) {
      setActiveNpcId((prev) => {
        if (prev !== npcId) return prev;
        return dailyShopVisitors.find((id) => id !== npcId && !departedNpcs.includes(id)) || null;
      });
      showToast([
        `Giao tận nơi cho ${npcTitle(npcId, false)}: “${formatNpcDialogue(thanks, save.gender, npcId)}”`,
        goldRow,
        heartRow,
      ]);
    } else if (scene === 'shop') {
      if (dailyShopVisitors.includes(npcId)) {
        setDepartedNpcs((prev) => (prev.includes(npcId) ? prev : [...prev, npcId]));
        setActiveNpcId((prev) => {
          if (prev !== npcId) return prev;
          const nextVisitor = dailyShopVisitors.find(
            (id) => id !== npcId && !departedNpcs.includes(id),
          );
          return nextVisitor || null;
        });
      } else {
        setDepartedOutdoorNpcs((prev) => (prev.includes(npcId) ? prev : [...prev, npcId]));
      }
      showToast([
        `Đã giao tận nơi cho ${npcTitle(npcId, false)}: “${formatNpcDialogue(thanks, save.gender, npcId)}”`,
        goldRow,
        heartRow,
      ]);
    } else {
      setDepartedOutdoorNpcs((prev) => (prev.includes(npcId) ? prev : [...prev, npcId]));
      setActiveNpcId((prev) => (prev === npcId ? null : prev));
      showToast([`${npcTitle(npcId)} hài lòng cảm ơn, chào tạm biệt rồi rời đi.`, goldRow, heartRow]);
    }
  };

  const handleQuickSellPotion = useCallback(
    (potionUid: string) => {
      const item = save.potions.find((p) => p.uid === potionUid);
      if (!item) return;
      soundEngine.playCoin();
      const bonus =
        (save.upgrades.includes('forest_lanterns') ? 3 : 0) +
        (save.upgrades.includes('enchanted_broom') ? 4 : 0);
      const earned = item.sellPrice + bonus;
      const disp = getPotionDisplay(item);
      setSave((prev) => ({
        ...prev,
        gold: prev.gold + earned,
        reputation: prev.reputation + 1,
        potions: prev.potions.filter((p) => p.uid !== potionUid),
        placedPotions: prev.placedPotions.filter((pp) => pp.potionUid !== potionUid),
        shelfPotionIds: prev.shelfPotionIds.map((id) => (id === potionUid ? null : id)),
        totalSold: prev.totalSold + 1,
      }));
      showToast([`Khách qua đường đã mua ${disp.name} trưng bày trong tiệm!`, `+${earned} Vàng`]);
    },
    [save.potions, save.upgrades, showToast],
  );

  // Is this NPC standing with the keeper right now (in the shop as a customer, or at their
  // stall in the plaza / guild while the keeper is there)? Vials and label paper are only
  // sold face to face.
  const isNpcWithKeeperNow = (npcId: NpcId): boolean =>
    isNpcWithKeeper({
      npcId,
      scene,
      inShopWaiting:
        isShopOpenNow && !isResting && dailyShopVisitors.includes(npcId) && !departedNpcs.includes(npcId),
      available: isNpcAvailableAtClock(npcId, clockMinute, { rarePresentNpcs }),
      departedOutdoor: departedOutdoorNpcs.includes(npcId),
    });
  const npcWithKeeperRef = useRef(isNpcWithKeeperNow);
  npcWithKeeperRef.current = isNpcWithKeeperNow;

  const handleBuyNpcGood = useCallback(
    (npcId: NpcId, goodId: string) => {
      const npc = NPCS[npcId];
      const good = npc.shopGoods?.find((g) => g.id === goodId);
      if (!good) return;
      if (isSupplyGood(good) && !npcWithKeeperRef.current(npcId)) {
        showToast(
          `${npcTitle(npcId)} đang không ở đây — phải đến tận nơi gặp ${npcTitle(npcId, false)} mới mua được lọ và giấy nhãn.`,
        );
        return;
      }
      if (good.upgradeUnlock && save.upgrades.includes(good.upgradeUnlock)) {
        showToast('Bạn đã sở hữu bảo vật này rồi!');
        return;
      }
      if (save.gold < good.cost) {
        showToast('Chưa đủ Vàng để mua món hàng này!');
        return;
      }
      soundEngine.playCoin();
      setSave((prev) => {
        if (prev.gold < good.cost) return prev;
        if (good.upgradeUnlock && prev.upgrades.includes(good.upgradeUnlock)) return prev;
        const nextHerbs = { ...prev.herbs };
        const nextChecks = { ...(prev.notebookChecks || {}) };
        for (const r of good.rewards) {
          nextHerbs[r.herbId] = (nextHerbs[r.herbId] || 0) + r.amount;
          for (const k of Object.keys(nextChecks)) {
            if (k.endsWith(`:${r.herbId}`) && nextChecks[k] === false) {
              delete nextChecks[k];
            }
          }
        }
        const nextVials = normalizeEmptyVialsByType(prev.emptyVialsByType, prev.emptyVials);
        if (good.supplyRewards?.emptyVialsByType) {
          for (const vId of VIAL_ORDER) {
            const qty = good.supplyRewards.emptyVialsByType[vId] || 0;
            if (qty > 0) nextVials[vId] = (nextVials[vId] || 0) + qty;
          }
        } else if (good.supplyRewards?.emptyVials) {
          nextVials.round = (nextVials.round || 0) + good.supplyRewards.emptyVials;
        }
        const addPaper = good.supplyRewards?.labelPaper || 0;
        const nextUpgrades = good.upgradeUnlock
          ? [...prev.upgrades, good.upgradeUnlock]
          : prev.upgrades;

        return {
          ...prev,
          gold: prev.gold - good.cost,
          herbs: nextHerbs,
          emptyVials: sumVials(nextVials),
          emptyVialsByType: nextVials,
          labelPaper: prev.labelPaper + addPaper,
          upgrades: nextUpgrades,
          notebookChecks: nextChecks,
        };
      });

      const parts: string[] = [];
      if (good.upgradeUnlock) {
        const upg = UPGRADES.find((u) => u.id === good.upgradeUnlock);
        if (upg) parts.push(`Mở khóa ${upg.name}`);
      }
      if (good.supplyRewards?.emptyVialsByType) {
        for (const vId of VIAL_ORDER) {
          const qty = good.supplyRewards.emptyVialsByType[vId] || 0;
          if (qty > 0) parts.push(`+${qty} ${VIALS[vId].name}`);
        }
      } else if (good.supplyRewards?.emptyVials) {
        parts.push(`+${good.supplyRewards.emptyVials} Lọ rỗng`);
      }
      if (good.supplyRewards?.labelPaper) {
        parts.push(`+${good.supplyRewards.labelPaper} Giấy nhãn`);
      }
      for (const r of good.rewards) {
        parts.push(`+${r.amount} ${HERBS[r.herbId].name}`);
      }
      showToast([`Đã mua ${good.title} → ${parts.join(', ')}!`, `-${good.cost} Vàng`]);
    },
    [save.gold, save.upgrades, showToast],
  );

  const handleBuyDecor = useCallback(
    (decorId: string) => {
      const def = SHOP_DECOR_CATALOG.find((d) => d.id === decorId);
      if (!def || def.collectibleOnly || def.relicOnly || def.starterOwned) return;
      if (save.gold < def.price) {
        showToast(`Chưa đủ ${def.price} Vàng để mua ${def.name}!`);
        return;
      }
      soundEngine.playCoin();
      setSave((prev) => {
        if (prev.gold < def.price) return prev;
        return {
          ...prev,
          gold: prev.gold - def.price,
          ownedDecor: {
            ...prev.ownedDecor,
            [decorId]: (prev.ownedDecor[decorId] || 0) + 1,
          },
        };
      });
      showToast([`Đã mua ${def.name}! Vào "Sắp Xếp Tiệm" để đặt vào quán.`, `-${def.price} Vàng`]);
    },
    [save.gold, showToast],
  );

  const waitingShopVisitors = useMemo(
    () => (isShopOpenNow ? dailyShopVisitors.filter((id) => !departedNpcs.includes(id)) : []),
    [isShopOpenNow, dailyShopVisitors, departedNpcs],
  );

  /** Why the keeper cannot leave the shop yet, or null. Once every customer inside has agreed
   *  to wait, the keeper may go out; coming back late costs affection (see the scene effect). */
  const getShopBusyReason = useCallback(
    (targetNpcId?: NpcId, purpose: ShopLeavePurpose = 'other'): string | null => {
      if (waitingShopVisitors.length === 0) return null;
      if (targetNpcId && waitingShopVisitors.includes(targetNpcId)) return null;
      const blockers = shopLeaveBlockers(waitingShopVisitors, visitLogs, purpose);
      if (blockers.length === 0) return null;
      const names = blockers.map((id) => npcTitle(id, false)).join(', ');
      if (purpose === 'supply') {
        return `Trong tiệm đang có khách (${names}) — hãy nói với khách trước (Trò Chuyện → nhờ khách đứng chờ bạn chạy đi mua lọ, giấy) hoặc tiễn khách về, rồi mới chạy đi mua được!`;
      }
      return `Trong tiệm đang có khách (${names}) — hãy xử lý xong khách, hoặc nhờ khách đứng chờ (Trò Chuyện), rồi mới ra ngoài được!`;
    },
    [waitingShopVisitors, visitLogs],
  );

  /** Every customer still inside has agreed to wait while the keeper is out. */
  const isSupplyRunAllowed =
    waitingShopVisitors.length > 0 &&
    shopLeaveBlockers(waitingShopVisitors, visitLogs, 'supply').length === 0;

  // NPCs keep their own hours: someone away or asleep cannot be visited, traded with or asked for favours.
  const getNpcAwayReason = (npcId: NpcId): string | null => {
    const inShopWaiting =
      isShopOpenNow && dailyShopVisitors.includes(npcId) && !departedNpcs.includes(npcId);
    const status = getNpcScheduleStatus(npcId, clockMinute, { rarePresentNpcs, inShopWaiting });
    return status.available ? null : status.reasonText;
  };
  const npcAwayReasonRef = useRef(getNpcAwayReason);
  npcAwayReasonRef.current = getNpcAwayReason;

  const handleGoToNpcVendor = useCallback(
    (npcId: NpcId) => {
      const busy = getShopBusyReason(npcId, isSupplyVendor(npcId) ? 'supply' : 'other');
      if (busy) {
        showToast(busy);
        return;
      }
      const away = npcAwayReasonRef.current(npcId);
      if (away) {
        showToast(away);
        return;
      }
      soundEngine.playTalk();
      setIsDecoratingShop(false);
      const isWaitingInShop =
        isShopOpenNow && dailyShopVisitors.includes(npcId) && !departedNpcs.includes(npcId);
      const targetLoc: SceneId = isWaitingInShop
        ? 'shop'
        : NPCS[npcId]?.homeScene === 'guild'
          ? 'guild'
          : 'plaza';
      if (!isWaitingInShop) {
        setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== npcId));
      }
      setScene(targetLoc);
      setActiveNpcId(npcId);
      setModal({ type: 'npc', npcId, initialTab: 'shop' });
    },
    [dailyShopVisitors, departedNpcs, getShopBusyReason, isShopOpenNow, showToast],
  );

  const handleOpenNpcGather = useCallback(
    (npcId: NpcId, herbId?: HerbId) => {
      const busy = getShopBusyReason(npcId);
      if (busy) {
        showToast(busy);
        return;
      }
      const away = npcAwayReasonRef.current(npcId);
      if (away) {
        showToast(away);
        return;
      }
      soundEngine.playTalk();
      setIsDecoratingShop(false);
      const isWaitingInShop =
        isShopOpenNow && dailyShopVisitors.includes(npcId) && !departedNpcs.includes(npcId);
      const targetLoc: SceneId = isWaitingInShop
        ? 'shop'
        : NPCS[npcId]?.homeScene === 'guild'
          ? 'guild'
          : 'plaza';
      if (!isWaitingInShop) {
        setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== npcId));
      }
      setScene(targetLoc);
      setActiveNpcId(npcId);
      setModal({ type: 'npc', npcId, initialTab: 'gather', initialHerbId: herbId });
    },
    [dailyShopVisitors, departedNpcs, getShopBusyReason, isShopOpenNow, showToast],
  );

  const handleCreateNpcCommission = useCallback(
    (params: {
      npcId: NpcId;
      partnerNpcId?: NpcId;
      brokerNpcId?: NpcId;
      brokerFeeGold?: number;
      herbId: HerbId;
      amount: number;
      paidGold: number;
      dueDay: number;
      dueMinute: number;
      etaLabel: string;
      generousPay: boolean;
    }) => {
      const current = saveRef.current;
      if (current.gold < params.paidGold) return;
      soundEngine.playCoin();

      const newCommission: NpcGatheringCommission = {
        id: `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        npcId: params.npcId,
        ...(params.partnerNpcId ? { partnerNpcId: params.partnerNpcId } : {}),
        ...(params.brokerNpcId ? { brokerNpcId: params.brokerNpcId } : {}),
        ...(params.brokerFeeGold ? { brokerFeeGold: params.brokerFeeGold } : {}),
        herbId: params.herbId,
        amount: params.amount,
        paidGold: params.paidGold,
        createdDay: current.day,
        createdMinute: clockMinute,
        dueDay: params.dueDay,
        dueMinute: params.dueMinute,
        status: 'active',
      };

      const gains: [NpcId, number][] = [[params.npcId, affectionGain(params.npcId, 2)]];
      if (params.brokerNpcId && params.brokerNpcId !== params.npcId) {
        gains.push([params.brokerNpcId, affectionGain(params.brokerNpcId, 1)]);
      }
      if (params.partnerNpcId && params.generousPay) {
        gains.push([params.partnerNpcId, affectionGain(params.partnerNpcId, 1)]);
      }
      setSave((prev) => {
        if (prev.gold < params.paidGold) return prev;
        const nextHearts = { ...prev.npcHearts };
        for (const [id, g] of gains) nextHearts[id] = clampAffection((nextHearts[id] || 0) + g);
        return {
          ...prev,
          gold: prev.gold - params.paidGold,
          npcHearts: nextHearts,
          npcGatheringCommissions: [...(prev.npcGatheringCommissions || []), newCommission],
        };
      });

      const who = params.partnerNpcId
        ? `${npcTitle(params.npcId, false)} & ${npcTitle(params.partnerNpcId, false)}`
        : npcTitle(params.npcId, false);
      const brokerNote = params.brokerNpcId
        ? ` (qua ${npcTitle(params.brokerNpcId, false)})`
        : '';
      showToast([
        `Đã nhờ ${who}${brokerNote} thu thập ${params.amount} ${HERBS[params.herbId].name} (Hẹn: ${params.etaLabel})`,
        `-${params.paidGold} Vàng`,
        formatHeartGains(gains),
      ]);
    },
    [clockMinute, showToast],
  );

  const handleSettleCommissionReturn = useCallback(
    (commissionId: string) => {
      const current = saveRef.current;
      const target = (current.npcGatheringCommissions || []).find((c) => c.id === commissionId);
      if (!target) return;

      const qty =
        typeof target.deliveredAmount === 'number' ? target.deliveredAmount : target.amount;
      const refund = target.refundGold || 0;

      if (qty > 0) soundEngine.playForage();
      else soundEngine.playCoin();
      const gains: [NpcId, number][] = [];
      if (qty > 0) {
        gains.push([target.npcId, affectionGain(target.npcId, 2)]);
        if (target.partnerNpcId) gains.push([target.partnerNpcId, affectionGain(target.partnerNpcId, 1)]);
      }

      setSave((prev) => {
        const list = prev.npcGatheringCommissions || [];
        const found = list.find((c) => c.id === commissionId);
        if (!found) return prev;
        const nextHerbs = { ...prev.herbs };
        const nextChecks = { ...(prev.notebookChecks || {}) };
        if (qty > 0) {
          nextHerbs[found.herbId] = (nextHerbs[found.herbId] || 0) + qty;
          for (const k of Object.keys(nextChecks)) {
            if (k.endsWith(`:${found.herbId}`) && nextChecks[k] === false) {
              delete nextChecks[k];
            }
          }
        }
        const nextHearts = { ...prev.npcHearts };
        for (const [id, g] of gains) nextHearts[id] = clampAffection((nextHearts[id] || 0) + g);
        return {
          ...prev,
          gold: prev.gold + refund,
          herbs: nextHerbs,
          notebookChecks: nextChecks,
          npcHearts: nextHearts,
          npcGatheringCommissions: list.filter((c) => c.id !== commissionId),
        };
      });

      const whoOf = (cap: boolean) =>
        target.partnerNpcId
          ? `${npcTitle(target.npcId, cap)} & ${npcTitle(target.partnerNpcId, false)}`
          : npcTitle(target.npcId, cap);
      if (qty > 0 && refund > 0) {
        showToast([
          `${whoOf(true)} đã giao ${qty} ${HERBS[target.herbId].name}.`,
          `+${refund} Vàng hoàn lại vào quỹ tiệm`,
          formatHeartGains(gains),
        ]);
      } else if (qty > 0) {
        showToast([`Đã nhận đủ +${qty} ${HERBS[target.herbId].name} từ ${whoOf(false)}!`, formatHeartGains(gains)]);
      } else {
        showToast(`${whoOf(true)} đã hoàn lại ${refund} Vàng tiền cọc vì chuyến thu thập gặp trở ngại.`);
      }
    },
    [showToast],
  );

  const handleNpcLeaveScene = useCallback(
    (npcId: NpcId, leaveScene: SceneId, toastNote?: string) => {
      soundEngine.playTalk();
      if (leaveScene === 'shop') {
        setDepartedNpcs((prev) => (prev.includes(npcId) ? prev : [...prev, npcId]));
        setActiveNpcId((prev) => {
          if (prev !== npcId) return prev;
          const nextWaiting = dailyShopVisitors.find(
            (id) => id !== npcId && !departedNpcs.includes(id),
          );
          return nextWaiting || null;
        });
        showToast(toastNote || `${npcTitle(npcId)} đã chào tạm biệt và rời khỏi tiệm.`, `leave_${npcId}`);
      } else {
        setDepartedOutdoorNpcs((prev) => (prev.includes(npcId) ? prev : [...prev, npcId]));
        setActiveNpcId((prev) => (prev === npcId ? null : prev));
        showToast(toastNote || `${npcTitle(npcId)} đã chào tạm biệt và rời đi.`, `leave_${npcId}`);
      }
    },
    [dailyShopVisitors, departedNpcs, showToast],
  );

  const handleRewardHeart = useCallback((npcId: NpcId, delta: number) => {
    if (delta <= 0) return;
    const gain = affectionGain(npcId, delta);
    setSave((prev) => ({
      ...prev,
      npcHearts: {
        ...prev.npcHearts,
        [npcId]: clampAffection((prev.npcHearts[npcId] || 0) + gain),
      },
    }));
    showToast(`${npcTitle(npcId)} +${gain}♥`);
  }, [showToast]);

  const handleUpdateVisitLog = useCallback((npcId: NpcId, patch: Partial<ShopVisitLog>) => {
    setVisitLogs((prev) => ({ ...prev, [npcId]: { ...(prev[npcId] ?? emptyVisitLog()), ...patch } }));
  }, []);

  /** A customer leaves without buying: affection (only "D" lowers it), the next-day promise, the order. */
  const handleVisitOutcome = useCallback(
    (
      npcId: NpcId,
      outcome: {
        affectionDelta: number;
        promise: 'create' | 'clear' | 'keep';
        clearOrder: boolean;
        log: Partial<ShopVisitLog>;
      },
    ) => {
      const orderIdx = npcOrders[npcId];
      setSave((prev) => {
        const promises = { ...(prev.promisedOrders ?? {}) };
        if (outcome.promise === 'create' && orderIdx !== null && orderIdx !== undefined) {
          promises[npcId] = { orderIdx, fromDay: prev.day, tries: (promises[npcId]?.tries ?? 0) + 1 };
        } else if (outcome.promise === 'clear') {
          delete promises[npcId];
        }
        return {
          ...prev,
          promisedOrders: promises,
          npcHearts:
            outcome.affectionDelta < 0
              ? {
                  ...prev.npcHearts,
                  [npcId]: clampAffection((prev.npcHearts[npcId] || 0) + outcome.affectionDelta),
                }
              : prev.npcHearts,
        };
      });
      if (outcome.clearOrder) setNpcOrders((prev) => ({ ...prev, [npcId]: null }));
      handleUpdateVisitLog(npcId, outcome.log);
    },
    [npcOrders, handleUpdateVisitLog],
  );

  /** The dialogue window's "sold out" / "missing ingredients" answers go through the same farewell. */
  const handleModalFarewell = useCallback(
    (npcId: NpcId, choice: FarewellChoice) => {
      setModal({ type: 'none' });
      const onStage =
        npcId === activeNpcId &&
        (scene !== 'shop' || (dailyShopVisitors.includes(npcId) && !departedNpcs.includes(npcId)));
      if (onStage) {
        setFarewellRequest((prev) => ({ npcId, choice, seq: (prev?.seq ?? 0) + 1 }));
        return;
      }
      // Not in front of the counter (opened from the villager list): answered in passing.
      const promise = save.promisedOrders?.[npcId];
      const r = resolveFarewell(choice, {
        npcId,
        points: save.npcHearts[npcId] || 0,
        isRomance: save.npcRomance?.[npcId] === 'romance',
        onPromise: Boolean(promise && promise.fromDay < save.day),
        forgiveD: false,
      });
      handleVisitOutcome(npcId, {
        affectionDelta: r.affectionDelta,
        promise: r.promise,
        clearOrder: r.clearOrder,
        log: { leftAfter: choice },
      });
      showToast([
        `${npcTitle(npcId)}: “${formatNpcDialogue(r.line, save.gender, npcId)}”`,
        r.affectionDelta < 0 && `${npcTitle(npcId)} ${r.affectionDelta}♥`,
      ]);
    },
    [activeNpcId, scene, dailyShopVisitors, departedNpcs, save, handleVisitOutcome, showToast],
  );

  // Customers who agreed to wait: once the keeper steps out of the shop they are waiting for
  // the keeper to come back ('away', with the time they left). Coming back, each of them
  // judges how long it took: past their patience they grumble and lose affection (the
  // stage shows the grumble of the one in front). The next trip out needs a new "please wait".
  const clockMinuteRef = useRef(clockMinute);
  clockMinuteRef.current = clockMinute;
  const prevSceneRef = useRef(scene);
  useEffect(() => {
    const prevScene = prevSceneRef.current;
    prevSceneRef.current = scene;
    if (prevScene === scene) return;
    const now = clockMinuteRef.current;
    if (prevScene === 'shop') {
      setVisitLogs((prev) => {
        let changed = false;
        const next = { ...prev };
        for (const [id, log] of Object.entries(prev) as [NpcId, ShopVisitLog | undefined][]) {
          if (log?.supplyWait === 'told') {
            next[id] = { ...log, supplyWait: 'away', supplyLeftAt: now };
            changed = true;
          }
        }
        return changed ? next : prev;
      });
      return;
    }
    if (scene !== 'shop') return;
    // Only upon returning to the shop does the keeper notice folded paper slipped in the door crack.
    if (doorNotesRef.current.some((n) => !n.read)) {
      showToast('Bạn thấy có mẩu giấy nhắn gài trên khe cửa tiệm.', 'door_note_notice');
    }
    const returning = (Object.entries(visitLogs) as [NpcId, ShopVisitLog | undefined][]).filter(
      ([id, log]) => log?.supplyWait === 'away' && !departedNpcs.includes(id),
    );
    if (returning.length === 0) return;
    const penalties: [NpcId, number][] = returning
      .map(([id, log]): [NpcId, number] => [
        id,
        supplyLatePenalty(id, supplyLateness(id, supplyWaitedMinutes(log?.supplyLeftAt, now))),
      ])
      .filter(([, p]) => p > 0);
    if (penalties.length > 0) {
      setSave((prev) => {
        const hearts = { ...prev.npcHearts };
        for (const [id, p] of penalties) hearts[id] = clampAffection((hearts[id] || 0) - p);
        return { ...prev, npcHearts: hearts };
      });
      showToast(
        `Khách phải chờ lâu nên phật ý: ${penalties
          .map(([id, p]) => `${npcTitle(id, false)} -${p} thiện cảm`)
          .join(', ')}.`,
      );
    }
    setVisitLogs((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const [id, log] of Object.entries(prev) as [NpcId, ShopVisitLog | undefined][]) {
        if (log?.supplyWait === 'away') {
          next[id] = { ...log, supplyWait: 'none', supplyLeftAt: undefined };
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene]);

  // 19:00: customers still waiting say goodbye; their orders can still be delivered today.
  const wasShopOpenRef = useRef(isShopOpenNow);
  useEffect(() => {
    const wasOpen = wasShopOpenRef.current;
    wasShopOpenRef.current = isShopOpenNow;
    if (!wasOpen || isShopOpenNow || gamePhase !== 'PLAYING') return;
    const waiting = dailyShopVisitors.filter((id) => !departedNpcs.includes(id));
    if (waiting.length === 0) return;
    setDepartedNpcs((prev) => [...prev, ...waiting.filter((id) => !prev.includes(id))]);
    setVisitLogs((prev) => {
      const next = { ...prev };
      for (const id of waiting) {
        const log = prev[id] ?? emptyVisitLog();
        const waitedForSupplies = log.supplyWait === 'told' || log.supplyWait === 'away';
        next[id] = {
          ...log,
          leftAfter: 'closing',
          waitingBrew: false,
          supplyWait: 'none',
          closedWhileSupplyWait: log.closedWhileSupplyWait || waitedForSupplies,
        };
      }
      return next;
    });
    const first = waiting[0];
    showToast(
      `${waiting.map((id, i) => npcTitle(id, i === 0)).join(', ')} chào về: “${formatNpcDialogue(CLOSING_LINE, save.gender, first)}”`,
    );
  }, [isShopOpenNow, gamePhase, dailyShopVisitors, departedNpcs, save.gender, showToast]);

  const handleAdvanceStory = (npcId: NpcId, result: StoryResult = {}) => {
    soundEngine.playTalk();
    const { scene, choice } = result;
    const gain = storyListenGain(npcId, save.day); // the same number the "Nghe xong" button shows
    setSave((prev) => {
      const romance = { ...(prev.npcRomance || {}) };
      // Only one partner at a time; a second "romance" pick is turned into friendship.
      if (choice) {
        const partner = getRomancePartner(romance);
        romance[npcId] = choice === 'romance' && partner && partner !== npcId ? 'friend' : choice;
      }
      return {
        ...prev,
        // Heart scenes replace the day's story but do not move the chapter index.
        npcStoryIndex: scene
          ? prev.npcStoryIndex
          : { ...prev.npcStoryIndex, [npcId]: (prev.npcStoryIndex[npcId] || 0) + 1 },
        npcStoryDay: { ...(prev.npcStoryDay || {}), [npcId]: prev.day },
        npcHeartScenes: scene
          ? {
              ...(prev.npcHeartScenes || {}),
              [npcId]: [...((prev.npcHeartScenes || {})[npcId] || []), scene],
            }
          : prev.npcHeartScenes,
        npcRomance: romance,
        npcHearts: {
          ...prev.npcHearts,
          [npcId]: clampAffection((prev.npcHearts[npcId] || 0) + gain),
        },
      };
    });
    showToast([
      choice === 'romance' && `Bạn và ${npcTitle(npcId, false)} đã bắt đầu hẹn hò ♥`,
      `${npcTitle(npcId)} +${gain}♥`,
    ]);
  };

  const handleUpdateShelf = (slotIndex: number, potionUid: string | null) => {
    setSave((prev) => {
      const next = [...prev.shelfPotionIds];
      while (next.length <= slotIndex) next.push(null);
      next[slotIndex] = potionUid;
      return { ...prev, shelfPotionIds: next };
    });
  };

  const handleQuickSellFromShelf = (slotIndex: number) => {
    const uid = save.shelfPotionIds[slotIndex];
    if (!uid) return;
    const item = save.potions.find((p) => p.uid === uid);
    if (!item) return;
    const bonus =
      (save.upgrades.includes('forest_lanterns') ? 3 : 0) +
      (save.upgrades.includes('enchanted_broom') ? 4 : 0);
    const earned = item.sellPrice + bonus;
    setSave((prev) => ({
      ...prev,
      gold: prev.gold + earned,
      reputation: prev.reputation + 1,
      potions: prev.potions.filter((p) => p.uid !== uid),
      placedPotions: prev.placedPotions.filter((pp) => pp.potionUid !== uid),
      shelfPotionIds: prev.shelfPotionIds.map((id, i) => (i === slotIndex ? null : id)),
      totalSold: prev.totalSold + 1,
    }));
    showToast(['Khách qua đường đã mua lọ thuốc trên quầy!', `+${earned} Vàng`]);
  };

  const handleBuyUpgrade = (id: UpgradeId) => {
    const upg = UPGRADES.find((u) => u.id === id);
    if (!upg || save.upgrades.includes(id) || save.gold < upg.cost) return;
    setSave((prev) => {
      const nextShelf =
        id === 'extra_shelf' ? [...prev.shelfPotionIds, null, null] : prev.shelfPotionIds;
      return {
        ...prev,
        gold: prev.gold - upg.cost,
        upgrades: [...prev.upgrades, id],
        shelfPotionIds: nextShelf.slice(0, 4),
      };
    });
    showToast(`Đã nâng cấp: ${upg.name}!`);
  };

  const handleChangeShopDecor = useCallback((nextDecor: PlacedShopItem[]) => {
    setSave((prev) => ({ ...prev, shopDecor: nextDecor }));
  }, []);

  const handleChangePlacedPotions = useCallback((nextPotions: PlacedShopPotion[]) => {
    setSave((prev) => ({ ...prev, placedPotions: nextPotions }));
  }, []);

  const handleChangePlayerPlacement = useCallback((next: ShopEntityPlacement) => {
    setSave((prev) => ({ ...prev, playerPlacement: next }));
  }, []);

  const handleChangeCauldronPlacement = useCallback((next: ShopEntityPlacement) => {
    setSave((prev) => ({ ...prev, cauldronPlacement: next }));
  }, []);

  const handleRestMorning = () => {
    if (overnightStage || isOutAtBedtime) return;
    if (!window.confirm(`Nghỉ sang ngày mới? Phần còn lại của Ngày ${save.day} sẽ trôi qua và tiệm trả sinh hoạt phí ${DAILY_MEAL_COST + DAILY_GUARD_TAX} vàng.`)) return;
    soundEngine.playForage();
    advanceToNextDay(false);
  };

  const nextClockMilestone = getNextClockMilestone(clockMinute, bedtimeDayMinute);
  const handleCycleTimePhase = () => {
    soundEngine.playTalk();
    if (activeNightEmergency) {
      showToast('Đang có tình huống khẩn cấp đêm khuya ở tiệm — hãy hỗ trợ vị khách trước khi sang sáng nhé!');
      return;
    }
    if (overnightStage) return;
    if (isOutAtBedtime) {
      showToast('Đã khuya rồi. Hãy chọn ngủ lại đây hay đi về tiệm trước đã.');
      return;
    }
    const camp = campNightRef.current;
    if (camp && camp.eventId && !camp.eventDone) {
      // Skipping to morning still lives through tonight's event first.
      setOvernightStage({ kind: 'event', scene: camp.scene, eventId: camp.eventId, d100: camp.d100 });
      return;
    }
    const { nextMinute, crossesNewDay } = nextClockMilestone;
    if (crossesNewDay) {
      advanceToNextDay(false);
    } else {
      setClockMinute(nextMinute);
      if (nextMinute === SHOP_CLOSE_MINUTE) {
        showToast(
          'Đã 19:00 tối — Tiệm bước vào giờ nghỉ đêm (19:00 – 07:00). Khách thường sẽ ghé lại lúc 07:00 sáng mai!',
        );
      }
    }
  };

  const handleAdvanceEmergencyStory = useCallback(() => {
    soundEngine.playTalk();
    setActiveNightEmergency((prev) => {
      if (!prev) return null;
      const def = NIGHT_EMERGENCY_DEFS[prev.id];
      if (prev.storyStep + 1 < def.storyLines.length) {
        return { ...prev, storyStep: prev.storyStep + 1 };
      }
      return { ...prev, storyCompleted: true };
    });
  }, []);

  const handleSkipToEmergencyDelivery = useCallback(() => {
    soundEngine.playTalk();
    setActiveNightEmergency((prev) => (prev ? { ...prev, storyCompleted: true } : null));
  }, []);

  const handleResolveEmergencyWithPotion = useCallback(
    (potionUid: string, declineGold = false) => {
      if (!activeNightEmergency) return;
      const def = NIGHT_EMERGENCY_DEFS[activeNightEmergency.id];
      const item = save.potions.find((p) => p.uid === potionUid);
      if (!item) return;

      if (declineGold) {
        soundEngine.playTalk();
      } else {
        soundEngine.playCoin();
      }
      const earnedGold = declineGold ? 0 : item.sellPrice + def.rewardGoldBonus;
      // Bringing it for free means a little more to them.
      const day = activeNightEmergency.triggeredDay;
      const heartGain = emergencyHeartGain(def.npcId, item, declineGold, day);
      const secondaryGain = def.secondaryHeartNpcId ? emergencySecondaryGain(def.secondaryHeartNpcId, day) : 0;
      const secondaryNote = def.secondaryHeartNpcId ? `, ${npcTitle(def.secondaryHeartNpcId)} +${secondaryGain}♥` : '';
      const herbRewardParts: string[] = [];

      setSave((prev) => {
        const nextHerbs = { ...prev.herbs };
        for (const r of def.rewardHerbs) {
          nextHerbs[r.herbId] = (nextHerbs[r.herbId] || 0) + r.amount;
        }
        const nextHearts = {
          ...prev.npcHearts,
          [def.npcId]: clampAffection((prev.npcHearts[def.npcId] || 0) + heartGain),
        };
        if (def.secondaryHeartNpcId) {
          nextHearts[def.secondaryHeartNpcId] =
            clampAffection((nextHearts[def.secondaryHeartNpcId] || 0) + secondaryGain);
        }
        const prevDone = prev.completedNightEmergencies || [];
        return {
          ...prev,
          gold: prev.gold + earnedGold,
          reputation: prev.reputation + def.rewardReputation,
          herbs: nextHerbs,
          potions: prev.potions.filter((p) => p.uid !== potionUid),
          placedPotions: prev.placedPotions.filter((pp) => pp.potionUid !== potionUid),
          shelfPotionIds: prev.shelfPotionIds.map((id) => (id === potionUid ? null : id)),
          npcHearts: nextHearts,
          totalSold: prev.totalSold + 1,
          completedNightEmergencies: prevDone.includes(def.id)
            ? prevDone
            : [...prevDone, def.id],
        };
      });

      for (const r of def.rewardHerbs) {
        herbRewardParts.push(`+${r.amount} ${HERBS[r.herbId].name}`);
      }
      setActiveNightEmergency(null);
      const closingSpeech = formatNpcDialogue(
        declineGold ? def.freeGiftDialogue : def.resolvedDialogue,
        save.gender,
        def.npcId,
      );
      showToast([
        declineGold
          ? `Đã trao thuốc miễn phí! ${npcTitle(def.npcId)}: “${closingSpeech}”`
          : `Đã cứu nguy đêm khuya! ${npcTitle(def.npcId)}: “${closingSpeech}”`,
        !declineGold && `+${earnedGold} Vàng`,
        `+${def.rewardReputation} Uy tín`,
        `${npcTitle(def.npcId)} +${heartGain}♥${secondaryNote}`,
        herbRewardParts.length > 0 &&
          (declineGold ? `Quà cảm ơn: ${herbRewardParts.join(', ')}` : herbRewardParts.join(', ')),
      ]);
    },
    [activeNightEmergency, save.gender, save.potions, showToast],
  );

  const handleResolveEmergencyFirstAid = useCallback(() => {
    if (!activeNightEmergency) return;
    const def = NIGHT_EMERGENCY_DEFS[activeNightEmergency.id];
    soundEngine.playTalk();
    const heartGain = affectionGain(def.npcId, 1);

    setSave((prev) => {
      const prevDone = prev.completedNightEmergencies || [];
      return {
        ...prev,
        reputation: prev.reputation + 1,
        npcHearts: {
          ...prev.npcHearts,
          [def.npcId]: clampAffection((prev.npcHearts[def.npcId] || 0) + heartGain),
        },
        completedNightEmergencies: prevDone.includes(def.id)
          ? prevDone
          : [...prevDone, def.id],
      };
    });

    setActiveNightEmergency(null);
    const firstAidMsg = formatNpcDialogue(def.firstAidDialogue, save.gender, def.npcId);
    showToast([
      `Đã sơ cứu tạm. ${npcTitle(def.npcId)}: “${firstAidMsg}”`,
      '+1 Uy tín',
      `${npcTitle(def.npcId)} +${heartGain}♥`,
    ]);
  }, [activeNightEmergency, save.gender, showToast]);

  const handleToggleMute = () => {
    const next = soundEngine.toggleMute();
    setMuted(next);
  };

  const handleToggleMusic = () => {
    const next = soundEngine.toggleMusic();
    setMusicOn(next);
    setSave((prev) => ({ ...prev, musicEnabled: next }));
  };

  const handleToggleNotebookCheck = useCallback((key: string, nextChecked: boolean) => {
    setSave((prev) => ({
      ...prev,
      notebookChecks: {
        ...(prev.notebookChecks || {}),
        [key]: nextChecked,
      },
    }));
  }, []);

  const handleReadDoorNotes = useCallback(() => {
    setDoorNotes((prev) =>
      prev.some((n) => !n.read) ? prev.map((n) => (n.read ? n : { ...n, read: true })) : prev,
    );
  }, []);

  const handleMeetDoorNoteAuthor = useCallback(
    (npcId: NpcId, location: 'plaza' | 'guild') => {
      const busy = getShopBusyReason(npcId);
      if (busy) {
        showToast(busy);
        return;
      }
      const away = npcAwayReasonRef.current(npcId);
      if (away) {
        showToast(away);
        return;
      }
      soundEngine.playTalk();
      setIsDecoratingShop(false);
      setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== npcId));
      setScene(location);
      setActiveNpcId(npcId);
    },
    [getShopBusyReason, showToast],
  );

  const activeOrderCount = useMemo(
    () =>
      (Object.keys(NPCS) as NpcId[]).filter(
        (id) => visibleNpcOrders[id] !== null && !departedNpcs.includes(id),
      ).length,
    [departedNpcs, visibleNpcOrders],
  );

  const handlePostGuildContract = useCallback(
    (
      questId: GuildQuestId,
      goldBounty: number,
      potionUid: string | null,
      partyNpcIds: NpcId[],
      useGoldSubstitute = false,
    ) => {
      const current = saveRef.current;
      const potion = potionUid ? current.potions.find((p) => p.uid === potionUid) || null : null;
      const qDef = GUILD_QUEST_DEFS[questId];
      const party = partyNpcIds.length > 0 ? partyNpcIds : [qDef.adventurerNpcId];
      const appeal = evaluateContractAppeal(
        questId,
        goldBounty,
        potion,
        party.length,
        useGoldSubstitute,
      );
      if (!appeal.isAttractive) return;
      const totalCost = goldBounty + appeal.postingFeeGold + appeal.substituteGold;
      if (current.gold < totalCost) return;
      if (!useGoldSubstitute && !potion) return;

      const potionLabel = useGoldSubstitute
        ? `Vàng bù thuốc (+${appeal.substituteGold}g tại Hội)`
        : getPotionDisplay(potion!).name;
      const leadNpcId = party[0] || qDef.adventurerNpcId;
      const schedule = computeContractAcceptSchedule({
        questId,
        goldBounty,
        partySize: party.length,
        currentDay: current.day,
        currentMinute: clockMinute,
      });
      statusCheckCountsRef.current[questId] = 0;

      setSave((prev) => {
        const pItem = potionUid ? prev.potions.find((p) => p.uid === potionUid) || null : null;
        if (!useGoldSubstitute && !pItem) return prev;
        if (prev.gold < totalCost) return prev;
        const existingQ = prev.guildQuests?.[questId];
        return {
          ...prev,
          gold: prev.gold - totalCost,
          potions:
            !useGoldSubstitute && potionUid
              ? prev.potions.filter((p) => p.uid !== potionUid)
              : prev.potions,
          placedPotions:
            !useGoldSubstitute && potionUid
              ? prev.placedPotions.filter((pp) => pp.potionUid !== potionUid)
              : prev.placedPotions,
          shelfPotionIds:
            !useGoldSubstitute && potionUid
              ? prev.shelfPotionIds.map((id) => (id === potionUid ? null : id))
              : prev.shelfPotionIds,
          guildQuests: {
            ...(prev.guildQuests || {}),
            [questId]: {
              ...(existingQ || {}),
              stage: 'posted',
              contract: {
                goldBounty,
                postingFeeGold: appeal.postingFeeGold,
                potionSubstituteGold: appeal.substituteGold,
                potionUid: useGoldSubstitute ? '' : potionUid || '',
                potionId: pItem?.potionId || qDef.requiredPotions[0],
                potionName: potionLabel,
                acceptedNpcId: leadNpcId,
                acceptedNpcIds: party,
                requestedPartySize: party.length,
                postedDay: prev.day,
                postedMinute: clockMinute,
                postedTimePhase: timePhase,
                acceptDay: schedule.acceptDay,
                acceptMinute: schedule.acceptMinute,
              },
            },
          },
        };
      });
      showToast([
        `Đã nhờ ${npcTitle('thao_chi', false)} niêm yết "${qDef.relicName}" (Dự kiến có đội nhận: ${schedule.etaLabel})!`,
        `-${totalCost} Vàng (gồm ${appeal.postingFeeGold}g phí bảng)`,
      ]);
    },
    [clockMinute, showToast, timePhase],
  );

  /** The player asked an adventurer in person: they take the job at once, no board posting or fee. */
  const handleDirectQuestRequest = useCallback(
    (questId: GuildQuestId, npcId: NpcId, potionUid: string | null): boolean => {
      const current = saveRef.current;
      if (!isDirectRequestStage(current.guildQuests?.[questId]?.stage)) return false;
      const deal = buildDirectRequestDeal(questId, npcId, current.npcHearts[npcId] || 0, current.gender, clockMinute);
      const potion = potionUid ? current.potions.find((p) => p.uid === potionUid) || null : null;
      if (potion && !deal.requiredPotions.includes(potion.potionId)) return false;
      const total = deal.gold + (potion ? 0 : deal.substituteGold);
      if (current.gold < total) {
        showToast(`Chưa đủ vàng: cần ${total} Vàng.`);
        return false;
      }
      const qDef = GUILD_QUEST_DEFS[questId];
      setSave((prev) => {
        if (prev.gold < total || !isDirectRequestStage(prev.guildQuests?.[questId]?.stage)) return prev;
        const dropPotion = potion?.uid;
        return {
          ...prev,
          gold: prev.gold - total,
          potions: dropPotion ? prev.potions.filter((p) => p.uid !== dropPotion) : prev.potions,
          placedPotions: dropPotion
            ? prev.placedPotions.filter((pp) => pp.potionUid !== dropPotion)
            : prev.placedPotions,
          shelfPotionIds: dropPotion
            ? prev.shelfPotionIds.map((id) => (id === dropPotion ? null : id))
            : prev.shelfPotionIds,
          guildQuests: {
            ...(prev.guildQuests || {}),
            [questId]: {
              ...(prev.guildQuests?.[questId] || {}),
              stage: 'accepted',
              contract: {
                goldBounty: deal.gold,
                postingFeeGold: 0,
                potionSubstituteGold: potion ? 0 : deal.substituteGold,
                potionUid: potion?.uid || '',
                potionId: potion?.potionId || qDef.requiredPotions[0],
                potionName: potion ? getPotionDisplay(potion).name : `Vàng bù thuốc (+${deal.substituteGold}g)`,
                acceptedNpcId: npcId,
                acceptedNpcIds: deal.party,
                requestedPartySize: deal.party.length,
                postedDay: prev.day,
                postedMinute: clockMinute,
                postedTimePhase: timePhase,
                acceptDay: prev.day,
                acceptMinute: clockMinute,
                direct: true,
              },
            },
          },
        };
      });
      soundEngine.playCoin();
      showToast([`${npcTitle(npcId)} đã nhận lời giúp. Ghé Hội để bàn manh mối rồi lên đường.`, `-${total} Vàng`]);
      return true;
    },
    [clockMinute, showToast, timePhase],
  );

  const handleCheckContractStatus = useCallback(
    (questId: GuildQuestId): { accepted: boolean; message: string } => {
      const current = saveRef.current;
      const qDef = GUILD_QUEST_DEFS[questId];
      const qState = current.guildQuests?.[questId];
      const contract = qState?.contract;
      const sayRec = (raw: string) => formatNpcDialogue(raw, current.gender, 'thao_chi');

      if (qState?.stage === 'accepted' && contract) {
        const partyIds =
          contract.acceptedNpcIds && contract.acceptedNpcIds.length > 0
            ? contract.acceptedNpcIds
            : [contract.acceptedNpcId || qDef.adventurerNpcId];
        return {
          accepted: true,
          message: sayRec(
            `${formatPartyNames(partyIds)} đã ký nhận ủy thác "${qDef.relicName}" rồi! {Ban} mau gặp đội để phổ biến manh mối và xuất phát nhé.`,
          ),
        };
      }

      if (qState?.stage !== 'posted' || !contract) {
        return {
          accepted: false,
          message: sayRec('Hiện chưa có tờ ủy thác nào đang treo trên bảng cho mục này đâu nhé.'),
        };
      }

      const partyIds: NpcId[] =
        contract.acceptedNpcIds && contract.acceptedNpcIds.length > 0
          ? contract.acceptedNpcIds
          : [contract.acceptedNpcId || qDef.adventurerNpcId];
      const partySize = contract.requestedPartySize || partyIds.length;
      const { recommendedGold } = getPartyGoldTargets(questId, partySize);
      const acceptedNow = isContractAcceptedBySchedule(contract, questId, current.day, clockMinute);

      if (acceptedNow) {
        setSave((prev) => {
          const existingQ = prev.guildQuests?.[questId];
          if (!existingQ || existingQ.stage !== 'posted') return prev;
          return {
            ...prev,
            guildQuests: {
              ...(prev.guildQuests || {}),
              [questId]: {
                ...existingQ,
                stage: 'accepted',
              },
            },
          };
        });
        setPendingGuildArrivals((prev) => (prev.includes(questId) ? prev : [...prev, questId]));
        const partyLabel = formatPartyNames(partyIds, true);
        showToast(`Tin vui từ ${npcTitle('thao_chi', false)}! ${partyLabel} đã ký nhận ủy thác "${qDef.relicName}"!`);
        return {
          accepted: true,
          message: sayRec(
            `Tin vui cho {ban} đây! ${partyLabel} vừa xem bảng và ký nhận ngay tờ ủy thác "${qDef.relicName}" rồi. Tổ đội đang chờ {ban} phổ biến manh mối để cùng lên đường!`,
          ),
        };
      }

      const etaText =
        typeof contract.acceptDay === 'number' && typeof contract.acceptMinute === 'number'
          ? contract.acceptDay <= current.day
            ? `hôm nay khoảng ${formatDayRelativeTime(contract.acceptMinute)}`
            : `Ngày ${contract.acceptDay} khoảng ${formatDayRelativeTime(contract.acceptMinute)}`
          : 'vài giờ tới';
      const partyLabel = formatPartyNames(partyIds);
      return {
        accepted: false,
        message: sayRec(
          `Tờ ủy thác (${contract.goldBounty} Vàng + ${contract.potionName}) vẫn đang treo trên bảng Hội. Nhóm ${partyLabel} cần chút thời gian gom đồ & xem xét (dự kiến có đội chốt ${etaText})${contract.goldBounty < recommendedGold ? `, hoặc {ban} có thể tăng thưởng lên ${recommendedGold} Vàng để đội thu xếp nhanh hơn` : ''}!`,
        ),
      };
    },
    [clockMinute, showToast],
  );

  const handleAcknowledgeGuildArrival = useCallback(
    (questId: GuildQuestId, openGuildModal = false) => {
      setPendingGuildArrivals((prev) => prev.filter((id) => id !== questId));
      if (openGuildModal) {
        soundEngine.playTalk();
        setModal({ type: 'guild', focusQuestId: questId, initialTab: 'mine' });
      }
    },
    [],
  );

  const handleBoostContractGold = useCallback(
    (questId: GuildQuestId, extraGold: number) => {
      if (extraGold <= 0) return;
      const current = saveRef.current;
      const qState = current.guildQuests?.[questId];
      if (!qState || qState.stage !== 'posted' || !qState.contract) return;
      if (current.gold < extraGold) {
        showToast('Chưa đủ Vàng để tăng thêm thù lao!');
        return;
      }
      const qDef = GUILD_QUEST_DEFS[questId];
      setSave((prev) => {
        const existingQ = prev.guildQuests?.[questId];
        if (!existingQ || existingQ.stage !== 'posted' || !existingQ.contract) return prev;
        if (prev.gold < extraGold) return prev;
        return {
          ...prev,
          gold: prev.gold - extraGold,
          guildQuests: {
            ...(prev.guildQuests || {}),
            [questId]: {
              ...existingQ,
              contract: {
                ...existingQ.contract,
                goldBounty: existingQ.contract.goldBounty + extraGold,
              },
            },
          },
        };
      });
      showToast(`Đã cộng thêm +${extraGold} Vàng vào thù lao ủy thác "${qDef.relicName}"!`);
    },
    [showToast],
  );

  const handleCompleteGuildExpedition = useCallback(
    (questId: GuildQuestId): [NpcId, number][] => {
      const qDef = GUILD_QUEST_DEFS[questId];
      const startContract = saveRef.current.guildQuests?.[questId]?.contract;
      const startParty: NpcId[] =
        startContract?.acceptedNpcIds && startContract.acceptedNpcIds.length > 0
          ? startContract.acceptedNpcIds
          : [startContract?.acceptedNpcId || qDef.adventurerNpcId];
      // Rolled once here so the guild panel can show exactly what each member got.
      const gains: [NpcId, number][] = startParty.map((mId) => [mId, affectionGain(mId, 3)]);
      setSave((prev) => {
        const existingQ = prev.guildQuests?.[questId];
        const nextHearts = { ...prev.npcHearts };
        for (const [mId, g] of gains) {
          nextHearts[mId] = clampAffection((nextHearts[mId] || 0) + g);
        }

        const nextHerbs = { ...prev.herbs };
        const nextChecks = { ...(prev.notebookChecks || {}) };
        if (qDef.kind === 'bounty' && qDef.rewardHerbs) {
          for (const rw of qDef.rewardHerbs) {
            nextHerbs[rw.herbId] = (nextHerbs[rw.herbId] || 0) + rw.amount;
            for (const k of Object.keys(nextChecks)) {
              if (k.endsWith(`:${rw.herbId}`) && nextChecks[k] === false) {
                delete nextChecks[k];
              }
            }
          }
        }

        const prevUnlocked = prev.unlockedRelics || [];
        const isRelic = qDef.kind === 'relic';
        const relicId = questId as RelicId;

        return {
          ...prev,
          reputation: prev.reputation + qDef.rewardReputation,
          herbs: nextHerbs,
          notebookChecks: nextChecks,
          npcHearts: nextHearts,
          unlockedRelics:
            isRelic && !prevUnlocked.includes(relicId)
              ? [...prevUnlocked, relicId]
              : prevUnlocked,
          ownedDecor: isRelic
            ? {
                ...prev.ownedDecor,
                [questId]: (prev.ownedDecor[questId] || 0) + 1,
              }
            : prev.ownedDecor,
          guildQuests: {
            ...(prev.guildQuests || {}),
            [questId]: {
              ...(existingQ || {}),
              stage: 'completed',
              completedDay: prev.day,
            },
          },
        };
      });
      showToast([
        qDef.kind === 'relic'
          ? `Thu hồi thành công ${qDef.relicName}! Đã cất vào kho đồ trang trí tiệm.`
          : `Hoàn thành ủy thác ${qDef.relicName}!`,
        qDef.kind !== 'relic' && `Nhận ${getQuestRewardSummaryText(qDef)}`,
        `+${qDef.rewardReputation} Danh tiếng`,
        formatHeartGains(gains),
      ]);
      return gains;
    },
    [showToast],
  );

  const handleResetBountyQuest = useCallback(
    (questId: GuildQuestId) => {
      const qDef = GUILD_QUEST_DEFS[questId];
      if (qDef.kind !== 'bounty') return;
      statusCheckCountsRef.current[questId] = 0;
      setSave((prev) => {
        const existingQ = prev.guildQuests?.[questId];
        return {
          ...prev,
          guildQuests: {
            ...(prev.guildQuests || {}),
            [questId]: {
              stage: 'encountered',
              discoveredScene: existingQ?.discoveredScene,
              discoveredDay: prev.day,
            },
          },
        };
      });
      showToast(`Đã mở lại tờ ủy thác "${qDef.relicName}" tại quầy lễ tân ${npcTitle('thao_chi', false)}!`);
    },
    [showToast],
  );

  const handleFulfillVillagePosting = useCallback(
    (postingId: string, potionUid: string) => {
      const posting = VILLAGE_GUILD_POSTINGS.find((p) => p.id === postingId);
      if (!posting || posting.kind !== 'potion_supply' || !posting.requiredPotionId) return;
      const current = saveRef.current;
      if (current.completedVillagePostings?.[postingId] === current.day) return;
      const potion = current.potions.find(
        (p) => p.uid === potionUid && p.potionId === posting.requiredPotionId,
      );
      if (!potion) return;

      const heartGain = postingHeartGain(posting, current.day); // the same number the board shows
      setSave((prev) => {
        if (prev.completedVillagePostings?.[postingId] === prev.day) return prev;
        if (!prev.potions.some((p) => p.uid === potionUid)) return prev;
        return {
          ...prev,
          gold: prev.gold + posting.rewardGold,
          reputation: prev.reputation + posting.rewardReputation,
          potions: prev.potions.filter((p) => p.uid !== potionUid),
          placedPotions: prev.placedPotions.filter((pp) => pp.potionUid !== potionUid),
          shelfPotionIds: prev.shelfPotionIds.map((id) => (id === potionUid ? null : id)),
          npcHearts: {
            ...prev.npcHearts,
            [posting.posterNpcId]:
              clampAffection((prev.npcHearts[posting.posterNpcId] || 0) + heartGain),
          },
          totalSold: prev.totalSold + 1,
          completedVillagePostings: {
            ...(prev.completedVillagePostings || {}),
            [postingId]: prev.day,
          },
        };
      });
      showToast([
        `Đã giao thuốc ủy thác cho ${npcTitle(posting.posterNpcId, false)} qua quầy ${npcTitle('thao_chi', false)}!`,
        `+${posting.rewardGold} Vàng`,
        `+${posting.rewardReputation} Uy tín`,
        heartGain > 0 && `${npcTitle(posting.posterNpcId)} +${heartGain}♥`,
      ]);
    },
    [showToast],
  );

  const navigateScene = useCallback(
    (nextScene: SceneId): boolean => {
      if (campNightRef.current && nextScene !== campNightRef.current.scene) {
        showToast('Bạn đang ngủ bên đống lửa trại. Sáng mai mới thu dọn đi tiếp được.');
        return false;
      }
      if (nextScene === 'plaza' || nextScene === 'guild') {
        // Allowed once every customer inside agreed to wait.
        const busy = getShopBusyReason(undefined, nextScene === 'plaza' ? 'supply' : 'other');
        if (busy) {
          showToast(busy);
          return false;
        }
      }
      soundEngine.playTalk();
      if (isDecoratingShop && nextScene !== 'shop') {
        setIsDecoratingShop(false);
      }
      if (isResting && nextScene !== 'shop') {
        setIsResting(false);
      }
      const waitingInShop = dailyShopVisitors.filter((id) => !departedNpcs.includes(id));

      if (nextScene === 'shop') {
        // Back from a supply run: face the customer who waited first.
        const waitedForSupplies = waitingInShop.find((id) => visitLogs[id]?.supplyWait === 'away');
        setActiveNpcId(waitedForSupplies || waitingInShop[0] || null);
      } else if (nextScene === 'plaza') {
        const availablePlaza = (Object.keys(NPCS) as NpcId[]).filter(
          (id) =>
            NPCS[id].homeScene !== 'guild' &&
            isNpcAvailableAtClock(id, clockMinute, { rarePresentNpcs }) &&
            !waitingInShop.includes(id) &&
            !departedOutdoorNpcs.includes(id),
        );
        // On a supply run (customers wait in the shop) face a vial / paper seller first.
        const plazaPick = (prev: NpcId | null) => {
          if (waitingInShop.length > 0) {
            if (prev && availablePlaza.includes(prev) && isSupplyVendor(prev)) return prev;
            return availablePlaza.find((id) => isSupplyVendor(id)) || null;
          }
          return prev && availablePlaza.includes(prev) ? prev : availablePlaza[0] || null;
        };
        setActiveNpcId(plazaPick);
      } else if (nextScene === 'guild') {
        const availableGuild = (Object.keys(NPCS) as NpcId[]).filter(
          (id) =>
            NPCS[id].homeScene === 'guild' &&
            isNpcAvailableAtClock(id, clockMinute, { rarePresentNpcs }) &&
            !waitingInShop.includes(id) &&
            !departedOutdoorNpcs.includes(id),
        );
        if (isNpcAvailableAtClock('thao_chi', clockMinute, { rarePresentNpcs })) {
          setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== 'thao_chi'));
          setActiveNpcId('thao_chi');
        } else {
          setActiveNpcId((prev) =>
            prev && availableGuild.includes(prev) ? prev : availableGuild[0] || null,
          );
        }
      }
      setScene(nextScene);
      setShopRoom('shop');
      if (nextScene !== 'shop' && nextScene !== 'plaza' && nextScene !== 'guild') {
        maybeTriggerOutdoorEncounter(nextScene as GatheringSceneId, false);
      }
      return true;
    },
    [
      clockMinute,
      dailyShopVisitors,
      departedNpcs,
      departedOutdoorNpcs,
      getShopBusyReason,
      isDecoratingShop,
      isResting,
      maybeTriggerOutdoorEncounter,
      rarePresentNpcs,
      showToast,
      visitLogs,
    ],
  );

  // ─── Qua đêm ngoài map ──────────────────────────────────────────────────
  // Bedtime on a map: the keeper talks it over and picks camping or the night walk home.
  // Village spots (orchard, harbor, plaza, guild) always walk home.
  useEffect(() => {
    if (gamePhase !== 'PLAYING' || playerRestState !== 'sleeping' || isResting) return;
    if (overnightNight?.day === save.day || overnightStage || activeNightEmergency) return;
    if (scene === 'shop') {
      setOvernightNight({ day: save.day, choice: 'home' });
      return;
    }
    if (modal.type !== 'none' || activeEncounter) return;
    setIsDecoratingShop(false);
    setIsNpcDirectoryOpen(false);
    setIsPanoramic(false);
    if (canCampAt(scene)) setOvernightStage({ kind: 'prompt', scene });
    else setOvernightStage({ kind: 'auto_home', scene });
  }, [
    activeEncounter,
    activeNightEmergency,
    gamePhase,
    isResting,
    modal.type,
    overnightNight,
    overnightStage,
    playerRestState,
    save.day,
    scene,
  ]);

  // Tonight's camp event (rolled when the camp was set up) happens at its hour.
  useEffect(() => {
    if (gamePhase !== 'PLAYING' || overnightStage || !campNight) return;
    if (!campNight.eventId || campNight.eventDone || campNight.day !== save.day) return;
    if (toDayRelativeMinute(clockMinute) < campNight.atDayMinute) return;
    soundEngine.playTalk();
    setModal({ type: 'none' });
    setOvernightStage({ kind: 'event', scene: campNight.scene, eventId: campNight.eventId, d100: campNight.d100 });
  }, [campNight, clockMinute, gamePhase, overnightStage, save.day]);

  const overnightScript: OvernightScript | null = useMemo(() => {
    if (!overnightStage) return null;
    const st = overnightStage;
    switch (st.kind) {
      case 'prompt':
        return {
          key: `prompt_${st.scene}`,
          title: 'Đã đến giờ ngủ',
          tone: 'night',
          lines: getBedtimePromptLines(st.scene, clockText),
          choices: [
            {
              id: 'camp',
              label: 'Cắm trại qua đêm',
              hint: 'Ngủ lại đây đến sáng. Đêm ngoài trời đôi khi có chuyện xảy ra.',
              icon: 'tent',
            },
            {
              id: 'home',
              label: 'Đi về tiệm trong đêm',
              hint: 'Về ngủ trên giường ở tiệm, sáng mai thức dậy ở nhà.',
              icon: 'home',
            },
          ],
        };
      case 'walk_home':
        return {
          key: `walk_${st.scene}`,
          title: 'Về tiệm trong đêm',
          tone: 'night',
          lines: getNightWalkHomeLines(st.scene),
          finishLabel: 'Đi ngủ',
        };
      case 'auto_home':
        return {
          key: `auto_${st.scene}`,
          title: 'Đã đến giờ ngủ',
          tone: 'night',
          lines: getAutoReturnLines(st.scene),
          finishLabel: 'Về tiệm ngủ',
        };
      case 'camp_setup':
        return {
          key: `camp_${st.scene}`,
          title: 'Cắm trại qua đêm',
          tone: 'night',
          lines: getCampSetupLines(st.scene),
          finishLabel: 'Đi ngủ',
        };
      case 'event': {
        const ev = getCampEvent(st.eventId);
        if (!ev) return null;
        return {
          key: `event_${ev.id}`,
          title: `Sự kiện đêm · ${ev.title}`,
          tone: ev.tone,
          d100: st.d100,
          lines: ev.intro,
          art: ev.art,
          choices: ev.choices.map((c) => ({ id: c.id, label: c.label })),
        };
      }
      case 'event_result': {
        const ev = getCampEvent(st.eventId);
        const choice = ev?.choices.find((c) => c.id === st.choiceId);
        if (!ev || !choice) return null;
        return {
          key: `result_${ev.id}_${choice.id}`,
          title: `Sự kiện đêm · ${ev.title}`,
          tone: ev.tone,
          d100: st.d100,
          lines: choice.outcome,
          art: ev.art,
          summary: st.summary,
          finishLabel: 'Ngủ tiếp',
        };
      }
      case 'morning':
        return {
          key: `morning_${st.scene}`,
          title: 'Trời sáng ở chỗ cắm trại',
          tone: 'morning',
          lines: getCampMorningLines(st.scene, { hadEvent: st.hadEvent, wakeMinute: st.wakeMinute }),
          finishLabel: 'Thu dọn trại',
        };
    }
    return null;
    // clockText only matters for the prompt's first line; keep it as it was when the prompt opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overnightStage]);

  const handleOvernightChoose = useCallback(
    (choiceId: string) => {
      const st = overnightStage;
      if (!st) return;
      soundEngine.playTalk();
      if (st.kind === 'prompt') {
        if (choiceId === 'camp') {
          const roll = rollCampNight(st.scene, bedtimeDayMinute);
          setOvernightNight({ day: save.day, choice: 'camp' });
          setCampNight({
            day: save.day,
            scene: st.scene,
            d100: roll.d100,
            eventId: roll.eventId,
            atDayMinute: roll.atDayMinute,
            eventDone: false,
          });
          setActiveEncounter(null);
          setOvernightStage({ kind: 'camp_setup', scene: st.scene });
        } else {
          setOvernightStage({ kind: 'walk_home', scene: st.scene });
        }
        return;
      }
      if (st.kind === 'event') {
        const ev = getCampEvent(st.eventId);
        const choice = ev?.choices.find((c) => c.id === choiceId);
        if (!ev || !choice) return;
        const cur = saveRef.current;
        const res = resolveCampEffect(choice.effect, st.scene, cur.herbs, cur.gold);
        const rewardToastLines: string[] = [];
        let hasHerbGain = false;
        for (const [id, d] of Object.entries(res.herbDelta) as [HerbId, number][]) {
          if (d > 0) {
            hasHerbGain = true;
            rewardToastLines.push(`+${d} ${HERBS[id].name}`);
          } else if (d < 0) {
            rewardToastLines.push(`${d} ${HERBS[id].name}`);
          }
        }
        if (res.gold !== 0) {
          rewardToastLines.push(`${res.gold > 0 ? '+' : ''}${res.gold} Vàng`);
        }
        if (res.reputation !== 0) {
          rewardToastLines.push(`${res.reputation > 0 ? '+' : ''}${res.reputation} Uy tín`);
        }
        setSave((prev) => {
          const herbs = { ...prev.herbs };
          const nextChecks = { ...(prev.notebookChecks || {}) };
          for (const [id, d] of Object.entries(res.herbDelta) as [HerbId, number][]) {
            herbs[id] = Math.max(0, (herbs[id] || 0) + d);
            if (d > 0) {
              for (const k of Object.keys(nextChecks)) {
                if (k.endsWith(`:${id}`) && nextChecks[k] === false) {
                  delete nextChecks[k];
                }
              }
            }
          }
          return {
            ...prev,
            herbs,
            notebookChecks: nextChecks,
            gold: Math.max(0, prev.gold + res.gold),
            reputation: Math.max(0, prev.reputation + res.reputation),
          };
        });
        setCampNight((prev) =>
          prev
            ? {
                ...prev,
                eventDone: true,
                wakeMinute: res.wakeMinute ? Math.max(prev.wakeMinute ?? 0, res.wakeMinute) : prev.wakeMinute,
              }
            : prev,
        );
        setOvernightStage({
          kind: 'event_result',
          scene: st.scene,
          eventId: st.eventId,
          d100: st.d100,
          choiceId,
          summary: res.summary,
          rewardToastLines,
          hasHerbGain,
        });
      }
    },
    [bedtimeDayMinute, overnightStage, save.day],
  );

  const handleOvernightFinish = useCallback(() => {
    const st = overnightStage;
    if (!st) return;
    if (st.kind === 'event_result' && st.hasHerbGain) {
      soundEngine.playForage();
    } else {
      soundEngine.playTalk();
    }
    if (st.kind === 'walk_home' || st.kind === 'auto_home') {
      setOvernightStage(null);
      setOvernightNight({ day: saveRef.current.day, choice: 'home' });
      const waitingInShop = dailyShopVisitors.filter((id) => !departedNpcs.includes(id));
      setActiveNpcId(waitingInShop[0] || null);
      setScene('shop');
      setShopRoom('shop');
      showToast('Bạn đã về tới tiệm và lên giường đi ngủ.');
      return;
    }
    if (st.kind === 'event_result') {
      setOvernightStage(null);
      if (st.rewardToastLines && st.rewardToastLines.length > 0) {
        showToast(st.rewardToastLines);
      }
      return;
    }
    if (st.kind === 'morning') {
      setOvernightStage(null);
      showToast(
        `Bạn đã thu dọn trại ở ${GATHERING_SCENES_META[st.scene].shortLabel}. Có thể hái tiếp hoặc về mở tiệm.`,
      );
      return;
    }
    setOvernightStage(null);
  }, [dailyShopVisitors, departedNpcs, overnightStage, showToast]);

  // Side rooms of the shop are part of the shop scene: entering one from outside goes to the shop first.
  const selectShopRoom = useCallback(
    (room: ShopRoomId) => {
      if (scene !== 'shop') navigateScene('shop');
      else soundEngine.playTalk();
      setShopRoom(room);
    },
    [scene, navigateScene],
  );

  const handleToggleDecorateShop = useCallback(() => {
    soundEngine.playTalk();
    setIsNpcDirectoryOpen(false);
    setIsPanoramic(false);
    if (scene !== 'shop') {
      setScene('shop');
      setIsDecoratingShop(true);
      return;
    }
    setIsDecoratingShop((prev) => {
      const next = !prev;
      if (!next) showToast('Đã lưu cách bài trí Tiệm Thuốc!');
      return next;
    });
  }, [scene, showToast]);

  const stageElement = (
    <VisualNovelStage
      day={save.day}
      scene={scene}
      timePhase={timePhase}
      playerGender={gamePhase === 'TITLE_MENU' ? selectedGender : save.gender}
      upgrades={save.upgrades}
      potions={save.potions}
      placedPotions={save.placedPotions}
      shopDecor={save.shopDecor}
      ownedDecor={save.ownedDecor}
      shopRoom={shopRoom}
      playerPlacement={save.playerPlacement}
      cauldronPlacement={save.cauldronPlacement}
      forageSpots={forageSpots}
      decorForageSpots={decorForageSpots}
      activeNpcId={activeNpcId}
      dailyShopVisitors={dailyShopVisitors}
      rarePresentNpcs={rarePresentNpcs}
      departedNpcs={departedNpcs}
      departedOutdoorNpcs={departedOutdoorNpcs}
      npcHearts={save.npcHearts}
      npcStoryIndex={save.npcStoryIndex}
      npcStoryDay={save.npcStoryDay || {}}
          npcRomance={save.npcRomance || {}}
          npcHeartScenes={save.npcHeartScenes || {}}
      npcOrders={visibleNpcOrders}
      doorNotes={doorNotes}
      onReadDoorNotes={handleReadDoorNotes}
      onMeetDoorNoteAuthor={handleMeetDoorNoteAuthor}
      isDecoratingShop={isDecoratingShop}
      isPanoramic={isPanoramic || gamePhase === 'TITLE_MENU'}
      hasLevitationRelic={hasLevitationRelic}
      guildQuests={save.guildQuests || {}}
      onToggleDecorateShop={(active) => {
        soundEngine.playTalk();
        setIsDecoratingShop(active);
        if (active) {
          setIsPanoramic(false);
          setIsNpcDirectoryOpen(false);
        }
        if (!active) showToast('Đã lưu cách bài trí Tiệm Thuốc!');
      }}
      onChangeShopDecor={handleChangeShopDecor}
      onChangePlacedPotions={handleChangePlacedPotions}
      onChangePlayerPlacement={handleChangePlayerPlacement}
      onChangeCauldronPlacement={handleChangeCauldronPlacement}
      onQuickSellPotion={handleQuickSellPotion}
      onGoToCarpenterShop={() => handleGoToNpcVendor('ba_tung')}
      onGoToVendorShop={handleGoToNpcVendor}
      onSelectScene={navigateScene}
      onSelectNpc={(npcId) => {
        soundEngine.playTalk();
        if (scene !== 'shop') {
          setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== npcId));
        }
        setActiveNpcId(npcId);
      }}
      shopClosed={isResting}
      onNpcLeaveScene={handleNpcLeaveScene}
      onNotify={showToast}
      visitLogs={visitLogs}
      onUpdateVisitLog={handleUpdateVisitLog}
      onVisitOutcome={handleVisitOutcome}
      promisedOrders={save.promisedOrders ?? {}}
      shelfPotionIds={save.shelfPotionIds}
      isBrewOpen={modal.type === 'alchemy'}
      farewellRequest={farewellRequest}
      onHarvestSpot={handleHarvestSpot}
      onHarvestDecorSpot={handleHarvestDecorSpot}
      onOpenForecast={() => {
        soundEngine.playTalk();
        setModal({ type: 'grimoire', tab: 'forecast' });
      }}
      onOpenNpcDirectory={() => {
        soundEngine.playTalk();
        setIsNpcDirectoryOpen(true);
      }}
      onOpenBrew={() => {
        soundEngine.playBubble();
        setModal({ type: 'alchemy' });
      }}
      onOpenNpcShopModal={(npcId, initialTab) => {
        soundEngine.playTalk();
        setModal({ type: 'npc', npcId, initialTab });
      }}
      reputation={save.reputation}
      onAdvanceStory={handleAdvanceStory}
      onOpenGuildHouse={(focusQuestId, initialTab) => {
        soundEngine.playTalk();
        setModal({ type: 'guild', focusQuestId, initialTab });
      }}
      onCheckContractStatus={handleCheckContractStatus}
      onDirectQuestRequest={handleDirectQuestRequest}
      isNightClosed={isNightClosed}
      clockMinute={clockMinute}
      isPlayerAsleep={isPlayerAsleep}
      campScene={campScene}
      playerRestState={playerRestState}
      returnedCommissions={(save.npcGatheringCommissions || []).filter(
        (c) => c.status === 'returned',
      )}
      onSettleCommissionReturn={handleSettleCommissionReturn}
      pendingGuildArrivals={pendingGuildArrivals}
      onAcknowledgeGuildArrival={handleAcknowledgeGuildArrival}
      activeNightEmergency={activeNightEmergency}
      onAdvanceEmergencyStory={handleAdvanceEmergencyStory}
      onSkipToEmergencyDelivery={handleSkipToEmergencyDelivery}
      onResolveEmergencyWithPotion={handleResolveEmergencyWithPotion}
      onResolveEmergencyFirstAid={handleResolveEmergencyFirstAid}
    />
  );

  return (
    <div
      className={
        gamePhase === 'TITLE_MENU'
          ? 'relative w-full h-dvh overflow-hidden bg-[#1b1713]'
          : 'flex flex-col w-full h-dvh overflow-hidden bg-[#1b1713]'
      }
    >
      {/* Unified Top Toolbar OUTSIDE Scene Background */}
      {gamePhase !== 'TITLE_MENU' && (
        <GameHUD
          day={save.day}
          timePhase={timePhase}
          clockText={clockText}
          isShopOpenNow={isShopOpenNow}
          hasNightEmergency={Boolean(activeNightEmergency)}
          scene={scene}
          sceneLabel={SCENE_LABELS[scene]}
          gold={save.gold}
          reputation={save.reputation}
          herbs={save.herbs}
          potions={save.potions}
          emptyVials={save.emptyVials}
          labelPaper={save.labelPaper}
          activeOrderCount={activeOrderCount}
          isNpcDirectoryOpen={isNpcDirectoryOpen}
          muted={muted}
          musicOn={musicOn}
          isPanoramic={isPanoramic}
          isDecoratingShop={isDecoratingShop}
          shopRoom={shopRoom}
          onSelectShopRoom={selectShopRoom}
          onSelectScene={navigateScene}
          onTogglePanoramic={() => setIsPanoramic((p) => !p)}
          onToggleNpcDirectory={() => {
            soundEngine.playTalk();
            setIsNpcDirectoryOpen((p) => !p);
          }}
          onToggleDecorateShop={handleToggleDecorateShop}
          onOpenBrew={() => {
            soundEngine.playBubble();
            setModal({ type: 'alchemy' });
          }}
          onOpenCounter={() => {
            soundEngine.playTalk();
            setModal({ type: 'counter' });
          }}
          onOpenGrimoire={(tab) => setModal({ type: 'grimoire', tab })}
          onRestMorning={handleRestMorning}
          onCycleTimePhase={handleCycleTimePhase}
          skipTimeLabel={
            nextClockMilestone.crossesNewDay
              ? `Sang ngày mới (−${DAILY_MEAL_COST + DAILY_GUARD_TAX} Vàng sinh hoạt phí)`
              : `Tua tới ${formatClockTime(nextClockMilestone.nextMinute)}`
          }
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onPause={() => setGamePhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
          isResting={isResting}
          onToggleResting={isResting ? handleReopenShop : handleStartResting}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
        />
      )}

      {/* Scene Container (Background + Visual Novel Stage + Side Drawers) */}
      {gamePhase === 'TITLE_MENU' ? (
        <>
          {stageElement}
          <TitleScreen
            hasSave={Boolean(existingSave)}
            savedDay={existingSave?.day || 1}
            savedGold={existingSave?.gold || 0}
            savedGender={existingSave?.gender}
            selectedGender={selectedGender}
            onSelectGender={handleSelectGender}
            onStartContinue={startContinue}
            onStartNew={startNew}
            onImportSave={handleImportSave}
          />
        </>
      ) : (
        <main
          onScroll={(e) => {
            if (e.currentTarget.scrollTop !== 0 || e.currentTarget.scrollLeft !== 0) {
              e.currentTarget.scrollTop = 0;
              e.currentTarget.scrollLeft = 0;
            }
          }}
          className="relative flex-1 min-h-0 overflow-hidden"
        >
          {stageElement}

          {/* Overnight away from the shop: bedtime choice, camp night events, morning at camp */}
          <AnimatePresence>
            {overnightScript && gamePhase === 'PLAYING' && (
              <OvernightDialogue
                script={overnightScript}
                onChoose={handleOvernightChoose}
                onFinish={handleOvernightFinish}
              />
            )}
          </AnimatePresence>

          {/* Non-blocking NPC Directory Drawer */}
          <AnimatePresence>

            {isNpcDirectoryOpen &&
              gamePhase === 'PLAYING' &&
              !isPanoramic &&
              modal.type === 'none' && (
                <NpcDirectoryPanel
                  activeNpcId={activeNpcId}
                  clockMinute={clockMinute}
                  isPlayerAsleep={isPlayerAsleep}
                  dailyShopVisitors={isShopOpenNow ? dailyShopVisitors : []}
                  rarePresentNpcs={rarePresentNpcs}
                  departedNpcs={departedNpcs}
                  npcHearts={save.npcHearts}
                  npcRomance={save.npcRomance || {}}
                  npcOrders={visibleNpcOrders}
                  doorNoteNpcIds={readDoorNoteNpcIds}
                  reputation={save.reputation}
                  isSupplyRunAllowed={isSupplyRunAllowed}
                  onMeetNpc={(npcId, loc) => {
                    const busy = getShopBusyReason(npcId, isSupplyVendor(npcId) ? 'supply' : 'other');
                    if (busy) {
                      showToast(busy);
                      return;
                    }
                    if (isDecoratingShop) setIsDecoratingShop(false);
                    const isWaitingInShop =
                      isShopOpenNow &&
                      dailyShopVisitors.includes(npcId) &&
                      !departedNpcs.includes(npcId);
                    const targetLoc = isWaitingInShop ? 'shop' : loc;
                    if (targetLoc !== 'shop') {
                      setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== npcId));
                    }
                    setScene(targetLoc);
                    setActiveNpcId(npcId);
                  }}
                  onOpenNpcShop={(npcId, initialTab) => {
                    // Vials and label paper are bought face to face: the keeper walks to the seller.
                    if (initialTab === 'shop' && isSupplyVendor(npcId) && !isNpcWithKeeperNow(npcId)) {
                      handleGoToNpcVendor(npcId);
                      return;
                    }
                    const busy = getShopBusyReason(npcId);
                    if (busy) {
                      showToast(busy);
                      return;
                    }
                    if (isDecoratingShop) setIsDecoratingShop(false);
                    const isWaitingInShop =
                      isShopOpenNow &&
                      dailyShopVisitors.includes(npcId) &&
                      !departedNpcs.includes(npcId);
                    if (isWaitingInShop && scene !== 'shop') {
                      setScene('shop');
                    }
                    setActiveNpcId(npcId);
                    setModal({ type: 'npc', npcId, initialTab });
                  }}
                  onClose={() => setIsNpcDirectoryOpen(false)}
                />
              )}
          </AnimatePresence>
        </main>
      )}

      {/* Alchemy Modal */}
      {modal.type === 'alchemy' && (
        <AlchemyModal
          herbs={save.herbs}
          emptyVials={save.emptyVials}
          emptyVialsByType={save.emptyVialsByType}
          labelPaper={save.labelPaper}
          discoveredPotions={ALL_RECIPE_IDS}
          upgrades={save.upgrades}
          hasHatCauldron={hasHatCauldron}
          onClose={() => setModal({ type: 'none' })}
          onGoToNpcVendor={handleGoToNpcVendor}
          onBrewComplete={handleBrewComplete}
          isSidePanelOpen={brewNotebookOpen}
          onToggleSidePanel={() => setBrewNotebookOpen((v) => !v)}
          sidePanel={
            <AnimatePresence>
              {brewNotebookOpen && (
                <HerbalistNotebookPanel
                  docked
                  herbs={save.herbs}
                  potions={save.potions}
                  emptyVials={save.emptyVials}
                  labelPaper={save.labelPaper}
                  dailyShopVisitors={dailyShopVisitors}
                  departedNpcs={departedNpcs}
                  isShopOpenNow={isShopOpenNow}
                  npcOrders={visibleNpcOrders}
                  doorNoteNpcIds={readDoorNoteNpcIds}
                  activeNightEmergency={activeNightEmergency}
                  notebookChecks={save.notebookChecks || {}}
                  onToggleCheck={handleToggleNotebookCheck}
                  onGoToScene={(nextScene) => {
                    if (!navigateScene(nextScene)) return;
                    setModal({ type: 'none' });
                  }}
                  onGoToNpcVendor={(npcId) => {
                    handleGoToNpcVendor(npcId);
                  }}
                  onGoToNpcCustomer={(npcId, loc) => {
                    const busy = getShopBusyReason(npcId);
                    if (busy) {
                      showToast(busy);
                      return;
                    }
                    setModal({ type: 'none' });
                    if (isDecoratingShop) setIsDecoratingShop(false);
                    setScene(loc);
                    setActiveNpcId(npcId);
                  }}
                  onGoToNightEmergency={() => {
                    setModal({ type: 'none' });
                    if (isDecoratingShop) setIsDecoratingShop(false);
                    setScene('shop');
                    setActiveNightEmergency((prev) =>
                      prev ? { ...prev, storyCompleted: true } : null,
                    );
                  }}
                  onClose={() => setBrewNotebookOpen(false)}
                />
              )}
            </AnimatePresence>
          }
        />
      )}

      {/* NPC Dialogue or Shop Counter Modal */}
      {(modal.type === 'npc' || modal.type === 'counter') && (
        <DialogueShopModal
          mode={modal.type}
          npcId={modal.type === 'npc' ? modal.npcId : undefined}
          initialNpcTab={modal.type === 'npc' ? modal.initialTab : undefined}
          initialGatherHerbId={modal.type === 'npc' ? modal.initialHerbId : undefined}
          day={save.day}
          clockMinute={clockMinute}
          scene={scene}
          timePhase={timePhase}
          playerGender={save.gender}
          gold={save.gold}
          reputation={save.reputation}
          herbs={save.herbs}
          emptyVials={save.emptyVials}
          emptyVialsByType={save.emptyVialsByType}
          labelPaper={save.labelPaper}
          ownedDecor={save.ownedDecor}
          potions={save.potions}
          shelfPotionIds={save.shelfPotionIds}
          upgrades={save.upgrades}
          npcHearts={save.npcHearts}
          npcStoryIndex={save.npcStoryIndex}
          npcStoryDay={save.npcStoryDay || {}}
          npcRomance={save.npcRomance || {}}
          npcHeartScenes={save.npcHeartScenes || {}}
          npcActiveOrders={visibleNpcOrders}
          npcGatheringCommissions={save.npcGatheringCommissions || []}
          isShippingDelivery={
            modal.type === 'npc' && modal.npcId
              ? !(
                  scene === 'shop' &&
                  isShopOpenNow &&
                  dailyShopVisitors.includes(modal.npcId) &&
                  !departedNpcs.includes(modal.npcId)
                )
              : false
          }
          isShippingWaived={
            modal.type === 'npc' && modal.npcId
              ? Boolean(
                  save.promisedOrders?.[modal.npcId] ||
                    doorNotes.some((n) => n.npcId === modal.npcId && n.read && !n.fulfilled) ||
                    visitLogs[modal.npcId]?.leftAfter === 'A' ||
                    visitLogs[modal.npcId]?.leftAfter === 'B' ||
                    visitLogs[modal.npcId]?.leftAfter === 'C' ||
                    visitLogs[modal.npcId]?.leftAfter === 'E' ||
                    visitLogs[modal.npcId]?.closedWhileSupplyWait,
                )
              : false
          }
          onClose={() => setModal({ type: 'none' })}
          onSellPotionToNpc={handleSellPotionToNpc}
          onBuyNpcGood={handleBuyNpcGood}
          onBuyDecor={handleBuyDecor}
          onCreateNpcCommission={handleCreateNpcCommission}
          onAdvanceStory={handleAdvanceStory}
          onNpcLeaveScene={handleNpcLeaveScene}
          onNotify={showToast}
          onRewardHeart={handleRewardHeart}
          onOpenBrew={() => {
            soundEngine.playBubble();
            setModal({ type: 'alchemy' });
          }}
          isSellerHere={modal.type === 'npc' && modal.npcId ? isNpcWithKeeperNow(modal.npcId) : true}
          onGoToSeller={handleGoToNpcVendor}
          canAskSupplyWait={
            modal.type === 'npc' && modal.npcId
              ? scene === 'shop' &&
                isShopOpenNow &&
                !isResting &&
                dailyShopVisitors.includes(modal.npcId) &&
                !departedNpcs.includes(modal.npcId)
              : false
          }
          onSupplyWait={(npcId) => handleUpdateVisitLog(npcId, { supplyWait: 'told', waitingBrew: false })}
          onWaitBrew={(npcId) => handleUpdateVisitLog(npcId, { waitingBrew: true })}
          onFarewell={handleModalFarewell}
          visitLog={modal.type === 'npc' && modal.npcId ? visitLogs[modal.npcId] : undefined}
          onUpdateVisitLog={handleUpdateVisitLog}
          onUpdateShelf={handleUpdateShelf}
          onQuickSellFromShelf={handleQuickSellFromShelf}
        />
      )}

      {/* Grimoire & Shop Upgrades Modal */}
      {modal.type === 'grimoire' && (
        <GrimoireModal
          initialTab={modal.tab}
          day={save.day}
          timePhase={timePhase}
          playerGender={save.gender}
          gold={save.gold}
          reputation={save.reputation}
          herbs={save.herbs}
          discoveredPotions={ALL_RECIPE_IDS}
          upgrades={save.upgrades}
          ownedDecor={save.ownedDecor}
          unlockedRelics={save.unlockedRelics}
          guildQuests={save.guildQuests}
          onBuyUpgrade={handleBuyUpgrade}
          onGoToNpcVendor={handleGoToNpcVendor}
          onOpenNpcGather={handleOpenNpcGather}
          onOpenGuildHouse={(focusQuestId) => {
            soundEngine.playTalk();
            setModal({ type: 'guild', focusQuestId });
          }}
          onGoToScene={(nextScene) => {
            navigateScene(nextScene);
          }}
          onClose={() => setModal({ type: 'none' })}
        />
      )}

      {/* Guild House Modal */}
      {modal.type === 'guild' && (
        <GuildHouseModal
          initialQuestId={modal.focusQuestId}
          initialTab={modal.initialTab}
          day={save.day}
          completedVillagePostings={save.completedVillagePostings || {}}
          playerGender={save.gender}
          gold={save.gold}
          potions={save.potions}
          guildQuests={save.guildQuests || {}}
          unlockedRelics={save.unlockedRelics || []}
          onClose={() => setModal({ type: 'none' })}
          onGoToScene={(nextScene) => {
            setModal({ type: 'none' });
            navigateScene(nextScene);
          }}
          onOpenBrew={() => {
            soundEngine.playBubble();
            setModal({ type: 'alchemy' });
          }}
          onPostContract={handlePostGuildContract}
          onCheckContractStatus={handleCheckContractStatus}
          onBoostContractGold={handleBoostContractGold}
          onCompleteExpedition={handleCompleteGuildExpedition}
          onResetBountyQuest={handleResetBountyQuest}
          onFulfillVillagePosting={handleFulfillVillagePosting}
          onGoToShopDecorate={() => {
            setIsNpcDirectoryOpen(false);
            setIsPanoramic(false);
            setScene('shop');
            setIsDecoratingShop(true);
          }}
        />
      )}

      {/* Outdoor Surprise Encounter Modal */}
      <AnimatePresence>
        {activeEncounter && gamePhase === 'PLAYING' && modal.type === 'none' && (
          <EncounterModal
            encounter={activeEncounter}
            onDetour={() => {
              const msg =
                activeEncounter.kind === 'relic'
                  ? 'Bạn tạm đi đường vòng an toàn. Manh mối về báu vật đã được ghi nhớ để về Hội treo nhiệm vụ!'
                  : activeEncounter.event.detourNote;
              setActiveEncounter(null);
              showToast(msg);
            }}
            onReturnToVillage={(suggestedNpcId) => {
              const busy = getShopBusyReason(suggestedNpcId);
              if (busy) {
                setActiveEncounter(null);
                showToast(`${busy} Manh mối đã được ghi nhớ.`);
                return;
              }
              const away = getNpcAwayReason(suggestedNpcId);
              if (away) {
                setActiveEncounter(null);
                showToast(`${away} Manh mối đã được ghi nhớ, lúc khác hãy tìm lại.`);
                return;
              }
              const isWaitingInShop =
                dailyShopVisitors.includes(suggestedNpcId) && !departedNpcs.includes(suggestedNpcId);
              const targetLoc: SceneId = isWaitingInShop
                ? 'shop'
                : NPCS[suggestedNpcId]?.homeScene === 'guild'
                  ? 'guild'
                  : 'plaza';
              setActiveEncounter(null);
              setIsDecoratingShop(false);
              if (targetLoc !== 'shop') {
                setDepartedOutdoorNpcs((prev) => prev.filter((id) => id !== suggestedNpcId));
              }
              setScene(targetLoc);
              setActiveNpcId(suggestedNpcId);
              showToast(
                targetLoc === 'guild'
                  ? `Đã về Hội Mạo Hiểm Giả. Bấm "Nhờ Giúp" để nhờ ${npcTitle(suggestedNpcId, false)}.`
                  : targetLoc === 'shop'
                    ? `Đã về Tiệm Thuốc. ${npcTitle(suggestedNpcId, false)} đang chờ ở quầy, bấm "Nhờ Giúp".`
                    : `Đã về Quảng Trường. Bấm "Nhờ Giúp" để nhờ ${npcTitle(suggestedNpcId, false)}.`,
              );
            }}
            onGoToGuildHouse={(focusQuestId) => {
              const busy = getShopBusyReason();
              if (busy) {
                setActiveEncounter(null);
                showToast(`${busy} Manh mối đã được ghi nhớ.`);
                return;
              }
              setActiveEncounter(null);
              setIsDecoratingShop(false);
              setScene('guild');
              setActiveNpcId('thao_chi');
              setModal({ type: 'guild', focusQuestId });
            }}
          />
        )}
      </AnimatePresence>

      {/* Pause Modal */}
      <AnimatePresence>
        {gamePhase === 'PAUSED' && modal.type === 'none' && (
          <DialogBackdrop
            label="Tạm dừng"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-sm rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] p-6 text-center text-[#2c221a] shadow-2xl"
            >
              <h2 className="font-display text-2xl font-bold">Tạm Nghỉ Bên Tách Trà</h2>
              <p className="mt-2 text-xs text-[#6d5a47] leading-relaxed">
                Tiến trình cửa hàng và công thức của bạn được lưu tự động.
              </p>
              <div className="mt-4 rounded-xl bg-[#f3ead8] p-3 text-xs text-[#47382b] space-y-1 tabular-nums">
                <div>Ngày hiện tại: {save.day} · {save.gold} Vàng</div>
                <div>Đã pha: {save.totalBrewed} lọ · Đã bán: {save.totalSold} lọ</div>
              </div>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  onClick={() => setGamePhase('PLAYING')}
                  className="w-full rounded-xl bg-[#5d4677] py-2.5 text-sm font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                >
                  Tiếp Tục Chơi
                </button>
                <button
                  onClick={() => setGamePhase('TITLE_MENU')}
                  className="w-full rounded-xl border border-[#bfa98a] bg-white py-2.5 text-sm font-semibold text-[#47382b] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                >
                  Về Màn Hình Chính
                </button>
                {insideEtarbox && (
                  <button
                    onClick={goToEtarbox}
                    className="w-full rounded-xl border border-[#bfa98a] bg-white py-2.5 text-sm font-semibold text-[#47382b] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                  >
                    Về Etarbox
                  </button>
                )}
              </div>
            </motion.div>
          </DialogBackdrop>
        )}
      </AnimatePresence>

      {/* Notice list above scenes & modals: centred, faded rows like the cauldron's used-up list.
          Each row fades on its own; swipe a row in any direction to dismiss it. */}
      {gamePhase !== 'TITLE_MENU' && (
        <div
          className={`pointer-events-none fixed ${
            isWindowOpen || gamePhase === 'PAUSED'
              ? 'top-1'
              : isPanoramic
                ? 'top-3'
                : 'top-[calc(var(--hud-h,3rem)+0.5rem)]'
          } left-1/2 -translate-x-1/2 z-[60] flex w-max max-w-[92vw] flex-col items-center gap-1`}
        >
          <AnimatePresence initial={false}>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                layout
                drag
                dragSnapToOrigin
                dragElastic={0.85}
                dragMomentum={false}
                onDragStart={() => clearToastTimer(t.id)}
                onDragEnd={(_event, info) => {
                  const dist = Math.hypot(info.offset.x, info.offset.y);
                  const speed = Math.hypot(info.velocity.x, info.velocity.y);
                  if (dist >= 40 || speed >= 260) {
                    const angle = Math.atan2(
                      info.offset.y || info.velocity.y,
                      info.offset.x || info.velocity.x,
                    );
                    dismissToast(t.id, {
                      x: Math.round(Math.cos(angle) * 160),
                      y: Math.round(Math.sin(angle) * 100),
                    });
                  } else {
                    scheduleToastDismiss(t.id, 4200);
                  }
                }}
                onMouseEnter={() => clearToastTimer(t.id)}
                onMouseLeave={() => scheduleToastDismiss(t.id, 3600)}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 0.78, y: 0, scale: 1 }}
                whileHover={{ opacity: 0.95 }}
                exit={{ opacity: 0, x: t.exit.x, y: t.exit.y, scale: 0.96 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                title="Kéo trượt trái, phải, lên hoặc xuống để đóng thông báo"
                className={`${
                  // Over a window, panel or open menu the rows let taps through, so they never block its buttons.
                  isWindowOpen || isNpcDirectoryOpen || gamePhase === 'PAUSED'
                    ? ''
                    : 'pointer-events-auto [body:has(header_[aria-expanded=true])_&]:pointer-events-none'
                } touch-none select-none cursor-grab active:cursor-grabbing rounded-lg border border-[#7c5c3c]/50 bg-[#2c221a]/80 px-2.5 py-1 text-[12px] sm:text-xs font-semibold text-[#fdf8f0] shadow-sm backdrop-blur-[2px] text-center max-w-[92vw] sm:max-w-[34rem]`}
              >
                {t.text}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
