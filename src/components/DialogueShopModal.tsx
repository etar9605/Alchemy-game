import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Coins,
  Flame,
  FlaskConical,
  Hammer,
  Heart,
  MessageCircle,
  ScrollText,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  HERBS,
  HerbId,
  NPCS,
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
  getPotionDisplay,
  normalizePotionQuality,
} from '../types/game';
import {
  getContextualTimeRemark,
  getNpcAllStories,
  getScriptedTopicReply,
} from '../game/npcDialogueHelper';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';

interface DialogueShopModalProps {
  mode: 'npc' | 'counter';
  npcId?: NpcId;
  initialNpcTab?: 'order' | 'shop' | 'story';
  day: number;
  scene: SceneId;
  timePhase: TimePhase;
  playerGender: PlayerGender;
  gold: number;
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
  npcActiveOrders: Record<NpcId, number | null>;
  onClose: () => void;
  onSellPotionToNpc: (npcId: NpcId, potionUid: string) => void;
  onBuyNpcGood: (npcId: NpcId, goodId: string) => void;
  onBuyDecor: (decorId: string) => void;
  onAdvanceStory: (npcId: NpcId) => void;
  onNpcLeaveScene: (npcId: NpcId, leaveScene: SceneId, toastNote?: string) => void;
  onRewardHeart: (npcId: NpcId, delta: number) => void;
  onOpenBrew: () => void;
  onUpdateShelf: (slotIndex: number, potionUid: string | null) => void;
  onQuickSellFromShelf: (slotIndex: number) => void;
}

