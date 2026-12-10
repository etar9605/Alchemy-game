import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Flame,
  Heart,
  MessageCircle,
  Move,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Store,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  HERBS,
  HerbId,
  NPCS,
  NpcId,
  POTIONS,
  PlacedShopItem,
  PlayerGender,
  PotionItem,
  SceneId,
  TimePhase,
  UpgradeId,
  formatNpcDialogue,
  getPotionDisplay,
} from '../types/game';
import { SceneBackdrop2D } from './SceneBackdrop2D';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { ShopRoomDecorator } from './ShopRoomDecorator';

export interface ForageSpot {
  id: string;
  scene: 'forest' | 'brook';
  herbId: HerbId;
  xPercent: number;
  yPercent: number;
  available: boolean;
}

interface VisualNovelStageProps {
  scene: SceneId;
  timePhase: TimePhase;
  playerGender: PlayerGender;
  upgrades: UpgradeId[];
  potions: PotionItem[];
  shelfPotionIds: (string | null)[];
  shopDecor: PlacedShopItem[];
  forageSpots: ForageSpot[];
  activeNpcId: NpcId | null;
  departedNpcs: NpcId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  npcOrders: Record<NpcId, number | null>;
  isDecoratingShop: boolean;
  isPanoramic: boolean;
  onToggleDecorateShop: (active: boolean) => void;
  onChangeShopDecor: (next: PlacedShopItem[]) => void;
  onSelectScene: (scene: SceneId) => void;
  onSelectNpc: (npcId: NpcId) => void;
  onInviteNextCustomer: () => void;
  onHarvestSpot: (spotId: string) => void;
  onRefreshForage: () => void;
  onOpenBrew: () => void;
  onOpenCounter: () => void;
  onOpenNpcShopModal: (npcId: NpcId) => void;
  onAdvanceStory: (npcId: NpcId) => void;
}

