import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Flame,
  Heart,
  LogOut,
  MessageCircle,
  Moon,
  Move,
  ScrollText,
  ShoppingBag,
  Sparkles,
  Store,
  Sunrise,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  GuildQuestId,
  GuildQuestState,
  HERBS,
  HerbId,
  NPCS,
  NpcId,
  POTIONS,
  PlacedShopItem,
  PlacedShopPotion,
  PlayerGender,
  PotionItem,
  SHOP_DECOR_CATALOG,
  SceneId,
  ShopEntityPlacement,
  TimePhase,
  UpgradeId,
  formatNpcDialogue,
  getIngredientAcquisition,
  getPotionDisplay,
} from '../types/game';
import {
  GUILD_QUEST_DEFS,
  GUILD_QUEST_ORDER,
  formatPartyNames,
} from '../game/guildQuests';
import {
  ActiveNightEmergency,
  NIGHT_EMERGENCY_DEFS,
} from '../game/nightEmergencies';
import { PlayerRestState } from '../game/timeSystem';
import {
  ConversationTopic,
  getContextualTimeRemark,
  getNpcAllStories,
  getScriptedTopicReply,
} from '../game/npcDialogueHelper';
import { SceneBackdrop2D } from './SceneBackdrop2D';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { ShopRoomDecorator } from './ShopRoomDecorator';
import { ShopAmbientEffects } from './ShopAmbientEffects';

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
  npc_aria: 1.103,
  npc_ba_may: 0.912,
  npc_bram: 1.172,
  npc_carpenter: 1.131,
  npc_farmer: 1.132,
  npc_florist: 1.027,
  npc_gorm: 1.195,
  npc_guard_captain: 1.164,
  npc_harvester: 1.145,
  npc_herbalist_elder: 1.044,
  npc_hunter: 1.143,
  npc_lyra: 1.05,
  npc_na: 0.676,
  npc_ranger: 1.181,
  npc_rowan: 1.095,
  npc_shepherdess: 1.058,
  npc_swordswoman: 1.074,
  npc_tailor: 1.037,
  npc_ti: 0.718,
  npc_young_knight: 1.077,
  npc_guild_receptionist: 1.045,
  npc_elf_archer: 1.08,
  npc_axe_warrior: 1.16,
  npc_rogue_twinblade: 1.04,
  npc_young_mage: 1.06,
};
// Width / height of each NPC sprite file, so the portrait gets enough room beside the box.
const NPC_SPRITE_ASPECT: Record<string, number> = {
  npc_aria: 0.499,
  npc_ba_may: 0.488,
  npc_bram: 0.48,
  npc_carpenter: 0.64,
  npc_farmer: 0.663,
  npc_florist: 0.642,
  npc_gorm: 0.521,
  npc_guard_captain: 0.677,
  npc_harvester: 0.785,
  npc_herbalist_elder: 0.481,
  npc_hunter: 0.531,
  npc_lyra: 0.73,
  npc_na: 0.459,
  npc_ranger: 0.508,
  npc_rowan: 0.576,
  npc_shepherdess: 0.673,
  npc_swordswoman: 0.677,
  npc_tailor: 0.629,
  npc_ti: 0.496,
  npc_young_knight: 0.66,
  npc_guild_receptionist: 0.431,
  npc_elf_archer: 0.633,
  npc_axe_warrior: 0.645,
  npc_rogue_twinblade: 0.523,
  npc_young_mage: 0.473,
};
const spriteKey = (src?: string) => src?.split('/').pop()?.replace(/\.\w+$/, '') ?? '';
const npcHeightFactor = (src?: string) => (src ? NPC_SPRITE_HEIGHT[spriteKey(src)] ?? 1.08 : 1);
const npcAspect = (src?: string) => (src ? NPC_SPRITE_ASPECT[spriteKey(src)] ?? 0.65 : 0);
const PLAYER_SPRITE_ASPECT = 0.47;
// Walking art used on the gathering maps (one per gender and facing).
const GATHER_SPRITE_ASPECT = 0.6;
const gatherSprite = (gender: PlayerGender, faceRight: boolean) =>
  `/assets/sprites/player_${gender}_gather_${faceRight ? 'right' : 'left'}.webp`;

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
  playerPlacement: ShopEntityPlacement;
  cauldronPlacement: ShopEntityPlacement;
  forageSpots: ForageSpot[];
  decorForageSpots?: DecorForageSpot[];
  activeNpcId: NpcId | null;
  dailyShopVisitors: NpcId[];
  departedNpcs: NpcId[];
  departedOutdoorNpcs: NpcId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  npcStoryDay: Partial<Record<NpcId, number>>;
  npcOrders: Record<NpcId, number | null>;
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
  onInviteNextCustomer: () => void;
  shopClosed?: boolean;
  onReopenShop?: () => void;
  onNpcLeaveScene: (npcId: NpcId, leaveScene: SceneId, toastNote?: string) => void;
  onHarvestSpot: (spotId: string) => void;
  onHarvestDecorSpot?: (spotId: string) => void;
  onOpenForecast: () => void;
  onOpenNpcDirectory: () => void;
  onOpenBrew: () => void;
  onOpenNpcShopModal: (npcId: NpcId, initialTab?: 'order' | 'shop' | 'story') => void;
  onAdvanceStory: (npcId: NpcId) => void;
  onOpenGuildHouse?: (focusQuestId?: GuildQuestId, initialTab?: 'mine' | 'village') => void;
  onCheckContractStatus?: (questId: GuildQuestId) => { accepted: boolean; message: string };
  clockText: string;
  isNightClosed: boolean;
  playerRestState?: PlayerRestState;
  bedtimeText?: string;
  activeNightEmergency: ActiveNightEmergency | null;
  onAdvanceEmergencyStory: () => void;
  onSkipToEmergencyDelivery?: () => void;
  onResolveEmergencyWithPotion: (potionUid: string, declineGold?: boolean) => void;
  onResolveEmergencyFirstAid: () => void;
  onRestUntilMorning: () => void;
}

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
  playerPlacement,
  cauldronPlacement,
  forageSpots,
  decorForageSpots = [],
  activeNpcId,
  dailyShopVisitors,
  departedNpcs,
  departedOutdoorNpcs,
  npcHearts,
  npcStoryIndex,
  npcStoryDay,
  npcOrders,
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
  onInviteNextCustomer,
  shopClosed = false,
  onReopenShop,
  onNpcLeaveScene,
  onHarvestSpot,
  onHarvestDecorSpot,
  onOpenForecast,
  onOpenNpcDirectory,
  onOpenBrew,
  onOpenNpcShopModal,
  onAdvanceStory,
  onOpenGuildHouse,
  onCheckContractStatus,
  clockText,
  isNightClosed,
  playerRestState = 'awake',
  bedtimeText = '00:00',
  activeNightEmergency,
  onAdvanceEmergencyStory,
  onSkipToEmergencyDelivery,
  onResolveEmergencyWithPotion,
  onResolveEmergencyFirstAid,
  onRestUntilMorning,
}) => {
  const [vnMode, setVnMode] = useState<'greeting' | 'story' | 'reply'>('greeting');
  const [storyLineIdx, setStoryLineIdx] = useState(0);
  const [isDialogueCollapsed, setIsDialogueCollapsed] = useState(false);
  const [gatherSide, setGatherSide] = useState<'left' | 'right'>('left');
  const [customNpcSpeech, setCustomNpcSpeech] = useState<string | null>(null);
  const [pendingLeaveNpcId, setPendingLeaveNpcId] = useState<NpcId | null>(null);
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
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const stageObserverRef = useRef<ResizeObserver | null>(null);
  const stageRef = useCallback((el: HTMLDivElement | null) => {
    stageObserverRef.current?.disconnect();
    if (!el) return;
    const ro = new ResizeObserver(() => setStageSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    stageObserverRef.current = ro;
  }, []);

  const clearLeaveTimer = () => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearLeaveTimer();
    setVnMode('greeting');
    setStoryLineIdx(0);
    setCustomNpcSpeech(null);
    setPendingLeaveNpcId(null);
  }, [activeNpcId, scene]);

  useEffect(() => {
    return () => {
      clearLeaveTimer();
    };
  }, []);

  const waitingShopVisitors = useMemo(
    () => (isNightClosed ? [] : dailyShopVisitors.filter((id) => !departedNpcs.includes(id))),
    [dailyShopVisitors, departedNpcs, isNightClosed],
  );

  // Exclude NPCs currently waiting inside the shop so they are never cloned into the plaza or guild
  const guildNpcIds = useMemo(
    () =>
      (Object.keys(NPCS) as NpcId[]).filter(
        (id) =>
          NPCS[id].homeScene === 'guild' &&
          !waitingShopVisitors.includes(id) &&
          !departedOutdoorNpcs.includes(id),
      ),
    [waitingShopVisitors, departedOutdoorNpcs],
  );
  const plazaNpcIds = useMemo(
    () =>
      (Object.keys(NPCS) as NpcId[]).filter(
        (id) =>
          NPCS[id].homeScene !== 'guild' &&
          !waitingShopVisitors.includes(id) &&
          !departedOutdoorNpcs.includes(id),
      ),
    [waitingShopVisitors, departedOutdoorNpcs],
  );

  const emergencyDef = activeNightEmergency
    ? NIGHT_EMERGENCY_DEFS[activeNightEmergency.id]
    : null;
  const isEmergencyActiveInShop = Boolean(scene === 'shop' && activeNightEmergency && emergencyDef);

  const currentNpcId: NpcId | null =
    isEmergencyActiveInShop && emergencyDef
      ? emergencyDef.npcId
      : scene === 'guild'
        ? activeNpcId &&
          NPCS[activeNpcId]?.homeScene === 'guild' &&
          !waitingShopVisitors.includes(activeNpcId)
          ? activeNpcId
          : null
        : scene === 'plaza'
          ? activeNpcId &&
            NPCS[activeNpcId]?.homeScene !== 'guild' &&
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
  const npcPortrait = npc ? npc.portraitImg || '/assets/sprites/npc_lyra.webp' : '';
  const hasVendorShop = Boolean(
    (npc?.shopGoods && npc.shopGoods.length > 0) || npc?.sellsFurniture,
  );

  const playerPortrait = isEmergencyActiveInShop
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

  const allNpcStories = npc ? getNpcAllStories(npc) : [];
  const activeChapterIdx =
    npc && currentNpcId && allNpcStories.length > 0
      ? (npcStoryIndex[currentNpcId] || 0) % allNpcStories.length
      : 0;
  const currentStoryChapter =
    allNpcStories.length > 0 ? allNpcStories[activeChapterIdx] : null;
  const toldStoryToday = currentNpcId ? npcStoryDay[currentNpcId] === day : false;
  const say = (text: string) => formatNpcDialogue(text, playerGender, currentNpcId ?? undefined);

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

  const scheduleDeparture = (targetNpcId: NpcId, speech: string, toastMsg: string) => {
    clearLeaveTimer();
    setCustomNpcSpeech(speech);
    setPendingLeaveNpcId(targetNpcId);
    const leaveScene = scene;
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      setPendingLeaveNpcId(null);
      onNpcLeaveScene(targetNpcId, leaveScene, toastMsg);
    }, 2200);
  };

  const handleSwitchNpc = (nextId: NpcId) => {
    clearLeaveTimer();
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

  const handleNextStoryLine = () => {
    if (!currentNpcId || !currentStoryChapter || !npc) return;
    if (storyLineIdx + 1 < currentStoryChapter.length) {
      setStoryLineIdx(storyLineIdx + 1);
    } else {
      // One story per NPC per day: after it they say goodbye and go.
      const tellerId = currentNpcId;
      onAdvanceStory(tellerId);
      setStoryLineIdx(0);
      setVnMode('greeting');
      setTopicTurnOffset((t) => t + 1);
      // A customer still waiting to buy stays until the purchase is done.
      if (activeOrder && !hasAlreadyBoughtToday) {
        clearLeaveTimer();
        setCustomNpcSpeech(
          say(
            scene === 'shop'
              ? 'Kể xong rồi, {ta} còn chờ mua thuốc nên chưa về đâu. Mua xong {ta} mới đi nhé!'
              : 'Kể xong rồi đấy! À, {ta} vẫn đang cần mua lọ thuốc lúc nãy dặn {ban}, mua xong {ta} mới đi nhé!',
          ),
        );
        return;
      }
      const goodbye = getScriptedTopicReply(npc, 'farewell', {
        day,
        playerGender,
        hasVendorShop,
        scene,
        variantOffset: topicTurnOffset + 1,
      });
      scheduleDeparture(
        tellerId,
        goodbye,
        scene === 'shop'
          ? `${npc.name} kể chuyện xong, chào bạn rồi rời tiệm.`
          : `${npc.name} kể chuyện xong, chào tạm biệt rồi rời đi.`,
      );
    }
  };

  const handleQuickReply = (
    kind:
      | ConversationTopic
      | 'out_of_potion'
      | 'out_of_ingredients'
      | 'wait_brew',
  ) => {
    if (!currentNpcId || !npc) return;
    const nextOffset = topicTurnOffset + 1;
    setTopicTurnOffset(nextOffset);
    setVnMode('greeting');

    if (kind === 'wait_brew') {
      setCustomNpcSpeech(
        say('Được chứ, {ban} cứ thong thả nhóm lửa pha chế, {ta} đứng ngắm kệ thuốc chờ một chút cũng được!'),
      );
      onOpenBrew();
      return;
    }

    if (kind === 'out_of_potion') {
      scheduleDeparture(
        currentNpcId,
        say('Ồ, hết loại thuốc đó rồi sao? Không sao đâu, tiệm đông khách là đáng mừng mà! Hôm khác có hàng {ta} lại ghé nhé.'),
        `${npc.name} thông cảm vì tiệm hết thuốc và đã rời đi.`,
      );
      return;
    }

    if (kind === 'out_of_ingredients') {
      scheduleDeparture(
        currentNpcId,
        say('Ra là đang thiếu nguyên liệu để nấu à. {Ban} cứ thong thả vào rừng hái hoặc ra Quảng Trường mua thêm ở mấy sạp quen nhé, khi nào xong {ta} ghé sau!'),
        `${npc.name} hẹn dịp khác rồi rời đi.`,
      );
      return;
    }

    const replyText = getScriptedTopicReply(npc, kind, {
      day,
      playerGender,
      hasVendorShop,
      scene,
      variantOffset: nextOffset,
    });

    if (kind === 'farewell') {
      scheduleDeparture(
        currentNpcId,
        replyText,
        scene === 'shop'
          ? `${npc.name} chào tạm biệt và rời tiệm.`
          : `${npc.name} chào tạm biệt và rời đi.`,
      );
      return;
    }

    setCustomNpcSpeech(replyText);
  };

  const emergencyLine =
    isEmergencyActiveInShop &&
    activeNightEmergency &&
    emergencyDef &&
    !activeNightEmergency.storyCompleted
      ? emergencyDef.storyLines[
          Math.min(activeNightEmergency.storyStep, emergencyDef.storyLines.length - 1)
        ]
      : null;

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

  const isVnDialoguePairActive = Boolean(
    (scene === 'shop' || scene === 'plaza' || scene === 'guild') &&
      npc &&
      (!hasCompletedShopVisit || isEmergencyActiveInShop) &&
      !isDecoratingShop,
  );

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
  // but never taller than the room they have.
  const baseCharH = stageSize.w >= 768 ? 320 : stageSize.w >= 640 ? 272 : 192;
  const bigCharH = Math.round(baseCharH * 2.25);
  const roomAboveDialogue = Math.max(160, stageSize.h - dialogueH - 24 - 16);
  const npcFactor = npcHeightFactor(npcPortrait);
  const npcSecondFactor = npcHeightFactor(npc?.portraitImgSecondary);
  const npcTallest = Math.max(1, npcFactor, npc?.portraitImgSecondary ? npcSecondFactor : 0);
  // The player shrinks a little when a taller grown-up would not fit otherwise.
  const playerStandH = Math.min(bigCharH, roomAboveDialogue / npcTallest);

  // On wide screens the conversation is shown visual-novel style: the player faces us from the
  // space between the left edge and the dialogue box, the NPC from the space between the box
  // and the right edge. Both are anchored to the bottom. The box stays centred and narrows to make room.
  const DIALOGUE_BOX_MAX_W = 768;
  const DIALOGUE_BOX_MIN_W = 480;
  const dialoguePadX = stageSize.w >= 640 ? 24 : 12;
  const PLAYER_SLOT = 0.52;
  // NPC portrait width per pixel of player height (two sprites overlap by 2rem when paired).
  const npcWidthUnit =
    npcFactor * npcAspect(npcPortrait) +
    (npc?.portraitImgSecondary ? npcSecondFactor * npcAspect(npc.portraitImgSecondary) : 0);
  const NPC_SLOT = npcWidthUnit + 0.06;
  const DEFAULT_GATHER_NPC_EQUIV_SLOT = 0.72;
  const roomForSlots = stageSize.w - 2 * dialoguePadX - DIALOGUE_BOX_MIN_W;
  const speakerH = Math.round(
    Math.min(
      bigCharH,
      (stageSize.h - 16) / npcTallest,
      roomForSlots / (PLAYER_SLOT + NPC_SLOT),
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
  const useGatherSidePortrait = isGatheringScene && stageSize.w >= 900 && gatherSpeakerH >= 300;
  const centeredGap =
    (stageSize.w - Math.min(DIALOGUE_BOX_MAX_W, stageSize.w - 2 * dialoguePadX)) / 2;
  // The box keeps the same centred spot for every NPC: room is kept on both sides for a
  // full-size player portrait only, never for the width of the NPC's art (a raised scythe or
  // a wide cloak would otherwise push the box over the player).
  const sideSlotW = Math.min(
    Math.round(Math.min(bigCharH, stageSize.h - 16) * PLAYER_SLOT),
    Math.max(dialoguePadX, (stageSize.w - DIALOGUE_BOX_MIN_W) / 2),
  );
  const gatherSideSlotW = Math.min(
    Math.round(Math.min(bigCharH, stageSize.h - 16) * GATHER_SPRITE_ASPECT),
    Math.max(dialoguePadX, (stageSize.w - DIALOGUE_BOX_MIN_W) / 2),
  );
  const dialoguePadSide = useSidePortrait && centeredGap < sideSlotW ? sideSlotW : dialoguePadX;
  const dialoguePadLeft = useSidePortrait
    ? dialoguePadSide
    : useGatherSidePortrait && gatherSide === 'left' && centeredGap < gatherSideSlotW
      ? gatherSideSlotW
      : dialoguePadX;
  const dialoguePadRight = useSidePortrait
    ? dialoguePadSide
    : useGatherSidePortrait && gatherSide === 'right' && centeredGap < gatherSideSlotW
      ? gatherSideSlotW
      : dialoguePadX;
  const shiftDialogue = dialoguePadLeft !== dialoguePadX || dialoguePadRight !== dialoguePadX;
  const dialogueInnerW = stageSize.w - dialoguePadLeft - dialoguePadRight;
  const dialogueBoxW = Math.min(DIALOGUE_BOX_MAX_W, dialogueInnerW);
  const dialogueBoxLeft = dialoguePadLeft + (dialogueInnerW - dialogueBoxW) / 2;
  const dialogueBoxRight = dialogueBoxLeft + dialogueBoxW;

  // Keep each portrait fully on screen.
  const playerPortraitW = speakerH * PLAYER_SPRITE_ASPECT;
  const npcPortraitW = speakerH * npcWidthUnit - (npc?.portraitImgSecondary ? 32 : 0);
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

  const collapsedSummaryTitle =
    isEmergencyActiveInShop && emergencyDef
      ? `Khẩn cấp đêm khuya · ${NPCS[emergencyDef.npcId].name}`
      : scene === 'shop' && isNightClosed
        ? `Tiệm Thuốc Rừng Sương (Nghỉ đêm · ${clockText})`
        : scene === 'shop' && shopClosed
          ? 'Tiệm Thuốc Rừng Sương (Đóng cửa nghỉ ngơi)'
          : scene === 'shop' && (!npc || hasCompletedShopVisit)
            ? 'Tiệm Thuốc Rừng Sương (Yên tĩnh)'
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

  const displayedSpeech = currentLine
    ? say(currentLine.text)
    : customNpcSpeech
      ? say(customNpcSpeech)
      : activeOrder && !hasAlreadyBoughtToday
        ? say(activeOrder.requestText)
        : scene === 'guild' && currentNpcId === 'thao_chi' && npc
          ? say(npc.greeting)
          : npc
            ? getContextualTimeRemark(npc, timePhase, scene, day, playerGender)
            : '';

  return (
    <div ref={stageRef} className="relative w-full h-full overflow-hidden">
      {/* 2D Watercolor Backdrop */}
      <SceneBackdrop2D scene={scene} timePhase={timePhase} upgrades={upgrades} />

      {/* Interactive Drag-and-Drop Shop Layer */}
      {scene === 'shop' && (
        <ShopRoomDecorator
          items={shopDecor}
          ownedDecor={ownedDecor}
          potions={potions}
          placedPotions={placedPotions}
          playerGender={playerGender}
          playerPlacement={playerPlacement}
          cauldronPlacement={cauldronPlacement}
          isEditing={isDecoratingShop}
          isPanoramic={isPanoramic}
          hideFloorPlayer={isVnDialoguePairActive}
          hasLevitationRelic={hasLevitationRelic}
          playerRestState={isEmergencyActiveInShop ? 'sleepy_undressed' : playerRestState}
          onChangeItems={onChangeShopDecor}
          onChangePlacedPotions={onChangePlacedPotions}
          onChangePlayerPlacement={onChangePlayerPlacement}
          onChangeCauldronPlacement={onChangeCauldronPlacement}
          onOpenBrew={onOpenBrew}
          onQuickSellPotion={onQuickSellPotion}
          onGoToCarpenterShop={onGoToCarpenterShop}
          onGoToVendorShop={onGoToVendorShop}
          onDoneEditing={() => onToggleDecorateShop(false)}
        />
      )}

      {/* Sparkling dust motes & drifting fireflies inside the apothecary shop */}
      {scene === 'shop' && (
        <ShopAmbientEffects timePhase={timePhase} isEditing={isDecoratingShop} />
      )}

      {/* Visual Novel Large Left-Right Dialogue Stage (narrow screens: both stand above the box) */}
      {isVnDialoguePairActive && npc && !useSidePortrait && (
        <div
          style={standAboveDialogue}
          className="pointer-events-none absolute inset-x-0 z-15 mx-auto max-w-6xl px-4 sm:px-10 flex items-end justify-between transition-[bottom] duration-300"
        >
          {/* Player Large on Left */}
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
                heightPx={Math.round(playerStandH * npcFactor)}
                dimmed={isPlayerSpeakingLine}
              />
              {npc.portraitImgSecondary && (
                <CharacterAuraPortrait
                  src={npc.portraitImgSecondary}
                  alt={npc.name}
                  heightClass=""
                  heightPx={Math.round(playerStandH * npcSecondFactor)}
                  dimmed={isPlayerSpeakingLine}
                />
              )}
            </motion.div>
          </AnimatePresence>
          )}
        </div>
      )}

      {/* Player facing us, between the left edge and the dialogue box (wide screens) */}
      {useSidePortrait && npc && (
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
                heightPx={Math.round(speakerH * npcFactor)}
                grounded={false}
                dimmed={isPlayerSpeakingLine}
              />
              {npc.portraitImgSecondary && (
                <CharacterAuraPortrait
                  src={npc.portraitImgSecondary}
                  alt={npc.name}
                  heightClass=""
                  heightPx={Math.round(speakerH * npcSecondFactor)}
                  grounded={false}
                  dimmed={isPlayerSpeakingLine}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Gathering Scenes — Witch stands on left or right of the dialogue box at dialogue size */}
      {isGatheringScene && stageSize.w > 0 && useGatherSidePortrait && (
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
      {isGatheringScene && stageSize.w > 0 && !useGatherSidePortrait && (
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
            {(scene === 'shop' || scene === 'plaza' || scene === 'guild') &&
              onOpenGuildHouse &&
              !isEmergencyActiveInShop &&
              (() => {
                if (firstAcceptedQuestId) {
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
            {isDialogueCollapsed ? (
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
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#fdecec] px-2 py-0.5 text-[11px] font-semibold text-[#9f1239]">
                      <Heart className="w-3 h-3 fill-[#e11d48] text-[#e11d48]" />
                      {npcHearts[npc.id] || 0}
                    </span>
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
                        (Thưởng khẩn cấp: +{emergencyDef.rewardGoldBonus} Vàng · +{emergencyDef.rewardReputation} Uy tín · +{emergencyDef.rewardHearts} Tim + Quà thảo mộc)
                      </span>
                    </div>

                    {matchingEmergencyPotions.length > 0 ? (
                      <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                        {matchingEmergencyPotions.slice(0, 4).map((item) => {
                          const disp = getPotionDisplay(item);
                          const totalGold = item.sellPrice + emergencyDef.rewardGoldBonus;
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
                                  Giao thuốc (+{totalGold} Vàng)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onResolveEmergencyWithPotion(item.uid, true)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#166534] bg-white px-2.5 py-1 text-[11px] font-bold text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer whitespace-nowrap"
                                  title="Không nhận tiền vàng — vẫn nhận quà thảo mộc cảm ơn, Uy tín & Tim thân thiết"
                                >
                                  <Heart className="w-3 h-3 text-[#e11d48]" />
                                  Giao miễn phí (Không nhận tiền)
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
            ) : scene === 'shop' && isNightClosed ? (
              /* Night Rest Hours (19:00 – 07:00): regular customers do not visit */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#8e7aa8] bg-[#fbf6ec]/88 backdrop-blur-[2px] px-4 py-2.5 text-[#2c221a] shadow-xl">
                <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#4a3b5c] flex-1 min-w-[220px]">
                  <Moon className="w-4 h-4 text-[#5d4677] shrink-0 mt-0.5" />
                  <div>
                    {(() => {
                      const hasBed = shopDecor.some((it) =>
                        it.decorId === 'wood_bed' ||
                        it.decorId === 'wood_bed_front' ||
                        it.decorId === 'wood_bed_angled',
                      );
                      const hasRack = shopDecor.some((it) => it.decorId === 'coat_rack');
                      const clothesSpotText = hasRack
                        ? 'đã treo gọn trên giá treo áo'
                        : 'đã gấp gọn đặt trên bàn ghế';
                      if (playerRestState === 'sleeping') {
                        return hasBed ? (
                          <>
                            <span className="font-bold text-[#2c221a]">
                              Đang ngủ say trên giường gỗ ({clockText} · {bedtimeText} – 07:00).
                            </span>{' '}
                            Mũ phù thủy và áo choàng {clothesSpotText} — tiệm sẽ mở cửa đón khách lại lúc 07:00, trừ phi có việc khẩn cấp gọi dậy ban đêm.
                          </>
                        ) : (
                          <>
                            <span className="font-bold text-[#2c221a]">
                              Đang ngủ tạm trên ghế ({clockText} · {bedtimeText} – 07:00).
                            </span>{' '}
                            Chưa đặt giường trong tiệm nên chủ tiệm vẫn mặc nguyên áo choàng và đội mũ ngủ tạm — tiệm mở cửa lại lúc 07:00.
                          </>
                        );
                      }
                      if (playerRestState === 'sleepy_undressed') {
                        return hasBed ? (
                          <>
                            <span className="font-bold text-[#2c221a]">
                              Chuẩn bị đi ngủ ({clockText} · giờ ngủ đêm nay {bedtimeText}).
                            </span>{' '}
                            Chủ tiệm đã cởi mũ, áo choàng {clothesSpotText} và sắp lên giường nghỉ ngơi.
                          </>
                        ) : (
                          <>
                            <span className="font-bold text-[#2c221a]">
                              Đã khuya rồi ({clockText} · giờ nghỉ đêm nay {bedtimeText}).
                            </span>{' '}
                            Chưa đặt giường trong tiệm nên chủ tiệm vẫn giữ nguyên mũ và áo choàng, lát nữa sẽ ngả lưng trên ghế.
                          </>
                        );
                      }
                      if (playerRestState === 'sleepy_cloak') {
                        return (
                          <>
                            <span className="font-bold text-[#2c221a]">
                              Đã khuya rồi ({clockText} · sau 22:00).
                            </span>{' '}
                            {hasBed
                              ? `Chủ tiệm bắt đầu buồn ngủ, lát nữa sẽ cởi áo choàng và lên giường ngủ lúc ${bedtimeText}.`
                              : `Chủ tiệm bắt đầu buồn ngủ, lát nữa sẽ nghỉ tạm trên ghế lúc ${bedtimeText}.`}
                          </>
                        );
                      }
                      return null;
                    })() || (
                      <>
                        <span className="font-bold text-[#2c221a]">
                          Giờ nghỉ đêm ({clockText} · 19:00 – 07:00).
                        </span>{' '}
                        Tiệm đã đóng cửa đón khách thường — dân làng sẽ ghé lại từ 07:00 sáng mai, trừ phi có tình huống khẩn cấp ban đêm.
                      </>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onRestUntilMorning}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sunrise className="w-3.5 h-3.5" />
                    Nghỉ đến 07:00 sáng
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBrew}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Pha Thuốc
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDecorateShop(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Move className="w-3.5 h-3.5" />
                    Sắp Xếp Tiệm
                  </button>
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
            ) : scene === 'shop' && shopClosed ? (
              /* Closed for the day: the keeper rests, no customers come in */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/80 backdrop-blur-[2px] px-4 py-2.5 text-[#2c221a] shadow-xl">
                <div className="text-xs sm:text-sm text-[#5c4938] flex-1 min-w-[200px]">
                  <span className="font-semibold text-[#2c221a]">Tiệm đang đóng cửa nghỉ ngơi.</span>{' '}
                  Không có khách ghé, thời gian trong ngày trôi chậm lại.
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onReopenShop}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Mở Cửa Tiệm
                  </button>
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
            ) : scene === 'shop' && (!npc || hasCompletedShopVisit) ? (
              /* Quiet Shop Bar */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/80 backdrop-blur-[2px] px-4 py-2.5 text-[#2c221a] shadow-xl">
                <div className="text-xs sm:text-sm text-[#5c4938] flex-1 min-w-[200px]">
                  {remainingShopCustomers.length > 0
                    ? `Vị khách vừa rời tiệm. Còn ${remainingShopCustomers.length} dân làng đang chờ ghé thăm hôm nay.`
                    : dailyShopVisitors.length === 0
                      ? 'Hôm nay tiệm khá yên tĩnh, chưa có khách ghé mua thuốc. Bạn có thể pha chế, sắp xếp tiệm hoặc ra Làng gặp dân làng thu nguyên liệu!'
                      : 'Khách ghé tiệm hôm nay đã ra về hết. Bạn có thể pha chế, trang trí tiệm hoặc ghé Quảng Trường Làng mua nguyên liệu!'}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {remainingShopCustomers.length > 0 && (
                    <button
                      type="button"
                      onClick={onInviteNextCustomer}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Mời Khách Tiếp
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectScene('plaza')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Ra Làng Sương
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBrew}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Pha Thuốc
                  </button>
                  {onOpenGuildHouse &&
                    GUILD_QUEST_ORDER.some(
                      (id) =>
                        guildQuests[id]?.stage === 'encountered' ||
                        guildQuests[id]?.stage === 'posted' ||
                        guildQuests[id]?.stage === 'accepted',
                    ) && (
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
            ) : (scene === 'plaza' || scene === 'guild') && !npc ? (
              /* Quiet Outdoor Bar after an NPC says goodbye & leaves */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/82 backdrop-blur-[2px] px-4 py-2.5 text-[#2c221a] shadow-xl">
                <div className="text-xs sm:text-sm text-[#5c4938] flex-1 min-w-[200px]">
                  {scene === 'guild'
                    ? 'Người vừa trò chuyện đã rời đi. Sảnh Hội Mạo Hiểm Giả vẫn mở cửa — bạn có thể xem bảng ủy thác, gọi lễ tân Thảo Chi hoặc trò chuyện với thành viên khác.'
                    : plazaNpcIds.length > 0
                      ? `Người vừa trò chuyện đã chào tạm biệt và rời đi. Quanh Quảng Trường vẫn còn ${plazaNpcIds.length} dân làng khác đang mở sạp hoặc tản bộ.`
                      : 'Dân làng quanh Quảng Trường đều đã chào bạn và về lo công việc rồi. Bạn có thể chọn gặp lại ai đó trong danh sách hoặc quay về Tiệm Thuốc!'}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {scene === 'guild' && onOpenGuildHouse && (
                    <button
                      type="button"
                      onClick={() => onOpenGuildHouse()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ScrollText className="w-3.5 h-3.5" />
                      Bảng Ủy Thác
                    </button>
                  )}
                  {scene === 'guild' && !waitingShopVisitors.includes('thao_chi') && (
                    <button
                      type="button"
                      onClick={() => handleSwitchNpc('thao_chi')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfc2dd] bg-[#f4effa] px-3 py-1.5 text-xs font-semibold text-[#5d4677] hover:bg-[#e8def5] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Gặp Lễ Tân Thảo Chi
                    </button>
                  )}
                  {(scene === 'guild' ? guildNpcIds.length > 0 : plazaNpcIds.length > 0) && (
                    <button
                      type="button"
                      onClick={handleRotateNpc}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Gặp Người Khác
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenNpcDirectory}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Chọn NPC
                  </button>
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
                    onClick={() => onSelectScene('shop')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Về Tiệm
                  </button>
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
                      <span className="text-[11px] text-[#6d5a47]">{npc.role}</span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b91c1c] tabular-nums">
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      {npcHearts[currentNpcId] || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {pendingLeaveNpcId === currentNpcId ? (
                      <button
                        type="button"
                        onClick={() => {
                          clearLeaveTimer();
                          setPendingLeaveNpcId(null);
                          onNpcLeaveScene(
                            currentNpcId,
                            scene,
                            scene === 'shop'
                              ? `${npc.name} đã rời khỏi tiệm.`
                              : `${npc.name} đã chào tạm biệt và rời đi.`,
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3 h-3" />
                        {scene === 'shop' ? 'Đang rời tiệm...' : 'Đang rời đi...'}
                      </button>
                    ) : activeOrder && !hasAlreadyBoughtToday ? (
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
                    {scene === 'guild' && onOpenGuildHouse && (
                      <button
                        type="button"
                        onClick={() => onOpenGuildHouse()}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                        title="Mở bảng & quầy ủy thác của lễ tân Thảo Chi"
                      >
                        <ScrollText className="w-3 h-3" />
                        Bảng Ủy Thác
                      </button>
                    )}
                    {(scene === 'plaza' || scene === 'guild') && (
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
                    {(scene === 'plaza' || scene === 'guild' || remainingShopCustomers.length > 1) && (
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
                  “{displayedSpeech}”
                </p>

                {/* Interactive Scripted VN Replies & Actions */}
                <div className="mt-2.5 pt-2.5 border-t border-[#e5d8c3]">
                  {vnMode === 'story' && currentStoryChapter ? (
                    <div className="flex items-center justify-between w-full gap-3">
                      <span className="text-xs text-[#6d5a47]">{npc.name} đang kể chuyện</span>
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
                          onClick={handleNextStoryLine}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#5d4677] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                        >
                          <span>
                            {storyLineIdx + 1 < currentStoryChapter.length
                              ? 'Đọc tiếp'
                              : 'Nghe xong (+1 ♥)'}
                          </span>
                          <ChevronRight className="w-4 h-4" />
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
                              onClick={() => handleQuickReply('out_of_potion')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “{say('Tiếc quá {goi} ơi, loại thuốc {goi} cần tiệm vừa bán hết mất rồi{ạ}...')}”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('out_of_ingredients')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “{say('Mẻ này {xung} đang thiếu nguyên liệu mất rồi, hẹn {goi} hôm khác ghé lại nhé{ạ}!')}”
                            </button>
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
                              onClick={() => handleQuickReply('farewell')}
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
                              onClick={() =>
                                onOpenGuildHouse(firstEncounteredQuestId || undefined, 'mine')
                              }
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <ScrollText className="w-3.5 h-3.5" />
                              {firstEncounteredQuestId ? 'Treo Ủy Thác Mới (Có manh mối!)' : 'Treo Ủy Thác Mới'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (firstPostedQuestId) {
                                  handleInquireReceptionistStatus(firstPostedQuestId);
                                } else if (firstAcceptedQuestId) {
                                  onOpenGuildHouse(firstAcceptedQuestId, 'mine');
                                } else {
                                  onOpenGuildHouse(undefined, 'mine');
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
                              Ủy Thác Dân Làng &amp; NPC
                            </button>
                            {scene === 'guild' && (
                              <button
                                type="button"
                                onClick={handleRotateNpc}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#cfc2dd] bg-[#f4effa] px-3 py-1.5 text-xs font-semibold text-[#5d4677] hover:bg-[#e8def5] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <Users className="w-3.5 h-3.5" />
                                Gặp Mạo Hiểm Giả
                              </button>
                            )}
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
                        {hasVendorShop && (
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
                            onClick={() => onOpenNpcShopModal(currentNpcId, 'order')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Bán Thuốc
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
                        {!toldStoryToday && (
                        <button
                          type="button"
                          onClick={handleStartStory}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Nghe Kể Chuyện
                        </button>
                        )}
                        {pendingLeaveNpcId !== currentNpcId && (
                          <button
                            type="button"
                            onClick={() => handleQuickReply('farewell')}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1.5 text-xs font-semibold text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                            title={scene === 'shop' ? 'Chào tạm biệt để khách rời tiệm' : 'Chào tạm biệt để NPC rời đi'}
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Tạm biệt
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
                <p className="text-xs sm:text-sm text-[#47382b] leading-relaxed">
                  “{activeGatheringMeta ? activeGatheringMeta.description : ''}”
                </p>

                {/* Quick 9-map travel strip */}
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
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
