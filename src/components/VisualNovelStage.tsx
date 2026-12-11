import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Flame,
  Heart,
  Loader2,
  LogOut,
  MessageCircle,
  Move,
  Send,
  ShoppingBag,
  Sparkles,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  HERBS,
  HerbId,
  NPCS,
  NpcId,
  POTIONS,
  PlacedShopItem,
  PlacedShopPotion,
  PlayerGender,
  PotionItem,
  SceneId,
  ShopEntityPlacement,
  TimePhase,
  UpgradeId,
  formatNpcDialogue,
  getIngredientAcquisition,
} from '../types/game';
import { RoleplayTurn, sendNpcRoleplayChat } from '../game/npcChatClient';
import { SceneBackdrop2D } from './SceneBackdrop2D';
import { HerbIconSVG } from './PotionSVG';
import { ShopRoomDecorator } from './ShopRoomDecorator';

export interface ForageSpot {
  id: string;
  scene: GatheringSceneId;
  herbId: HerbId;
  xPercent: number;
  yPercent: number;
  available: boolean;
}

/**
 * Character wrapper with a compact, subtle pale off-white leaning silver-gray alpha aura
 * to softly separate characters from detailed watercolor backgrounds.
 */
const CharacterAuraPortrait: React.FC<{
  src: string;
  alt: string;
  heightClass: string;
  className?: string;
  breathing?: boolean;
}> = ({ src, alt, heightClass, className = '', breathing = true }) => (
  <div className={`relative inline-flex items-end justify-center ${className}`}>
    {/* Subtle, tight translucent off-white/silver-gray alpha aura */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -inset-x-1.5 -top-1 bottom-0 rounded-full blur-md"
      style={{
        background:
          'radial-gradient(ellipse 62% 72% at 50% 54%, rgba(235, 238, 242, 0.34) 0%, rgba(220, 224, 230, 0.14) 55%, rgba(220, 224, 230, 0) 80%)',
      }}
    />
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`relative ${heightClass} w-auto object-contain transition-transform duration-500 ${
        breathing ? 'animate-soft-breath' : ''
      }`}
      style={{
        filter:
          'drop-shadow(0 0 6px rgba(232, 236, 240, 0.42)) drop-shadow(0 0 2px rgba(205, 212, 220, 0.32))',
      }}
      draggable={false}
    />
  </div>
);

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
  activeNpcId: NpcId | null;
  dailyShopVisitors: NpcId[];
  departedNpcs: NpcId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  npcOrders: Record<NpcId, number | null>;
  isDecoratingShop: boolean;
  isPanoramic: boolean;
  onToggleDecorateShop: (active: boolean) => void;
  onChangeShopDecor: (next: PlacedShopItem[]) => void;
  onChangePlacedPotions: (next: PlacedShopPotion[]) => void;
  onChangePlayerPlacement: (next: ShopEntityPlacement) => void;
  onChangeCauldronPlacement: (next: ShopEntityPlacement) => void;
  onQuickSellPotion: (potionUid: string) => void;
  onGoToCarpenterShop: () => void;
  onSelectScene: (scene: SceneId) => void;
  onSelectNpc: (npcId: NpcId) => void;
  onInviteNextCustomer: () => void;
  onNpcLeaveShop: (npcId: NpcId, toastNote?: string) => void;
  onRewardHeart: (npcId: NpcId, delta: number) => void;
  onHarvestSpot: (spotId: string) => void;
  onOpenForecast: () => void;
  onOpenBrew: () => void;
  onOpenNpcShopModal: (npcId: NpcId, initialTab?: 'order' | 'shop' | 'story') => void;
  onAdvanceStory: (npcId: NpcId) => void;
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
  activeNpcId,
  dailyShopVisitors,
  departedNpcs,
  npcHearts,
  npcStoryIndex,
  npcOrders,
  isDecoratingShop,
  isPanoramic,
  onToggleDecorateShop,
  onChangeShopDecor,
  onChangePlacedPotions,
  onChangePlayerPlacement,
  onChangeCauldronPlacement,
  onQuickSellPotion,
  onGoToCarpenterShop,
  onSelectScene,
  onSelectNpc,
  onInviteNextCustomer,
  onNpcLeaveShop,
  onRewardHeart,
  onHarvestSpot,
  onOpenForecast,
  onOpenBrew,
  onOpenNpcShopModal,
  onAdvanceStory,
}) => {
  const [vnMode, setVnMode] = useState<'greeting' | 'story' | 'reply' | 'ai'>('greeting');
  const [storyLineIdx, setStoryLineIdx] = useState(0);
  const [isDialogueCollapsed, setIsDialogueCollapsed] = useState(false);

  // Full AI roleplay & dynamic dialogue state
  const [aiRoleplayAll, setAiRoleplayAll] = useState(true);
  const [customNpcSpeech, setCustomNpcSpeech] = useState<string | null>(null);
  const [aiOpeningSpeech, setAiOpeningSpeech] = useState<string | null>(null);
  const [aiOpeningLoading, setAiOpeningLoading] = useState(false);
  const [pendingLeaveNpcId, setPendingLeaveNpcId] = useState<NpcId | null>(null);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<RoleplayTurn[]>([]);
  const leaveTimerRef = useRef<number | null>(null);
  const aiOpeningCacheRef = useRef<Map<string, string>>(new Map());
  const greetingAbortRef = useRef<AbortController | null>(null);

  const clearLeaveTimer = () => {
    if (leaveTimerRef.current) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  // Reset dialogue sub-state whenever active NPC or scene changes
  useEffect(() => {
    clearLeaveTimer();
    setVnMode('greeting');
    setStoryLineIdx(0);
    setCustomNpcSpeech(null);
    setPendingLeaveNpcId(null);
    setAiError(null);
    setAiInput('');
    setChatHistory([]);
  }, [activeNpcId, scene]);

  useEffect(() => {
    return () => {
      clearLeaveTimer();
      greetingAbortRef.current?.abort();
    };
  }, []);

  const effectivePlazaNpcId: NpcId = activeNpcId || 'kael';
  const currentNpcId: NpcId | null =
    scene === 'plaza'
      ? effectivePlazaNpcId
      : scene === 'shop' && activeNpcId && dailyShopVisitors.includes(activeNpcId)
        ? activeNpcId
        : null;
  const npc = currentNpcId ? NPCS[currentNpcId] : null;
  const npcPortrait = npc ? npc.portraitImg || '/assets/sprites/npc_lyra.webp' : '';
  const hasVendorShop = Boolean(
    (npc?.shopGoods && npc.shopGoods.length > 0) || npc?.sellsFurniture,
  );

  const playerPortrait =
    playerGender === 'male'
      ? '/assets/sprites/player_witch_male.webp'
      : '/assets/sprites/player_witch.webp';

  const activeOrderIdx = currentNpcId ? npcOrders[currentNpcId] : null;
  const activeOrder =
    npc && activeOrderIdx !== null ? npc.orders[activeOrderIdx % npc.orders.length] : null;
  const hasMatchingPotion = activeOrder
    ? potions.some((p) => activeOrder.acceptedPotions.includes(p.potionId))
    : false;

  const hasAlreadyBoughtToday = currentNpcId ? departedNpcs.includes(currentNpcId) : false;

  const currentStoryChapter =
    npc && currentNpcId
      ? npc.stories[(npcStoryIndex[currentNpcId] || 0) % npc.stories.length]
      : null;

  const remainingShopCustomers = dailyShopVisitors.filter((id) => !departedNpcs.includes(id));

  const sceneSpots = useMemo(
    () => forageSpots.filter((s) => s.scene === scene),
    [forageSpots, scene],
  );
  const availableCount = sceneSpots.filter((s) => s.available).length;

  // Automatically roleplay NPC opening greeting & order request via AI whenever an NPC is active
  const openingCacheKey =
    currentNpcId && (scene === 'shop' || scene === 'plaza')
      ? `${day}:${timePhase}:${scene}:${currentNpcId}:${activeOrderIdx ?? 'none'}:${hasAlreadyBoughtToday ? 1 : 0}:${playerGender}`
      : null;

  useEffect(() => {
    greetingAbortRef.current?.abort();
    greetingAbortRef.current = null;

    if (!aiRoleplayAll || !openingCacheKey || !currentNpcId) {
      setAiOpeningSpeech(null);
      setAiOpeningLoading(false);
      return;
    }
    if (scene === 'shop' && hasAlreadyBoughtToday) {
      setAiOpeningSpeech(null);
      setAiOpeningLoading(false);
      return;
    }

    const cached = aiOpeningCacheRef.current.get(openingCacheKey);
    if (cached) {
      setAiOpeningSpeech(cached);
      setAiOpeningLoading(false);
      return;
    }

    const controller = new AbortController();
    greetingAbortRef.current = controller;
    setAiOpeningSpeech(null);
    setAiOpeningLoading(true);
    setAiError(null);

    sendNpcRoleplayChat({
      mode: 'greeting',
      npcId: currentNpcId,
      scene,
      timePhase,
      day,
      playerGender,
      orderIdx: activeOrderIdx,
      potions,
      history: [],
      npcHearts: npcHearts[currentNpcId] || 0,
      alreadyVisited: hasAlreadyBoughtToday,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        aiOpeningCacheRef.current.set(openingCacheKey, res.reply);
        setAiOpeningSpeech(res.reply);
        setChatHistory((prev) =>
          prev.length === 0 ? [{ role: 'npc', text: res.reply }] : prev,
        );
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setAiError(
          err instanceof Error
            ? err.message
            : 'Không thể kết nối AI nhập vai lúc này.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setAiOpeningLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    aiRoleplayAll,
    openingCacheKey,
    currentNpcId,
    scene,
    timePhase,
    day,
    playerGender,
    activeOrderIdx,
    hasAlreadyBoughtToday,
  ]);

  const scheduleShopDeparture = (targetNpcId: NpcId, speech: string, toastMsg: string) => {
    clearLeaveTimer();
    setCustomNpcSpeech(speech);
    if (scene === 'shop') {
      setPendingLeaveNpcId(targetNpcId);
      leaveTimerRef.current = window.setTimeout(() => {
        setPendingLeaveNpcId(null);
        onNpcLeaveShop(targetNpcId, toastMsg);
      }, 2600);
    }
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
      scene === 'shop' ? remainingShopCustomers : (Object.keys(NPCS) as NpcId[]);
    if (pool.length === 0) return;
    const curIdx = currentNpcId ? pool.indexOf(currentNpcId) : -1;
    const nextIdx = (curIdx + 1) % pool.length;
    handleSwitchNpc(pool[nextIdx]);
  };

  const handleRequestAiStory = async (followUpHint?: string) => {
    if (!currentNpcId || !npc || aiLoading) return;
    setAiLoading(true);
    setAiError(null);
    setVnMode('greeting');

    try {
      const res = await sendNpcRoleplayChat({
        mode: 'story',
        npcId: currentNpcId,
        playerMessage: followUpHint || 'Kể cho mình nghe một chuyện thú vị gần đây ở Làng Sương nhé!',
        scene,
        timePhase,
        day,
        playerGender,
        orderIdx: activeOrderIdx,
        potions,
        history: chatHistory,
        npcHearts: npcHearts[currentNpcId] || 0,
        alreadyVisited: hasAlreadyBoughtToday,
      });

      setCustomNpcSpeech(res.reply);
      setChatHistory((prev) => [
        ...prev.slice(-6),
        {
          role: 'player',
          text: followUpHint || 'Kể cho mình nghe chuyện thú vị ở làng nhé!',
        },
        { role: 'npc', text: res.reply },
      ]);
      onAdvanceStory(currentNpcId);
    } catch (err: unknown) {
      setAiError(
        err instanceof Error ? err.message : 'Không thể kết nối AI nhập vai lúc này.',
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleStartStory = () => {
    setAiError(null);
    if (aiRoleplayAll) {
      void handleRequestAiStory();
      return;
    }
    setCustomNpcSpeech(null);
    setVnMode('story');
    setStoryLineIdx(0);
  };

  const handleNextStoryLine = () => {
    if (!currentNpcId || !currentStoryChapter || !npc) return;
    if (storyLineIdx + 1 < currentStoryChapter.length) {
      setStoryLineIdx(storyLineIdx + 1);
    } else {
      onAdvanceStory(currentNpcId);
      setStoryLineIdx(0);
      if (scene === 'shop' && !activeOrder) {
        setVnMode('greeting');
        scheduleShopDeparture(
          currentNpcId,
          'Trò chuyện với cô chủ tiệm thật vui! Thôi tôi xin phép về trước kẻo muộn, hẹn hôm khác ghé chơi tiếp nhé.',
          `${npc.name} trò chuyện xong và vui vẻ rời khỏi tiệm.`,
        );
      } else {
        setVnMode('greeting');
      }
    }
  };

  const handleSendAiChat = async (
    presetText?: string,
    opts?: { forceLeaveInShop?: boolean; openBrewAfter?: boolean; leaveToast?: string },
  ) => {
    if (!currentNpcId || !npc || aiLoading) return;
    const msg = (presetText ?? aiInput).trim();
    if (!msg) return;

    setAiLoading(true);
    setAiError(null);
    if (!presetText) setAiInput('');

    try {
      const result = await sendNpcRoleplayChat({
        mode: 'chat',
        npcId: currentNpcId,
        playerMessage: msg,
        scene,
        timePhase,
        day,
        playerGender,
        orderIdx: activeOrderIdx,
        potions,
        history: chatHistory,
        npcHearts: npcHearts[currentNpcId] || 0,
        alreadyVisited: hasAlreadyBoughtToday,
      });

      setChatHistory((prev) => [
        ...prev.slice(-6),
        { role: 'player', text: msg },
        { role: 'npc', text: result.reply },
      ]);
      if (result.heartDelta > 0) {
        onRewardHeart(currentNpcId, result.heartDelta);
      }

      if ((result.shouldLeave || opts?.forceLeaveInShop) && scene === 'shop') {
        scheduleShopDeparture(
          currentNpcId,
          result.reply,
          opts?.leaveToast || `${npc.name} kết thúc cuộc trò chuyện và rời khỏi tiệm.`,
        );
      } else {
        setCustomNpcSpeech(result.reply);
      }

      if (opts?.openBrewAfter) {
        onOpenBrew();
      }
    } catch (err: unknown) {
      setAiError(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối hội thoại AI lúc này. Bạn có thể tắt AI nhập vai tạm thời để dùng thoại cơ bản.',
      );
    } finally {
      setAiLoading(false);
    }
  };

  const handleQuickReply = (
    kind: 'out_of_potion' | 'out_of_ingredients' | 'wait_brew' | 'ask_tip' | 'farewell',
  ) => {
    if (!currentNpcId || !npc) return;
    setAiError(null);

    if (aiRoleplayAll) {
      setVnMode('greeting');
      if (kind === 'wait_brew') {
        void handleSendAiChat(
          'Chờ mình một lát nhé, mình ra Vạc Giả Kim pha ngay lọ thuốc bạn cần đây!',
          { openBrewAfter: true },
        );
        return;
      }
      if (kind === 'ask_tip') {
        void handleSendAiChat(
          'Bạn có biết quanh Làng Sương chỗ nào dễ tìm thảo mộc hay nguyên liệu quý không?',
        );
        return;
      }
      if (kind === 'out_of_potion') {
        void handleSendAiChat(
          'Xin lỗi bạn nhiều, hôm nay tiệm mình vừa bán hết loại thuốc bạn cần rồi, hẹn hôm khác ghé lại nhé!',
          {
            forceLeaveInShop: true,
            leaveToast: `${npc.name} thông cảm vì tiệm hết thuốc và đã rời đi.`,
          },
        );
        return;
      }
      if (kind === 'out_of_ingredients') {
        void handleSendAiChat(
          'Mình đang thiếu nguyên liệu để pha loại thuốc này, đành hẹn bạn hôm khác mình kiếm đủ rồi pha nhé!',
          {
            forceLeaveInShop: true,
            leaveToast: `${npc.name} hẹn dịp khác rồi rời tiệm.`,
          },
        );
        return;
      }
      void handleSendAiChat(
        'Cảm ơn bạn đã ghé chơi cùng tiệm hôm nay nhé, chúc bạn một ngày tốt lành và hẹn gặp lại!',
        {
          forceLeaveInShop: true,
          leaveToast: `${npc.name} chào tạm biệt và rời tiệm.`,
        },
      );
      return;
    }

    // Scripted fallback only when the player explicitly turned AI roleplay off
    if (kind === 'wait_brew') {
      setCustomNpcSpeech(
        'Được chứ, cô chủ tiệm cứ thong thả pha chế, tôi đứng ngắm kệ thuốc chờ một chút cũng được!',
      );
      setVnMode('greeting');
      onOpenBrew();
      return;
    }

    if (kind === 'ask_tip') {
      const tip = hasVendorShop
        ? `Nếu tiệm thiếu nguyên liệu đặc biệt, cứ ra Quảng Trường Làng ghé sạp của tôi nhé! Còn thảo mộc thường thì Rừng Sương và Suối Ngọc mọc nhiều lắm.`
        : `Nghe nói Rừng Sương nhiều hoa rừng, rễ cây và quả mọng; còn Suối Ngọc hay có hoa lưu ly, vỏ ốc và tinh thể đẹp lắm. Cô thử xem thêm mục Cách Kiếm trong Sổ Tay nhé!`;
      setCustomNpcSpeech(tip);
      setVnMode('greeting');
      return;
    }

    if (kind === 'out_of_potion') {
      setVnMode('greeting');
      scheduleShopDeparture(
        currentNpcId,
        'Ồ, hết loại thuốc đó rồi sao? Không sao đâu, tiệm đông khách là đáng mừng mà! Hôm khác có hàng tôi lại ghé nhé, tạm biệt!',
        `${npc.name} thông cảm vì tiệm hết thuốc và đã rời đi.`,
      );
      return;
    }

    if (kind === 'out_of_ingredients') {
      setVnMode('greeting');
      scheduleShopDeparture(
        currentNpcId,
        'Ra là đang thiếu nguyên liệu để nấu à. Cô cứ thong thả vào rừng hái hoặc ra Quảng Trường mua thêm ở mấy sạp quen nhé, khi nào xong tôi ghé sau!',
        `${npc.name} hẹn dịp khác rồi rời tiệm.`,
      );
      return;
    }

    setVnMode('greeting');
    scheduleShopDeparture(
      currentNpcId,
      'Cảm ơn chủ tiệm nhé! Chúc tiệm buôn may bán đắt, hẹn gặp lại hôm sau!',
      `${npc.name} chào tạm biệt và rời tiệm.`,
    );
  };

  const currentLine =
    vnMode === 'story' && currentStoryChapter ? currentStoryChapter[storyLineIdx] : null;

  const isGatheringScene = scene !== 'shop' && scene !== 'plaza';
  const activeGatheringMeta = isGatheringScene
    ? GATHERING_SCENES_META[scene as GatheringSceneId]
    : null;

  const collapsedSummaryTitle =
    scene === 'shop' && (!npc || hasAlreadyBoughtToday)
      ? 'Tiệm Thuốc Rừng Sương (Yên tĩnh)'
      : (scene === 'shop' || scene === 'plaza') && npc
        ? `${currentLine ? currentLine.speaker : npc.name} · ${npc.role}`
        : activeGatheringMeta
          ? `${activeGatheringMeta.name} (${availableCount}/${sceneSpots.length} nguyên liệu)`
          : 'Rừng Sương';

  const displayedSpeech = currentLine
    ? formatNpcDialogue(currentLine.text, playerGender)
    : customNpcSpeech
      ? formatNpcDialogue(customNpcSpeech, playerGender)
      : aiRoleplayAll && aiOpeningSpeech
        ? aiOpeningSpeech
        : hasAlreadyBoughtToday
          ? formatNpcDialogue(
              'Hôm nay tôi đã trò chuyện và ghé tiệm xong rồi, hẹn hôm khác quay lại nhé!',
              playerGender,
            )
          : formatNpcDialogue(
              activeOrder ? activeOrder.requestText : npc?.greeting || '',
              playerGender,
            );

  const isSpeechGenerating =
    aiLoading || (aiRoleplayAll && aiOpeningLoading && !customNpcSpeech && !currentLine);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 2D Watercolor Backdrop */}
      <SceneBackdrop2D scene={scene} timePhase={timePhase} upgrades={upgrades} />

      {/* Interactive Drag-and-Drop Shop Layer (Furniture, Placed Potions, Fixed Player & Fixed Cauldron) */}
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
          onChangeItems={onChangeShopDecor}
          onChangePlacedPotions={onChangePlacedPotions}
          onChangePlayerPlacement={onChangePlayerPlacement}
          onChangeCauldronPlacement={onChangeCauldronPlacement}
          onOpenBrew={onOpenBrew}
          onQuickSellPotion={onQuickSellPotion}
          onGoToCarpenterShop={onGoToCarpenterShop}
          onDoneEditing={() => onToggleDecorateShop(false)}
        />
      )}

      {/* Shop Visiting NPC Standing Layer (Fixed Floor Anchor — never shifts when dialogue box toggles) */}
      {scene === 'shop' && !isDecoratingShop && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[13%] sm:bottom-[15%] z-10 mx-auto max-w-6xl px-4 sm:px-8 flex items-end justify-end">
          <div className="relative flex items-end justify-end min-w-[110px] sm:min-w-[170px]">
            <AnimatePresence mode="wait">
              {npc && !hasAlreadyBoughtToday && (
                <motion.div
                  key={currentNpcId}
                  initial={{ opacity: 0, x: 24, scale: 0.97 }}
                  animate={{
                    opacity: pendingLeaveNpcId === currentNpcId ? 0.52 : 1,
                    x: pendingLeaveNpcId === currentNpcId ? 18 : 0,
                    scale: 1,
                  }}
                  exit={{ opacity: 0, x: 28, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-end -space-x-6 sm:-space-x-4"
                >
                  <CharacterAuraPortrait
                    src={npcPortrait}
                    alt={npc.name}
                    heightClass="h-44 sm:h-60 md:h-68"
                  />
                  {npc.portraitImgSecondary && (
                    <CharacterAuraPortrait
                      src={npc.portraitImgSecondary}
                      alt={npc.name}
                      heightClass="h-40 sm:h-56 md:h-64"
                    />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {isGatheringScene && (
        <div className="relative z-10 mx-auto max-w-6xl h-full pt-14 pb-24 px-4">
          <motion.div
            key={`gather_player_${scene}`}
            initial={{ opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="hidden sm:block absolute bottom-20 left-4 pointer-events-none"
          >
            <CharacterAuraPortrait
              src={playerPortrait}
              alt="Phù thủy đang hái thuốc"
              heightClass="h-48 md:h-60"
            />
          </motion.div>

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
                          : 'border-[#7c5c3c]/70 bg-[#fbf6ec]/92 group-hover:border-[#2d5a3d] group-hover:bg-white'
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
          </div>
        </div>
      )}

      {scene === 'plaza' && (
        <>
          {/* Top Village Character Selector Strip */}
          {!isPanoramic && (
            <div className="absolute inset-x-0 top-14 z-15 mx-auto max-w-6xl px-4">
              <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1 max-h-24 overflow-y-auto">
                {Object.values(NPCS).map((v) => {
                  const isSelected = v.id === currentNpcId;
                  const boughtToday = departedNpcs.includes(v.id);
                  const hasOrder = !boughtToday && npcOrders[v.id] !== null;
                  const isVendor = Boolean(
                    (v.shopGoods && v.shopGoods.length > 0) || v.sellsFurniture,
                  );
                  const vendorTag =
                    v.id === 'ba_tung'
                      ? 'Tiệm Mộc'
                      : v.id === 'lyra'
                        ? 'Chiêm Tinh'
                        : v.id === 'lao_thao'
                          ? 'Lọ & NL'
                          : v.id === 'linh_lan'
                            ? 'Giấy & NL'
                            : isVendor
                              ? 'Bán NL'
                              : null;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => handleSwitchNpc(v.id)}
                      className={`flex items-center gap-1.5 rounded-xl border px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#2d5a3d] bg-[#2d5a3d] text-white shadow-md'
                          : 'border-[#7c5c3c]/70 bg-[#fbf6ec]/95 text-[#2c221a] hover:bg-[#f3ead8]'
                      }`}
                    >
                      <img
                        src={v.portraitImg || '/assets/sprites/npc_lyra.webp'}
                        alt={v.name}
                        referrerPolicy="no-referrer"
                        className="w-6 h-6 rounded-full object-cover object-top bg-white border border-[#dfd1ba]"
                        draggable={false}
                      />
                      <span className="whitespace-nowrap">{v.name}</span>
                      {vendorTag && (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            v.id === 'lyra'
                              ? 'bg-[#ede9fe] text-[#6d28d9]'
                              : v.id === 'ba_tung'
                                ? 'bg-[#fef3c7] text-[#92400e]'
                                : 'bg-[#ffedd5] text-[#9a3412]'
                          }`}
                        >
                          {vendorTag}
                        </span>
                      )}
                      {hasOrder && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#dcfce7] text-[#166534]">
                          Cần thuốc
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Plaza Standing Characters (Fixed Floor Anchor — never shifts when dialogue box toggles) */}
          {npc && (
            <div className="pointer-events-none absolute inset-x-0 bottom-[13%] sm:bottom-[15%] z-10 mx-auto max-w-6xl px-4 sm:px-10 flex items-end justify-between">
              <motion.div
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <CharacterAuraPortrait
                  src={playerPortrait}
                  alt="Nhân vật chính"
                  heightClass="h-44 sm:h-60 md:h-68"
                />
              </motion.div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={npc.id}
                  initial={{ opacity: 0, x: 22, scale: 0.97 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 18, scale: 0.97 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-end -space-x-6 sm:-space-x-4"
                >
                  <CharacterAuraPortrait
                    src={npcPortrait}
                    alt={npc.name}
                    heightClass="h-44 sm:h-64 md:h-72"
                  />
                  {npc.portraitImgSecondary && (
                    <CharacterAuraPortrait
                      src={npc.portraitImgSecondary}
                      alt={npc.name}
                      heightClass="h-40 sm:h-60 md:h-68"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </>
      )}

      {/* Collapsible Visual Novel Dialogue Box */}
      {!isDecoratingShop && !isPanoramic && (
        <div className="absolute inset-x-0 bottom-3 z-20 px-3 sm:px-6 pointer-events-none">
          <div className="mx-auto max-w-3xl pointer-events-auto">
            {isDialogueCollapsed ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 px-3.5 py-2 text-[#2c221a] shadow-lg">
                <span className="text-xs font-semibold truncate">{collapsedSummaryTitle}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {scene === 'shop' && (
                    <button
                      type="button"
                      onClick={() => onToggleDecorateShop(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#f3ead8] cursor-pointer whitespace-nowrap"
                    >
                      <Move className="w-3 h-3 text-[#b45309]" />
                      Sắp Xếp
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsDialogueCollapsed(false)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#2d5a3d] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#234730] cursor-pointer whitespace-nowrap"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                    Mở hộp thoại
                  </button>
                </div>
              </div>
            ) : scene === 'shop' && (!npc || hasAlreadyBoughtToday) ? (
              /* Quiet Shop Bar */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/95 px-4 py-2.5 text-[#2c221a] shadow-xl">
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
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#2d5a3d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Mời Khách Tiếp
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectScene('plaza')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#b45309] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Ra Làng Mua NL
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBrew}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Flame className="w-3.5 h-3.5 text-[#c2410c]" />
                    Pha Thuốc
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDecorateShop(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Move className="w-3.5 h-3.5 text-[#b45309]" />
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
            ) : (scene === 'shop' || scene === 'plaza') && npc && currentNpcId ? (
              <div className="rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/96 text-[#2c221a] shadow-[0_14px_36px_rgba(0,0,0,0.4)] p-3 sm:p-4">
                {/* Speaker Nameplate & Compact Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm sm:text-base font-bold text-[#2c221a]">
                      {currentLine ? currentLine.speaker : npc.name}
                    </span>
                    <span className="text-xs text-[#6d5a47]">· {npc.role}</span>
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
                          onNpcLeaveShop(currentNpcId, `${npc.name} đã rời khỏi tiệm.`);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#6d5a47] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#47382b] cursor-pointer whitespace-nowrap"
                      >
                        <LogOut className="w-3 h-3" />
                        Đang rời tiệm...
                      </button>
                    ) : activeOrder && !hasAlreadyBoughtToday ? (
                      <span className="text-[11px] font-semibold text-[#b45309] hidden sm:inline">
                        {hasMatchingPotion ? 'Cần mua thuốc (Có sẵn)' : 'Cần mua thuốc (Chưa có)'}
                      </span>
                    ) : (
                      <span className="text-[11px] text-[#6d5a47] hidden sm:inline">
                        Ghé thăm / Trò chuyện
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setAiRoleplayAll((v) => !v)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        aiRoleplayAll
                          ? 'border-[#c7d2fe] bg-[#eef2ff] text-[#4338ca] hover:bg-[#e0e7ff]'
                          : 'border-[#dfd1ba] bg-white text-[#6d5a47] hover:bg-[#f3ead8]'
                      }`}
                      title="Bật/tắt AI nhập vai toàn bộ lời thoại NPC"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{aiRoleplayAll ? 'AI Nhập Vai: Bật' : 'AI: Tắt'}</span>
                    </button>
                    {scene === 'shop' && (
                      <button
                        type="button"
                        onClick={() => onToggleDecorateShop(true)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-white px-2 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Move className="w-3 h-3 text-[#b45309]" />
                        Sắp Xếp
                      </button>
                    )}
                    {(scene === 'plaza' || remainingShopCustomers.length > 1) && (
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
                  {isSpeechGenerating ? (
                    <span className="inline-flex items-center gap-1.5 text-[#5c4938] italic">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4f46e5]" />
                      {npc.name} đang cất lời...
                    </span>
                  ) : (
                    <>“{displayedSpeech}”</>
                  )}
                </p>

                {aiError && (
                  <div className="mt-1.5 rounded-lg border border-[#fca5a5] bg-[#fef2f2] px-2.5 py-1 text-[11px] text-[#991b1b]">
                    {aiError}
                  </div>
                )}

                {/* Interactive VN Replies / AI Input / Actions */}
                <div className="mt-2.5 pt-2.5 border-t border-[#e5d8c3]">
                  {vnMode === 'story' && currentStoryChapter ? (
                    <div className="flex items-center justify-between w-full gap-3">
                      <span className="text-xs text-[#6d5a47] tabular-nums">
                        Lời thoại {storyLineIdx + 1} / {currentStoryChapter.length}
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
                          onClick={handleNextStoryLine}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#b45309] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors cursor-pointer"
                        >
                          <span>
                            {storyLineIdx + 1 < currentStoryChapter.length
                              ? 'Đọc tiếp'
                              : scene === 'shop' && !activeOrder
                                ? 'Hoàn thành & Tiễn khách (+1 ♥)'
                                : 'Hoàn thành (+1 ♥)'}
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
                          Chọn câu trả lời của bạn:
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
                              onClick={() => handleQuickReply('out_of_potion')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “Xin lỗi, tiệm vừa hết loại thuốc bạn cần rồi...”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('out_of_ingredients')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#b45309] hover:bg-[#fffbeb] transition-colors cursor-pointer"
                            >
                              “Mình đang thiếu nguyên liệu để pha, hẹn hôm khác nhé!”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('wait_brew')}
                              className="rounded-xl border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-left text-xs font-medium text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer"
                            >
                              “Chờ mình một lát, mình ra Vạc pha ngay đây!”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('ask_tip')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#2d5a3d] hover:bg-[#f2f9f4] transition-colors cursor-pointer"
                            >
                              “Bạn có biết chỗ nào kiếm nguyên liệu tốt không?”
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={handleStartStory}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#4f46e5] hover:bg-[#eef2ff] transition-colors cursor-pointer"
                            >
                              “Hôm nay làng mình có chuyện gì vui kể nghe đi!”
                            </button>
                            <button
                              type="button"
                              onClick={() => handleQuickReply('ask_tip')}
                              className="rounded-xl border border-[#dfd1ba] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#2c221a] hover:border-[#2d5a3d] hover:bg-[#f2f9f4] transition-colors cursor-pointer"
                            >
                              “Bạn có biết nơi nào tìm được nguyên liệu quý không?”
                            </button>
                            {scene === 'shop' && (
                              <button
                                type="button"
                                onClick={() => handleQuickReply('farewell')}
                                className="sm:col-span-2 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-3 py-1.5 text-left text-xs font-medium text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
                              >
                                “Cảm ơn bạn đã ghé chơi, hẹn gặp lại hôm khác nhé!” (Tiễn khách)
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ) : vnMode === 'ai' ? (
                    /* AI Roleplay Free-Text Chat Mode */
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4f46e5]">
                            <Sparkles className="w-3 h-3" />
                            Nhập vai cùng {npc.name}
                          </span>
                          {activeOrder && !hasMatchingPotion && (
                            <button
                              type="button"
                              disabled={aiLoading}
                              onClick={() =>
                                handleSendAiChat(
                                  'Xin lỗi bạn, hôm nay tiệm mình vừa hết loại thuốc đó và đang thiếu nguyên liệu để nấu rồi.',
                                )
                              }
                              className="rounded-md border border-[#dfd1ba] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#5c4938] hover:bg-[#f3ead8] cursor-pointer"
                            >
                              Báo hết thuốc
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={aiLoading}
                            onClick={() =>
                              handleSendAiChat(
                                'Bạn có biết gần làng mình chỗ nào hay mọc hoa hay nguyên liệu quý không?',
                              )
                            }
                            className="rounded-md border border-[#dfd1ba] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#5c4938] hover:bg-[#f3ead8] cursor-pointer"
                          >
                            Hỏi chỗ kiếm NL
                          </button>
                          {scene === 'shop' && (
                            <button
                              type="button"
                              disabled={aiLoading}
                              onClick={() =>
                                handleSendAiChat(
                                  'Cảm ơn bạn đã ghé chơi nhé, hẹn gặp lại hôm sau!',
                                )
                              }
                              className="rounded-md border border-[#dfd1ba] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#5c4938] hover:bg-[#f3ead8] cursor-pointer"
                            >
                              Chào tạm biệt
                            </button>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setVnMode('greeting')}
                          className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
                        >
                          Đóng nhập vai
                        </button>
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendAiChat();
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={aiInput}
                          onChange={(e) => setAiInput(e.target.value)}
                          disabled={aiLoading}
                          placeholder={`Nhắn lời thoại với ${npc.name} (ví dụ: Tiệm đang hết nguyên liệu...)`}
                          className="flex-1 rounded-xl border border-[#cbb99b] bg-white px-3 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#4f46e5]"
                        />
                        <button
                          type="submit"
                          disabled={aiLoading || !aiInput.trim()}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#4f46e5] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4338ca] disabled:opacity-45 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {aiLoading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          Gửi
                        </button>
                      </form>
                    </div>
                  ) : (
                    /* Standard Action Row */
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {hasVendorShop && (
                          <button
                            type="button"
                            onClick={() => onOpenNpcShopModal(currentNpcId, 'shop')}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#b45309] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors cursor-pointer whitespace-nowrap"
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
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2d5a3d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Bán Thuốc
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setVnMode('reply')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d5a3d] bg-[#edf7f0] px-3 py-1.5 text-xs font-semibold text-[#166534] hover:bg-[#dcfce7] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Trả Lời
                        </button>
                        <button
                          type="button"
                          onClick={() => setVnMode('ai')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#c7d2fe] bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-[#4338ca] hover:bg-[#e0e7ff] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Nhập Vai AI
                        </button>
                        <button
                          type="button"
                          onClick={handleStartStory}
                          disabled={aiLoading}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {aiRoleplayAll ? 'Nghe Kể Chuyện' : 'Cốt Truyện'}
                        </button>
                        {scene === 'shop' && pendingLeaveNpcId !== currentNpcId && (
                          <button
                            type="button"
                            onClick={() => handleQuickReply('farewell')}
                            disabled={aiLoading}
                            className="inline-flex items-center gap-1 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1.5 text-xs font-semibold text-[#5c4938] hover:bg-[#e5d8c3] disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
                            title="Chào tạm biệt để khách rời tiệm"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Tạm biệt
                          </button>
                        )}
                      </div>
                      {activeOrder && !hasAlreadyBoughtToday && (
                        <div className="text-[11px] text-[#6d5a47]">
                          Cần:{' '}
                          <span className="font-semibold text-[#2d5a3d]">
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
              /* Gathering Map VN Exploration Box (All 8 Biomes) */
              <motion.div
                key={`explore_box_${scene}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/96 text-[#2c221a] shadow-[0_14px_36px_rgba(0,0,0,0.4)] p-3 sm:p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    {activeGatheringMeta && (
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: activeGatheringMeta.accentColor }}
                      />
                    )}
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
                      onClick={onOpenForecast}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#c7d2fe] bg-[#eef2ff] px-2.5 py-1 text-[11px] font-semibold text-[#4338ca] hover:bg-[#e0e7ff] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3 h-3" />
                      Dự Báo Thảo Mộc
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

                {/* Quick 8-map travel strip */}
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
                            ? 'bg-[#2d5a3d] text-white shadow-sm'
                            : 'bg-[#f3ead8] text-[#5c4938] hover:bg-[#e5d8c3]'
                        }`}
                      >
                        {m.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#e5d8c3] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectScene('shop')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2d5a3d] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer"
                  >
                    <Store className="w-3.5 h-3.5" />
                    Về Tiệm Pha Chế
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectScene('plaza')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#b45309] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5" />
                    Ghé Cửa Tiệm Làng
                  </button>
                  <button
                    type="button"
                    onClick={onOpenBrew}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#b45309]" />
                    Mở Vạc Giả Kim
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
