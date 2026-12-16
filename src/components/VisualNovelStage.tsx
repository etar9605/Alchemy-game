import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Flame,
  Heart,
  Lock,
  LogOut,
  Mail,
  MailOpen,
  MessageCircle,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Store,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { AffectionBadge } from './AffectionBadge';
import { DoorNotesModal } from './DoorNotesModal';
import type { DoorNote } from '../game/shopTraffic';
import {
  emergencyHeartGain,
  emergencySecondaryGain,
  getNextNpcStory,
  getRomancePartner,
  storyListenGain,
  type HeartSceneKind,
  type RomanceState,
  type StoryResult,
} from '../game/affection';
import { HEART_SCENES } from '../game/heartScenes';
import {
  BREW_BACK_GIVE_UP,
  BREW_BACK_NOT_YET,
  BREW_BACK_READY,
  GATHER_WHILE_WAITING_LINE,
  MC_CORRECT_LINE,
  MC_CORRECT_SUSPECT_LINE,
  MC_DENY_LINE,
  MC_FAREWELL_LINES,
  MC_KEEP_LINE,
  MC_SEE_OFF_LINE,
  MC_SUPPLY_WAIT_LINE,
  NO_ORDER_SILENT_FAREWELL,
  NUDGE_AFTER_TURNS,
  NUDGE_LINE,
  PATIENCE_OUT_LINES,
  PROMISE_ARRIVAL,
  WAIT_BREW_LINE,
  WRONG_KIND_FAREWELL,
  caughtReply,
  clueForewarning,
  clueLine,
  emptyVisitLog,
  findLieClue,
  getVisitTone,
  patienceLimit,
  resolveFarewell,
  supplyBackLine,
  supplyLateness,
  supplyWaitReply,
  supplyWaitedMinutes,
  type CaughtResponse,
  type FarewellChoice,
  type LieClue,
  type PromisedOrder,
  type ShopVisitLog,
} from '../game/shopVisit';
import {
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  GuildQuestId,
  GuildQuestState,
  HERBS,
  HerbId,
  NPCS,
  npcTitle,
  NpcGatheringCommission,
  NpcId,
  POTIONS,
  PlacedShopItem,
  PlacedShopPotion,
  PlayerGender,
  PotionItem,
  SHOP_DECOR_CATALOG,
  SceneId,
  ShopRoomId,
  ShopEntityPlacement,
  TimePhase,
  UpgradeId,
  formatNpcDialogue,
  getIngredientAcquisition,
  getPotionDisplay,
  isBedDecorId,
} from '../types/game';
import { MIN_COMMISSION_REPUTATION } from '../game/npcCommissions';
import {
  GUILD_QUEST_DEFS,
  GUILD_QUEST_ORDER,
  buildAdventurerArrivalDialogue,
  formatPartyNames,
} from '../game/guildQuests';
import { buildDirectRequestDeal, getDirectRequestQuests } from '../game/guildDirectRequest';
import {
  ActiveNightEmergency,
  NIGHT_EMERGENCY_DEFS,
} from '../game/nightEmergencies';
import {
  getNpcScheduleStatus,
  getSchedulePeriod,
  isNpcAvailableAtClock,
} from '../game/npcSchedules';
import { PlayerRestState, SHOP_OPEN_MINUTE } from '../game/timeSystem';
import {
  ConversationTopic,
  getContextualTimeRemark,
  getScriptedTopicReply,
} from '../game/npcDialogueHelper';
import { SceneBackdrop2D } from './SceneBackdrop2D';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { ShopRoomDecorator, decorImgFor } from './ShopRoomDecorator';
import { queueIdlePreload } from '../game/imagePreload';
import { ShopAmbientEffects } from './ShopAmbientEffects';
import { soundEngine } from '../game/audio';

export interface ForageSpot {
  id: string;
  scene: GatheringSceneId;
  herbId: HerbId;
  xPercent: number;
  yPercent: number;
  available: boolean;
}

export interface DecorForageSpot {
  id: string;
  scene: GatheringSceneId;
  decorId: string;
  xPercent: number;
  yPercent: number;
  available: boolean;
}

const COLLECTIBLE_DECOR_MAP = Object.fromEntries(
  SHOP_DECOR_CATALOG.map((d) => [d.id, d]),
);

const CharacterAuraPortrait: React.FC<{
  src: string;
  alt: string;
  heightClass: string;
  className?: string;
  heightPx?: number;
  grounded?: boolean;
  breathing?: boolean;
  dimmed?: boolean;
}> = ({
  src,
  alt,
  heightClass,
  heightPx,
  grounded = true,
  className = '',
  breathing = true,
  dimmed = false,
}) => (
  <div
    className={`relative inline-flex items-end justify-center transition-all duration-300 ${
      dimmed ? 'opacity-70 scale-[0.96]' : 'opacity-100 scale-100'
    } ${className}`}
  >
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-1.5 -top-1 bottom-0 rounded-full blur-md"
      style={{
        background:
          'radial-gradient(ellipse 62% 72% at 50% 54%, rgba(235, 238, 242, 0.34) 0%, rgba(220, 224, 230, 0.14) 55%, rgba(220, 224, 230, 0) 80%)',
      }}
    />
    {/* Soft ground shadow keeps the figure planted when lifted above the dialogue box */}
    {grounded && (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-[70%] h-4 rounded-[50%] blur-[3px]"
      style={{ background: 'radial-gradient(ellipse at center, rgba(40,28,18,0.38) 0%, rgba(40,28,18,0) 70%)' }}
    />
    )}
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`relative ${heightClass} w-auto max-w-none object-contain transition-transform duration-500 ${
        breathing ? 'animate-soft-breath' : ''
      }`}
      style={{
        height: heightPx ? `${heightPx}px` : undefined,
        filter:
          'drop-shadow(0 0 6px rgba(232, 236, 240, 0.42)) drop-shadow(0 0 2px rgba(205, 212, 220, 0.32))',
      }}
      draggable={false}
    />
  </div>
);

/**
 * How tall each NPC sprite is drawn next to the teenage player (1 = the player's height),
 * set by the character's age: children small, grown-ups taller. The numbers also even out
 * the empty margin some sprite files have above the head.
 */
const NPC_SPRITE_HEIGHT: Record<string, number> = {
  npc_aria: 1.05,
  npc_ba_may: 0.912,
  npc_bram: 1.172,
  npc_carpenter: 1.131,
  npc_farmer: 1.132,
  npc_florist: 1.027,
  npc_gorm: 1.195,
  npc_guard_captain: 1.164,
  npc_harvester: 1.094,
  npc_herbalist_elder: 1.044,
  npc_hunter: 1.143,
  npc_lyra: 1.05,
  npc_na: 0.676,
  npc_ranger: 1.114,
  npc_rowan: 1.095,
  npc_shepherdess: 0.972,
  npc_swordswoman: 1.074,
  npc_tailor: 1.037,
  npc_ti: 0.718,
  npc_young_knight: 1.013,
  npc_guild_receptionist: 1.045,
  npc_elf_archer: 1.08,
  npc_axe_warrior: 1.16,
  npc_rogue_twinblade: 1.04,
  npc_young_mage: 1.06,
  npc_ayinviel: 1.03,
  npc_illiasviel: 1.08,
  npc_travel_merchant: 1.12,
  npc_dwarf_adventurer: 0.84,
};
// Width / height of each NPC sprite file, so the portrait gets enough room beside the box.
const NPC_SPRITE_ASPECT: Record<string, number> = {
  npc_aria: 0.525,
  npc_ba_may: 0.488,
  npc_bram: 0.48,
  npc_carpenter: 0.41,
  npc_farmer: 0.553,
  npc_florist: 0.518,
  npc_gorm: 0.521,
  npc_guard_captain: 0.62,
  npc_harvester: 0.618,
  npc_herbalist_elder: 0.481,
  npc_hunter: 0.531,
  npc_lyra: 0.558,
  npc_na: 0.459,
  npc_ranger: 0.538,
  npc_rowan: 0.576,
  npc_shepherdess: 0.645,
  npc_swordswoman: 0.677,
  npc_tailor: 0.414,
  npc_ti: 0.496,
  npc_young_knight: 0.616,
  npc_guild_receptionist: 0.431,
  npc_elf_archer: 0.633,
  npc_axe_warrior: 0.645,
  npc_rogue_twinblade: 0.523,
  npc_young_mage: 0.473,
  npc_ayinviel: 0.543,
  npc_illiasviel: 0.422,
  npc_travel_merchant: 0.601,
  npc_dwarf_adventurer: 0.612,
};
const spriteKey = (src?: string) => src?.split('/').pop()?.replace(/\.\w+$/, '') ?? '';
const npcHeightFactor = (src?: string) => (src ? NPC_SPRITE_HEIGHT[spriteKey(src)] ?? 1.08 : 1);
const npcAspect = (src?: string) => (src ? NPC_SPRITE_ASPECT[spriteKey(src)] ?? 0.65 : 0);
const PLAYER_SPRITE_ASPECT = 0.47;
// Walking art used on the gathering maps (one per gender and facing).
const GATHER_SPRITE_ASPECT = 0.6;
const gatherSprite = (gender: PlayerGender, faceRight: boolean) =>
  `/assets/sprites/player_${gender}_gather_${faceRight ? 'right' : 'left'}.webp`;
// Sitting by the campfire when the keeper camps overnight on a gathering map.
const campSprite = (gender: PlayerGender) => `/assets/sprites/player_${gender}_camp.webp`;

interface VisualNovelStageProps {
  day: number;
  scene: SceneId;
  timePhase: TimePhase;
  playerGender: PlayerGender;
  upgrades: UpgradeId[];
  potions: PotionItem[];
  placedPotions: PlacedShopPotion[];
  shopDecor: PlacedShopItem[];
  ownedDecor: Record<string, number>;
  /** Which room of the shop is shown while scene is 'shop'. */
  shopRoom?: ShopRoomId;
  playerPlacement: ShopEntityPlacement;
  cauldronPlacement: ShopEntityPlacement;
  forageSpots: ForageSpot[];
  decorForageSpots?: DecorForageSpot[];
  activeNpcId: NpcId | null;
  dailyShopVisitors: NpcId[];
  rarePresentNpcs?: NpcId[];
  departedNpcs: NpcId[];
  departedOutdoorNpcs: NpcId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  npcStoryDay: Partial<Record<NpcId, number>>;
  npcRomance: Partial<Record<NpcId, RomanceState>>;
  npcHeartScenes: Partial<Record<NpcId, HeartSceneKind[]>>;
  npcOrders: Record<NpcId, number | null>;
  doorNotes?: DoorNote[];
  onReadDoorNotes?: () => void;
  onMeetDoorNoteAuthor?: (npcId: NpcId, location: 'plaza' | 'guild') => void;
  isDecoratingShop: boolean;
  isPanoramic: boolean;
  hasLevitationRelic?: boolean;
  guildQuests?: Partial<Record<GuildQuestId, GuildQuestState>>;
  onToggleDecorateShop: (active: boolean) => void;
  onChangeShopDecor: (next: PlacedShopItem[]) => void;
  onChangePlacedPotions: (next: PlacedShopPotion[]) => void;
  onChangePlayerPlacement: (next: ShopEntityPlacement) => void;
  onChangeCauldronPlacement: (next: ShopEntityPlacement) => void;
  onQuickSellPotion: (potionUid: string) => void;
  onGoToCarpenterShop: () => void;
  onGoToVendorShop?: (npcId: NpcId) => void;
  onSelectScene: (scene: SceneId) => void;
  onSelectNpc: (npcId: NpcId) => void;
  shopClosed?: boolean;
  onNpcLeaveScene: (npcId: NpcId, leaveScene: SceneId, toastNote?: string) => void;
  /** A short line in the notice list; a row with the same key is replaced in place. */
  onNotify: (msg: string, key?: string) => void;
  visitLogs: Partial<Record<NpcId, ShopVisitLog>>;
  onUpdateVisitLog: (npcId: NpcId, patch: Partial<ShopVisitLog>) => void;
  onVisitOutcome: (
    npcId: NpcId,
    outcome: { affectionDelta: number; promise: 'create' | 'clear' | 'keep'; clearOrder: boolean; log: Partial<ShopVisitLog> },
  ) => void;
  promisedOrders: Partial<Record<NpcId, PromisedOrder>>;
  shelfPotionIds: (string | null)[];
  isBrewOpen: boolean;
  farewellRequest: { npcId: NpcId; choice: FarewellChoice; seq: number } | null;
  onHarvestSpot: (spotId: string) => void;
  onHarvestDecorSpot?: (spotId: string) => void;
  onOpenForecast: () => void;
  onOpenNpcDirectory: () => void;
  onOpenBrew: () => void;
  onOpenNpcShopModal: (npcId: NpcId, initialTab?: 'order' | 'shop' | 'story' | 'gather') => void;
  reputation?: number;
  onAdvanceStory: (npcId: NpcId, result?: StoryResult) => void;
  onOpenGuildHouse?: (focusQuestId?: GuildQuestId, initialTab?: 'mine' | 'village') => void;
  onCheckContractStatus?: (questId: GuildQuestId) => { accepted: boolean; message: string };
  onDirectQuestRequest?: (questId: GuildQuestId, npcId: NpcId, potionUid: string | null) => boolean;
  isNightClosed: boolean;
  clockMinute?: number;
  isPlayerAsleep?: boolean;
  /** Map where the keeper is camping overnight (sleeping by a campfire instead of at the shop). */
  campScene?: GatheringSceneId | null;
  playerRestState?: PlayerRestState;
  returnedCommissions?: NpcGatheringCommission[];
  onSettleCommissionReturn?: (commissionId: string) => void;
  pendingGuildArrivals?: GuildQuestId[];
  onAcknowledgeGuildArrival?: (questId: GuildQuestId, openGuildModal?: boolean) => void;
  activeNightEmergency: ActiveNightEmergency | null;
  onAdvanceEmergencyStory: () => void;
  onSkipToEmergencyDelivery?: () => void;
  onResolveEmergencyWithPotion: (potionUid: string, declineGold?: boolean) => void;
  onResolveEmergencyFirstAid: () => void;
}

const DECOR_DEF_BY_ID: Record<string, (typeof SHOP_DECOR_CATALOG)[number]> = Object.fromEntries(
  SHOP_DECOR_CATALOG.map((d) => [d.id, d]),
);

// Townsfolk portraits are only downloaded ahead (not decoded), last in line, so the first time
// someone shows up on a map their picture is already in the browser's cache.
const NPC_PORTRAIT_SRCS: string[] = Object.values(NPCS).flatMap((n) =>
  [n.portraitImg, n.portraitImgSecondary].filter((src): src is string => Boolean(src)),
);