export const DialogueShopModal: React.FC<DialogueShopModalProps> = ({
  mode,
  npcId,
  initialNpcTab,
  day,
  scene,
  timePhase,
  playerGender,
  gold,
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
  npcActiveOrders,
  onClose,
  onSellPotionToNpc,
  onBuyNpcGood,
  onBuyDecor,
  onAdvanceStory,
  onNpcLeaveScene,
  onRewardHeart,
  onOpenBrew,
  onUpdateShelf,
  onQuickSellFromShelf,
}) => {
  const npcObj = mode === 'npc' && npcId ? NPCS[npcId] : null;
  const hasVendorGoods = Boolean(
    (npcObj?.shopGoods && npcObj.shopGoods.length > 0) || npcObj?.sellsFurniture,
  );
  const hasActiveOrder = mode === 'npc' && npcId ? npcActiveOrders[npcId] !== null : false;

  const defaultTab: 'order' | 'shop' | 'story' =
    initialNpcTab || (hasActiveOrder ? 'order' : hasVendorGoods ? 'shop' : 'story');

  const [tab, setTab] = useState<'order' | 'shop' | 'story'>(defaultTab);
  const [storyStep, setStoryStep] = useState(0);
  const [soldFeedback, setSoldFeedback] = useState<string | null>(null);
  const [selectedShelfSlot, setSelectedShelfSlot] = useState<number>(0);
  const [furnitureCat, setFurnitureCat] = useState<'all' | 'furniture' | 'decor' | 'tool'>('all');
  const [furnitureSearch, setFurnitureSearch] = useState('');

  // Scripted topic conversation log inside modal
  const [chatHistory, setChatHistory] = useState<{ role: 'player' | 'npc'; text: string }[]>([]);
  const [topicTurnCount, setTopicTurnCount] = useState(0);
  const [rewardedModalChat, setRewardedModalChat] = useState(false);
  const [storyGoodbye, setStoryGoodbye] = useState<string | null>(null);
  const leaveTimerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    },
    [],
  );

  if (mode === 'npc' && npcId) {
    const npc = NPCS[npcId];
    const orderIdx = npcActiveOrders[npcId];
    const order = orderIdx !== null ? npc.orders[orderIdx % npc.orders.length] : null;
    const allStories = getNpcAllStories(npc);
    const sIdx = (npcStoryIndex[npcId] || 0) % allStories.length;
    const storyLines = allStories[sIdx];
    const toldStoryToday = npcStoryDay[npcId] === day;
    const say = (text: string) => formatNpcDialogue(text, playerGender, npcId);
    const hearts = npcHearts[npcId] || 0;
    const bonusGold =
      (upgrades.includes('forest_lanterns') ? 5 : 0) +
      (upgrades.includes('enchanted_broom') ? 8 : 0);

    const hasMatchingPotion = order
      ? potions.some((p) => order.acceptedPotions.includes(p.potionId))
      : false;

    const handleNextStory = () => {
      soundEngine.playTalk();
      if (storyStep + 1 < storyLines.length) {
        setStoryStep(storyStep + 1);
      } else {
        // One story per NPC per day: after it they say goodbye and go.
        setStoryStep(0);
        onAdvanceStory(npcId);
        // A customer still waiting to buy stays until the purchase is done.
        if (order && !soldFeedback) {
          setStoryGoodbye(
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
          hasVendorShop: hasVendorGoods,
          scene,
          variantOffset: topicTurnCount,
        });
        setStoryGoodbye(goodbye);
        if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = window.setTimeout(() => {
          leaveTimerRef.current = null;
          onNpcLeaveScene(
            npcId,
            scene,
            scene === 'shop'
              ? `${npc.name} kể chuyện xong, chào bạn rồi rời tiệm.`
              : `${npc.name} kể chuyện xong, chào tạm biệt rồi rời đi.`,
          );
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

    const handleDeclineOrder = (reason: 'out_of_potion' | 'out_of_ingredients') => {
      soundEngine.playTalk();
      const note =
        reason === 'out_of_potion'
          ? `${npc.name} thông cảm vì tiệm đang hết thuốc và rời đi.`
          : `${npc.name} hẹn hôm khác ghé lại sau khi bạn kiếm đủ nguyên liệu.`;
      onNpcLeaveScene(npcId, scene, note);
      onClose();
    };

    const handleTopicTalk = (
      playerLine: string,
      npcReply: string,
    ) => {
      soundEngine.playTalk();
      setTopicTurnCount((c) => c + 1);
      setChatHistory((prev) => [
        ...prev.slice(-6),
        { role: 'player', text: playerLine },
        { role: 'npc', text: npcReply },
      ]);
      if (!rewardedModalChat) {
        setRewardedModalChat(true);
        onRewardHeart(npcId, 1);
      }
    };

    const portraitUrl = npc.portraitImg || '/assets/sprites/npc_lyra.webp';

    return (
      <motion.div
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
                  <span className="inline-flex items-center gap-1 text-[#b91c1c] font-medium">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span className="tabular-nums">{hearts} Thân thiết</span>
                  </span>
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
          <div className="flex flex-wrap gap-2 border-b border-[#e5d8c3] bg-[#f7f0e2] px-6 py-2.5">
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
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto space-y-4">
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
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold">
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
                          className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-2.5 py-1 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#5d4677]"
                        />
                      </div>
                    </div>

                    <div className="inline-flex flex-wrap rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-[11px] font-semibold">
                      {(
                        [
                          { id: 'all', label: 'Tất cả' },
                          { id: 'furniture', label: 'Nội thất' },
                          { id: 'decor', label: 'Trang trí' },
                          { id: 'tool', label: 'Dụng cụ' },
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
                              className="w-12 h-12 object-contain shrink-0 rounded-lg bg-[#f6efe2] p-1 border border-[#e5d8c3]"
                              draggable={false}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#2c221a] truncate">
                                {def.name}
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-[11px]">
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
                              className="shrink-0 rounded-lg bg-[#5d4677] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 transition-colors cursor-pointer"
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
                                className="w-12 h-12 object-contain shrink-0 rounded-lg bg-[#f6efe2] p-1 border border-[#e5d8c3]"
                                draggable={false}
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[#2c221a] truncate">
                                  {def.name}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[11px]">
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
                                className="shrink-0 rounded-lg bg-[#5d4677] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 transition-colors cursor-pointer"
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

                {npc.shopGoods && npc.shopGoods.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {npc.shopGoods.map((good) => {
                      const alreadyUnlocked = Boolean(
                        good.upgradeUnlock && upgrades.includes(good.upgradeUnlock),
                      );
                      const canAfford = gold >= good.cost && !alreadyUnlocked;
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
                              className="w-12 h-12 object-contain shrink-0 rounded-lg bg-[#f6efe2] p-1 border border-[#e5d8c3]"
                              draggable={false}
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className="font-display text-sm font-bold text-[#2c221a]">
                                {good.title}
                              </h4>
                              <p className="text-[11px] text-[#5c4938] mt-1 leading-relaxed">
                                {good.description}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-[#efe5d5] space-y-2">
                            <div className="flex flex-wrap gap-1.5">
                              {good.rewards.map((rw) => (
                                <span
                                  key={rw.herbId}
                                  className="inline-flex items-center gap-1 rounded-md bg-[#edf7f0] border border-[#cde5d5] px-2 py-0.5 text-[11px] font-semibold text-[#5d4677]"
                                >
                                  <HerbIconSVG herbId={rw.herbId} size={15} />
                                  +{rw.amount} {HERBS[rw.herbId].name}
                                  <span className="text-[10px] text-[#5c4938] font-normal">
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
                                      className="inline-flex items-center gap-1 rounded-md bg-[#f0f9ff] border border-[#bae6fd] px-2 py-0.5 text-[11px] font-semibold text-[#0369a1]"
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
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#f0f9ff] border border-[#bae6fd] px-2 py-0.5 text-[11px] font-semibold text-[#0369a1]">
                                  <FlaskConical className="w-3.5 h-3.5" />
                                  +{good.supplyRewards.emptyVials} Lọ Thủy Tinh Rỗng
                                </span>
                              )}
                              {good.supplyRewards?.labelPaper && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#fffbeb] border border-[#fde68a] px-2 py-0.5 text-[11px] font-semibold text-[#92400e]">
                                  <ScrollText className="w-3.5 h-3.5" />
                                  +{good.supplyRewards.labelPaper} Giấy Làm Nhãn
                                </span>
                              )}
                              {good.upgradeUnlock && (
                                <span className="inline-flex items-center gap-1 rounded-md bg-[#f3e8ff] border border-[#d8b4fe] px-2 py-0.5 text-[11px] font-semibold text-[#6b21a8]">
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
                      : order
                        ? say(order.requestText)
                        : getContextualTimeRemark(npc, timePhase, scene, day, playerGender)}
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
                      <h4 className="text-xs font-semibold text-[#5c4938] mb-2">
                        Chọn lọ thuốc trong túi để bán cho {npc.name}:
                      </h4>
                      {potions.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-4 text-center text-xs text-[#6d5a47]">
                          Túi hiện chưa có lọ thuốc nào. Bạn có thể báo hết thuốc / thiếu nguyên liệu bên dưới hoặc ra Vạc pha ngay!
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {potions.map((item) => {
                            const disp = getPotionDisplay(item);
                            const qMeta = POTION_QUALITY_META[normalizePotionQuality(item.quality)];
                            const isMatch = order.acceptedPotions.includes(item.potionId);
                            const totalPay =
                              item.sellPrice + (isMatch ? order.rewardBonus : 0) + bonusGold;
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
                                      className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${qMeta.badgeClass}`}
                                    >
                                      {qMeta.shortLabel}
                                    </span>
                                    <span className="text-[11px] text-[#5c4938]">
                                      {isMatch ? 'Đúng nhu cầu' : 'Thuốc khác'} ·{' '}
                                      <span className="font-semibold text-[#b45309] tabular-nums">
                                        +{totalPay} Vàng
                                      </span>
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
                          onClick={() => handleDeclineOrder('out_of_potion')}
                          className="rounded-lg border border-[#cbb99b] bg-white px-3 py-1.5 text-xs font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                        >
                          “{say('Tiếc quá {goi} ơi, loại thuốc này tiệm vừa bán hết mất rồi{ạ}...')}”
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeclineOrder('out_of_ingredients')}
                          className="rounded-lg border border-[#cbb99b] bg-white px-3 py-1.5 text-xs font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                        >
                          “{say('Mẻ này {xung} đang thiếu nguyên liệu mất rồi, hẹn {goi} hôm khác nhé{ạ}!')}”
                        </button>
                        <button
                          type="button"
                          onClick={() => {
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
                  ) : (
                    <>
                      <span className="text-xs font-semibold text-[#b45309]">
                        {storyLines[storyStep]?.speaker}
                      </span>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#2c221a]">
                        “{say(storyLines[storyStep]?.text || '')}”
                      </p>
                      <div className="mt-3 flex justify-end">
                        <button
                          onClick={handleNextStory}
                          className="rounded-xl bg-[#5d4677] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                        >
                          {storyStep + 1 < storyLines.length ? 'Nghe tiếp' : 'Nghe xong (+1 Thân thiết)'}
                        </button>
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
                    <span className="text-[11px] text-[#6d5a47]">Đời sống, công việc &amp; tin làng</span>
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
                          <div className="text-[10px] font-semibold opacity-75 mb-0.5">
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
                        className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[11px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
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
                          }),
                        )
                      }
                      className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[11px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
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
                          }),
                        )
                      }
                      className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[11px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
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
                          }),
                        )
                      }
                      className="rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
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
                          }),
                        )
                      }
                      className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-[11px] font-medium text-[#47382b] hover:bg-[#f3ead8] cursor-pointer"
                    >
                      Hỏi kinh nghiệm tìm NL
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Shop Counter Mode
  const maxSlots = upgrades.includes('extra_shelf') ? 4 : 2;

  return (
    <motion.div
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
              Các ô trưng bày trước tiệm (Lọ thuốc đặt lên kệ sẽ hiển thị ngay trên Quầy Tiệm Thuốc 2D!)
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
                    <span className="text-[11px] font-semibold text-[#6d5a47] mb-1">Ô kệ #{idx + 1}</span>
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
                          className={`mt-0.5 rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                            POTION_QUALITY_META[normalizePotionQuality(item.quality)].badgeClass
                          }`}
                        >
                          {POTION_QUALITY_META[normalizePotionQuality(item.quality)].label}
                        </span>
                        <div className="text-[11px] text-[#b45309] font-semibold tabular-nums mt-0.5">
                          {item.sellPrice} Vàng
                        </div>
                        <div className="mt-2 flex gap-1.5 w-full">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.playCoin();
                              onQuickSellFromShelf(idx);
                            }}
                            className="flex-1 rounded-lg bg-[#5d4677] py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                          >
                            Bán Nhanh
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateShelf(idx, null);
                            }}
                            className="rounded-lg border border-[#dfd1ba] px-2 py-1 text-[11px] hover:bg-[#f3ead8] cursor-pointer"
                          >
                            Gỡ
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="my-auto py-5 text-xs text-[#9c8770]">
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
                Túi thuốc trống. Hãy ghé Vạc Giả Kim bên cạnh để chế thêm lọ thuốc mới!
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
                        <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-[#5c4938] tabular-nums">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${qMeta.badgeClass}`}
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
    </motion.div>
  );
};