export const VisualNovelStage: React.FC<VisualNovelStageProps> = ({
  scene,
  timePhase,
  playerGender,
  upgrades,
  potions,
  shelfPotionIds,
  shopDecor,
  forageSpots,
  activeNpcId,
  departedNpcs,
  npcHearts,
  npcStoryIndex,
  npcOrders,
  isDecoratingShop,
  isPanoramic,
  onToggleDecorateShop,
  onChangeShopDecor,
  onSelectScene,
  onSelectNpc,
  onInviteNextCustomer,
  onHarvestSpot,
  onRefreshForage,
  onOpenBrew,
  onOpenCounter,
  onOpenNpcShopModal,
  onAdvanceStory,
}) => {
  const [vnMode, setVnMode] = useState<'greeting' | 'story'>('greeting');
  const [storyLineIdx, setStoryLineIdx] = useState(0);
  const [isDialogueCollapsed, setIsDialogueCollapsed] = useState(false);

  // Reset story sub-state whenever active NPC or scene changes
  useEffect(() => {
    setVnMode('greeting');
    setStoryLineIdx(0);
  }, [activeNpcId, scene]);

  const effectivePlazaNpcId: NpcId = activeNpcId || 'rowan';
  const currentNpcId: NpcId | null =
    scene === 'plaza' ? effectivePlazaNpcId : activeNpcId;
  const npc = currentNpcId ? NPCS[currentNpcId] : null;
  const npcPortrait = npc ? npc.portraitImg || '/assets/sprites/npc_lyra.png' : '';

  const playerPortrait =
    playerGender === 'male'
      ? '/assets/sprites/player_witch_male.png'
      : '/assets/sprites/player_witch.png';

  const activeOrderIdx = currentNpcId ? npcOrders[currentNpcId] : null;
  const activeOrder =
    npc && activeOrderIdx !== null ? npc.orders[activeOrderIdx % npc.orders.length] : null;
  const currentStoryChapter =
    npc && currentNpcId
      ? npc.stories[(npcStoryIndex[currentNpcId] || 0) % npc.stories.length]
      : null;

  const remainingShopCustomers = (Object.keys(NPCS) as NpcId[]).filter(
    (id) => !departedNpcs.includes(id),
  );

  const maxSlots = upgrades.includes('extra_shelf') ? 4 : 2;
  const sceneSpots = useMemo(
    () => forageSpots.filter((s) => s.scene === scene),
    [forageSpots, scene],
  );
  const availableCount = sceneSpots.filter((s) => s.available).length;

  const handleSwitchNpc = (nextId: NpcId) => {
    setVnMode('greeting');
    setStoryLineIdx(0);
    setIsDialogueCollapsed(false);
    onSelectNpc(nextId);
  };

  const handleRotateNpc = () => {
    const pool =
      scene === 'shop' && remainingShopCustomers.length > 0
        ? remainingShopCustomers
        : (Object.keys(NPCS) as NpcId[]);
    const curIdx = currentNpcId ? pool.indexOf(currentNpcId) : -1;
    const nextIdx = (curIdx + 1) % pool.length;
    handleSwitchNpc(pool[nextIdx]);
  };

  const handleStartStory = () => {
    setVnMode('story');
    setStoryLineIdx(0);
  };

  const handleNextStoryLine = () => {
    if (!currentNpcId || !currentStoryChapter) return;
    if (storyLineIdx + 1 < currentStoryChapter.length) {
      setStoryLineIdx(storyLineIdx + 1);
    } else {
      setVnMode('greeting');
      setStoryLineIdx(0);
      onAdvanceStory(currentNpcId);
    }
  };

  const currentLine =
    vnMode === 'story' && currentStoryChapter ? currentStoryChapter[storyLineIdx] : null;

  const hasAlreadyBoughtToday = currentNpcId ? departedNpcs.includes(currentNpcId) : false;

  const collapsedSummaryTitle =
    scene === 'shop' && (!npc || hasAlreadyBoughtToday)
      ? 'Tiệm Thuốc Rừng Sương (Sẵn sàng đón khách)'
      : (scene === 'shop' || scene === 'plaza') && npc
        ? `${currentLine ? currentLine.speaker : npc.name} · ${npc.role}`
        : scene === 'forest'
          ? `Rừng Sương Mù (${availableCount}/${sceneSpots.length} nguyên liệu)`
          : `Suối Ngọc (${availableCount}/${sceneSpots.length} nguyên liệu)`;

  const stageBottomPadding =
    isPanoramic || isDialogueCollapsed ? 'pb-16 sm:pb-16' : 'pb-40 sm:pb-44';

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* 2D Watercolor Backdrop */}
      <SceneBackdrop2D scene={scene} timePhase={timePhase} upgrades={upgrades} />

      {/* Interactive Drag-and-Drop Shop Room Decor Layer */}
      {scene === 'shop' && (
        <ShopRoomDecorator
          items={shopDecor}
          isEditing={isDecoratingShop}
          onChangeItems={onChangeShopDecor}
          onDoneEditing={() => onToggleDecorateShop(false)}
        />
      )}

      {/* Interactive Middle Stage */}
      {scene === 'shop' && !isDecoratingShop && (
        <div
          className={`relative z-10 mx-auto max-w-6xl h-full pt-14 ${stageBottomPadding} px-4 flex flex-col justify-end pointer-events-none transition-all duration-200`}
        >
          <div className="relative flex items-end justify-between w-full">
            {/* Left: Player Witch & Interactive Cauldron */}
            <div className="flex items-end gap-2 sm:gap-5 pointer-events-auto">
              <div className="relative flex flex-col items-center">
                <img
                  src={playerPortrait}
                  alt={playerGender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy'}
                  referrerPolicy="no-referrer"
                  className="h-44 sm:h-60 md:h-68 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-transform duration-300"
                  draggable={false}
                />
              </div>

              <button
                type="button"
                onClick={onOpenBrew}
                className="group relative flex flex-col items-center cursor-pointer transition-transform hover:-translate-y-1 mb-1"
                title="Nhấn để mở Vạc Giả Kim (B)"
              >
                <img
                  src="/assets/sprites/cauldron.png"
                  alt="Vạc Giả Kim"
                  referrerPolicy="no-referrer"
                  className="w-24 sm:w-32 h-auto object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.35)]"
                  draggable={false}
                />
                {!isPanoramic && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded-lg border border-[#7c5c3c] bg-[#fbf6ec]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#2c221a] shadow group-hover:bg-[#2d5a3d] group-hover:text-white transition-colors whitespace-nowrap">
                    <Flame className="w-3.5 h-3.5 text-[#c2410c] group-hover:text-[#fde68a]" />
                    Vạc Giả Kim
                  </span>
                )}
              </button>
            </div>

            {/* Center: Shop Display Shelf with Live Stocked Potion Bottles */}
            <button
              type="button"
              onClick={onOpenCounter}
              className="group hidden md:flex flex-col items-center cursor-pointer transition-transform hover:-translate-y-1 mb-2 pointer-events-auto"
              title="Nhấn để sắp xếp Quầy Trưng Bày"
            >
              <div className="relative flex items-end justify-center gap-2 px-4 py-2 rounded-xl border border-[#7c5c3c]/70 bg-[#5c3a21]/85 shadow-lg min-w-[210px]">
                {Array.from({ length: maxSlots }).map((_, idx) => {
                  const uid = shelfPotionIds[idx];
                  const item = uid ? potions.find((p) => p.uid === uid) : null;
                  const disp = item ? getPotionDisplay(item) : null;
                  return (
                    <div
                      key={idx}
                      title={disp ? disp.name : 'Ô trống'}
                      className="w-11 h-12 rounded-lg bg-[#3f2614]/60 border border-[#a1784e]/40 flex items-center justify-center"
                    >
                      {item && disp ? (
                        <PotionBottleSVG
                          vial={item.vial}
                          liquidColor={disp.liquidColor}
                          highlightColor={disp.liquidHighlight}
                          masterwork={item.quality === 'masterwork'}
                          size={38}
                        />
                      ) : (
                        <span className="text-[10px] text-[#cbb99b]/70">Trống</span>
                      )}
                    </div>
                  );
                })}
              </div>
              {!isPanoramic && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-lg border border-[#7c5c3c] bg-[#fbf6ec]/95 px-2.5 py-0.5 text-[11px] font-semibold text-[#2c221a] shadow group-hover:bg-[#b45309] group-hover:text-white transition-colors whitespace-nowrap">
                  <Store className="w-3.5 h-3.5" />
                  Quầy Thuốc ({shelfPotionIds.slice(0, maxSlots).filter(Boolean).length}/{maxSlots})
                </span>
              )}
            </button>

            {/* Right: Visiting NPC Standing Character(s) — hidden once customer buys & departs */}
            <div className="relative flex items-end justify-end min-w-[110px] sm:min-w-[170px]">
              {npc && !hasAlreadyBoughtToday && (
                <div className="flex items-end -space-x-6 sm:-space-x-4">
                  <img
                    src={npcPortrait}
                    alt={npc.name}
                    referrerPolicy="no-referrer"
                    className="h-44 sm:h-60 md:h-68 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-all duration-300"
                    draggable={false}
                  />
                  {npc.portraitImgSecondary && (
                    <img
                      src={npc.portraitImgSecondary}
                      alt={npc.name}
                      referrerPolicy="no-referrer"
                      className="h-40 sm:h-56 md:h-64 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] transition-all duration-300"
                      draggable={false}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {(scene === 'forest' || scene === 'brook') && (
        <div
          className={`relative z-10 mx-auto max-w-6xl h-full pt-14 ${stageBottomPadding} px-4 transition-all duration-200`}
        >
          {/* Player Witch exploring on left edge */}
          <img
            src={playerPortrait}
            alt="Phù thủy đang hái thuốc"
            referrerPolicy="no-referrer"
            className="hidden sm:block absolute bottom-20 left-4 h-48 md:h-60 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)] pointer-events-none"
            draggable={false}
          />

          {/* Interactive 2D Forageable Herbs & Reagents scattered in scene */}
          <div className="relative w-full h-full">
            {sceneSpots.map((spot) => {
              const def = HERBS[spot.herbId];
              return (
                <button
                  key={spot.id}
                  type="button"
                  disabled={!spot.available}
                  onClick={() => onHarvestSpot(spot.id)}
                  style={{
                    left: `${spot.xPercent}%`,
                    top: `${spot.yPercent}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center transition-all duration-200 ${
                    spot.available
                      ? 'cursor-pointer hover:scale-110 active:scale-95'
                      : 'opacity-30 cursor-default scale-90'
                  }`}
                  title={spot.available ? `Nhặt ${def.name}` : 'Đã thu hoạch hôm nay'}
                >
                  <div
                    className={`rounded-2xl border p-2 shadow-md transition-colors ${
                      spot.available
                        ? 'border-[#7c5c3c]/70 bg-[#fbf6ec]/90 group-hover:border-[#2d5a3d] group-hover:bg-white'
                        : 'border-dashed border-[#bfa98a] bg-[#f3ead8]/50'
                    }`}
                  >
                    <HerbIconSVG herbId={spot.herbId} size={42} />
                  </div>
                  <span className="mt-1 rounded-md bg-[#2c221a]/85 px-2 py-0.5 text-[10px] font-semibold text-[#fbf6ec] whitespace-nowrap shadow">
                    {spot.available ? def.name : 'Đã hái'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {scene === 'plaza' && (
        <div
          className={`relative z-10 mx-auto max-w-6xl h-full pt-14 ${stageBottomPadding} px-4 flex flex-col justify-between transition-all duration-200`}
        >
          {/* Villager Picker Strip around Plaza (hidden in panoramic mode) */}
          {!isPanoramic ? (
            <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
              {Object.values(NPCS).map((v) => {
                const isSelected = v.id === currentNpcId;
                const boughtToday = departedNpcs.includes(v.id);
                const hasOrder = !boughtToday && npcOrders[v.id] !== null;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSwitchNpc(v.id)}
                    className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#2d5a3d] bg-[#2d5a3d] text-white shadow-md'
                        : 'border-[#7c5c3c]/70 bg-[#fbf6ec]/95 text-[#2c221a] hover:bg-[#f3ead8]'
                    }`}
                  >
                    <img
                      src={v.portraitImg || '/assets/sprites/npc_lyra.png'}
                      alt={v.name}
                      referrerPolicy="no-referrer"
                      className="w-6 h-6 rounded-full object-cover object-top bg-white border border-[#dfd1ba]"
                      draggable={false}
                    />
                    <span className="whitespace-nowrap">{v.name}</span>
                    {hasOrder && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#b45309]">
                        Cần thuốc
                      </span>
                    )}
                    {boughtToday && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#e5d8c3] text-[#5c4938]">
                        Đã mua
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {/* Center-stage VN Portrait Pair */}
          {npc && (
            <div className="flex items-end justify-between w-full px-2 sm:px-8">
              <img
                src={playerPortrait}
                alt="Nhân vật chính"
                referrerPolicy="no-referrer"
                className="h-44 sm:h-60 md:h-68 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
                draggable={false}
              />
              <div className="flex items-end -space-x-6 sm:-space-x-4">
                <img
                  src={npcPortrait}
                  alt={npc.name}
                  referrerPolicy="no-referrer"
                  className="h-44 sm:h-64 md:h-72 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
                  draggable={false}
                />
                {npc.portraitImgSecondary && (
                  <img
                    src={npc.portraitImgSecondary}
                    alt={npc.name}
                    referrerPolicy="no-referrer"
                    className="h-40 sm:h-60 md:h-68 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
                    draggable={false}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Visual Novel Dialogue Box — Hidden while arranging shop OR in panoramic mode */}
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
              /* Quiet Shop Bar after customer bought potion & left */
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/95 px-4 py-2.5 text-[#2c221a] shadow-xl">
                <div className="text-xs sm:text-sm text-[#5c4938] flex-1 min-w-[200px]">
                  {remainingShopCustomers.length > 0
                    ? `Vị khách vừa rời tiệm. Còn ${remainingShopCustomers.length} dân làng đang chờ ghé thăm hôm nay.`
                    : 'Khách hôm nay đã mua đủ thuốc và rời tiệm. Bạn có thể pha chế thêm, sắp xếp tiệm hoặc sang ngày mới!'}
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
                {/* Speaker Nameplate & Compact Actions */}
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
                    {activeOrder && !hasAlreadyBoughtToday && (
                      <span className="text-[11px] font-semibold text-[#b45309] hidden sm:inline">
                        Có đơn đặt hàng
                      </span>
                    )}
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
                    <button
                      type="button"
                      onClick={handleRotateNpc}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Users className="w-3 h-3" />
                      Đổi khách
                    </button>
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
                <p className="text-xs sm:text-sm leading-relaxed text-[#2c221a] min-h-[2.4rem]">
                  “
                  {currentLine
                    ? formatNpcDialogue(currentLine.text, playerGender)
                    : hasAlreadyBoughtToday
                      ? formatNpcDialogue(
                          'Hôm nay tôi đã mua đủ thuốc tốt ở tiệm rồi, hẹn ngày mai ghé lại tiếp nhé!',
                          playerGender,
                        )
                      : formatNpcDialogue(
                          activeOrder ? activeOrder.requestText : npc.greeting,
                          playerGender,
                        )}
                  ”
                </p>

                {/* VN Choices / Action Row */}
                <div className="mt-2.5 pt-2.5 border-t border-[#e5d8c3] flex flex-wrap items-center justify-between gap-2">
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
                              : 'Hoàn thành (+1 Thân thiết)'}
                          </span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {!hasAlreadyBoughtToday && (
                          <button
                            type="button"
                            onClick={() => onOpenNpcShopModal(currentNpcId)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2d5a3d] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Bán Thuốc ({npc.name})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleStartStory}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#b45309] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Kể Chuyện
                        </button>
                        {scene === 'shop' && (
                          <>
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
                              onClick={onOpenCounter}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap md:hidden"
                            >
                              <Store className="w-3.5 h-3.5 text-[#b45309]" />
                              Quầy Kệ
                            </button>
                          </>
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
                    </>
                  )}
                </div>
              </div>
            ) : (
              /* Forest & Brook VN Exploration Box */
              <div className="rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/96 text-[#2c221a] shadow-[0_14px_36px_rgba(0,0,0,0.4)] p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm sm:text-base font-bold text-[#2c221a]">
                      {scene === 'forest' ? 'Rừng Sương Mù' : 'Cầu Gỗ Suối Ngọc'}
                    </span>
                    <span className="text-xs text-[#6d5a47] tabular-nums">
                      · Còn {availableCount}/{sceneSpots.length} nguyên liệu
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onRefreshForage}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Tìm Thêm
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
                  {scene === 'forest'
                    ? '“Ánh nắng xuyên qua tán sồi cổ thụ, làm lộ ra những khóm nấm, hoa lan tiên và hổ phách quý hiếm. Chạm vào từng nguyên liệu để thu thập!”'
                    : '“Làn nước Suối Ngọc mát lạnh mang theo vảy cá bạc, cánh chuồn chuồn, rong lam và tinh thể ngọc lục bảo.”'}
                </p>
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
                    onClick={onOpenBrew}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#b45309]" />
                    Mở Vạc Giả Kim
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
