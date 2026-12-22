import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { DialogBackdrop } from './DialogBackdrop';
import {
  ArrowLeft,
  Check,
  Clock,
  Coins,
  Compass,
  Flame,
  FlaskConical,
  Hammer,
  Lock,
  MessageCircle,
  ScrollText,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  X,
} from 'lucide-react';
import { AffectionBadge } from './AffectionBadge';
import {
  getNextNpcStory,
  getRomancePartner,
  storyListenGain,
  type HeartSceneKind,
  type RomanceState,
  type StoryResult,
} from '../game/affection';
import { HEART_SCENES } from '../game/heartScenes';
import {
  GATHERING_SCENES_META,
  HERBS,
  HerbId,
  NPCS,
  npcTitle,
  NpcGatheringCommission,
  NpcId,
  POTIONS,
  POTION_QUALITY_META,
  PlayerGender,
  PotionItem,
  SHOP_DECOR_CATALOG,
  SceneId,
  TimePhase,
  UpgradeId,
  VIAL_ORDER,
  VIALS,
  VialShapeId,
  formatNpcDialogue,
  getDecorVendorNpcId,
  getIngredientMapScene,
  getIngredientSubType,
  getPotionDisplay,
  INGREDIENT_SUBTYPE_META,
  normalizePotionQuality,
} from '../types/game';
import {
  MIN_COMMISSION_REPUTATION,
  NPC_COMMISSION_PROFILES,
  buildCommissionDialogue,
  buildCommissionRefusalLine,
  evaluateNpcCommission,
  getHerbCommissionReputation,
  getNpcCommissionCatalog,
} from '../game/npcCommissions';
import { formatDayRelativeTime } from '../game/timeSystem';
import {
  getContextualTimeRemark,
  getScriptedTopicReply,
} from '../game/npcDialogueHelper';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';
import {
  MC_FAREWELL_LINES,
  MC_SUPPLY_WAIT_LINE,
  NUDGE_AFTER_TURNS,
  NUDGE_LINE,
  isSupplyGood,
  supplyWaitReply,
  type FarewellChoice,
  type ShopVisitLog,
} from '../game/shopVisit';

interface DialogueShopModalProps {
  mode: 'npc' | 'counter';
  npcId?: NpcId;
  initialNpcTab?: 'order' | 'shop' | 'story' | 'gather';
  initialGatherHerbId?: HerbId;
  day: number;
  clockMinute?: number;
  scene: SceneId;
  timePhase: TimePhase;
  playerGender: PlayerGender;
  gold: number;
  reputation?: number;
  herbs: Record<HerbId, number>;
  emptyVials: number;
  emptyVialsByType?: Record<VialShapeId, number>;
  labelPaper: number;
  ownedDecor: Record<string, number>;
  potions: PotionItem[];
  shelfPotionIds: (string | null)[];
  upgrades: UpgradeId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  npcStoryDay: Partial<Record<NpcId, number>>;
  npcRomance: Partial<Record<NpcId, RomanceState>>;
  npcHeartScenes: Partial<Record<NpcId, HeartSceneKind[]>>;
  npcActiveOrders: Record<NpcId, number | null>;
  npcGatheringCommissions?: NpcGatheringCommission[];
  isShippingDelivery?: boolean;
  isShippingWaived?: boolean;
  /** The NPC is standing with the keeper (in the shop, or at their stall where the keeper is).
   *  Vials and label paper can only be bought face to face. */
  isSellerHere?: boolean;
  /** Walk to this NPC's stall to buy in person. */
  onGoToSeller?: (npcId: NpcId) => void;
  /** The customer is at the counter and can be asked to wait while the keeper runs out for supplies. */
  canAskSupplyWait?: boolean;
  onSupplyWait?: (npcId: NpcId) => void;
  onClose: () => void;
  onSellPotionToNpc: (npcId: NpcId, potionUid: string) => void;
  onBuyNpcGood: (npcId: NpcId, goodId: string) => void;
  onBuyDecor: (decorId: string) => void;
  onCreateNpcCommission?: (params: {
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
  }) => void;
  onAdvanceStory: (npcId: NpcId, result?: StoryResult) => void;
  onNpcLeaveScene: (npcId: NpcId, leaveScene: SceneId, toastNote?: string) => void;
  /** A short line in the notice list; a row with the same key is replaced in place. */
  onNotify: (msg: string, key?: string) => void;
  onRewardHeart: (npcId: NpcId, delta: number) => void;
  onOpenBrew: () => void;
  /** The customer waits at the counter while you brew (plan 3.7). */
  onWaitBrew: (npcId: NpcId) => void;
  /** "Sold out" / "missing ingredients": played out like the stage's farewell choices (plan 3.3). */
  onFarewell: (npcId: NpcId, choice: FarewellChoice) => void;
  visitLog?: ShopVisitLog;
  onUpdateVisitLog: (npcId: NpcId, patch: Partial<ShopVisitLog>) => void;
  onUpdateShelf: (slotIndex: number, potionUid: string | null) => void;
  onQuickSellFromShelf: (slotIndex: number) => void;
}