export const VisualNovelStage: React.FC<VisualNovelStageProps> = ({
  day,
  scene,
  timePhase,
  playerGender,
  upgrades,
  potions,
  placedPotions,
  shopDecor,
  ownedDecor,
  shopRoom = 'shop',
  playerPlacement,
  cauldronPlacement,
  forageSpots,
  decorForageSpots = [],
  activeNpcId,
  dailyShopVisitors,
  rarePresentNpcs = [],
  departedNpcs,
  departedOutdoorNpcs,
  npcHearts,
  npcStoryIndex,
  npcStoryDay,
  npcRomance,
  npcHeartScenes,
  npcOrders,
  doorNotes = [],
  onReadDoorNotes,
  onMeetDoorNoteAuthor,
  isDecoratingShop,
  isPanoramic,
  hasLevitationRelic = false,
  guildQuests = {},
  onToggleDecorateShop,
  onChangeShopDecor,
  onChangePlacedPotions,
  onChangePlayerPlacement,
  onChangeCauldronPlacement,
  onQuickSellPotion,
  onGoToCarpenterShop,
  onGoToVendorShop,
  onSelectScene,
  onSelectNpc,
  shopClosed = false,
  onNpcLeaveScene,
  onNotify,
  visitLogs,
  onUpdateVisitLog,
  onVisitOutcome,
  promisedOrders,
  shelfPotionIds,
  isBrewOpen,
  farewellRequest,
  onHarvestSpot,
  onHarvestDecorSpot,
  onOpenForecast,
  onOpenNpcDirectory,
  onOpenBrew,
  onOpenNpcShopModal,
  reputation = 0,
  onAdvanceStory,
  onOpenGuildHouse,
  onCheckContractStatus,
  onDirectQuestRequest,
  isNightClosed,
  clockMinute = SHOP_OPEN_MINUTE,
  isPlayerAsleep = false,
  campScene = null,
  playerRestState = 'awake',
  returnedCommissions = [],
  onSettleCommissionReturn,
  pendingGuildArrivals = [],
  onAcknowledgeGuildArrival,
  activeNightEmergency,
  onAdvanceEmergencyStory,
  onSkipToEmergencyDelivery,
  onResolveEmergencyWithPotion,
  onResolveEmergencyFirstAid,
}) => {
  const [vnMode, setVnMode] = useState<'greeting' | 'story' | 'reply' | 'request' | 'farewell' | 'caught'>('greeting');
  // A "sold out" the customer saw through, waiting for the keeper's answer (plan 3.9).
  const [lieCheck, setLieCheck] = useState<{ choice: FarewellChoice; clue: LieClue } | null>(null);
  const [sellHighlight, setSellHighlight] = useState(false);
  const [storyLineIdx, setStoryLineIdx] = useState(0);
  const [isDialogueCollapsed, setIsDialogueCollapsed] = useState(false);
  const [isDoorNotesOpen, setIsDoorNotesOpen] = useState(false);
  const unreadDoorNotesCount = doorNotes.filter((n) => !n.read).length;
  const openDoorNotesCount = doorNotes.filter((n) => !n.fulfilled).length;
  useEffect(() => {
    if (scene !== 'shop' || doorNotes.length === 0) {
      setIsDoorNotesOpen(false);
    }
  }, [scene, doorNotes.length]);
  const [gatherSide, setGatherSide] = useState<'left' | 'right'>('left');
  const [customNpcSpeech, setCustomNpcSpeech] = useState<string | null>(null);
  const [pendingLeaveNpcId, setPendingLeaveNpcId] = useState<NpcId | null>(null);
  const pendingLeaveRef = useRef<(() => void) | null>(null);
  const [topicTurnOffset, setTopicTurnOffset] = useState(0);
  const leaveTimerRef = useRef<number | null>(null);
  // Characters stand just above the dialogue box so it never covers their feet.
  const [dialogueH, setDialogueH] = useState(0);
  const dialogueObserverRef = useRef<ResizeObserver | null>(null);
  const dialogueBoxRef = useCallback((el: HTMLDivElement | null) => {
    dialogueObserverRef.current?.disconnect();
    if (!el) return setDialogueH(0);
    const ro = new ResizeObserver(() => setDialogueH(el.offsetHeight));
    ro.observe(el);
    dialogueObserverRef.current = ro;
  }, []);
  const standAboveDialogue = { bottom: `calc(${dialogueH}px + 1.5rem)` };
  const VIRTUAL_SHOP_W = 1680;
  // Every room's pieces live in one list, tagged by room; each room edits only its own.
  const isMainShopRoom = shopRoom === 'shop';
  const inThisRoom = (it: PlacedShopItem) => (it.room ?? 'shop') === shopRoom;
  const roomDecor = shopDecor.filter(inThisRoom);
  // At bedtime the keeper sleeps in the bedroom bed, if there is one, and is seen in no other room.
  const sleepsInBedroom =
    playerRestState === 'sleeping' &&
    shopDecor.some((it) => it.room === 'bedroom' && isBedDecorId(it.decorId));
  const roomOwnedDecor = { ...ownedDecor };
  for (const it of shopDecor) {
    if (!inThisRoom(it)) roomOwnedDecor[it.decorId] = Math.max(0, (roomOwnedDecor[it.decorId] || 0) - 1);
  }
  // Warm the furniture pictures of every room (this room first) while the game is idle, so
  // switching rooms or coming back to the shop does not stall on downloading and decoding them.
  useEffect(() => {
    const srcFor = (it: PlacedShopItem) => {
      const def = DECOR_DEF_BY_ID[it.decorId];
      return def ? decorImgFor(it, def) : '';
    };
    const here = shopDecor.filter(inThisRoom).map(srcFor);
    const elsewhere = shopDecor.filter((it) => !inThisRoom(it)).map(srcFor);
    queueIdlePreload('room-decor', [...here, ...elsewhere], { priority: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopDecor, shopRoom]);
  useEffect(() => {
    queueIdlePreload('npc-portraits', NPC_PORTRAIT_SRCS, { priority: 10, decode: false });
  }, []);
  const handleChangeRoomDecor = (next: PlacedShopItem[]) =>
    onChangeShopDecor([
      ...shopDecor.filter((it) => !inThisRoom(it)),
      ...next.map((it) => {
        const { room: _room, ...rest } = it;
        return isMainShopRoom ? rest : { ...rest, room: shopRoom as Exclude<ShopRoomId, 'shop'> };
      }),
    ]);
  const VIRTUAL_SHOP_H = 720;
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const stageObserverRef = useRef<ResizeObserver | null>(null);
  const stageRef = useCallback((el: HTMLDivElement | null) => {
    stageObserverRef.current?.disconnect();
    if (!el) return;
    const ro = new ResizeObserver(() => setStageSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    stageObserverRef.current = ro;
  }, []);
  const shopPanRef = useRef<HTMLDivElement | null>(null);
  const [shopHudHostEl, setShopHudHostEl] = useState<HTMLDivElement | null>(null);

  const stageW = stageSize.w || VIRTUAL_SHOP_W;
  const stageH = stageSize.h || VIRTUAL_SHOP_H;
  const stageAspect = stageW / Math.max(1, stageH);
  const isShopNarrowPan = scene === 'shop' && stageAspect < 1.25;
  const shopRoomScale = isShopNarrowPan
    ? stageH / VIRTUAL_SHOP_H
    : Math.max(stageW / VIRTUAL_SHOP_W, stageH / VIRTUAL_SHOP_H);
  const scaledShopW = Math.round(VIRTUAL_SHOP_W * shopRoomScale);
  const scaledShopH = Math.round(VIRTUAL_SHOP_H * shopRoomScale);
  // In cover mode the room is wider (or taller) than the screen, so its edges are cut off.
  // The keeper must stay inside what is visible; narrow screens can scroll, so nothing is cut there.
  const shopVisibleInset = isShopNarrowPan
    ? { x: 0, y: 0 }
    : {
        x: Math.max(0, (scaledShopW - stageW) / 2) / shopRoomScale,
        y: Math.max(0, (scaledShopH - stageH) / 2) / shopRoomScale,
      };

  useEffect(() => {
    if (!isShopNarrowPan || !shopPanRef.current) return;
    const el = shopPanRef.current;
    el.scrollLeft = Math.max(0, (el.scrollWidth - el.clientWidth) / 2);
  }, [isShopNarrowPan, scaledShopW]);

  const clearLeaveTimer = () => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    pendingLeaveRef.current = null;
  };

  /** Switching NPC or scene mid-goodbye: the NPC still leaves (at once) instead of staying. */
  const flushPendingLeave = () => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    const leave = pendingLeaveRef.current;
    pendingLeaveRef.current = null;
    leave?.();
  };

  useEffect(() => {
    flushPendingLeave();
    setVnMode('greeting');
    setStoryLineIdx(0);
    setCustomNpcSpeech(null);
    setPendingLeaveNpcId(null);
    setLieCheck(null);
    setSellHighlight(false);
  }, [activeNpcId, scene]);

  useEffect(() => {
    return () => {
      flushPendingLeave();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const waitingShopVisitors = useMemo(
    () => (isNightClosed ? [] : dailyShopVisitors.filter((id) => !departedNpcs.includes(id))),
    [dailyShopVisitors, departedNpcs, isNightClosed],
  );

  // Exclude NPCs currently waiting inside the shop and respect each NPC's daily living schedule
  const guildNpcIds = useMemo(
    () =>
      (Object.keys(NPCS) as NpcId[]).filter(
        (id) =>
          NPCS[id].homeScene === 'guild' &&
          isNpcAvailableAtClock(id, clockMinute, { rarePresentNpcs }) &&
          !waitingShopVisitors.includes(id) &&
          !departedOutdoorNpcs.includes(id),
      ),
    [waitingShopVisitors, departedOutdoorNpcs, rarePresentNpcs, clockMinute],
  );
  const plazaNpcIds = useMemo(
    () =>
      (Object.keys(NPCS) as NpcId[]).filter(
        (id) =>
          NPCS[id].homeScene !== 'guild' &&
          isNpcAvailableAtClock(id, clockMinute, { rarePresentNpcs }) &&
          !waitingShopVisitors.includes(id) &&
          !departedOutdoorNpcs.includes(id),
      ),
    [waitingShopVisitors, departedOutdoorNpcs, rarePresentNpcs, clockMinute],
  );

  // NPCs whose day at the plaza / guild ends while you are there: say they left, so nobody
  // vanishes without a word.
  const scheduledHereRef = useRef<{ scene: SceneId; ids: NpcId[] } | null>(null);
  useEffect(() => {
    const here = scene === 'plaza' ? plazaNpcIds : scene === 'guild' ? guildNpcIds : null;
    const prev = scheduledHereRef.current;
    scheduledHereRef.current = here ? { scene, ids: here } : null;
    if (!here || !prev || prev.scene !== scene) return;
    for (const id of prev.ids) {
      if (here.includes(id) || departedOutdoorNpcs.includes(id) || waitingShopVisitors.includes(id)) continue;
      onNotify(`${npcTitle(id)} đã rời đi.`, `leave_${id}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, plazaNpcIds, guildNpcIds]);

  const emergencyDef = activeNightEmergency
    ? NIGHT_EMERGENCY_DEFS[activeNightEmergency.id]
    : null;
  const isEmergencyActiveInShop = Boolean(scene === 'shop' && activeNightEmergency && emergencyDef);

  const activeReturnedCommission =
    scene === 'shop' && !isEmergencyActiveInShop && returnedCommissions.length > 0
      ? returnedCommissions[0]
      : null;

  const schedulePeriod = getSchedulePeriod(clockMinute);

  const currentNpcId: NpcId | null =
    isEmergencyActiveInShop && emergencyDef
      ? emergencyDef.npcId
      : activeReturnedCommission
        ? activeReturnedCommission.npcId
        : scene === 'guild'
          ? activeNpcId &&
            NPCS[activeNpcId]?.homeScene === 'guild' &&
            isNpcAvailableAtClock(activeNpcId, clockMinute, { rarePresentNpcs }) &&
            !waitingShopVisitors.includes(activeNpcId)
            ? activeNpcId
            : null
          : scene === 'plaza'
            ? activeNpcId &&
              NPCS[activeNpcId]?.homeScene !== 'guild' &&
              isNpcAvailableAtClock(activeNpcId, clockMinute, { rarePresentNpcs }) &&
              !waitingShopVisitors.includes(activeNpcId)
              ? activeNpcId
              : null
            : scene === 'shop' &&
                !shopClosed &&
                !isNightClosed &&
                activeNpcId &&
                waitingShopVisitors.includes(activeNpcId)
              ? activeNpcId
              : null;
  const npc = currentNpcId ? NPCS[currentNpcId] : null;
  const isCurrentNpcLeaving = Boolean(currentNpcId) && pendingLeaveNpcId === currentNpcId;
  const npcPortrait = npc ? npc.portraitImg || '/assets/sprites/npc_lyra.webp' : '';
  const npcScheduleInfo = currentNpcId
    ? getNpcScheduleStatus(currentNpcId, clockMinute, {
        rarePresentNpcs,
        inShopWaiting: waitingShopVisitors.includes(currentNpcId),
      })
    : null;
  const hasVendorShop = Boolean(
    (npc?.shopGoods && npc.shopGoods.length > 0) || npc?.sellsFurniture,
  );

  const isEmergencyWokenFromSleep =
    isEmergencyActiveInShop &&
    (activeNightEmergency?.wokeFromSleep ?? playerRestState === 'sleeping');
  const sleepsInOtherRoom =
    sleepsInBedroom && !isEmergencyActiveInShop && shopRoom !== 'bedroom';

  const playerPortrait = isEmergencyWokenFromSleep
    ? `/assets/sprites/player_${playerGender}_woken.webp`
    : playerGender === 'male'
      ? '/assets/sprites/player_witch_male.webp'
      : '/assets/sprites/player_witch.webp';

  const activeOrderIdx = currentNpcId ? npcOrders[currentNpcId] : null;
  const activeOrder =
    npc && activeOrderIdx !== null ? npc.orders[activeOrderIdx % npc.orders.length] : null;
  const hasMatchingPotion = activeOrder
    ? potions.some((p) => activeOrder.acceptedPotions.includes(p.potionId))
    : false;

  const hasAlreadyBoughtToday = currentNpcId ? departedNpcs.includes(currentNpcId) : false;
  const hasCompletedShopVisit =
    scene === 'shop' && !isEmergencyActiveInShop && hasAlreadyBoughtToday;
  // This visit so far (plan 3.1): served customers linger to say thanks before leaving.
  const visitLog = (currentNpcId && visitLogs[currentNpcId]) || emptyVisitLog();
  const pendingOrder = Boolean(activeOrder && !hasAlreadyBoughtToday && !isEmergencyActiveInShop);
  /** "Wait here while I run out for vials / paper": only for a customer standing in the shop. */
  const canAskSupplyWait =
    scene === 'shop' &&
    pendingOrder &&
    visitLog.supplyWait !== 'told' &&
    visitLog.supplyWait !== 'away';
  const isServedLingering =
    scene === 'shop' && !isEmergencyActiveInShop && !hasAlreadyBoughtToday && visitLog.sold !== 'none';
  const visitPromise = currentNpcId ? promisedOrders[currentNpcId] : undefined;
  const onPromiseVisit = Boolean(visitPromise && visitPromise.fromDay < day);
  const lieClue =
    pendingOrder && activeOrder && currentNpcId
      ? findLieClue({
          npcId: currentNpcId,
          acceptedPotions: activeOrder.acceptedPotions,
          potions,
          shelfPotionIds,
          placedPotions,
          brewedUids: visitLog.brewedUids,
          inShop: scene === 'shop',
        })
      : null;

  const nextStory = npc
    ? getNextNpcStory(npc, {
        storyIndex: npcStoryIndex[npc.id] || 0,
        points: npcHearts[npc.id] || 0,
        romance: npcRomance,
        seenScenes: npcHeartScenes,
      })
    : null;
  const currentStoryChapter = nextStory && nextStory.kind !== 'locked' ? nextStory.lines : null;
  const isConfessionScene = nextStory?.kind === 'scene' && nextStory.isConfession;
  const romancePartner = getRomancePartner(npcRomance);
  const romanceBlocked = Boolean(romancePartner && romancePartner !== currentNpcId);
  const toldStoryToday = currentNpcId ? npcStoryDay[currentNpcId] === day : false;
  const say = (text: string) => formatNpcDialogue(text, playerGender, currentNpcId ?? undefined);
  const bondOf = (id: NpcId) => ({ points: npcHearts[id] || 0, romance: npcRomance[id] });

  const remainingShopCustomers = dailyShopVisitors.filter((id) => !departedNpcs.includes(id));

  const sceneSpots = useMemo(
    () => forageSpots.filter((s) => s.scene === scene),
    [forageSpots, scene],
  );
  const availableCount = sceneSpots.filter((s) => s.available).length;

  const sceneDecorSpots = useMemo(
    () => decorForageSpots.filter((s) => s.scene === scene),
    [decorForageSpots, scene],
  );
  const availableDecorCount = sceneDecorSpots.filter((s) => s.available).length;

  /**
   * The NPC says goodbye, then leaves ~2 s later. Meanwhile the notice list says they are
   * leaving and the dialogue buttons fade and lock. `speech` null keeps the line on screen.
   */
  const scheduleDeparture = (targetNpcId: NpcId, speech: string | null, toastMsg: string) => {
    clearLeaveTimer();
    if (speech !== null) setCustomNpcSpeech(speech);
    setPendingLeaveNpcId(targetNpcId);
    const leaveScene = scene;
    onNotify(
      leaveScene === 'shop'
        ? `${npcTitle(targetNpcId)} đang rời tiệm...`
        : `${npcTitle(targetNpcId)} đang rời đi...`,
      `leave_${targetNpcId}`,
    );
    pendingLeaveRef.current = () => onNpcLeaveScene(targetNpcId, leaveScene, toastMsg);
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      setPendingLeaveNpcId(null);
      const leave = pendingLeaveRef.current;
      pendingLeaveRef.current = null;
      leave?.();
    }, 2200);
  };

  const handleSwitchNpc = (nextId: NpcId) => {
    flushPendingLeave();
    setVnMode('greeting');
    setStoryLineIdx(0);
    setCustomNpcSpeech(null);
    setPendingLeaveNpcId(null);
    setIsDialogueCollapsed(false);
    onSelectNpc(nextId);
  };

  const handleRotateNpc = () => {
    const pool =
      scene === 'shop'
        ? remainingShopCustomers
        : scene === 'guild'
          ? guildNpcIds
          : plazaNpcIds;
    if (pool.length === 0) return;
    const curIdx = currentNpcId ? pool.indexOf(currentNpcId) : -1;
    const nextIdx = (curIdx + 1) % pool.length;
    handleSwitchNpc(pool[nextIdx]);
  };

  const handleStartStory = () => {
    setCustomNpcSpeech(null);
    setVnMode('story');
    setStoryLineIdx(0);
  };

  const handleNextStoryLine = (choice?: RomanceState) => {
    if (!currentNpcId || !currentStoryChapter || !npc || !nextStory) return;
    if (storyLineIdx + 1 < currentStoryChapter.length) {
      setStoryLineIdx(storyLineIdx + 1);
    } else {
      if (isConfessionScene && !choice) return; // the player must answer first
      // One story per NPC per day: after it they say goodbye and go.
      const tellerId = currentNpcId;
      onAdvanceStory(
        tellerId,
        nextStory.kind === 'scene' ? { scene: nextStory.scene, choice } : undefined,
      );
      const set = HEART_SCENES[tellerId];
      const answer = choice
        ? say((choice === 'romance' && !romanceBlocked ? set?.confessAccept : set?.confessFriend) || '')
        : '';
      setStoryLineIdx(0);
      setVnMode('greeting');
      setTopicTurnOffset((t) => t + 1);
      // A customer still waiting to buy stays until the purchase is done.
      if (activeOrder && !hasAlreadyBoughtToday) {
        clearLeaveTimer();
        setCustomNpcSpeech(
          answer ||
            say(
              scene === 'shop'
                ? 'Kể xong rồi, {ta} còn chờ mua thuốc nên chưa về đâu. Mua xong {ta} mới đi nhé!'
                : 'Kể xong rồi đấy! À, {ta} vẫn đang cần mua lọ thuốc lúc nãy dặn {ban}, mua xong {ta} mới đi nhé!',
            ),
        );
        return;
      }
      const goodbye =
        answer ||
        getScriptedTopicReply(npc, 'farewell', {
          day,
          playerGender,
          hasVendorShop,
          scene,
          variantOffset: topicTurnOffset + 1,
          bond: bondOf(npc.id),
        });
      scheduleDeparture(
        tellerId,
        goodbye,
        scene === 'shop'
          ? `${npcTitle(npc.id)} kể chuyện xong, chào bạn rồi rời tiệm.`
          : `${npcTitle(npc.id)} kể chuyện xong, chào tạm biệt rồi rời đi.`,
      );
    }
  };

  const handleQuickReply = (
    kind:
      | ConversationTopic
      | 'out_of_potion'
      | 'out_of_ingredients'
      | 'out_of_supplies'
      | 'supply_wait'
      | 'wait_brew',
  ) => {
    if (!currentNpcId || !npc) return;
    const nextOffset = topicTurnOffset + 1;
    setTopicTurnOffset(nextOffset);
    setVnMode('greeting');

    if (kind === 'wait_brew') {
      setCustomNpcSpeech(say(WAIT_BREW_LINE));
      onUpdateVisitLog(currentNpcId, { waitingBrew: true });
      onOpenBrew();
      return;
    }

    if (kind === 'out_of_potion') {
      handleFarewellChoice('A');
      return;
    }

    if (kind === 'out_of_ingredients') {
      handleFarewellChoice('B');
      return;
    }

    if (kind === 'out_of_supplies') {
      handleFarewellChoice('E');
      return;
    }

    if (kind === 'supply_wait') {
      // The customer stays in the shop while the keeper runs out for vials / label paper.
      setCustomNpcSpeech(say(supplyWaitReply(currentNpcId)));
      onUpdateVisitLog(currentNpcId, { supplyWait: 'told', waitingBrew: false });
      return;
    }

    const replyText = getScriptedTopicReply(npc, kind, {
      day,
      playerGender,
      hasVendorShop,
      scene,
      variantOffset: nextOffset,
      bond: bondOf(npc.id),
    });

    if (kind === 'farewell') {
      scheduleDeparture(
        currentNpcId,
        replyText,
        scene === 'shop'
          ? `${npcTitle(npc.id)} chào tạm biệt và rời tiệm.`
          : `${npcTitle(npc.id)} chào tạm biệt và rời đi.`,
      );
      return;
    }

    const turns = visitLog.turns + 1;
    if (pendingOrder) {
      // Plan 3.6: after 3 turns they bring the potion up again; past their patience they leave.
      if (turns >= patienceLimit(currentNpcId)) {
        scheduleDeparture(
          currentNpcId,
          `${replyText} ${say(PATIENCE_OUT_LINES[getVisitTone(currentNpcId)])}`,
          `${npcTitle(npc.id)} xin phép về trước, lọ thuốc để hôm khác.`,
        );
        onVisitOutcome(currentNpcId, {
          affectionDelta: 0,
          promise: 'clear',
          clearOrder: false,
          log: { turns, leftAfter: 'patience', waitingBrew: false },
        });
        return;
      }
      const nudge = turns >= NUDGE_AFTER_TURNS && !visitLog.nudged;
      onUpdateVisitLog(currentNpcId, { turns, nudged: visitLog.nudged || nudge });
      setCustomNpcSpeech(nudge ? `${replyText} ${say(NUDGE_LINE)}` : replyText);
      return;
    }
    onUpdateVisitLog(currentNpcId, { turns });
    setCustomNpcSpeech(replyText);
  };

  const farewellToast = (name: string, delta: number, promise: string, clearOrder: boolean) => {
    const where = scene === 'shop' ? 'rời tiệm' : 'rời đi';
    if (delta < 0) return `${name} ${where}, có vẻ hơi buồn (${delta} thiện cảm).`;
    if (clearOrder) return `${name} thôi không chờ đơn thuốc này nữa.`;
    if (promise === 'create') return `${name} hẹn mai quay lại lấy thuốc.`;
    return `${name} ${where}.`;
  };

  /** Customer leaves without buying after the keeper's answer (plan 3.3). */
  const finishFarewell = (choice: FarewellChoice, overrideLine?: string, extraLog?: Partial<ShopVisitLog>) => {
    if (!currentNpcId || !npc) return;
    const r = resolveFarewell(choice, {
      npcId: currentNpcId,
      points: npcHearts[currentNpcId] || 0,
      isRomance: npcRomance[currentNpcId] === 'romance',
      onPromise: onPromiseVisit,
      // First "D" of day 1 is forgiven while the player learns the ropes.
      forgiveD: day === 1 && !Object.values(visitLogs).some((l) => l?.leftAfter === 'D'),
    });
    setVnMode('greeting');
    setLieCheck(null);
    scheduleDeparture(
      currentNpcId,
      say(overrideLine ?? r.line),
      farewellToast(npcTitle(npc.id), r.affectionDelta, r.promise, r.clearOrder),
    );
    onVisitOutcome(currentNpcId, {
      affectionDelta: r.affectionDelta,
      promise: r.promise,
      clearOrder: r.clearOrder,
      log: {
        leftAfter: choice,
        waitingBrew: false,
        supplyWait: 'none',
        liedOutOfStock: (choice === 'A' || choice === 'B') && hasMatchingPotion,
        ...extraLog,
      },
    });
  };

  const handleFarewellChoice = (choice: FarewellChoice) => {
    if (!currentNpcId) return;
    // A "sold out" the customer can see through (only bottles of the right kind still owned).
    if ((choice === 'A' || choice === 'B') && lieClue) {
      setLieCheck({ choice, clue: lieClue });
      setCustomNpcSpeech(say(clueLine(currentNpcId, lieClue)));
      setVnMode('caught');
      return;
    }
    finishFarewell(choice);
  };

  const handleCaughtResponse = (response: CaughtResponse) => {
    if (!currentNpcId || !lieCheck) return;
    const points = npcHearts[currentNpcId] || 0;
    if (response === 'correct') {
      setLieCheck(null);
      setVnMode('greeting');
      setCustomNpcSpeech(say(caughtReply(currentNpcId, points, 'correct')));
      onOpenNpcShopModal(currentNpcId, 'order');
      return;
    }
    finishFarewell(lieCheck.choice, caughtReply(currentNpcId, points, response), {
      caughtLie: response === 'keep',
    });
  };

  /** "Tạm biệt": what happens depends on how the visit has gone (plan 3.3, 3.4). */
  const handleTapFarewell = () => {
    if (!currentNpcId || !npc) return;
    if (pendingOrder) {
      setCustomNpcSpeech(null);
      setVnMode('farewell');
      return;
    }
    if (isServedLingering) {
      scheduleDeparture(
        currentNpcId,
        visitLog.sold === 'wrong'
          ? say(WRONG_KIND_FAREWELL)
          : getScriptedTopicReply(npc, 'farewell', {
              day,
              playerGender,
              hasVendorShop,
              scene,
              variantOffset: topicTurnOffset + 1,
              bond: bondOf(npc.id),
            }),
        `${npcTitle(npc.id)} cảm ơn rồi rời tiệm.`,
      );
      return;
    }
    if (visitLog.turns === 0 && !toldStoryToday) {
      scheduleDeparture(
        currentNpcId,
        say(NO_ORDER_SILENT_FAREWELL),
        scene === 'shop' ? `${npcTitle(npc.id)} chào rồi rời tiệm.` : `${npcTitle(npc.id)} chào rồi rời đi.`,
      );
      return;
    }
    handleQuickReply('farewell');
  };

  // Back from the cauldron while a customer waited (plan 3.7).
  const wasBrewOpenRef = useRef(isBrewOpen);
  useEffect(() => {
    const wasOpen = wasBrewOpenRef.current;
    wasBrewOpenRef.current = isBrewOpen;
    if (!wasOpen || isBrewOpen || !currentNpcId || !pendingOrder || !visitLog.waitingBrew) return;
    if (hasMatchingPotion) {
      onUpdateVisitLog(currentNpcId, { waitingBrew: false });
      setCustomNpcSpeech(say(BREW_BACK_READY));
      setSellHighlight(true);
      return;
    }
    const brewTries = visitLog.brewTries + 1;
    if (brewTries >= 2) {
      finishFarewell('B', onPromiseVisit ? undefined : BREW_BACK_GIVE_UP, { brewTries });
      return;
    }
    onUpdateVisitLog(currentNpcId, { brewTries });
    setCustomNpcSpeech(say(BREW_BACK_NOT_YET));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isBrewOpen]);

  // Back in the shop while the customer waited: on time they carry on, late they grumble
  // (the affection loss itself is applied once by the app for everyone who waited).
  useEffect(() => {
    if (scene !== 'shop' || !currentNpcId || !pendingOrder || visitLog.supplyWait !== 'away') return;
    const lateness = supplyLateness(
      currentNpcId,
      supplyWaitedMinutes(visitLog.supplyLeftAt, clockMinute),
    );
    setCustomNpcSpeech(say(supplyBackLine(currentNpcId, hasMatchingPotion, lateness)));
    if (hasMatchingPotion) setSellHighlight(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene, currentNpcId, visitLog.supplyWait]);

  // "Sold out" / "missing ingredients" picked in the dialogue window plays out here.
  const handledFarewellSeqRef = useRef(0);
  useEffect(() => {
    if (!farewellRequest || farewellRequest.seq === handledFarewellSeqRef.current) return;
    handledFarewellSeqRef.current = farewellRequest.seq;
    if (farewellRequest.npcId === currentNpcId) handleFarewellChoice(farewellRequest.choice);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [farewellRequest]);

  // A served customer says thanks, then leaves on their own if nothing else happens (~8 s).
  useEffect(() => {
    if (!isServedLingering) return;
    setCustomNpcSpeech(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isServedLingering]);
  useEffect(() => {
    if (!isServedLingering || !currentNpcId || vnMode !== 'greeting' || pendingLeaveNpcId === currentNpcId) return;
    const id = currentNpcId;
    const t = window.setTimeout(
      () => scheduleDeparture(id, null, `${npcTitle(id)} cảm ơn rồi rời tiệm.`),
      8000,
    );
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isServedLingering, currentNpcId, vnMode, pendingLeaveNpcId, topicTurnOffset, onNpcLeaveScene]);

  const emergencyLine =
    isEmergencyActiveInShop &&
    activeNightEmergency &&
    emergencyDef &&
    !activeNightEmergency.storyCompleted
      ? emergencyDef.storyLines[
          Math.min(activeNightEmergency.storyStep, emergencyDef.storyLines.length - 1)
        ]
      : null;

  // Dangers the player saw while gathering that this NPC could handle, asked face to face.
  const directQuestId =
    currentNpcId && onDirectQuestRequest
      ? (getDirectRequestQuests(currentNpcId, guildQuests)[0] ?? null)
      : null;
  const directDeal =
    directQuestId && currentNpcId
      ? buildDirectRequestDeal(directQuestId, currentNpcId, npcHearts[currentNpcId] || 0, playerGender, clockMinute)
      : null;
  const directPotion = directDeal
    ? potions.find((p) => directDeal.requiredPotions.includes(p.potionId)) || null
    : null;
  const closeDirectRequest = (accepted: boolean) => {
    setVnMode('greeting');
    setCustomNpcSpeech(accepted && directDeal ? directDeal.acceptLine : null);
  };

  const currentLine =
    vnMode === 'story' && currentStoryChapter ? currentStoryChapter[storyLineIdx] : null;
  const activeDialogueLine = emergencyLine || currentLine;
  const isPlayerSpeakingLine = Boolean(
    activeDialogueLine && activeDialogueLine.speaker.startsWith('Bạn'),
  );
  const matchingEmergencyPotions = useMemo(() => {
    if (!emergencyDef) return [];
    return potions.filter((p) => emergencyDef.acceptedPotions.includes(p.potionId));
  }, [emergencyDef, potions]);

  const isGatheringScene = scene !== 'shop' && scene !== 'plaza' && scene !== 'guild';
  const activeGatheringMeta = isGatheringScene
    ? GATHERING_SCENES_META[scene as GatheringSceneId]
    : null;
  const isCampingHere = Boolean(isGatheringScene && campScene && scene === campScene);

  const isVnDialoguePairActive = Boolean(
    (scene === 'shop' || scene === 'plaza' || scene === 'guild') &&
      npc &&
      (!hasCompletedShopVisit || isEmergencyActiveInShop || Boolean(activeReturnedCommission)) &&
      !isDecoratingShop,
  );
  const showPlayerDialoguePortrait =
    isVnDialoguePairActive && !(isPlayerAsleep && scene !== 'shop');

  const firstAcceptedQuestId = useMemo(
    () => GUILD_QUEST_ORDER.find((id) => guildQuests[id]?.stage === 'accepted') ?? null,
    [guildQuests],
  );
  const firstPostedQuestId = useMemo(
    () => GUILD_QUEST_ORDER.find((id) => guildQuests[id]?.stage === 'posted') ?? null,
    [guildQuests],
  );
  const firstEncounteredQuestId = useMemo(
    () => GUILD_QUEST_ORDER.find((id) => guildQuests[id]?.stage === 'encountered') ?? null,
    [guildQuests],
  );

  const handleInquireReceptionistStatus = (questId: GuildQuestId) => {
    if (!onCheckContractStatus) {
      onOpenGuildHouse?.(questId);
      return;
    }
    const result = onCheckContractStatus(questId);
    setVnMode('greeting');
    setCustomNpcSpeech(result.message);
  };

  // Characters are drawn 2.25x their original size (192 / 272 / 320 px by screen width),
  // but never taller than the room they have. Reserve height/width for the tallest/typical
  // adult NPC so the protagonist stays the exact same size regardless of who visits.
  const baseCharH = stageSize.w >= 768 ? 320 : stageSize.w >= 640 ? 272 : 192;
  const bigCharH = Math.round(baseCharH * 2.25);
  const roomAboveDialogue = Math.max(160, stageSize.h - dialogueH - 24 - 16);
  const npcFactor = npcHeightFactor(npcPortrait);
  const npcSecondFactor = npcHeightFactor(npc?.portraitImgSecondary);
  const npcTallest = Math.max(1, npcFactor, npc?.portraitImgSecondary ? npcSecondFactor : 0);
  const MAX_NPC_HEIGHT_FACTOR = 1.2;
  const playerStandH = Math.round(
    Math.min(bigCharH, roomAboveDialogue / MAX_NPC_HEIGHT_FACTOR),
  );
  const npcStandScale = Math.min(1, roomAboveDialogue / Math.max(1, playerStandH * npcTallest));

  // On wide screens the conversation is shown visual-novel style: the player faces us from the
  // space between the left edge and the dialogue box, the NPC from the space between the box
  // and the right edge. Both are anchored to the bottom. The box stays centred and narrows to make room.
  const DIALOGUE_BOX_MAX_W = 768;
  const DIALOGUE_BOX_MIN_W = 480;
  const dialoguePadX = stageSize.w >= 640 ? 24 : 12;
  const PLAYER_SLOT = 0.52;
  const REF_NPC_SLOT = 0.94;
  // NPC portrait width per pixel of player height (two sprites overlap by 2rem when paired).
  const npcWidthUnit =
    npcFactor * npcAspect(npcPortrait) +
    (npc?.portraitImgSecondary ? npcSecondFactor * npcAspect(npc.portraitImgSecondary) : 0);
  const DEFAULT_GATHER_NPC_EQUIV_SLOT = 0.72;
  const roomForSlots = stageSize.w - 2 * dialoguePadX - DIALOGUE_BOX_MIN_W;
  const speakerH = Math.round(
    Math.min(
      bigCharH,
      (stageSize.h - 16) / MAX_NPC_HEIGHT_FACTOR,
      roomForSlots / (PLAYER_SLOT + REF_NPC_SLOT),
    ),
  );
  const gatherSpeakerH = Math.round(
    Math.min(
      bigCharH,
      stageSize.h - 16,
      roomForSlots / (PLAYER_SLOT + DEFAULT_GATHER_NPC_EQUIV_SLOT),
    ),
  );
  const useSidePortrait = isVnDialoguePairActive && stageSize.w >= 900 && speakerH >= 300;
  const useGatherSidePortrait =
    isGatheringScene && !isPlayerAsleep && stageSize.w >= 900 && gatherSpeakerH >= 300;
  const centeredGap =
    (stageSize.w - Math.min(DIALOGUE_BOX_MAX_W, stageSize.w - 2 * dialoguePadX)) / 2;
  const sideSlotW = Math.min(
    Math.round(speakerH * PLAYER_SLOT),
    Math.max(dialoguePadX, (stageSize.w - DIALOGUE_BOX_MIN_W) / 2),
  );
  const maxNpcAvailW = Math.max(120, roomForSlots - sideSlotW - 12);
  const npcSpeakerScale = Math.min(
    1,
    (stageSize.h - 16) / Math.max(1, speakerH * npcTallest),
    npcWidthUnit > 0 ? maxNpcAvailW / Math.max(1, speakerH * npcWidthUnit) : 1,
  );
  const gatherSideSlotW = Math.min(
    Math.round(Math.min(bigCharH, stageSize.h - 16) * GATHER_SPRITE_ASPECT),
    Math.max(dialoguePadX, (stageSize.w - DIALOGUE_BOX_MIN_W) / 2),
  );
  // The dialogue box always sits in the middle of the screen, whoever is talking. Both sides
  // keep the same margin, wide enough for the keeper's portrait; a wide NPC (or the witch on a
  // gathering map) simply stands partly behind the box.
  const sidePortraitSlotW = useSidePortrait
    ? sideSlotW
    : useGatherSidePortrait
      ? gatherSideSlotW
      : 0;
  const dialoguePadSide = centeredGap < sidePortraitSlotW ? sidePortraitSlotW : dialoguePadX;
  const dialoguePadLeft = dialoguePadSide;
  const dialoguePadRight = dialoguePadSide;
  const shiftDialogue = dialoguePadLeft !== dialoguePadX || dialoguePadRight !== dialoguePadX;
  const dialogueInnerW = stageSize.w - dialoguePadLeft - dialoguePadRight;
  const dialogueBoxW = Math.min(DIALOGUE_BOX_MAX_W, dialogueInnerW);
  const dialogueBoxLeft = dialoguePadLeft + (dialogueInnerW - dialogueBoxW) / 2;
  const dialogueBoxRight = dialogueBoxLeft + dialogueBoxW;

  // Keep each portrait fully on screen.
  const playerPortraitW = speakerH * PLAYER_SPRITE_ASPECT;
  const npcPortraitW =
    speakerH * npcWidthUnit * npcSpeakerScale - (npc?.portraitImgSecondary ? 32 : 0);
  const playerCenterX = Math.max(dialogueBoxLeft / 2, playerPortraitW / 2 + 8);
  const speakerCenterX = Math.min(
    (dialogueBoxRight + stageSize.w) / 2,
    stageSize.w - npcPortraitW / 2 - 8,
  );
  const gatherPortraitW = gatherSpeakerH * GATHER_SPRITE_ASPECT;
  const gatherCenterX =
    gatherSide === 'left'
      ? Math.max(dialogueBoxLeft / 2, gatherPortraitW / 2 + 8)
      : Math.min((dialogueBoxRight + stageSize.w) / 2, stageSize.w - gatherPortraitW / 2 - 8);
  const gatherStandAboveH = Math.min(bigCharH, roomAboveDialogue);

  const isShopIdleOrResting =
    scene === 'shop' &&
    !isEmergencyActiveInShop &&
    !activeReturnedCommission &&
    (isNightClosed || shopClosed || !npc || hasCompletedShopVisit);

  const collapsedSummaryTitle =
    isEmergencyActiveInShop && emergencyDef
      ? `Khẩn cấp đêm khuya · ${NPCS[emergencyDef.npcId].name}`
      : activeReturnedCommission
        ? `Giao hàng thu thập · ${NPCS[activeReturnedCommission.npcId].name}`
        : scene === 'plaza' && !npc
          ? 'Quảng Trường Làng Sương (Yên tĩnh)'
          : scene === 'guild' && !npc
            ? 'Hội Mạo Hiểm Giả Làng Sương (Yên tĩnh)'
            : (scene === 'shop' || scene === 'plaza' || scene === 'guild') && npc
              ? (currentLine ? currentLine.speaker : npc.name)
              : activeGatheringMeta
                ? `${activeGatheringMeta.name} (${availableCount}/${sceneSpots.length} nguyên liệu${
                    sceneDecorSpots.length > 0 ? ` · ${availableDecorCount} đồ trang trí` : ''
                  })`
                : 'Rừng Sương';

  const displayedSpeech = activeReturnedCommission
    ? activeReturnedCommission.returnDialogue ||
      say(
        `{Ban} ơi, {ta} vừa hoàn tất chuyến thu thập ${HERBS[activeReturnedCommission.herbId].name} và mang về tiệm đây!`,
      )
    : isPlayerAsleep && scene !== 'shop' && npc
      ? schedulePeriod === 'night'
        ? `${npc.name} vẫn đang làm nhiệm vụ đêm quanh khu vực này (${npcScheduleInfo?.shortTag || 'Ca đêm'}). ${campScene ? 'Bạn đang ngủ bên đống lửa trại' : 'Do bạn đang ngủ say tại Tiệm Thuốc'} nên chỉ quan sát từ xa thôi.`
        : `${npc.name} đang ở quanh đây (${npcScheduleInfo?.shortTag || 'Hoạt động'}). ${campScene ? 'Bạn đang ngủ bên đống lửa trại' : 'Bạn đang ngủ say tại Tiệm Thuốc'} nên chưa thể bắt chuyện lúc này.`
      : currentLine
        ? say(currentLine.text)
        : customNpcSpeech
          ? say(customNpcSpeech)
          : isServedLingering && visitLog.thanks
            ? say(visitLog.thanks)
          : activeOrder && !hasAlreadyBoughtToday
            ? [
                npc && pendingOrder ? clueForewarning(npc.name, lieClue) : null,
                onPromiseVisit && currentNpcId ? say(PROMISE_ARRIVAL[getVisitTone(currentNpcId)]) : null,
                say(activeOrder.requestText),
              ]
                .filter(Boolean)
                .join(' ')
            : scene === 'guild' && currentNpcId === 'thao_chi' && npc
              ? say(npc.greeting)
              : npc
                ? getContextualTimeRemark(npc, timePhase, scene, day, playerGender, bondOf(npc.id))
                : '';

  return (
    <div ref={stageRef} className="relative isolate w-full h-full overflow-hidden">
      {/* Shop uses a locked 21:9 (1680x720) world stage so walls, floor & furniture stay aligned on resize */}
      {scene === 'shop' ? (
        <>
          {isShopNarrowPan ? (
            <div
              ref={shopPanRef}
              className="absolute inset-0 overflow-x-auto overflow-y-hidden [scrollbar-color:rgba(229,216,195,0.45)_transparent] [scrollbar-width:thin]"
            >
              <div style={{ width: scaledShopW, height: scaledShopH }} className="relative shrink-0">
                <div
                  style={{
                    width: VIRTUAL_SHOP_W,
                    height: VIRTUAL_SHOP_H,
                    transform: `scale(${shopRoomScale})`,
                    transformOrigin: 'top left',
                  }}
                  className="relative"
                >
                  <SceneBackdrop2D scene={shopRoom} timePhase={timePhase} upgrades={upgrades} />
                  <ShopRoomDecorator
                    items={roomDecor}
                    ownedDecor={roomOwnedDecor}
                    potions={isMainShopRoom ? potions : []}
                    placedPotions={isMainShopRoom ? placedPotions : []}
                    playerGender={playerGender}
                    playerPlacement={playerPlacement}
                    cauldronPlacement={cauldronPlacement}
                    isEditing={isDecoratingShop}
                    hideFloorPlayer={isVnDialoguePairActive}
                    sleepsInOtherRoom={sleepsInOtherRoom}
                    hasLevitationRelic={hasLevitationRelic}
                    playerRestState={isEmergencyWokenFromSleep ? 'sleepy_undressed' : playerRestState}
                    stageScale={shopRoomScale}
                    visibleInset={shopVisibleInset}
                    hudHostEl={shopHudHostEl}
                    onChangeItems={handleChangeRoomDecor}
                    onChangePlacedPotions={isMainShopRoom ? onChangePlacedPotions : () => {}}
                    showCauldron={isMainShopRoom}
                    onChangePlayerPlacement={onChangePlayerPlacement}
                    onChangeCauldronPlacement={onChangeCauldronPlacement}
                    onOpenBrew={onOpenBrew}
                    onQuickSellPotion={onQuickSellPotion}
                    onGoToCarpenterShop={onGoToCarpenterShop}
                    onGoToVendorShop={onGoToVendorShop}
                    onDoneEditing={() => onToggleDecorateShop(false)}
                  />
                  <ShopAmbientEffects timePhase={timePhase} isEditing={isDecoratingShop} />
                </div>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 overflow-hidden">
              <div
                style={{
                  left: `${Math.round((stageW - scaledShopW) / 2)}px`,
                  top: `${Math.round((stageH - scaledShopH) / 2)}px`,
                  width: scaledShopW,
                  height: scaledShopH,
                }}
                className="absolute"
              >
                <div
                  style={{
                    width: VIRTUAL_SHOP_W,
                    height: VIRTUAL_SHOP_H,
                    transform: `scale(${shopRoomScale})`,
                    transformOrigin: 'top left',
                  }}
                  className="relative"
                >
                  <SceneBackdrop2D scene={shopRoom} timePhase={timePhase} upgrades={upgrades} />
                  <ShopRoomDecorator
                    items={roomDecor}
                    ownedDecor={roomOwnedDecor}
                    potions={isMainShopRoom ? potions : []}
                    placedPotions={isMainShopRoom ? placedPotions : []}
                    playerGender={playerGender}
                    playerPlacement={playerPlacement}
                    cauldronPlacement={cauldronPlacement}
                    isEditing={isDecoratingShop}
                    hideFloorPlayer={isVnDialoguePairActive}
                    sleepsInOtherRoom={sleepsInOtherRoom}
                    hasLevitationRelic={hasLevitationRelic}
                    playerRestState={isEmergencyWokenFromSleep ? 'sleepy_undressed' : playerRestState}
                    stageScale={shopRoomScale}
                    visibleInset={shopVisibleInset}
                    hudHostEl={shopHudHostEl}
                    onChangeItems={handleChangeRoomDecor}
                    onChangePlacedPotions={isMainShopRoom ? onChangePlacedPotions : () => {}}
                    showCauldron={isMainShopRoom}
                    onChangePlayerPlacement={onChangePlayerPlacement}
                    onChangeCauldronPlacement={onChangeCauldronPlacement}
                    onOpenBrew={onOpenBrew}
                    onQuickSellPotion={onQuickSellPotion}
                    onGoToCarpenterShop={onGoToCarpenterShop}
                    onGoToVendorShop={onGoToVendorShop}
                    onDoneEditing={() => onToggleDecorateShop(false)}
                  />
                  <ShopAmbientEffects timePhase={timePhase} isEditing={isDecoratingShop} />
                </div>
              </div>
            </div>
          )}
          {/* Viewport-anchored unscaled host for Arrange Toolbars, Layers Panel & Inventory Tray */}
          <div ref={setShopHudHostEl} className="pointer-events-none absolute inset-0 z-[8500]" />
          {/* Folded parchment notes tucked in the shop door crack (visible ONLY inside the shop) */}
          {shopRoom === 'shop' &&
            !isDecoratingShop &&
            !isPanoramic &&
            !isPlayerAsleep &&
            doorNotes.length > 0 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => {
                  soundEngine.playTalk();
                  onReadDoorNotes?.();
                  setIsDoorNotesOpen(true);
                }}
                className={`pointer-events-auto absolute top-3 left-3 sm:left-4 z-25 flex items-center gap-2.5 rounded-xl border-2 px-3 py-2 text-left shadow-lg backdrop-blur-[2px] transition-all cursor-pointer ${
                  unreadDoorNotesCount > 0
                    ? 'border-[#b45309] bg-[#fff9eb]/96 text-[#2c221a] hover:bg-[#fef3d6] shadow-[0_6px_20px_rgba(180,83,9,0.28)]'
                    : 'border-[#bfa98a] bg-[#fbf6ec]/92 text-[#4a392a] hover:bg-[#f3ead8]'
                }`}
                title="Nhặt và đọc giấy nhắn gài trên khe cửa tiệm"
              >
                <span
                  className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                    unreadDoorNotesCount > 0
                      ? 'border-[#d97706] bg-[#fef3c7] text-[#b45309]'
                      : 'border-[#d6c2a1] bg-[#f3ead8] text-[#7c5c3c]'
                  }`}
                >
                  {unreadDoorNotesCount > 0 ? (
                    <Mail className="w-4 h-4" />
                  ) : (
                    <MailOpen className="w-4 h-4" />
                  )}
                  {unreadDoorNotesCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-[#dc2626] ring-2 ring-[#fff9eb] animate-pulse" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold leading-tight">
                    {unreadDoorNotesCount > 0
                      ? `Có ${unreadDoorNotesCount} mẩu giấy gài trên khe cửa`
                      : `Giấy nhắn khe cửa (${doorNotes.length})`}
                  </span>
                  <span className="block text-[10.5px] text-[#6d5a47] mt-0.5">
                    {unreadDoorNotesCount > 0
                      ? 'Nhấn để nhặt và đọc lời nhắn'
                      : openDoorNotesCount > 0
                        ? `${openDoorNotesCount} đơn chưa giao hôm nay`
                        : 'Đã xem & xử lý hết'}
                  </span>
                </span>
              </motion.button>
            )}
          <AnimatePresence>
            {isDoorNotesOpen && doorNotes.length > 0 && (
              <DoorNotesModal
                notes={doorNotes}
                playerGender={playerGender}
                potions={potions}
                clockMinute={clockMinute}
                rarePresentNpcs={rarePresentNpcs}
                onOpenBrew={onOpenBrew}
                onMeetNoteAuthor={(npcId, loc) => onMeetDoorNoteAuthor?.(npcId, loc)}
                onClose={() => setIsDoorNotesOpen(false)}
              />
            )}
          </AnimatePresence>
        </>
      ) : (
        <SceneBackdrop2D scene={scene} timePhase={timePhase} upgrades={upgrades} />
      )}

      {/* Visual Novel Large Left-Right Dialogue Stage (narrow screens: both stand above the box) */}
      {isVnDialoguePairActive && npc && !useSidePortrait && (
        <div
          style={standAboveDialogue}
          className={`pointer-events-none absolute inset-x-0 z-15 mx-auto max-w-6xl px-4 sm:px-10 flex items-end transition-[bottom] duration-300 ${
            showPlayerDialoguePortrait ? 'justify-between' : 'justify-end'
          }`}
        >
          {/* Player Large on Left (hidden when asleep on another map) */}
          {showPlayerDialoguePortrait && (
            <motion.div
              key={`vn_player_${scene}_${playerGender}`}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-end justify-start"
            >
              <CharacterAuraPortrait
                src={playerPortrait}
                alt={playerGender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy'}
                heightClass=""
                heightPx={playerStandH}
                dimmed={Boolean(activeDialogueLine && !isPlayerSpeakingLine)}
              />
            </motion.div>
          )}

          {/* NPC Large on Right (narrow screens; wide screens use the side portrait below) */}
          {!useSidePortrait && (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${scene}_${npc.id}`}
              initial={{ opacity: 0, x: 24, scale: 0.97 }}
              animate={{
                opacity: pendingLeaveNpcId === currentNpcId ? 0.52 : 1,
                x: pendingLeaveNpcId === currentNpcId ? 18 : 0,
                scale: 1,
              }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-end -space-x-6 sm:-space-x-4 justify-end"
            >
              <CharacterAuraPortrait
                src={npcPortrait}
                alt={npc.name}
                heightClass=""
                heightPx={Math.round(playerStandH * npcFactor * npcStandScale)}
                dimmed={isPlayerSpeakingLine}
              />
              {npc.portraitImgSecondary && (
                <CharacterAuraPortrait
                  src={npc.portraitImgSecondary}
                  alt={npc.name}
                  heightClass=""
                  heightPx={Math.round(playerStandH * npcSecondFactor * npcStandScale)}
                  dimmed={isPlayerSpeakingLine}
                />
              )}
            </motion.div>
          </AnimatePresence>
          )}
        </div>
      )}

      {/* Player facing us, between the left edge and the dialogue box (wide screens) */}
      {useSidePortrait && showPlayerDialoguePortrait && npc && (
        <div
          style={{ left: playerCenterX }}
          className="pointer-events-none absolute bottom-0 z-[16] w-max -translate-x-1/2 transition-[left] duration-300"
        >
          <motion.div
            key={`side_player_${scene}_${playerGender}`}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <CharacterAuraPortrait
              src={playerPortrait}
              alt={playerGender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy'}
              heightClass=""
              heightPx={speakerH}
              grounded={false}
              dimmed={Boolean(activeDialogueLine && !isPlayerSpeakingLine)}
            />
          </motion.div>
        </div>
      )}

      {/* Speaking NPC as a visual-novel portrait beside the dialogue box (wide screens) */}
      {useSidePortrait && npc && (
        <div
          style={{ left: speakerCenterX }}
          className="pointer-events-none absolute bottom-0 z-[16] w-max -translate-x-1/2 transition-[left] duration-300"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`side_${scene}_${npc.id}`}
              initial={{ opacity: 0, x: 24 }}
              animate={{
                opacity: pendingLeaveNpcId === currentNpcId ? 0.52 : 1,
                x: pendingLeaveNpcId === currentNpcId ? 18 : 0,
              }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-end -space-x-8"
            >
              <CharacterAuraPortrait
                src={npcPortrait}
                alt={npc.name}
                heightClass=""
                heightPx={Math.round(speakerH * npcFactor * npcSpeakerScale)}
                grounded={false}
                dimmed={isPlayerSpeakingLine}
              />
              {npc.portraitImgSecondary && (
                <CharacterAuraPortrait
                  src={npc.portraitImgSecondary}
                  alt={npc.name}
                  heightClass=""
                  heightPx={Math.round(speakerH * npcSecondFactor * npcSpeakerScale)}
                  grounded={false}
                  dimmed={isPlayerSpeakingLine}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Gathering Scenes — Witch stands on left or right of the dialogue box (hidden when sleeping) */}
      {isGatheringScene && !isPlayerAsleep && stageSize.w > 0 && useGatherSidePortrait && (
        <div
          style={{ left: gatherCenterX }}
          className="pointer-events-none absolute bottom-0 z-[14] w-max -translate-x-1/2 transition-[left] duration-300"
        >
          <motion.div
            key={`gather_side_${playerGender}_${gatherSide}`}
            initial={{ opacity: 0, x: gatherSide === 'left' ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <CharacterAuraPortrait
              src={gatherSprite(playerGender, gatherSide === 'left')}
              alt="Phù thủy đang hái thuốc"
              heightClass=""
              heightPx={gatherSpeakerH}
              grounded={false}
            />
          </motion.div>
        </div>
      )}
      {isGatheringScene && !isPlayerAsleep && stageSize.w > 0 && !useGatherSidePortrait && (
        <div
          style={standAboveDialogue}
          className={`pointer-events-none absolute inset-x-0 z-[14] mx-auto max-w-6xl px-4 sm:px-10 flex items-end transition-[bottom] duration-300 ${
            gatherSide === 'left' ? 'justify-start' : 'justify-end'
          }`}
        >
          <motion.div
            key={`gather_above_${playerGender}_${gatherSide}`}
            initial={{ opacity: 0, x: gatherSide === 'left' ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <CharacterAuraPortrait
              src={gatherSprite(playerGender, gatherSide === 'left')}
              alt="Phù thủy đang hái thuốc"
              heightClass=""
              heightPx={gatherStandAboveH}
            />
          </motion.div>
        </div>
      )}
      {isCampingHere && stageSize.w > 0 && (
        <div
          style={standAboveDialogue}
          className={`pointer-events-none absolute inset-x-0 z-[14] mx-auto max-w-6xl px-4 sm:px-10 flex items-end transition-[bottom] duration-300 ${
            gatherSide === 'left' ? 'justify-start' : 'justify-end'
          }`}
        >
          <motion.div
            key={`camp_${playerGender}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <CharacterAuraPortrait
              src={campSprite(playerGender)}
              alt="Phù thủy cắm trại qua đêm bên đống lửa"
              heightClass=""
              heightPx={Math.round(Math.min(gatherStandAboveH * 0.82, stageSize.w * 0.55))}
            />
          </motion.div>
        </div>
      )}
      {isGatheringScene && (
        <div className="relative z-[16] mx-auto max-w-6xl h-full pt-4 pb-24 px-4">
          <div className="relative w-full h-full">
            {sceneSpots.map((spot, idx) => {
              const def = HERBS[spot.herbId];
              const acq = getIngredientAcquisition(spot.herbId);
              return (
                <motion.button
                  key={spot.id}
                  type="button"
                  disabled={!spot.available}
                  onClick={() => onHarvestSpot(spot.id)}
                  initial={{ opacity: 0, scale: 0.72, y: 10 }}
                  animate={{
                    opacity: spot.available ? 1 : 0.28,
                    scale: spot.available ? 1 : 0.86,
                    y: 0,
                  }}
                  whileHover={spot.available ? { scale: 1.12, y: -4 } : undefined}
                  whileTap={spot.available ? { scale: 0.92 } : undefined}
                  transition={{
                    duration: 0.36,
                    delay: idx * 0.035,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    left: `${spot.xPercent}%`,
                    top: `${spot.yPercent}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center ${
                    spot.available ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  title={
                    spot.available
                      ? `Nhặt ${def.name} (${acq.tierLabel})`
                      : 'Đã thu hoạch'
                  }
                >
                  <div
                    className={`relative rounded-2xl border p-2 shadow-md transition-colors duration-200 ${
                      spot.available
                        ? acq.tier === 'rare'
                          ? 'border-[#9333ea] bg-[#faf5ff]/95 group-hover:bg-white shadow-[0_0_14px_rgba(147,51,234,0.38)] animate-gentle-float'
                          : 'border-[#7c5c3c]/70 bg-[#fbf6ec]/92 group-hover:border-[#5d4677] group-hover:bg-white'
                        : 'border-dashed border-[#bfa98a] bg-[#f3ead8]/50'
                    }`}
                  >
                    <HerbIconSVG herbId={spot.herbId} size={42} />
                    {spot.available && acq.tier === 'rare' && (
                      <span className="absolute -top-2 -right-2 rounded bg-[#7e22ce] px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
                        Hiếm
                      </span>
                    )}
                  </div>
                  <span className="mt-1 rounded-md bg-[#2c221a]/88 px-2 py-0.5 text-[10px] font-semibold text-[#fbf6ec] whitespace-nowrap shadow">
                    {spot.available ? def.name : 'Đã hái'}
                  </span>
                </motion.button>
              );
            })}
            {sceneDecorSpots.map((dSpot, idx) => {
              const def = COLLECTIBLE_DECOR_MAP[dSpot.decorId];
              if (!def) return null;
              return (
                <motion.button
                  key={dSpot.id}
                  type="button"
                  disabled={!dSpot.available}
                  onClick={() => onHarvestDecorSpot?.(dSpot.id)}
                  initial={{ opacity: 0, scale: 0.72, y: 10 }}
                  animate={{
                    opacity: dSpot.available ? 1 : 0.28,
                    scale: dSpot.available ? 1 : 0.86,
                    y: 0,
                  }}
                  whileHover={dSpot.available ? { scale: 1.12, y: -4 } : undefined}
                  whileTap={dSpot.available ? { scale: 0.92 } : undefined}
                  transition={{
                    duration: 0.36,
                    delay: (sceneSpots.length + idx) * 0.035,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    left: `${dSpot.xPercent}%`,
                    top: `${dSpot.yPercent}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center ${
                    dSpot.available ? 'cursor-pointer' : 'cursor-default'
                  }`}
                  title={
                    dSpot.available
                      ? `Nhặt ${def.name} (Đồ trang trí tiệm miễn phí — không dùng nấu thuốc)`
                      : 'Đã thu thập'
                  }
                >
                  <div
                    className={`relative rounded-2xl border p-2 shadow-md transition-colors duration-200 ${
                      dSpot.available
                        ? 'border-[#2f6f4e]/85 bg-[#f0fdf4]/95 group-hover:border-[#166534] group-hover:bg-white shadow-[0_0_12px_rgba(47,111,78,0.22)]'
                        : 'border-dashed border-[#bfa98a] bg-[#f3ead8]/50'
                    }`}
                  >
                    <img
                      src={def.img}
                      alt={def.name}
                      referrerPolicy="no-referrer"
                      className="w-[42px] h-[42px] object-contain"
                      draggable={false}
                    />
                    {dSpot.available && (
                      <span className="absolute -top-2 -right-2 rounded bg-[#2f6f4e] px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
                        Trang trí
                      </span>
                    )}
                  </div>
                  <span className="mt-1 rounded-md bg-[#1f3d2b]/90 px-2 py-0.5 text-[10px] font-semibold text-[#f0fdf4] whitespace-nowrap shadow">
                    {dSpot.available ? def.name : 'Đã nhặt'}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      )}

      {/* Collapsible Visual Novel Dialogue Box */}
      {!isDecoratingShop && !isPanoramic && (
        <div
          style={shiftDialogue ? { paddingLeft: dialoguePadLeft, paddingRight: dialoguePadRight } : undefined}
          className="absolute inset-x-0 bottom-3 z-20 px-3 sm:px-6 pointer-events-none"
        >
          <div ref={dialogueBoxRef} className="mx-auto max-w-3xl pointer-events-auto">
            {activeNightEmergency && emergencyDef && scene !== 'shop' && (
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#dc2626] bg-[#fef2f2]/95 backdrop-blur-[2px] px-3 py-2 text-xs text-[#7f1d1d] shadow-lg">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-[#dc2626] shrink-0 animate-pulse" />
                  <span className="truncate font-semibold">
                    Khẩn cấp đêm khuya ({activeNightEmergency.triggeredTimeText}):{' '}
                    <strong>{NPCS[emergencyDef.npcId].name}</strong> đang gõ cửa Tiệm Thuốc cần cứu gấp!
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectScene('shop')}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#b91c1c] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#991b1b] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Store className="w-3.5 h-3.5" />
                  Về Tiệm Mở Cửa Ngay
                </button>
              </div>
            )}
            {returnedCommissions.length > 0 && scene !== 'shop' && !isEmergencyActiveInShop && (() => {
              const firstRet = returnedCommissions[0];
              const gNpc = NPCS[firstRet.npcId];
              const herb = HERBS[firstRet.herbId];
              const qty =
                typeof firstRet.deliveredAmount === 'number'
                  ? firstRet.deliveredAmount
                  : firstRet.amount;
              return (
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#0f766e] bg-[#f0fdfa]/95 backdrop-blur-[2px] px-3 py-2 text-xs text-[#134e4a] shadow-lg">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={gNpc.portraitImg}
                      alt={gNpc.name}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 npc-cameo shrink-0"
                    />
                    <span className="truncate">
                      <strong>{gNpc.name}</strong> đã xong chuyến thu thập{' '}
                      <strong>{herb.name}</strong>{' '}
                      {qty > 0 ? `(mang về ${qty})` : '(có tin hoàn tiền)'} và đang chờ ở Tiệm Thuốc!
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectScene('shop')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0f766e] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#115e59] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Về Tiệm nhận hàng
                  </button>
                </div>
              );
            })()}
            {pendingGuildArrivals.length > 0 &&
              !isEmergencyActiveInShop &&
              !activeReturnedCommission &&
              (() => {
                const qId = pendingGuildArrivals[0];
                const qDef = GUILD_QUEST_DEFS[qId];
                const contract = guildQuests[qId]?.contract;
                if (!qDef || !contract) return null;
                const partyIds: NpcId[] =
                  contract.acceptedNpcIds && contract.acceptedNpcIds.length > 0
                    ? contract.acceptedNpcIds
                    : [contract.acceptedNpcId || qDef.adventurerNpcId];
                const leadNpc = NPCS[partyIds[0] || qDef.adventurerNpcId];
                return (
                  <div className="mb-2 rounded-xl border-2 border-[#5d4677] bg-[#f5f0fb]/96 backdrop-blur-[2px] px-3 py-2.5 text-xs text-[#2c221a] shadow-lg">
                    <div className="flex items-start gap-2.5">
                      <img
                        src={leadNpc.portraitImg}
                        alt={leadNpc.name}
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 npc-cameo shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[#4a3761]">
                          {formatPartyNames(partyIds)} ghé gặp báo tin nhận ủy thác!
                        </div>
                        <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#3b2a52]">
                          “{buildAdventurerArrivalDialogue(qId, contract, playerGender)}”
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
                      {onAcknowledgeGuildArrival && (
                        <>
                          <button
                            type="button"
                            onClick={() => onAcknowledgeGuildArrival(qId, false)}
                            className="rounded-lg border border-[#cfc2dd] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5d4677] hover:bg-[#efe8f8] cursor-pointer"
                          >
                            Đã rõ
                          </button>
                          <button
                            type="button"
                            onClick={() => onAcknowledgeGuildArrival(qId, true)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#4a3761] cursor-pointer"
                          >
                            <ScrollText className="w-3.5 h-3.5" />
                            Phổ biến manh mối &amp; Xuất phát
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            {(scene === 'shop' || scene === 'plaza' || scene === 'guild') &&
              onOpenGuildHouse &&
              !isEmergencyActiveInShop &&
              !activeReturnedCommission &&
              !isPlayerAsleep &&
              (() => {
                if (firstAcceptedQuestId && !pendingGuildArrivals.includes(firstAcceptedQuestId)) {
                  const qDef = GUILD_QUEST_DEFS[firstAcceptedQuestId];
                  const contract = guildQuests[firstAcceptedQuestId]?.contract;
                  const partyIds: NpcId[] =
                    contract?.acceptedNpcIds && contract.acceptedNpcIds.length > 0
                      ? contract.acceptedNpcIds
                      : [contract?.acceptedNpcId || qDef.adventurerNpcId];
                  const leadNpc = NPCS[partyIds[0] || qDef.adventurerNpcId];
                  return (
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#cfc2dd] bg-[#fbf6ec]/92 backdrop-blur-[2px] px-3 py-2 text-xs text-[#2c221a] shadow-lg">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={leadNpc.portraitImg}
                          alt={leadNpc.name}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 npc-cameo shrink-0"
                        />
                        <span className="truncate">
                          <strong>{formatPartyNames(partyIds)}</strong> đã ký nhận ủy thác{' '}
                          <strong className="text-[#5d4677]">{qDef.relicName}</strong> và đang chờ bạn!
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenGuildHouse(firstAcceptedQuestId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ScrollText className="w-3.5 h-3.5" />
                        Kể manh mối &amp; Xuất phát
                      </button>
                    </div>
                  );
                }
                if (firstPostedQuestId) {
                  const qDef = GUILD_QUEST_DEFS[firstPostedQuestId];
                  const receptionist = NPCS.thao_chi;
                  return (
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#bae6fd] bg-[#fbf6ec]/92 backdrop-blur-[2px] px-3 py-2 text-xs text-[#2c221a] shadow-lg">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={receptionist.portraitImg}
                          alt={receptionist.name}
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 npc-cameo shrink-0"
                        />
                        <span className="truncate">
                          Ủy thác <strong className="text-[#0369a1]">{qDef.relicName}</strong> đang treo tại bảng Hội — hỏi lễ tân <strong>{receptionist.name}</strong> xem có ai nhận chưa!
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {scene === 'guild' ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (currentNpcId !== 'thao_chi') onSelectNpc('thao_chi');
                              handleInquireReceptionistStatus(firstPostedQuestId);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0369a1] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#075985] cursor-pointer whitespace-nowrap"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Hỏi Thảo Chi
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onSelectScene('guild')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#0369a1] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#075985] cursor-pointer whitespace-nowrap"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            Vào Hội hỏi Thảo Chi
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onOpenGuildHouse(firstPostedQuestId)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer whitespace-nowrap"
                        >
                          <ScrollText className="w-3.5 h-3.5" />
                          Xem Bảng
                        </button>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
            {isShopIdleOrResting ? null : isDialogueCollapsed ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/80 backdrop-blur-[2px] px-3.5 py-2 text-[#2c221a] shadow-lg">
                <span className="text-xs font-semibold truncate">{collapsedSummaryTitle}</span>
                <button
                  type="button"
                  onClick={() => setIsDialogueCollapsed(false)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  Mở hộp thoại
                </button>
              </div>
            ) : isEmergencyActiveInShop && activeNightEmergency && emergencyDef && npc ? (
              /* Late-Night Emergency Story Event Dialogue Box (after-hours exception) */
              <div className="rounded-2xl border-2 border-[#b91c1c] bg-[#fffaf5]/95 backdrop-blur-[3px] p-3.5 sm:p-4 text-[#2c221a] shadow-2xl">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#f3d4cc]">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#b91c1c] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      <AlertTriangle className="w-3 h-3" />
                      Khẩn Cấp Đêm Khuya · {activeNightEmergency.triggeredTimeText}
                    </span>
                    <span className="rounded-md border border-[#fca5a5] bg-[#fef2f2] px-1.5 py-0.5 text-[10px] font-bold text-[#991b1b] tabular-nums">
                      d100: {activeNightEmergency.d100Roll}
                    </span>
                    <span className="text-sm font-bold text-[#2c221a] truncate">
                      {emergencyLine ? emergencyLine.speaker : npc.name}
                    </span>
                    <span className="text-[11px] text-[#991b1b] font-semibold hidden sm:inline">
                      · {emergencyDef.urgencyTag}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <AffectionBadge
                      points={npcHearts[npc.id] || 0}
                      romance={npcRomance[npc.id]}
                      className="rounded-md bg-[#fdecec] px-2 py-0.5 text-[11px] font-semibold text-[#9f1239]"
                    />
                    <button
                      type="button"
                      onClick={() => setIsDialogueCollapsed(true)}
                      className="rounded-lg border border-[#e5c9c2] bg-[#f9ece8] p-1 text-[#7f1d1d] hover:bg-[#f3d4cc] cursor-pointer"
                      title="Thu gọn"
                      aria-label="Thu gọn"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {!activeNightEmergency.storyCompleted && emergencyLine ? (
                  <div className="space-y-3">
                    <p className="text-xs sm:text-sm leading-relaxed text-[#2c221a]">
                      “{formatNpcDialogue(emergencyLine.text, playerGender, emergencyDef.npcId)}”
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] font-medium text-[#7c5c3c]">
                        Diễn biến {activeNightEmergency.storyStep + 1} / {emergencyDef.storyLines.length}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {matchingEmergencyPotions.length > 0 && onSkipToEmergencyDelivery && (
                          <button
                            type="button"
                            onClick={onSkipToEmergencyDelivery}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#166534] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#14532d] transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            Đã có thuốc ({matchingEmergencyPotions.length}) — Giao ngay
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={onAdvanceEmergencyStory}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#b91c1c] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#991b1b] transition-colors cursor-pointer"
                        >
                          <span>
                            {activeNightEmergency.storyStep + 1 < emergencyDef.storyLines.length
                              ? 'Đọc tiếp'
                              : 'Xem nhu cầu & giao thuốc'}
                          </span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-xs sm:text-sm leading-relaxed text-[#2c221a]">
                      {emergencyDef.potionRequestPrompt}
                    </p>
                    <div className="rounded-xl border border-[#eed6c4] bg-[#fdf3e7] px-3 py-2 text-[11px] text-[#5c3d28]">
                      <span className="font-bold text-[#7c2d12]">Thuốc phù hợp: </span>
                      {emergencyDef.acceptedPotions
                        .map((pid) => POTIONS[pid]?.name || pid)
                        .join(' · ')}
                      <span className="ml-2 font-semibold text-[#166534]">
                        (Thưởng khẩn cấp: +{emergencyDef.rewardGoldBonus} Vàng · +{emergencyDef.rewardReputation} Uy tín
                        {emergencyDef.secondaryHeartNpcId &&
                          ` · +${emergencySecondaryGain(emergencyDef.secondaryHeartNpcId, activeNightEmergency.triggeredDay)}♥ ${NPCS[emergencyDef.secondaryHeartNpcId].name}`}{' '}
                        + Quà thảo mộc · ♥ của {NPCS[emergencyDef.npcId].name} ghi ở từng lọ)
                      </span>
                    </div>

                    {matchingEmergencyPotions.length > 0 ? (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {matchingEmergencyPotions.slice(0, 4).map((item) => {
                          const disp = getPotionDisplay(item);
                          const totalGold = item.sellPrice + emergencyDef.rewardGoldBonus;
                          const paidHearts = emergencyHeartGain(emergencyDef.npcId, item, false, activeNightEmergency.triggeredDay);
                          const freeHearts = emergencyHeartGain(emergencyDef.npcId, item, true, activeNightEmergency.triggeredDay);
                          return (
                            <div
                              key={item.uid}
                              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-1.5"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <PotionBottleSVG
                                  vial={item.vial}
                                  liquidColor={disp.liquidColor}
                                  highlightColor={disp.liquidHighlight}
                                  quality={item.quality}
                                  size={26}
                                />
                                <span className="text-xs font-bold text-[#14532d] truncate">
                                  {disp.name}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onResolveEmergencyWithPotion(item.uid, false)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#166534] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#14532d] transition-colors cursor-pointer whitespace-nowrap"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  Giao thuốc (+{totalGold} Vàng · +{paidHearts}♥)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onResolveEmergencyWithPotion(item.uid, true)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#166534] bg-white px-2.5 py-1 text-[11px] font-bold text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer whitespace-nowrap"
                                  title="Không nhận tiền vàng — vẫn nhận quà thảo mộc cảm ơn, Uy tín & thiện cảm"
                                >
                                  <Heart className="w-3 h-3 text-[#e11d48]" />
                                  Giao miễn phí (+{freeHearts}♥, không nhận tiền)
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-[11px] text-[#991b1b]">
                        Trong túi chưa có bình thuốc phù hợp. Hãy nhấn <strong>Ra Vạc Pha Gấp Ngay</strong> (yêu cầu khẩn cấp đã được ghim khung đỏ ở đầu Sổ Tay Hái Thuốc bên cạnh vạc!).
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={onOpenBrew}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Flame className="w-3.5 h-3.5" />
                        Ra Vạc Pha Gấp Ngay
                      </button>
                      <button
                        type="button"
                        onClick={onResolveEmergencyFirstAid}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#5c4938] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                        title="Dùng khi tiệm chưa kịp pha thuốc: gói thảo mộc sơ cứu tạm để khách yên tâm rời đi"
                      >
                        Gói thảo mộc sơ cứu tạm
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : activeReturnedCommission && npc && currentNpcId ? (
              /* Gatherer Returning to Shop with Roleplay Delivery / Partial / Refund */
              (() => {
                const comm = activeReturnedCommission;
                const herb = HERBS[comm.herbId];
                const partner = comm.partnerNpcId ? NPCS[comm.partnerNpcId] : null;
                const qty =
                  typeof comm.deliveredAmount === 'number' ? comm.deliveredAmount : comm.amount;
                const refund = comm.refundGold || 0;
                const outcomeKind = comm.outcomeKind || 'full';
                const badgeClass =
                  outcomeKind === 'full'
                    ? 'bg-[#166534] text-white'
                    : outcomeKind === 'partial'
                      ? 'bg-[#b45309] text-white'
                      : 'bg-[#991b1b] text-white';
                const badgeText =
                  outcomeKind === 'full'
                    ? 'Giao Hàng Đủ'
                    : outcomeKind === 'partial'
                      ? 'Giao Thiếu Do Sự Cố'
                      : 'Không Mang Được Hàng';
                return (
                  <div className="rounded-2xl border-2 border-[#0f766e] bg-[#fbf6ec]/95 backdrop-blur-[2px] text-[#2c221a] shadow-[0_14px_36px_rgba(0,0,0,0.4)] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#d5e7e3]">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${badgeClass}`}
                        >
                          {badgeText}
                        </span>
                        <span className="font-display text-sm sm:text-base font-bold text-[#2c221a]">
                          {npc.name}
                          {partner ? ` & ${partner.name}` : ''}
                        </span>
                        {comm.brokerNpcId && (
                          <span className="rounded-md bg-[#ede9fe] px-2 py-0.5 text-[10px] font-semibold text-[#5b21b6]">
                            Phái đi bởi {NPCS[comm.brokerNpcId].name}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsDialogueCollapsed(true)}
                        className="rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
                        title="Thu gọn hộp thoại"
                        aria-label="Thu gọn hộp thoại"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#2c221a]">
                      “{displayedSpeech}”
                    </p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#e5d8c3]">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        {qty > 0 && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-1 text-[#166534]">
                            <HerbIconSVG herbId={comm.herbId} size={18} />+{qty} {herb.name}
                          </span>
                        )}
                        {refund > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2.5 py-1 text-[#b45309]">
                            Hoàn cọc +{refund} Vàng
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onSettleCommissionReturn?.(comm.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f766e] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#115e59] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        {qty > 0 && refund > 0
                          ? `Nhận ${qty} ${herb.name} & ${refund} Vàng`
                          : qty > 0
                            ? `Nhận ${qty} ${herb.name} & cảm ơn`
                            : `Nhận lại ${refund} Vàng & thông cảm`}
                      </button>
                    </div>
                  </div>
                );
              })()
            ) : (scene === 'plaza' || scene === 'guild') && !npc ? (
              /* Quiet Outdoor Bar after an NPC says goodbye & leaves, or during deep night */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/82 backdrop-blur-[2px] px-4 py-2.5 text-[#2c221a] shadow-xl">
                <div className="text-xs sm:text-sm text-[#5c4938] flex-1 min-w-[200px]">
                  {isPlayerAsleep
                    ? 'Bạn đang ngủ ở tiệm.'
                    : scene === 'guild'
                      ? schedulePeriod === 'night'
                        ? 'Đêm khuya, lễ tân đã nghỉ.'
                        : 'Sảnh Hội đang vắng.'
                      : plazaNpcIds.length > 0
                        ? `Quanh quảng trường còn ${plazaNpcIds.length} người.`
                        : schedulePeriod === 'night'
                          ? 'Đêm khuya, dân làng đã về nhà.'
                          : 'Quảng trường đang vắng.'}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {!isPlayerAsleep && scene === 'guild' && onOpenGuildHouse && (
                    <button
                      type="button"
                      onClick={() => onOpenGuildHouse()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ScrollText className="w-3.5 h-3.5" />
                      Bảng Ủy Thác
                    </button>
                  )}
                  {!isPlayerAsleep &&
                    scene === 'guild' &&
                    isNpcAvailableAtClock('thao_chi', clockMinute, { rarePresentNpcs }) &&
                    !waitingShopVisitors.includes('thao_chi') && (
                      <button
                        type="button"
                        onClick={() => handleSwitchNpc('thao_chi')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfc2dd] bg-[#f4effa] px-3 py-1.5 text-xs font-semibold text-[#5d4677] hover:bg-[#e8def5] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        Gặp Lễ Tân Thảo Chi
                      </button>
                    )}
                  {scene === 'plaza' && plazaNpcIds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRotateNpc}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      {isPlayerAsleep ? 'Xem Người Khác' : 'Gặp Người Khác'}
                    </button>
                  )}
                  {scene === 'plaza' && (
                    <button
                      type="button"
                      onClick={onOpenNpcDirectory}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Users className="w-3.5 h-3.5" />
                      Chọn NPC
                    </button>
                  )}
                  {scene === 'plaza' && (
                    <button
                      type="button"
                      onClick={() => onSelectScene('guild')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfc2dd] bg-[#f4effa] px-3 py-1.5 text-xs font-semibold text-[#5d4677] hover:bg-[#e8def5] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ScrollText className="w-3.5 h-3.5" />
                      Hội Mạo Hiểm Giả
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsDialogueCollapsed(true)}
                    className="rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
                    title="Thu gọn"
                    aria-label="Thu gọn"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (scene === 'shop' || scene === 'plaza' || scene === 'guild') && npc && currentNpcId ? (
              <div className="rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/80 backdrop-blur-[2px] text-[#2c221a] shadow-[0_14px_36px_rgba(0,0,0,0.4)] p-3 sm:p-4">
                {/* Speaker Nameplate & Compact Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm sm:text-base font-bold text-[#2c221a]">
                      {currentLine ? currentLine.speaker : npc.name}
                    </span>
                    {!isPlayerSpeakingLine && (
                      <span className="text-[11px] text-[#6d5a47]">
                        {npc.role}
                        {npc.isUltraRare ? ' · Hiếm gặp' : ''}
                      </span>
                    )}
                    {npcScheduleInfo && (schedulePeriod !== 'day' || !npcScheduleInfo.available) && (
                      <span className="rounded-md border border-[#cfc2dd] bg-[#f4effa] px-1.5 py-0.5 text-[10px] font-semibold text-[#4a3761]">
                        {npcScheduleInfo.shortTag}
                      </span>
                    )}
                    <AffectionBadge
                      points={npcHearts[currentNpcId] || 0}
                      romance={npcRomance[currentNpcId]}
                      className="text-xs font-semibold text-[#b91c1c]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {!isPlayerAsleep && pendingLeaveNpcId === currentNpcId ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1 text-[11px] font-semibold text-[#6d5a47] whitespace-nowrap">
                        <LogOut className="w-3 h-3" />
                        {scene === 'shop' ? 'Đang rời tiệm...' : 'Đang rời đi...'}
                      </span>
                    ) : activeOrder && !hasAlreadyBoughtToday && !isPlayerAsleep ? (
                      <span className="text-[11px] font-semibold text-[#5d4677] hidden sm:inline">
                        {hasMatchingPotion ? 'Cần mua thuốc (Có sẵn)' : 'Cần mua thuốc (Chưa có)'}
                      </span>
                    ) : null}
                    {scene === 'plaza' && (
                      <button
                        type="button"
                        onClick={() => onSelectScene('guild')}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#cfc2dd] bg-[#f4effa] px-2 py-1 text-[11px] font-semibold text-[#5d4677] hover:bg-[#e8def5] transition-colors cursor-pointer whitespace-nowrap"
                        title="Vào Hội Mạo Hiểm Giả Làng Sương gặp lễ tân Thảo Chi & tổ đội"
                      >
                        <ScrollText className="w-3 h-3" />
                        Hội Mạo Hiểm Giả
                      </button>
                    )}
                    {!isPlayerAsleep && scene === 'guild' && currentNpcId !== 'thao_chi' && onOpenGuildHouse && (
                      <button
                        type="button"
                        disabled={isCurrentNpcLeaving}
                        onClick={() => onOpenGuildHouse()}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
                        title="Mở bảng & quầy ủy thác của lễ tân Thảo Chi"
                      >
                        <ScrollText className="w-3 h-3" />
                        Bảng Ủy Thác
                      </button>
                    )}
                    {scene === 'plaza' && (
                      <button
                        type="button"
                        onClick={onOpenNpcDirectory}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                        title="Mở danh sách dân làng & thành viên Hội"
                      >
                        <Users className="w-3 h-3" />
                        Chọn NPC
                      </button>
                    )}
                    {(scene === 'plaza' || (scene === 'shop' && remainingShopCustomers.length > 1)) && (
                      <button
                        type="button"
                        onClick={handleRotateNpc}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Users className="w-3 h-3" />
                        Đổi người
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsDialogueCollapsed(true)}
                      className="rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
                      title="Thu gọn hộp thoại"
                      aria-label="Thu gọn hộp thoại"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Dialogue Body */}
                <p className="text-xs sm:text-sm leading-relaxed text-[#2c221a] min-h-[2.2rem]">
                  {isPlayerAsleep && scene !== 'shop' ? displayedSpeech : `“${displayedSpeech}”`}
                </p>

                {/* Interactive Scripted VN Replies & Actions (locked when protagonist is asleep,
                    faded and locked while the NPC is leaving) */}
                <div
                  inert={isCurrentNpcLeaving}
                  className={`mt-2.5 pt-2.5 border-t border-[#e5d8c3] transition-opacity ${
                    isCurrentNpcLeaving ? 'opacity-45' : ''
                  }`}
                >
                  {isPlayerAsleep && scene !== 'shop' ? (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5d4677]">
                        <Lock className="w-3.5 h-3.5" />
                        Bạn đang ngủ ở tiệm.
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectScene('shop')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Store className="w-3.5 h-3.5" />
                        Về Tiệm Thuốc
                      </button>
                    </div>
                  ) : vnMode === 'story' && currentStoryChapter &&
                    isConfessionScene && storyLineIdx + 1 >= currentStoryChapter.length ? (
                    <div className="flex flex-wrap items-center justify-between w-full gap-2">
                      <span className="text-xs text-[#6d5a47]">Bạn trả lời {npc.name}:</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={romanceBlocked}
                          onClick={() => handleNextStoryLine('romance')}
                          title={romanceBlocked && romancePartner ? `Bạn đang hẹn hò với ${NPCS[romancePartner].name}` : undefined}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#db2777] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#be185d] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Heart className="w-3.5 h-3.5 fill-current" />
                          Tỏ lòng
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNextStoryLine('friend')}
                          className="rounded-xl border border-[#bfa98a] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#47382b] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                        >
                          Giữ tình bạn
                        </button>
                      </div>
                    </div>
                  ) : vnMode === 'story' && currentStoryChapter ? (
                    <div className="flex items-center justify-between w-full gap-3">
                      <span className="text-xs text-[#6d5a47]">
                        {nextStory?.kind === 'scene' ? `Kỷ niệm riêng với ${npc.name}` : `${npc.name} đang kể chuyện`}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setVnMode('greeting')}
                          className="rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#47382b] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                        >
                          Quay lại
                        </button>
                        <button
                          type="button"
                          onClick={() => handleNextStoryLine()}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#5d4677] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                        >
                          <span>
                            {storyLineIdx + 1 < currentStoryChapter.length
                              ? 'Đọc tiếp'
                              : `Nghe xong (+${storyListenGain(npc.id, day)} ♥)`}
                          </span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : vnMode === 'request' && directDeal && currentNpcId ? (
                    /* Asking this adventurer directly, no guild board */
                    <div className="space-y-1.5">
                      <div className="rounded-lg border border-[#e4d6c0] bg-[#fbf6ec] px-3 py-1.5 text-xs italic text-[#47382b]">
                        Bạn: “{directDeal.askLine}”
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {directPotion && (
                          <button
                            type="button"
                            onClick={() =>
                              closeDirectRequest(
                                onDirectQuestRequest!(directDeal.questId, currentNpcId, directPotion.uid),
                              )
                            }
                            className="rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                          >
                            Đưa {getPotionDisplay(directPotion).name} + {directDeal.gold} Vàng
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            closeDirectRequest(onDirectQuestRequest!(directDeal.questId, currentNpcId, null))
                          }
                          className="rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                        >
                          Trả {directDeal.gold + directDeal.substituteGold} Vàng (gồm tiền thuốc)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVnMode('greeting');
                            setCustomNpcSpeech('Ừ, cứ suy nghĩ đi. Lúc nào cần thì tìm {ta}.');
                          }}
                          className="rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-3 py-1.5 text-xs font-semibold text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
                        >
                          Để {say('{xung}')} suy nghĩ đã
                        </button>
                      </div>
                    </div>
                  ) : vnMode === 'farewell' && pendingOrder ? (
                    /* Saying goodbye while the customer still waits to buy (plan 3.3) */
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#5c4938]">
                          {npc.name} vẫn đang chờ mua thuốc. Bạn nói gì?
                        </span>
                        <button
                          type="button"
                          onClick={() => setVnMode('greeting')}
                          className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
                        >
                          Quay lại
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {(['A', 'B', 'C', 'D', 'E'] as FarewellChoice[]).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleFarewellChoice(c)}
                            className={`rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer ${
                              c === 'E' ? 'sm:col-span-2' : ''
                            }`}
                          >
                            “{say(MC_FAREWELL_LINES[c])}”
                          </button>
                        ))}
                        {canAskSupplyWait && (
                          <button
                            type="button"
                            onClick={() => handleQuickReply('supply_wait')}
                            className="sm:col-span-2 rounded-xl border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-left text-xs font-medium text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer"
                          >
                            “{say(MC_SUPPLY_WAIT_LINE)}”
                          </button>
                        )}
                      </div>
                    </div>
                  ) : vnMode === 'caught' && lieCheck ? (
                    /* The customer saw through "sold out" (plan 3.9) */
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-[#5c4938]">
                        {lieCheck.clue.certain ? `${npc.name} đã thấy lọ thuốc.` : `${npc.name} hơi ngờ ngợ.`} Bạn trả lời:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCaughtResponse('correct')}
                          className="rounded-xl border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-left text-xs font-medium text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer"
                        >
                          “{say(lieCheck.clue.certain ? MC_CORRECT_LINE : MC_CORRECT_SUSPECT_LINE)}”
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCaughtResponse(lieCheck.clue.certain ? 'keep' : 'deny')}
                          className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                        >
                          “{say(lieCheck.clue.certain ? MC_KEEP_LINE : MC_DENY_LINE)}”
                        </button>
                      </div>
                    </div>
                  ) : vnMode === 'reply' ? (
                    /* Player Dialogue Response Choices */
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-[#5c4938]">
                          Chọn chủ đề trò chuyện cùng {npc.name}:
                        </span>
                        <button
                          type="button"
                          onClick={() => setVnMode('greeting')}
                          className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
                        >
                          Quay lại
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {activeOrder && !hasAlreadyBoughtToday ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('wait_brew')}
                              className="rounded-xl border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-left text-xs font-medium text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer"
                            >
                              “{say('Để {xung} ra vạc pha ngay nhé, {goi} ngồi nghỉ chút xíu thôi{ạ}!')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('smalltalk_work')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#5d4677] hover:bg-[#f2f9f4] transition-colors cursor-pointer"
                            >
                              “{say('Hôm nay công việc của {goi} thế nào rồi{ạ}?')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('smalltalk_village')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “{say('Ngoài làng hôm nay có chuyện gì vui, {goi} kể {xung} nghe với!')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('out_of_ingredients')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “{say(MC_FAREWELL_LINES.B)}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('out_of_supplies')}
                              className="sm:col-span-2 rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “{say(MC_FAREWELL_LINES.E)}”
                            </button>
                            {canAskSupplyWait && (
                              <button
                                type="button"
                                onClick={() => handleQuickReply('supply_wait')}
                                className="sm:col-span-2 rounded-xl border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-left text-xs font-medium text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer"
                              >
                                “{say(MC_SUPPLY_WAIT_LINE)}”
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('smalltalk_work')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#5d4677] hover:bg-[#f2f9f4] transition-colors cursor-pointer"
                            >
                              “{say('Hôm nay công việc của {goi} ở làng thế nào rồi{ạ}?')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('smalltalk_village')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “{say('Ngoài làng hôm nay có chuyện gì vui, {goi} kể {xung} nghe với!')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('smalltalk_tea')}
                              className="rounded-xl border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-left text-xs font-medium text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer"
                            >
                              “{say('Mời {goi} tách trà ấm, {goi} thích vị thuốc nào nhất{ạ}?')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('ask_tip')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#5d4677] hover:bg-[#f2f9f4] transition-colors cursor-pointer"
                            >
                              “{say('{Goi} có biết chỗ nào tìm được nguyên liệu quý quanh vùng không{ạ}?')}”
                            </button>
                            <button
                              type="button"
                              onClick={handleTapFarewell}
                              className="sm:col-span-2 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-3 py-1.5 text-left text-xs font-medium text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
                            >
                              “{say('{Xung} chào {goi}{ạ}, hôm khác rảnh lại ghé chơi nhé!')}” ({scene === 'shop' ? 'Tiễn khách' : 'Chào tạm biệt'})
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Standard Action Row */
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {currentNpcId === 'thao_chi' && onOpenGuildHouse && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (firstPostedQuestId) {
                                  handleInquireReceptionistStatus(firstPostedQuestId);
                                } else if (firstAcceptedQuestId) {
                                  onOpenGuildHouse(firstAcceptedQuestId, 'mine');
                                } else {
                                  onOpenGuildHouse(firstEncounteredQuestId || undefined, 'mine');
                                }
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0369a1] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#075985] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              {firstPostedQuestId
                                ? 'Hỏi Tình Trạng Ủy Thác'
                                : firstAcceptedQuestId
                                  ? 'Ủy Thác Đã Có Đội Nhận!'
                                  : 'Xem Ủy Thác Của Bạn'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenGuildHouse(undefined, 'village')}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#fef3c7] px-3 py-1.5 text-xs font-semibold text-[#78350f] hover:bg-[#fde68a] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Users className="w-3.5 h-3.5" />
                              Ủy Thác Dân Làng
                            </button>
                          </>
                        )}
                        {scene === 'guild' && currentNpcId !== 'thao_chi' && (
                          <button
                            type="button"
                            onClick={() => handleSwitchNpc('thao_chi')}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfc2dd] bg-[#f4effa] px-3 py-1.5 text-xs font-semibold text-[#5d4677] hover:bg-[#e8def5] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ScrollText className="w-3.5 h-3.5" />
                            Gặp Lễ Tân Thảo Chi
                          </button>
                        )}
                        {hasVendorShop && !isServedLingering && (
                          <button
                            type="button"
                            onClick={() => onOpenNpcShopModal(currentNpcId, 'shop')}
                            className={`inline-flex items-center gap-1.5 rounded-xl ${activeOrder && !hasAlreadyBoughtToday ? 'border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8]' : 'bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761]'} transition-colors cursor-pointer whitespace-nowrap`}
                          >
                            <Store className="w-3.5 h-3.5" />
                            {currentNpcId === 'ba_tung'
                              ? 'Vào Tiệm Mộc'
                              : currentNpcId === 'lyra'
                                ? 'Quầy Chiêm Tinh'
                                : currentNpcId === 'lao_thao'
                                  ? 'Mua Lọ & NL'
                                  : currentNpcId === 'linh_lan'
                                    ? 'Mua Giấy & NL'
                                    : 'Mua Nguyên Liệu'}
                          </button>
                        )}
                        {activeOrder && !hasAlreadyBoughtToday && (
                          <button
                            type="button"
                            onClick={() => {
                              setSellHighlight(false);
                              onOpenNpcShopModal(currentNpcId, 'order');
                            }}
                            className={`inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap ${sellHighlight ? 'ring-2 ring-[#f59e0b] ring-offset-1 animate-pulse' : ''}`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Bán Thuốc
                          </button>
                        )}
                        {!isServedLingering && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!pendingOrder) return onOpenNpcShopModal(currentNpcId, 'gather');
                            // Plan 3.8: the customer reminds you of their potion first.
                            setCustomNpcSpeech(say(GATHER_WHILE_WAITING_LINE));
                            const id = currentNpcId;
                            window.setTimeout(() => onOpenNpcShopModal(id, 'gather'), 1200);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                          title={
                            reputation < MIN_COMMISSION_REPUTATION
                              ? `Cần ${MIN_COMMISSION_REPUTATION} Uy tín để mở khóa nhờ thu thập`
                              : `Nhờ ${NPCS[currentNpcId].name} đi thu thập nguyên liệu`
                          }
                        >
                          {reputation < MIN_COMMISSION_REPUTATION ? (
                            <Lock className="w-3.5 h-3.5 text-[#9a3412]" />
                          ) : (
                            <Compass className="w-3.5 h-3.5 text-[#0f766e]" />
                          )}
                          Nhờ Thu Thập
                        </button>
                        )}
                        {directDeal && !isServedLingering && (
                          <button
                            type="button"
                            onClick={() => {
                              setVnMode('request');
                              setCustomNpcSpeech(directDeal.replyLine);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#b45309] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors cursor-pointer whitespace-nowrap"
                            title={directDeal.askLine}
                          >
                            <Users className="w-3.5 h-3.5" />
                            Nhờ Giúp: {GUILD_QUEST_DEFS[directDeal.questId].monsterName}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setVnMode('reply')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Trò Chuyện
                        </button>
                        {!toldStoryToday && nextStory && (
                        <button
                          type="button"
                          onClick={handleStartStory}
                          disabled={nextStory.kind === 'locked'}
                          title={nextStory.kind === 'locked' ? `Cần đạt mốc ${nextStory.needLabel} (${nextStory.need} thiện cảm)` : undefined}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                            nextStory.kind === 'scene'
                              ? 'border-[#f9a8d4] bg-[#fdf2f8] text-[#9d174d] hover:bg-[#fce7f3] cursor-pointer'
                              : nextStory.kind === 'locked'
                                ? 'border-[#dfd1ba] bg-[#f3ead8] text-[#9c8a75] cursor-not-allowed'
                                : 'border-[#bfa98a] bg-white text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer'
                          }`}
                        >
                          {nextStory.kind === 'scene' ? (
                            <Heart className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <BookOpen className="w-3.5 h-3.5" />
                          )}
                          {nextStory.kind === 'scene'
                            ? 'Kỷ Niệm Riêng'
                            : nextStory.kind === 'locked'
                              ? `Cần mốc ${nextStory.needLabel}`
                              : 'Nghe Kể Chuyện'}
                        </button>
                        )}
                        {pendingLeaveNpcId !== currentNpcId && (
                          <button
                            type="button"
                            onClick={handleTapFarewell}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1.5 text-xs font-semibold text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                            title={
                              isServedLingering
                                ? say(MC_SEE_OFF_LINE)
                                : scene === 'shop'
                                  ? 'Chào tạm biệt để khách rời tiệm'
                                  : 'Chào tạm biệt để NPC rời đi'
                            }
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            {isServedLingering ? 'Tiễn khách' : 'Tạm biệt'}
                          </button>
                        )}
                      </div>
                      {activeOrder && !hasAlreadyBoughtToday && (
                        <div className="text-[11px] text-[#6d5a47]">
                          Cần:{' '}
                          <span className="font-semibold text-[#5d4677]">
                            {activeOrder.acceptedPotions
                              .slice(0, 2)
                              .map((id) => POTIONS[id].name)
                              .join(' / ')}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Gathering Map VN Exploration Box (All 9 Biomes) */
              <motion.div
                key={`explore_box_${scene}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/80 backdrop-blur-[2px] text-[#2c221a] shadow-[0_14px_36px_rgba(0,0,0,0.4)] p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm sm:text-base font-bold text-[#2c221a]">
                      {activeGatheringMeta ? activeGatheringMeta.name : 'Rừng Sương Mù'}
                    </span>
                    <span className="text-xs text-[#6d5a47] tabular-nums">
                      · Còn {availableCount}/{sceneSpots.length} nguyên liệu
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGatherSide((s) => (s === 'left' ? 'right' : 'left'))}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                      title="Đổi vị trí nhân vật sang bên trái hoặc phải hộp thoại"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                      {gatherSide === 'left' ? 'Bên trái' : 'Bên phải'}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenForecast}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3 h-3" />
                      Dự Báo
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsDialogueCollapsed(true)}
                      className="rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
                      title="Thu gọn"
                      aria-label="Thu gọn"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {isCampingHere ? (
                  <p className="text-xs sm:text-sm text-[#5d4677] leading-relaxed inline-flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    Bạn đang ngủ bên đống lửa trại. Sáng mai mới thu dọn và đi tiếp được.
                  </p>
                ) : (
                <p className="text-xs sm:text-sm text-[#47382b] leading-relaxed">
                  “{activeGatheringMeta ? activeGatheringMeta.description : ''}”
                </p>
                )}

                {/* Quick 9-map travel strip */}
                {!isCampingHere && (
                <div className="mt-2 flex flex-wrap items-center gap-1">
                  {GATHERING_SCENE_IDS.map((mId) => {
                    const m = GATHERING_SCENES_META[mId];
                    const active = scene === mId;
                    return (
                      <button
                        key={mId}
                        type="button"
                        onClick={() => onSelectScene(mId)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#5d4677] text-white shadow-sm'
                            : 'bg-[#f3ead8] text-[#5c4938] hover:bg-[#e5d8c3]'
                        }`}
                      >
                        {m.shortLabel}
                      </button>
                    );
                  })}
                </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