export const DialogueShopModal: React.FC<DialogueShopModalProps> = ({
  mode,
  npcId,
  initialNpcTab,
  initialGatherHerbId,
  day,
  clockMinute = 420,
  scene,
  timePhase,
  playerGender,
  gold,
  reputation = 0,
  herbs,
  emptyVials,
  emptyVialsByType,
  labelPaper,
  ownedDecor,
  potions,
  shelfPotionIds,
  upgrades,
  npcHearts,
  npcStoryIndex,
  npcStoryDay,
  npcRomance,
  npcHeartScenes,
  npcActiveOrders,
  npcGatheringCommissions = [],
  isShippingDelivery = false,
  isShippingWaived = false,
  isSellerHere = true,
  onGoToSeller,
  canAskSupplyWait = false,
  onSupplyWait,
  onClose,
  onSellPotionToNpc,
  onBuyNpcGood,
  onBuyDecor,
  onCreateNpcCommission,
  onAdvanceStory,
  onNpcLeaveScene,
  onNotify,
  onRewardHeart,
  onWaitBrew,
  onFarewell,
  visitLog,
  onUpdateVisitLog,
  onOpenBrew,
  onUpdateShelf,
  onQuickSellFromShelf,
}) => {
  const bondOf = (id: NpcId) => ({ points: npcHearts[id] || 0, romance: npcRomance[id] });
  const npcObj = mode === 'npc' && npcId ? NPCS[npcId] : null;
  const hasVendorGoods = Boolean(
    (npcObj?.shopGoods && npcObj.shopGoods.length > 0) || npcObj?.sellsFurniture,
  );
  const hasActiveOrder = mode === 'npc' && npcId ? npcActiveOrders[npcId] !== null : false;

  const defaultTab: 'order' | 'shop' | 'story' | 'gather' =
    initialNpcTab || (hasActiveOrder ? 'order' : hasVendorGoods ? 'shop' : 'story');

  const [tab, setTab] = useState<'order' | 'shop' | 'story' | 'gather'>(defaultTab);
  const [storyStep, setStoryStep] = useState(0);
  const [soldFeedback, setSoldFeedback] = useState<string | null>(null);
  const [selectedShelfSlot, setSelectedShelfSlot] = useState<number>(0);
  const [furnitureCat, setFurnitureCat] = useState<'all' | 'furniture' | 'decor' | 'tool' | 'gear'>('all');
  const [furnitureSearch, setFurnitureSearch] = useState('');
  const [gatherSearch, setGatherSearch] = useState('');
  const [gatherFilter, setGatherFilter] = useState<'all' | 'unlocked' | 'solo' | 'duo'>('all');
  const [selectedGatherHerb, setSelectedGatherHerb] = useState<HerbId | null>(
    initialGatherHerbId || null,
  );
  const [gatherAmount, setGatherAmount] = useState<number>(2);
  const [gatherDialogueStage, setGatherDialogueStage] = useState<'ask' | 'deal' | 'negotiated'>('ask');
  const [gatherAcceptedNote, setGatherAcceptedNote] = useState<string | null>(null);

  const gatherCatalog = useMemo(
    () => (mode === 'npc' && npcId ? getNpcCommissionCatalog(npcId) : []),
    [mode, npcId],
  );

  // Scripted topic conversation log inside modal
  const [chatHistory, setChatHistory] = useState<{ role: 'player' | 'npc'; text: string }[]>([]);
  const [topicTurnCount, setTopicTurnCount] = useState(0);
  const [rewardedModalChat, setRewardedModalChat] = useState(false);
  const [storyGoodbye, setStoryGoodbye] = useState<string | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  // The NPC is saying goodbye: buttons fade and lock until they are gone. Closing the
  // window early still lets them leave (the pending leave runs at once).
  const [isLeaving, setIsLeaving] = useState(false);
  const pendingLeaveRef = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
      const leave = pendingLeaveRef.current;
      pendingLeaveRef.current = null;
      leave?.();
    },
    [],
  );

  if (mode === 'npc' && npcId) {
    const npc = NPCS[npcId];
    const orderIdx = npcActiveOrders[npcId];
    const order = orderIdx !== null ? npc.orders[orderIdx % npc.orders.length] : null;
    const toldStoryToday = npcStoryDay[npcId] === day;
    const say = (text: string) => formatNpcDialogue(text, playerGender, npcId);
    const hearts = npcHearts[npcId] || 0;
    const nextStory = getNextNpcStory(npc, {
      storyIndex: npcStoryIndex[npcId] || 0,
      points: hearts,
      romance: npcRomance,
      seenScenes: npcHeartScenes,
    });
    const storyLines = nextStory.kind === 'locked' ? [] : nextStory.lines;
    const isConfessionScene = nextStory.kind === 'scene' && nextStory.isConfession;
    const romancePartner = getRomancePartner(npcRomance);
    const romanceBlocked = Boolean(romancePartner && romancePartner !== npcId);
    const bonusGold =
      (upgrades.includes('forest_lanterns') ? 3 : 0) +
      (upgrades.includes('enchanted_broom') ? 4 : 0);

    const hasMatchingPotion = order
      ? potions.some((p) => order.acceptedPotions.includes(p.potionId))
      : false;
    // Agreed to stand in the shop while the keeper runs out for vials / label paper.
    const isWaitingForSupplies = visitLog?.supplyWait === 'told' || visitLog?.supplyWait === 'away';

    const handleNextStory = (choice?: RomanceState) => {
      soundEngine.playTalk();
      if (storyStep + 1 < storyLines.length) {
        setStoryStep(storyStep + 1);
      } else {
        if (isConfessionScene && !choice) return; // the player must answer first
        // One story per NPC per day: after it they say goodbye and go.
        setStoryStep(0);
        onAdvanceStory(npcId, nextStory.kind === 'scene' ? { scene: nextStory.scene, choice } : undefined);
        const set = HEART_SCENES[npcId];
        const answer = choice
          ? say((choice === 'romance' && !romanceBlocked ? set?.confessAccept : set?.confessFriend) || '')
          : '';
        // A customer still waiting to buy stays until the purchase is done.
        if (order && !soldFeedback) {
          setStoryGoodbye(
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
            hasVendorShop: hasVendorGoods,
            scene,
            variantOffset: topicTurnCount,
            bond: bondOf(npc.id),
          });
        setStoryGoodbye(goodbye);
        setIsLeaving(true);
        onNotify(
          scene === 'shop' ? `${npcTitle(npc.id)} đang rời tiệm...` : `${npcTitle(npc.id)} đang rời đi...`,
          `leave_${npcId}`,
        );
        const leaveScene = scene;
        pendingLeaveRef.current = () =>
          onNpcLeaveScene(
            npcId,
            leaveScene,
            leaveScene === 'shop'
              ? `${npcTitle(npc.id)} kể chuyện xong, chào bạn rồi rời tiệm.`
              : `${npcTitle(npc.id)} kể chuyện xong, chào tạm biệt rồi rời đi.`,
          );
        if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = window.setTimeout(() => {
          leaveTimerRef.current = null;
          const leave = pendingLeaveRef.current;
          pendingLeaveRef.current = null;
          leave?.();
          onClose();
        }, 2200);
      }
    };

    const handleSell = (item: PotionItem) => {
      if (!order) return;
      soundEngine.playCoin();
      onSellPotionToNpc(npcId, item.uid);
      setSoldFeedback(say(order.thankYouText));
    };

    const handleDeclineOrder = (choice: FarewellChoice) => {
      soundEngine.playTalk();
      onFarewell(npcId, choice);
    };

    const handleTopicTalk = (
      playerLine: string,
      npcReply: string,
    ) => {
      soundEngine.playTalk();
      setTopicTurnCount((c) => c + 1);
      // Plan 3.6: a waiting customer brings their potion up again after 3 turns.
      const turns = (visitLog?.turns ?? 0) + 1;
      const nudge = Boolean(order && !soldFeedback && turns >= NUDGE_AFTER_TURNS && !visitLog?.nudged);
      onUpdateVisitLog(npcId, { turns, nudged: Boolean(visitLog?.nudged) || nudge });
      setChatHistory((prev) => [
        ...prev.slice(-6),
        { role: 'player', text: playerLine },
        { role: 'npc', text: nudge ? `${npcReply} ${say(NUDGE_LINE)}` : npcReply },
      ]);
      if (!rewardedModalChat) {
        setRewardedModalChat(true);
        onRewardHeart(npcId, 1);
      }
    };

    const portraitUrl = npc.portraitImg || '/assets/sprites/npc_lyra.webp';

    return (
      <DialogBackdrop
        label={npc.name}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-6 py-3.5">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center -space-x-2 shrink-0">
                <img
                  src={portraitUrl}
                  alt={npc.name}
                  referrerPolicy="no-referrer"
                  className="npc-cameo h-14 w-14"
                  draggable={false}
                />
                {npc.portraitImgSecondary && (
                  <img
                    src={npc.portraitImgSecondary}
                    alt={npc.name}
                    referrerPolicy="no-referrer"
                    className="npc-cameo h-14 w-14"
                    draggable={false}
                  />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold">{npc.name}</h2>
                  <img
                    src={npc.emblemImg}
                    alt={npc.emblemName}
                    title={npc.emblemName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 object-contain"
                    draggable={false}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-[#6d5a47] mt-0.5">
                  <span>{npc.role}</span>
                  <span>·</span>
                  <AffectionBadge
                    points={hearts}
                    romance={npcRomance[npcId]}
                    className="text-[#b91c1c] font-medium"
                  />
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#b45309] tabular-nums">
                <Coins className="w-4 h-4" />
                {gold} Vàng
              </span>
              <button
                onClick={onClose}
                className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
                aria-label="Đóng hội thoại"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Segmented Tabs */}
          <div
            inert={isLeaving}
            className={`flex flex-wrap gap-2 border-b border-[#e5d8c3] bg-[#f7f0e2] px-6 py-2.5 transition-opacity ${
              isLeaving ? 'opacity-45' : ''
            }`}
          >
            {hasVendorGoods && (
              <button
                onClick={() => {
                  soundEngine.playTalk();
                  setTab('shop');
                }}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tab === 'shop' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>
                  {npc.sellsFurniture
                    ? 'Tiệm Mộc & Gỗ Quý'
                    : npc.id === 'lyra'
                      ? 'Bảo Vật Chiêm Tinh'
                      : npc.id === 'lao_thao'
                        ? 'Lọ Rỗng, Giấy & Dược Liệu'
                        : npc.id === 'linh_lan'
                          ? 'Giấy Nhãn & Đồ Thủ Công'
                          : 'Mua & Thu Nguyên Liệu'}
                </span>
              </button>
            )}
            <button
              onClick={() => {
                soundEngine.playTalk();
                setTab('order');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'order' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{order ? 'Bán Thuốc (Có đơn)' : 'Nhu Cầu Thuốc (Không có)'}</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playTalk();
                setTab('story');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'story' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Cốt Truyện &amp; Trò Chuyện</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playTalk();
                setTab('gather');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === 'gather' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
              }`}
            >
              {reputation < MIN_COMMISSION_REPUTATION ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Compass className="w-3.5 h-3.5" />
              )}
              <span>Nhờ Thu Thập</span>
              {npcGatheringCommissions.filter(
                (c) => c.npcId === npcId || c.partnerNpcId === npcId,
              ).length > 0 && (
                <span className="ml-0.5 rounded bg-white/25 px-1 text-[11px] tabular-nums">
                  {
                    npcGatheringCommissions.filter(
                      (c) => c.npcId === npcId || c.partnerNpcId === npcId,
                    ).length
                  }
                </span>
              )}
            </button>
          </div>

          {/* Content (the goodbye line itself stays readable; only the buttons fade) */}
          <div
            inert={isLeaving}
            className={`p-6 overflow-y-auto space-y-4 ${isLeaving ? '[&_button]:opacity-45' : ''}`}
          >
            {tab === 'shop' && (npc.shopGoods || npc.sellsFurniture) && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] p-4">
                  <div className="font-display text-sm font-bold text-[#2c221a]">
                    {npc.shopTitle || `Cửa hàng của ${npc.name}`}
                  </div>
                  <p className="text-xs text-[#5c4938] mt-1 leading-relaxed">
                    {npc.shopIntro ||
                      'Mua sản vật tương ứng để thu ngay nguyên liệu quý vào túi giả kim.'}
                  </p>
                  {(npc.id === 'lao_thao' || npc.id === 'linh_lan' || npc.id === 'lyra') && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[12px] font-semibold">
                      {VIAL_ORDER.map((vId) => {
                        const v = VIALS[vId];
                        const cnt = emptyVialsByType
                          ? emptyVialsByType[vId] || 0
                          : vId === 'round'
                            ? emptyVials
                            : 0;
                        return (
                          <span
                            key={vId}
                            className="inline-flex items-center gap-1 rounded-md border border-[#bae6fd] bg-[#f0f9ff] px-2 py-0.5 text-[#0369a1] tabular-nums"
                            title={`${v.name} (${v.unitPrice} Vàng/lọ)`}
                          >
                            <img
                              src={v.emptyImg}
                              alt={v.name}
                              className="w-3.5 h-3.5 object-contain"
                              draggable={false}
                            />
                            {cnt}
                          </span>
                        );
                      })}
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#fde68a] bg-[#fffbeb] px-2 py-0.5 text-[#92400e] tabular-nums">
                        <ScrollText className="w-3 h-3" />
                        Giấy nhãn: {labelPaper}
                      </span>
                    </div>
                  )}
                </div>

                {/* Carpenter Furniture & Decor Storefront (Thợ Mộc Bá Tùng) */}
                {npc.sellsFurniture && (
                  <div className="space-y-3 rounded-xl border border-[#d6c2a5] bg-[#faf5ec] p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#2c221a]">
                        <Hammer className="w-4 h-4 text-[#b45309]" />
                        Đặt Mua Đồ Nội Thất &amp; Trang Trí Tiệm ({SHOP_DECOR_CATALOG.filter((d) => getDecorVendorNpcId(d) === npc.id).length} món)
                      </div>
                      <div className="relative min-w-[160px] flex-1 max-w-[220px]">
                        <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={furnitureSearch}
                          onChange={(e) => setFurnitureSearch(e.target.value)}
                          placeholder="Tìm tủ, cửa, đèn, bàn..."
                          className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-2.5 py-1 text-xs text-[#2c221a] placeholder:text-[#6d5a47] focus:outline-none focus:border-[#5d4677]"
                        />
                      </div>
                    </div>

                    <div className="inline-flex flex-wrap rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-[12px] font-semibold">
                      {(
                        [
                          { id: 'all', label: 'Tất cả' },
                          { id: 'furniture', label: 'Nội thất' },
                          { id: 'decor', label: 'Trang trí' },
                          { id: 'tool', label: 'Dụng cụ' },
                          { id: 'gear', label: 'Hành trang' },
                        ] as const
                      ).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFurnitureCat(c.id)}
                          className={`rounded-md px-2.5 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                            furnitureCat === c.id
                              ? 'bg-[#5d4677] text-white'
                              : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                      {SHOP_DECOR_CATALOG.filter((d) => {
                        if (getDecorVendorNpcId(d) !== npc.id) return false;
                        if (furnitureCat !== 'all' && d.category !== furnitureCat) return false;
                        const q = furnitureSearch.trim().toLowerCase();
                        return !q || d.name.toLowerCase().includes(q);
                      }).map((def) => {
                        const ownedCount = ownedDecor[def.id] || 0;
                        const canAfford = gold >= def.price;
                        return (
                          <div
                            key={def.id}
                            className="flex items-center gap-2.5 rounded-xl border border-[#dfd1ba] bg-white p-2.5 shadow-sm"
                          >
                            <img
                              src={def.img}
                              alt={def.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 object-contain shrink-0"
                              draggable={false}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#2c221a] truncate">
                                {def.name}
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-[12px]">
                                <span className="font-bold text-[#b45309] tabular-nums">
                                  {def.price} Vàng
                                </span>
                                <span className="text-[#6d5a47] tabular-nums">
                                  · Đang có: <strong>{ownedCount}</strong>
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyDecor(def.id)}
                              className="shrink-0 rounded-lg bg-[#5d4677] px-2.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 transition-colors cursor-pointer"
                            >
                              Mua
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Vendor-specific gear/decor storefront (Merchant Thảo Nguyên & Mage Lyra) */}
                {!npc.sellsFurniture && (() => {
                  const vendorDecor = SHOP_DECOR_CATALOG.filter(
                    (d) => getDecorVendorNpcId(d) === npc.id,
                  );
                  if (vendorDecor.length === 0) return null;
                  const isMage = npc.id === 'lyra';
                  return (
                    <div className="space-y-2.5 rounded-xl border border-[#d6c2a5] bg-[#faf5ec] p-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#2c221a]">
                        {isMage ? (
                          <Sparkles className="w-4 h-4 text-[#5d4677]" />
                        ) : (
                          <ShoppingBag className="w-4 h-4 text-[#b45309]" />
                        )}
                        {isMage
                          ? `Hành Trang Phép Thuật (${vendorDecor.length} món)`
                          : `Đồ Hành Trang Du Hành (${vendorDecor.length} món)`}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {vendorDecor.map((def) => {
                          const ownedCount = ownedDecor[def.id] || 0;
                          const canAfford = gold >= def.price;
                          return (
                            <div
                              key={def.id}
                              className="flex items-center gap-2.5 rounded-xl border border-[#dfd1ba] bg-white p-2.5 shadow-sm"
                            >
                              <img
                                src={def.img}
                                alt={def.name}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 object-contain shrink-0"
                                draggable={false}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[#2c221a] truncate">
                                  {def.name}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[12px]">
                                  <span className="font-bold text-[#b45309] tabular-nums">
                                    {def.price} Vàng
                                  </span>
                                  <span className="text-[#6d5a47] tabular-nums">
                                    · Đang có: <strong>{ownedCount}</strong>
                                  </span>
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => onBuyDecor(def.id)}
                                className="shrink-0 rounded-lg bg-[#5d4677] px-2.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 transition-colors cursor-pointer"
                              >
                                Mua
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {npc.shopGoods && npc.shopGoods.length > 0 && !isSellerHere && npc.shopGoods.some(isSupplyGood) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#fde68a] bg-[#fffbeb] px-3.5 py-2.5 text-xs text-[#92400e]">
                    <span>
                      {npc.name} đang không ở đây. Lọ và giấy nhãn phải đến tận nơi gặp {npc.name} mới mua được.
                    </span>
                    {onGoToSeller && (
                      <button
                        type="button"
                        onClick={() => onGoToSeller(npcId)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap"
                      >
                        <Store className="w-3.5 h-3.5" />
                        Đi gặp {npc.name}
                      </button>
                    )}
                  </div>
                )}

                {npc.shopGoods && npc.shopGoods.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {npc.shopGoods.map((good) => {
                      const alreadyUnlocked = Boolean(
                        good.upgradeUnlock && upgrades.includes(good.upgradeUnlock),
                      );
                      const sellerAway = !isSellerHere && isSupplyGood(good);
                      const canAfford = gold >= good.cost && !alreadyUnlocked && !sellerAway;
                      return (
                        <div
                          key={good.id}
                          className="flex flex-col justify-between rounded-xl border border-[#dfd1ba] bg-white p-3.5 shadow-sm"
                        >
                          <div className="flex items-start gap-3">
                            <img
                              src={good.iconImg}
                              alt={good.title}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 object-contain shrink-0"
                              draggable={false}
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-sm font-bold text-[#2c221a]">
                                {good.title}
                              </h4>
                              <p className="text-[12px] text-[#5c4938] mt-1 leading-relaxed">
                                {good.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#efe5d5] space-y-2">
                            <div className="flex flex-wrap gap-1.5">
                              {good.rewards.map((rw) => (
                                <span
                                  key={rw.herbId}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#edf7f0] border border-[#cde5d5] px-2 py-0.5 text-[12px] font-semibold text-[#5d4677]"
                                >
                                  <HerbIconSVG herbId={rw.herbId} size={15} />
                                  +{rw.amount} {HERBS[rw.herbId].name}
                                  <span className="text-[11px] text-[#5c4938] font-normal">
                                    (có {herbs[rw.herbId] || 0})
                                  </span>
                                </span>
                              ))}
                              {good.supplyRewards?.emptyVialsByType &&
                                VIAL_ORDER.map((vId) => {
                                  const qty = good.supplyRewards?.emptyVialsByType?.[vId] || 0;
                                  if (qty <= 0) return null;
                                  const v = VIALS[vId];
                                  return (
                                    <span
                                      key={vId}
                                      className="inline-flex items-center gap-1 rounded-md bg-[#f0f9ff] border border-[#bae6fd] px-2 py-0.5 text-[12px] font-semibold text-[#0369a1]"
                                    >
                                      <img
                                        src={v.emptyImg}
                                        alt={v.name}
                                        className="w-4 h-4 object-contain"
                                        draggable={false}
                                      />
                                      +{qty} {v.name}
                                    </span>
                                  );
                                })}
                              {good.supplyRewards?.emptyVials && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#f0f9ff] border border-[#bae6fd] px-2 py-0.5 text-[12px] font-semibold text-[#0369a1]">
                                  <FlaskConical className="w-3.5 h-3.5" />
                                  +{good.supplyRewards.emptyVials} Lọ Thủy Tinh Rỗng
                                </span>
                              )}
                              {good.supplyRewards?.labelPaper && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#fffbeb] border border-[#fde68a] px-2 py-0.5 text-[12px] font-semibold text-[#92400e]">
                                  <ScrollText className="w-3.5 h-3.5" />
                                  +{good.supplyRewards.labelPaper} Giấy Làm Nhãn
                                </span>
                              )}
                              {good.upgradeUnlock && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#f3e8ff] border border-[#d8b4fe] px-2 py-0.5 text-[12px] font-semibold text-[#6b21a8]">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  {good.harvestNote}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#b45309] tabular-nums">
                                {good.cost} Vàng
                              </span>
                              {alreadyUnlocked ? (
                                <span className="inline-flex items-center gap-1 rounded-lg bg-[#dcfce7] px-2.5 py-1 text-xs font-semibold text-[#166534]">
                                  <Check className="w-3.5 h-3.5" />
                                  Đã sở hữu
                                </span>
                              ) : sellerAway ? (
                                <span
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#f3ead8] px-2.5 py-1 text-[12px] font-semibold text-[#7c6955]"
                                  title={`Phải đến tận nơi gặp ${npc.name} mới mua được`}
                                >
                                  Cần gặp tận nơi
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={!canAfford}
                                  onClick={() => onBuyNpcGood(npcId, good.id)}
                                  className="rounded-lg bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 transition-colors cursor-pointer"
                                >
                                  {good.upgradeUnlock
                                    ? 'Mua Bảo Vật'
                                    : good.supplyRewards
                                      ? 'Mua Vật Tư'
                                      : 'Mua & Thu Hoạch'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'order' && (
              <>
                <div className="rounded-xl border border-[#dfd1ba] bg-white p-4">
                  <p className="text-sm leading-relaxed text-[#2c221a]">
                    “
                    {soldFeedback
                      ? soldFeedback
                      : order && isWaitingForSupplies
                        ? say(supplyWaitReply(npcId))
                        : order
                        ? say(order.requestText)
                        : getContextualTimeRemark(npc, timePhase, scene, day, playerGender, bondOf(npc.id))}
                    ”
                  </p>
                  {order && !soldFeedback && (
                    <div className="mt-2.5 text-xs text-[#6d5a47]">
                      Gợi ý phù hợp:{' '}
                      <span className="font-semibold text-[#5d4677]">
                        {order.acceptedPotions.map((id) => POTIONS[id].name).join(' · ')}
                      </span>
                      <span className="ml-2 text-[#b45309] font-semibold tabular-nums">
                        (+{order.rewardBonus + bonusGold} Vàng thưởng)
                      </span>
                    </div>
                  )}
                </div>

                {!order ? (
                  <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-5 text-center text-xs text-[#5c4938] space-y-2.5">
                    <p>
                      Hôm nay <strong>{npc.name}</strong> chưa có nhu cầu mua thuốc riêng, nhưng vẫn rất vui nếu được trò chuyện thêm cùng bạn!
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {hasVendorGoods && (
                        <button
                          type="button"
                          onClick={() => setTab('shop')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#5d4677] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                        >
                          <Store className="w-3.5 h-3.5" />
                          Xem sạp nguyên liệu của {npc.name}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setTab('story')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#bfa98a] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Trò chuyện &amp; Nghe kể chuyện
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                        <h4 className="text-xs font-semibold text-[#5c4938]">
                          Chọn lọ thuốc trong túi để {isShippingDelivery ? 'giao (ship)' : 'bán'} cho {npc.name}:
                        </h4>
                        {isShippingDelivery && (
                          <span
                            className={`text-[12px] font-medium ${
                              isShippingWaived ? 'text-[#15803d]' : 'text-[#9a3412]'
                            }`}
                          >
                            {isShippingWaived
                              ? 'Miễn phí ship (đã từng hẹn giao lại sau)'
                              : 'Phí ship ngoài tiệm: 10% giá lọ thuốc'}
                          </span>
                        )}
                      </div>
                      {potions.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-4 text-center text-xs text-[#6d5a47]">
                          Túi chưa có lọ thuốc nào.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {potions.map((item) => {
                            const disp = getPotionDisplay(item);
                            const qMeta = POTION_QUALITY_META[normalizePotionQuality(item.quality)];
                            const isMatch = order.acceptedPotions.includes(item.potionId);
                            const shippingFee =
                              isShippingDelivery && !isShippingWaived && item.sellPrice > 0
                                ? Math.max(1, Math.round(item.sellPrice * 0.1))
                                : 0;
                            const totalPay = Math.max(
                              0,
                              item.sellPrice + (isMatch ? order.rewardBonus : 0) + bonusGold - shippingFee,
                            );
                            return (
                              <button
                                key={item.uid}
                                onClick={() => handleSell(item)}
                                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 cursor-pointer ${
                                  isMatch
                                    ? 'border-[#5d4677] bg-[#edf7f0] hover:bg-[#dff1e5]'
                                    : 'border-[#dfd1ba] bg-white hover:bg-[#f6efe2]'
                                }`}
                              >
                                <PotionBottleSVG
                                  vial={item.vial}
                                  liquidColor={disp.liquidColor}
                                  highlightColor={disp.liquidHighlight}
                                  quality={item.quality}
                                  size={46}
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-bold truncate">{disp.name}</div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-1">
                                    <span
                                      className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${qMeta.badgeClass}`}
                                    >
                                      {qMeta.shortLabel}
                                    </span>
                                    <span className="text-[12px] text-[#5c4938]">
                                      {isMatch ? 'Đúng nhu cầu' : 'Thuốc khác'} ·{' '}
                                      <span className="font-semibold text-[#b45309] tabular-nums">
                                        +{totalPay} Vàng
                                      </span>
                                      {shippingFee > 0 && (
                                        <span className="text-[#9a3412] tabular-nums">
                                          {' '}(ship -{shippingFee})
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Player Dialogue Reply Choices when unable/not wanting to sell */}
                    <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] p-3.5 space-y-2">
                      <div className="text-xs font-semibold text-[#47382b]">
                        {hasMatchingPotion
                          ? 'Hoặc trả lời trực tiếp với khách:'
                          : 'Chưa có thuốc phù hợp? Chọn câu trả lời của bạn:'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeclineOrder('A')}
                          className="rounded-lg border border-[#cbb99b] bg-white px-3 py-1.5 text-xs font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                        >
                          “{say(MC_FAREWELL_LINES.A)}”
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineOrder('B')}
                          className="rounded-lg border border-[#cbb99b] bg-white px-3 py-1.5 text-xs font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                        >
                          “{say(MC_FAREWELL_LINES.B)}”
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineOrder('E')}
                          className="rounded-lg border border-[#cbb99b] bg-white px-3 py-1.5 text-xs font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer text-left"
                        >
                          “{say(MC_FAREWELL_LINES.E)}”
                        </button>
                        {canAskSupplyWait && onSupplyWait && !isWaitingForSupplies && (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playTalk();
                              onSupplyWait(npcId);
                            }}
                            className="rounded-lg border border-[#cde5d5] bg-[#edf7f0] px-3 py-1.5 text-xs font-medium text-[#166534] hover:bg-[#dcfce7] cursor-pointer text-left"
                          >
                            “{say(MC_SUPPLY_WAIT_LINE)}”
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            onWaitBrew(npcId);
                            onClose();
                            onOpenBrew();
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                        >
                          <Flame className="w-3.5 h-3.5" />
                          Ra Vạc pha ngay
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {tab === 'story' && (
              <div className="space-y-4">
                {/* Scripted Story Chapter: one per NPC per day */}
                <div className="rounded-xl border border-[#dfd1ba] bg-white p-4">
                  {storyGoodbye ? (
                    <>
                      <span className="text-xs font-semibold text-[#b45309]">{npc.name}</span>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#2c221a]">“{storyGoodbye}”</p>
                    </>
                  ) : toldStoryToday ? (
                    <p className="text-sm leading-relaxed text-[#6d5a47]">
                      {say('Hôm nay {ta} kể chuyện cho {ban} nghe rồi. Mai {ban} ghé lại, {ta} kể tiếp nhé!')}
                    </p>
                  ) : nextStory.kind === 'locked' ? (
                    <p className="text-sm leading-relaxed text-[#6d5a47]">
                      {say('Chuyện tiếp theo {ta} chỉ kể cho người thân thiết hơn thôi.')}
                      <span className="block mt-1 text-[12px] text-[#9a3412]">
                        Cần mốc {nextStory.needLabel} ({nextStory.need} thiện cảm, đang có {hearts})
                      </span>
                    </p>
                  ) : (
                    <>
                      {nextStory.kind === 'scene' && (
                        <div className="mb-1 text-[12px] font-semibold text-[#be185d]">♥ Kỷ niệm riêng</div>
                      )}
                      <span className="text-xs font-semibold text-[#b45309]">
                        {storyLines[storyStep]?.speaker}
                      </span>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#2c221a]">
                        “{say(storyLines[storyStep]?.text || '')}”
                      </p>
                      <div className="mt-3 flex justify-end gap-2">
                        {isConfessionScene && storyStep + 1 >= storyLines.length ? (
                          <>
                            <button
                              onClick={() => handleNextStory('friend')}
                              className="rounded-xl border border-[#bfa98a] bg-white px-4 py-1.5 text-xs font-semibold text-[#47382b] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                            >
                              Giữ tình bạn
                            </button>
                            <button
                              onClick={() => handleNextStory('romance')}
                              disabled={romanceBlocked}
                              title={romanceBlocked && romancePartner ? `Bạn đang hẹn hò với ${NPCS[romancePartner].name}` : undefined}
                              className="rounded-xl bg-[#db2777] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#be185d] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              ♥ Tỏ lòng
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleNextStory()}
                            className="rounded-xl bg-[#5d4677] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                          >
                            {storyStep + 1 < storyLines.length ? 'Nghe tiếp' : `Nghe xong (+${storyListenGain(npcId, day)} thiện cảm)`}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Scripted Daily Conversation Box */}
                <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#5d4677]">
                      <MessageCircle className="w-4 h-4" />
                      Trò Chuyện Đời Thường cùng {npc.name}
                    </div>
                    <span className="text-[12px] text-[#6d5a47]">Đời sống, công việc &amp; tin làng</span>
                  </div>

                  {chatHistory.length > 0 && (
                    <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                      {chatHistory.map((turn, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                            turn.role === 'player'
                              ? 'bg-[#5d4677] text-white ml-8'
                              : 'bg-white border border-[#dfd1ba] text-[#2c221a] mr-8'
                          }`}
                        >
                          <div className="text-[11px] font-semibold opacity-75 mb-0.5">
                            {turn.role === 'player' ? 'Bạn' : npc.name}
                          </div>
                          {turn.text}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {order && !hasMatchingPotion && (
                      <button
                        type="button"
                        onClick={() =>
                          handleTopicTalk(
                            say('Xin lỗi {goi} nhé, hôm nay tiệm vừa hết loại thuốc đó rồi.'),
                            say('Không sao đâu, tiệm đông khách là đáng mừng mà! Hôm khác có hàng {ta} ghé mua sau nhé.'),
                          )
                        }
                        className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[12px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
                      >
                        Báo hết thuốc
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleTopicTalk(
                          say('Hôm nay công việc của {goi} ở làng thế nào rồi{ạ}?'),
                          getScriptedTopicReply(npc, 'smalltalk_work', {
                            day,
                            playerGender,
                            hasVendorShop: hasVendorGoods,
                            scene,
                            variantOffset: topicTurnCount,
                            bond: bondOf(npc.id),
                          }),
                        )
                      }
                      className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[12px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
                    >
                      Hỏi thăm công việc
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleTopicTalk(
                          say('Ngoài Quảng Trường hôm nay có tin gì vui, {goi} kể {xung} nghe với!'),
                          getScriptedTopicReply(npc, 'smalltalk_village', {
                            day,
                            playerGender,
                            hasVendorShop: hasVendorGoods,
                            scene,
                            variantOffset: topicTurnCount,
                            bond: bondOf(npc.id),
                          }),
                        )
                      }
                      className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[12px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
                    >
                      Tin tức Làng Sương
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleTopicTalk(
                          say('Mời {goi} tách trà thảo mộc ấm, {goi} thích hương vị thuốc nào nhất{ạ}?'),
                          getScriptedTopicReply(npc, 'smalltalk_tea', {
                            day,
                            playerGender,
                            hasVendorShop: hasVendorGoods,
                            scene,
                            variantOffset: topicTurnCount,
                            bond: bondOf(npc.id),
                          }),
                        )
                      }
                      className="rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1 text-[12px] font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                    >
                      Mời trà &amp; Tán gẫu
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleTopicTalk(
                          say('{Goi} có mẹo nào tìm nguyên liệu quý quanh làng không{ạ}?'),
                          getScriptedTopicReply(npc, 'ask_tip', {
                            day,
                            playerGender,
                            hasVendorShop: hasVendorGoods,
                            scene,
                            variantOffset: topicTurnCount,
                            bond: bondOf(npc.id),
                          }),
                        )
                      }
                      className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[12px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
                    >
                      Hỏi kinh nghiệm tìm NL
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'gather' && (() => {
              const npcProfile = NPC_COMMISSION_PROFILES[npcId];
              const isBrokerNpc = npcProfile.canGatherDirectly === false;
              const npcPending = npcGatheringCommissions.filter(
                (c) => c.npcId === npcId || c.partnerNpcId === npcId || c.brokerNpcId === npcId,
              );

              const activeQuote = selectedGatherHerb
                ? evaluateNpcCommission({
                    npcId,
                    herbId: selectedGatherHerb,
                    amount: gatherAmount,
                    reputation,
                    npcHearts: hearts,
                    currentDay: day,
                    currentClockMinute: clockMinute,
                  })
                : null;
              const activeDialogue = activeQuote
                ? buildCommissionDialogue(activeQuote, playerGender)
                : null;
              const assignedGatherNpc = activeQuote ? NPCS[activeQuote.assignedNpcId] : null;
              const partnerNpc = activeQuote?.partnerNpcId
                ? NPCS[activeQuote.partnerNpcId]
                : null;
              const finalNegotiatedPay = activeQuote
                ? activeQuote.canAcceptDirectDiscount
                  ? activeQuote.negotiatedGold
                  : activeQuote.counterOfferGold
                : 0;

              const q = gatherSearch.trim().toLowerCase();
              const filteredGatherHerbs = gatherCatalog.filter((hId) => {
                const herb = HERBS[hId];
                const reqRep = getHerbCommissionReputation(hId);
                const quoteSample = evaluateNpcCommission({
                  npcId,
                  herbId: hId,
                  amount: 1,
                  reputation,
                  npcHearts: hearts,
                  currentDay: day,
                  currentClockMinute: clockMinute,
                });
                if (gatherFilter === 'unlocked' && reputation < reqRep) return false;
                if (gatherFilter === 'solo' && quoteSample.requiresPartner) return false;
                if (gatherFilter === 'duo' && !quoteSample.requiresPartner) return false;
                if (!q) return true;
                const sceneName = GATHERING_SCENES_META[getIngredientMapScene(hId)].name.toLowerCase();
                return (
                  herb.name.toLowerCase().includes(q) ||
                  sceneName.includes(q) ||
                  NPCS[quoteSample.assignedNpcId].name.toLowerCase().includes(q) ||
                  (quoteSample.partnerNpcId &&
                    NPCS[quoteSample.partnerNpcId].name.toLowerCase().includes(q))
                );
              });

              return (
                <div className="space-y-4">
                  {/* NPC Gathering Specialty Summary */}
                  <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-display text-sm font-bold text-[#2c221a]">
                        {isBrokerNpc
                          ? `Điều Phối & Môi Giới Thu Thập (${npc.name})`
                          : `Khả Năng Thu Thập Của ${npc.name}`}
                      </div>
                      <span className="text-xs font-semibold text-[#5d4677] tabular-nums">
                        Uy tín hiện có: {reputation}
                      </span>
                    </div>
                    <p className="text-xs text-[#5c4938] leading-relaxed">
                      {isBrokerNpc
                        ? `${npcProfile.specialtyNote} Khi bạn đặt hàng, ${npc.name} giữ quầy Hội và cử đúng thành viên chuyên trách đi thu thập rồi giao về tận tiệm.`
                        : `${npcProfile.specialtyNote} Những món hiếm hoặc vượt địa bàn quen thuộc, ${npc.name} sẽ chủ động rủ thêm đồng đội phù hợp và bàn bạc mức thù lao trước khi lên đường.`}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-[#6d5a47]">
                      <span>{isBrokerNpc ? 'Phạm vi điều phối:' : 'Địa bàn quen:'}</span>
                      <span className="font-semibold text-[#47382b]">
                        {isBrokerNpc
                          ? 'Mọi vùng đất (qua mạng lưới Mạo Hiểm Giả)'
                          : npcProfile.preferredBiomes
                              .map((b) => GATHERING_SCENES_META[b].shortLabel)
                              .join(' · ')}
                      </span>
                    </div>
                  </div>

                  {/* Active Commissions with this NPC */}
                  {npcPending.length > 0 && (
                    <div className="rounded-xl border border-[#cde5d5] bg-[#edf7f0] p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#166534]">
                        <Clock className="w-3.5 h-3.5" />
                        Đang Thực Hiện &amp; Chờ Giao ({npcPending.length})
                      </div>
                      <div className="space-y-1.5">
                        {npcPending.map((c) => {
                          const h = HERBS[c.herbId];
                          const gatherer = NPCS[c.npcId];
                          const partner = c.partnerNpcId ? NPCS[c.partnerNpcId] : null;
                          const etaTxt =
                            c.status === 'returned'
                              ? 'Đã về — ghé Tiệm nhận hàng!'
                              : c.dueDay === day
                                ? `Giao: Hôm nay ${formatDayRelativeTime(c.dueMinute)}`
                                : `Giao: Ngày ${c.dueDay} · ${formatDayRelativeTime(c.dueMinute)}`;
                          return (
                            <div
                              key={c.id}
                              className="flex items-center justify-between gap-2 rounded-lg border border-[#cde5d5] bg-white px-3 py-1.5 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <HerbIconSVG herbId={c.herbId} size={22} />
                                <span className="font-semibold text-[#2c221a] truncate">
                                  +{c.amount} {h.name}
                                </span>
                                <span className="text-[12px] text-[#5d4677] truncate">
                                  ({gatherer.name}
                                  {partner ? ` & ${partner.name}` : ''})
                                </span>
                              </div>
                              <span
                                className={`text-[12px] font-semibold tabular-nums shrink-0 ${
                                  c.status === 'returned' ? 'text-[#b45309]' : 'text-[#166534]'
                                }`}
                              >
                                {etaTxt}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Accepted Confirmation Feedback */}
                  {gatherAcceptedNote && (
                    <div className="rounded-xl border border-[#cde5d5] bg-[#edf7f0] p-4 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-xs text-[#14532d] leading-relaxed">
                        <Check className="w-4 h-4 text-[#166534] shrink-0 mt-0.5" />
                        <span>{gatherAcceptedNote}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setGatherAcceptedNote(null)}
                        className="rounded-lg border border-[#cde5d5] bg-white px-2.5 py-1 text-[12px] font-semibold text-[#166534] hover:bg-[#dcfce7] shrink-0 cursor-pointer"
                      >
                        Nhờ thêm
                      </button>
                    </div>
                  )}

                  {/* Interactive Dialogue & Deal Negotiation View */}
                  {selectedGatherHerb && activeQuote && activeDialogue ? (
                    <div className="rounded-xl border border-[#cbb99b] bg-white p-4 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efe5d5] pb-3">
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playTalk();
                            setSelectedGatherHerb(null);
                            setGatherDialogueStage('ask');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f7f0e2] px-2.5 py-1 text-xs font-semibold text-[#47382b] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          Chọn món khác
                        </button>

                        <div className="flex items-center gap-2">
                          <HerbIconSVG herbId={selectedGatherHerb} size={28} />
                          <div>
                            <div className="text-xs font-bold text-[#2c221a]">
                              {HERBS[selectedGatherHerb].name}
                            </div>
                            <div className="text-[12px] text-[#6d5a47]">
                              {GATHERING_SCENES_META[getIngredientMapScene(selectedGatherHerb)].name} · Đang có {herbs[selectedGatherHerb] || 0}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-xs">
                          <span className="text-[#6d5a47] font-medium">Số lượng:</span>
                          {[1, 2, 3, 4, 5].map((qty) => (
                            <button
                              key={qty}
                              type="button"
                              onClick={() => {
                                soundEngine.playTalk();
                                setGatherAmount(qty);
                                if (gatherDialogueStage === 'negotiated') {
                                  setGatherDialogueStage('deal');
                                }
                              }}
                              className={`w-6 h-6 rounded-md text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                                gatherAmount === qty
                                  ? 'bg-[#5d4677] text-white'
                                  : 'bg-[#f3ead8] text-[#47382b] hover:bg-[#e5d8c3]'
                              }`}
                            >
                              {qty}
                            </button>
                          ))}
                        </div>
                      </div>

                      {!activeQuote.unlocked ? (
                        <div className="space-y-3">
                          <div className="rounded-xl bg-[#5d4677] px-3.5 py-2.5 text-xs leading-relaxed text-white">
                            <div className="text-[11px] font-semibold opacity-80 mb-0.5">Lời nhờ của bạn</div>
                            “{activeDialogue.playerRequestLine}”
                          </div>
                          <div className="flex items-start gap-2.5 rounded-xl border border-[#e5c39c] bg-[#fff7ed] p-3">
                            <img
                              src={portraitUrl}
                              alt={npc.name}
                              referrerPolicy="no-referrer"
                              className="npc-cameo w-10 h-10 shrink-0"
                              draggable={false}
                            />
                            <div className="text-xs leading-relaxed text-[#2c221a]">
                              <div className="text-[12px] font-bold text-[#9a3412] mb-0.5">
                                {npc.name} từ chối
                              </div>
                              “{buildCommissionRefusalLine(activeQuote, playerGender, reputation)}”
                              <div className="mt-1 text-[11px] text-[#9a3412]">
                                Cần {activeQuote.requiredReputation} Uy tín (đang có {reputation})
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : activeQuote.busyNpcId ? (
                        <div className="flex items-start gap-2.5 rounded-xl border border-[#dfd1ba] bg-[#faf6ee] p-3">
                          <img
                            src={portraitUrl}
                            alt={npc.name}
                            referrerPolicy="no-referrer"
                            className="npc-cameo w-10 h-10 shrink-0"
                            draggable={false}
                          />
                          <div className="text-xs leading-relaxed text-[#2c221a]">
                            <div className="text-[12px] font-bold text-[#b45309] mb-0.5">{npc.name}</div>
                            “{say(`Giờ này chưa đi được đâu {ban}. ${activeQuote.busyReason || ''} Để lúc khác {ta} nhắn lại nhé.`)}”
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {/* Step 1: Player's polite request */}
                          <div className="rounded-xl bg-[#5d4677] px-3.5 py-2.5 text-xs leading-relaxed text-white">
                            <div className="text-[11px] font-semibold opacity-80 mb-0.5">
                              Lời nhờ của bạn
                            </div>
                            “{activeDialogue.playerRequestLine}”
                          </div>

                          {gatherDialogueStage === 'ask' ? (
                            <div className="flex justify-end pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playTalk();
                                  setGatherDialogueStage('deal');
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Nghe {npc.name} trả lời &amp; bàn thù lao
                              </button>
                            </div>
                          ) : (
                            <>
                              {/* Primary NPC reply */}
                              <div className="flex items-start gap-2.5 rounded-xl border border-[#dfd1ba] bg-[#faf6ee] p-3">
                                <img
                                  src={portraitUrl}
                                  alt={npc.name}
                                  referrerPolicy="no-referrer"
                                  className="npc-cameo w-10 h-10 shrink-0"
                                  draggable={false}
                                />
                                <div className="text-xs leading-relaxed text-[#2c221a]">
                                  <div className="text-[12px] font-bold text-[#b45309] mb-0.5">
                                    {npc.name}
                                  </div>
                                  “{activeDialogue.primaryReplyLine}”
                                </div>
                              </div>

                              {/* Co-op Partner / Assigned Gatherer NPC bubble */}
                              {activeDialogue.partnerReplyLine &&
                                ((activeQuote.requiresPartner && partnerNpc) ||
                                  (activeQuote.isBrokeredByThaoChi && assignedGatherNpc)) && (() => {
                                  const displayBubbleNpc =
                                    activeQuote.requiresPartner && partnerNpc
                                      ? partnerNpc
                                      : assignedGatherNpc!;
                                  return (
                                    <div className="flex items-start gap-2.5 rounded-xl border border-[#d8ccf2] bg-[#f7f4ff] p-3">
                                      <img
                                        src={
                                          displayBubbleNpc.portraitImg ||
                                          '/assets/sprites/npc_lyra.webp'
                                        }
                                        alt={displayBubbleNpc.name}
                                        referrerPolicy="no-referrer"
                                        className="npc-cameo w-10 h-10 shrink-0"
                                        draggable={false}
                                      />
                                      <div className="text-xs leading-relaxed text-[#2c221a]">
                                        <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#5d4677] mb-0.5">
                                          <Users className="w-3.5 h-3.5" />
                                          {activeQuote.isBrokeredByThaoChi &&
                                          assignedGatherNpc &&
                                          partnerNpc
                                            ? `${assignedGatherNpc.name} & ${partnerNpc.name} nhận điều phối`
                                            : activeQuote.isBrokeredByThaoChi
                                              ? `${displayBubbleNpc.name} (${displayBubbleNpc.role}) nhận điều phối`
                                              : `${displayBubbleNpc.name} (${displayBubbleNpc.role}) tham gia hỗ trợ`}
                                        </div>
                                        “{activeDialogue.partnerReplyLine}”
                                      </div>
                                    </div>
                                  );
                                })()}

                              {/* Price breakdown & Deal summary */}
                              <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] p-3 space-y-2">
                                <p className="text-xs text-[#47382b] leading-relaxed">
                                  {gatherDialogueStage === 'negotiated'
                                    ? activeQuote.canAcceptDirectDiscount
                                      ? activeDialogue.acceptNegotiateLine
                                      : activeDialogue.counterNegotiateLine
                                    : activeDialogue.dealSummaryLine}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#5c4938] tabular-nums">
                                  <span>
                                    Công {NPCS[activeQuote.assignedNpcId].name}:{' '}
                                    <strong>{activeQuote.baseTotalGold} Vàng</strong>
                                  </span>
                                  {activeQuote.requiresPartner && partnerNpc && (
                                    <span>
                                      Hỗ trợ {partnerNpc.name}:{' '}
                                      <strong>+{activeQuote.partnerExtraTotalGold} Vàng</strong>
                                    </span>
                                  )}
                                  {activeQuote.brokerFeeGold > 0 && (
                                    <span>
                                      Phí môi giới ({npc.name}):{' '}
                                      <strong>+{activeQuote.brokerFeeGold} Vàng</strong>
                                    </span>
                                  )}
                                  <span>
                                    Giao dự kiến: <strong>{activeQuote.etaLabel}</strong>
                                  </span>
                                  {activeQuote.failureRiskPct > 0 && (
                                    <span className="font-semibold text-[#9a3412]">
                                      Rủi ro sự cố: ~{activeQuote.failureRiskPct}%
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Deal Buttons */}
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                {gatherDialogueStage === 'deal' ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={gold < activeQuote.totalGold || !onCreateNpcCommission}
                                      onClick={() => {
                                        const dispatchNpc = NPCS[activeQuote.assignedNpcId];
                                        onCreateNpcCommission?.({
                                          npcId: activeQuote.assignedNpcId,
                                          partnerNpcId: activeQuote.partnerNpcId,
                                          brokerNpcId: activeQuote.brokerNpcId,
                                          brokerFeeGold: activeQuote.brokerFeeGold || undefined,
                                          herbId: selectedGatherHerb,
                                          amount: activeQuote.amount,
                                          paidGold: activeQuote.totalGold,
                                          dueDay: activeQuote.dueDay,
                                          dueMinute: activeQuote.dueMinute,
                                          etaLabel: activeQuote.etaLabel,
                                          generousPay: true,
                                        });
                                        setGatherAcceptedNote(
                                          activeQuote.isBrokeredByThaoChi
                                            ? `${npc.name} đã cử ${dispatchNpc.name}${partnerNpc ? ` & ${partnerNpc.name}` : ''} đi thu thập ${activeQuote.amount} ${HERBS[selectedGatherHerb].name} (giao tại tiệm: ${activeQuote.etaLabel}).`
                                            : partnerNpc
                                              ? `${dispatchNpc.name} và ${partnerNpc.name} đã vui vẻ nhận lời thu thập ${activeQuote.amount} ${HERBS[selectedGatherHerb].name} (giao: ${activeQuote.etaLabel}).`
                                              : `${dispatchNpc.name} đã lên đường tìm ${activeQuote.amount} ${HERBS[selectedGatherHerb].name} (giao: ${activeQuote.etaLabel}).`,
                                        );
                                        setSelectedGatherHerb(null);
                                        setGatherDialogueStage('ask');
                                      }}
                                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                                    >
                                      <Coins className="w-3.5 h-3.5" />
                                      Chốt mức {activeQuote.totalGold} Vàng
                                    </button>
                                    {finalNegotiatedPay < activeQuote.totalGold && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          soundEngine.playTalk();
                                          setGatherDialogueStage('negotiated');
                                        }}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3.5 py-2 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                                      >
                                        <MessageCircle className="w-3.5 h-3.5" />
                                        Thương lượng giảm thù lao
                                      </button>
                                    )}
                                  </>
                                ) : (
                                  <button
                                    type="button"
                                    disabled={gold < finalNegotiatedPay || !onCreateNpcCommission}
                                    onClick={() => {
                                      const dispatchNpc = NPCS[activeQuote.assignedNpcId];
                                      onCreateNpcCommission?.({
                                        npcId: activeQuote.assignedNpcId,
                                        partnerNpcId: activeQuote.partnerNpcId,
                                        brokerNpcId: activeQuote.brokerNpcId,
                                        brokerFeeGold: activeQuote.brokerFeeGold || undefined,
                                        herbId: selectedGatherHerb,
                                        amount: activeQuote.amount,
                                        paidGold: finalNegotiatedPay,
                                        dueDay: activeQuote.dueDay,
                                        dueMinute: activeQuote.dueMinute,
                                        etaLabel: activeQuote.etaLabel,
                                        generousPay: false,
                                      });
                                      setGatherAcceptedNote(
                                        activeQuote.isBrokeredByThaoChi
                                          ? `Đã chốt ${finalNegotiatedPay} Vàng qua ${npc.name}! ${dispatchNpc.name}${partnerNpc ? ` & ${partnerNpc.name}` : ''} sẽ giao ${activeQuote.amount} ${HERBS[selectedGatherHerb].name} vào ${activeQuote.etaLabel}.`
                                          : partnerNpc
                                            ? `Hai bên thống nhất mức ${finalNegotiatedPay} Vàng! ${dispatchNpc.name} & ${partnerNpc.name} sẽ giao ${activeQuote.amount} ${HERBS[selectedGatherHerb].name} vào ${activeQuote.etaLabel}.`
                                            : `Thương lượng thành công (${finalNegotiatedPay} Vàng)! ${dispatchNpc.name} sẽ giao ${activeQuote.amount} ${HERBS[selectedGatherHerb].name} vào ${activeQuote.etaLabel}.`,
                                      );
                                      setSelectedGatherHerb(null);
                                      setGatherDialogueStage('ask');
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap tabular-nums"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    Đồng ý chốt {finalNegotiatedPay} Vàng
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    soundEngine.playTalk();
                                    setSelectedGatherHerb(null);
                                    setGatherDialogueStage('ask');
                                  }}
                                  className="rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-3 py-2 text-xs font-semibold text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
                                >
                                  Thôi, để dịp khác
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    /* Ingredient Selection Catalog for this NPC */
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 min-w-[180px]">
                          <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={gatherSearch}
                            onChange={(e) => setGatherSearch(e.target.value)}
                            placeholder={`Tìm trong ${gatherCatalog.length} nguyên liệu ${npc.name} thu được...`}
                            className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-2.5 py-1.5 text-xs text-[#2c221a] placeholder:text-[#6d5a47] focus:outline-none focus:border-[#5d4677]"
                          />
                        </div>
                        <div className="inline-flex rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-[12px] font-semibold">
                          {(
                            [
                              { id: 'all', label: 'Tất cả' },
                              { id: 'unlocked', label: 'Đã mở' },
                              { id: 'solo', label: 'Đi một mình' },
                              { id: 'duo', label: 'Đi cùng đồng đội' },
                            ] as const
                          ).map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setGatherFilter(f.id)}
                              className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                                gatherFilter === f.id
                                  ? 'bg-[#5d4677] text-white'
                                  : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                              }`}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {filteredGatherHerbs.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f7f0e2] p-5 text-center text-xs text-[#6d5a47]">
                          Không có nguyên liệu nào khớp với bộ lọc hiện tại.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                          {filteredGatherHerbs.map((hId) => {
                            const h = HERBS[hId];
                            const quote = evaluateNpcCommission({
                              npcId,
                              herbId: hId,
                              amount: 1,
                              reputation,
                              npcHearts: hearts,
                              currentDay: day,
                              currentClockMinute: clockMinute,
                            });
                            const subLabel =
                              INGREDIENT_SUBTYPE_META.find((m) => m.id === getIngredientSubType(hId))
                                ?.label || 'Nguyên liệu';
                            const biomeLabel =
                              GATHERING_SCENES_META[getIngredientMapScene(hId)].shortLabel;
                            const partnerName = quote.partnerNpcId
                              ? NPCS[quote.partnerNpcId].name
                              : null;

                            return (
                              <button
                                key={hId}
                                type="button"
                                onClick={() => {
                                  soundEngine.playTalk();
                                  setGatherAcceptedNote(null);
                                  setSelectedGatherHerb(hId);
                                  setGatherDialogueStage('ask');
                                }}
                                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                                  quote.unlocked
                                    ? 'border-[#dfd1ba] bg-white hover:border-[#5d4677] hover:bg-[#f8f5fc]'
                                    : 'border-[#e5d8c3] bg-[#f7f2e8] opacity-80 hover:border-[#c9b18f]'
                                }`}
                              >
                                <HerbIconSVG herbId={hId} size={36} />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span className="text-xs font-bold text-[#2c221a] truncate">
                                      {h.name}
                                    </span>
                                    {quote.unlocked ? (
                                      <span className="text-[12px] font-bold text-[#b45309] tabular-nums shrink-0">
                                        {quote.totalGold}g/1
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#9a3412] tabular-nums shrink-0">
                                        <Lock className="w-3 h-3" />
                                        {quote.requiredReputation} UT
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-0.5 text-[12px] text-[#6d5a47] truncate">
                                    {subLabel} · {biomeLabel} · Túi: {herbs[hId] || 0}
                                  </div>
                                  <div className="mt-1 text-[11px] font-semibold flex flex-wrap items-center gap-x-2">
                                    {quote.isBrokeredByThaoChi ? (
                                      <span className="text-[#5d4677]">
                                        Cử {NPCS[quote.assignedNpcId].name}
                                        {partnerName ? ` + ${partnerName}` : ''} (+{quote.brokerFeeGold}g môi giới)
                                      </span>
                                    ) : partnerName ? (
                                      <span className="text-[#5d4677]">
                                        Rủ thêm {partnerName} (+{quote.partnerExtraPerUnit}g/p)
                                      </span>
                                    ) : (
                                      <span className="text-[#166534]">
                                        {npc.name} tự đi thu thập
                                      </span>
                                    )}
                                    {quote.failureRiskPct > 0 && (
                                      <span className="text-[#9a3412]">
                                        · Rủi ro ~{quote.failureRiskPct}%
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        </motion.div>
      </DialogBackdrop>
    );
  }

  // Shop Counter Mode
  const maxSlots = upgrades.includes('extra_shelf') ? 4 : 2;

  return (
    <DialogBackdrop
      label="Quầy Trưng Bày Cửa Hàng"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-3xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#5d4677]" />
            <h2 className="font-display text-xl font-bold">Quầy Trưng Bày Cửa Hàng</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
            aria-label="Đóng quầy hàng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#5c4938] mb-2.5">
              Kệ trưng bày
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: maxSlots }).map((_, idx) => {
                const uid = shelfPotionIds[idx];
                const item = uid ? potions.find((p) => p.uid === uid) : null;
                const disp = item ? getPotionDisplay(item) : null;
                const active = selectedShelfSlot === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedShelfSlot(idx)}
                    className={`rounded-xl border p-3 flex flex-col items-center text-center cursor-pointer transition-colors ${
                      active
                        ? 'border-[#5d4677] bg-[#e9f5ee] ring-1 ring-[#5d4677]'
                        : 'border-[#dfd1ba] bg-white hover:border-[#a38b6d]'
                    }`}
                  >
                    <span className="text-[12px] font-semibold text-[#6d5a47] mb-1">Ô kệ #{idx + 1}</span>
                    {item && disp ? (
                      <>
                        <PotionBottleSVG
                          vial={item.vial}
                          liquidColor={disp.liquidColor}
                          highlightColor={disp.liquidHighlight}
                          quality={item.quality}
                          size={50}
                        />
                        <div className="text-xs font-bold mt-1 line-clamp-1">{disp.name}</div>
                        <span
                          className={`mt-0.5 rounded border px-1.5 py-0.5 text-[11px] font-bold ${
                            POTION_QUALITY_META[normalizePotionQuality(item.quality)].badgeClass
                          }`}
                        >
                          {POTION_QUALITY_META[normalizePotionQuality(item.quality)].label}
                        </span>
                        <div className="text-[12px] text-[#b45309] font-semibold tabular-nums mt-0.5">
                          {item.sellPrice} Vàng
                        </div>
                        <div className="mt-2 flex gap-1.5 w-full">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.playCoin();
                              onQuickSellFromShelf(idx);
                            }}
                            className="flex-1 rounded-lg bg-[#5d4677] py-1 text-[12px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                          >
                            Bán Nhanh
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateShelf(idx, null);
                            }}
                            className="rounded-lg border border-[#dfd1ba] px-2 py-1 text-[12px] hover:bg-[#f3ead8] cursor-pointer"
                          >
                            Gỡ
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="my-auto py-5 text-xs text-[#6d5a47]">
                        Ô trống — Chọn thuốc bên dưới
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#5c4938] mb-2">
              Đặt thuốc từ túi lên Ô kệ #{selectedShelfSlot + 1}
            </h3>
            {potions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-4 text-center text-xs text-[#6d5a47]">
                Túi thuốc trống.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {potions.map((item) => {
                  const disp = getPotionDisplay(item);
                  const qMeta = POTION_QUALITY_META[normalizePotionQuality(item.quality)];
                  const onShelfIdx = shelfPotionIds.indexOf(item.uid);
                  return (
                    <button
                      key={item.uid}
                      disabled={onShelfIdx !== -1}
                      onClick={() => {
                        soundEngine.playBubble();
                        onUpdateShelf(selectedShelfSlot, item.uid);
                      }}
                      className="flex items-center gap-3 rounded-xl border border-[#dfd1ba] bg-white p-2.5 text-left hover:border-[#5d4677] disabled:opacity-45 transition-all duration-200 cursor-pointer"
                    >
                      <PotionBottleSVG
                        vial={item.vial}
                        liquidColor={disp.liquidColor}
                        highlightColor={disp.liquidHighlight}
                        quality={item.quality}
                        size={42}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{disp.name}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[12px] text-[#5c4938] tabular-nums">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${qMeta.badgeClass}`}
                          >
                            {qMeta.shortLabel}
                          </span>
                          <span>
                            {onShelfIdx !== -1
                              ? `Đang bày ở Ô #${onShelfIdx + 1}`
                              : `${item.sellPrice} Vàng · Nhấn để bày`}
                          </span>
                        </div>
                      </div>
                      <Sparkles className="w-4 h-4 text-[#d97706] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </DialogBackdrop>
  );
};
