import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Backpack,
  BedDouble,
  BookOpen,
  ChevronDown,
  Coins,
  Compass,
  Download,
  Eye,
  EyeOff,
  FlaskConical,
  Moon,
  Music,
  MoreHorizontal,
  Move,
  Pause,
  ShoppingBag,
  Star,
  Store,
  Sun,
  Sunrise,
  Sunset,
  Users,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  HERBS,
  HerbId,
  NPCS,
  PotionItem,
  SceneId,
  TimePhase,
} from '../types/game';
import { HerbIconSVG } from './PotionSVG';

interface GameHUDProps {
  day: number;
  timePhase: TimePhase;
  clockText: string;
  isShopOpenNow: boolean;
  hasNightEmergency?: boolean;
  scene: SceneId;
  sceneLabel: string;
  gold: number;
  reputation: number;
  herbs: Record<HerbId, number>;
  potions: PotionItem[];
  emptyVials: number;
  labelPaper: number;
  activeOrderCount: number;
  isNpcDirectoryOpen: boolean;
  muted: boolean;
  musicOn: boolean;
  isPanoramic: boolean;
  isDecoratingShop: boolean;
  hasGuildAlert?: boolean;
  onSelectScene: (scene: SceneId) => void;
  onTogglePanoramic: () => void;
  onToggleNpcDirectory: () => void;
  onToggleDecorateShop: () => void;
  onOpenBrew: () => void;
  onOpenCounter: () => void;
  onOpenGrimoire: (tab: 'recipes' | 'herbs' | 'upgrades' | 'forecast') => void;
  onRestMorning: () => void;
  onCycleTimePhase: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onPause: () => void;
  isResting: boolean;
  onToggleResting: () => void;
  onExportSave: () => void;
  onImportSave: (file: File) => void;
}

const PHASE_LABELS: Record<TimePhase, string> = {
  MORNING: 'Sáng',
  AFTERNOON: 'Chiều',
  DUSK: 'Hoàng hôn',
  NIGHT: 'Đêm',
};

export const GameHUD: React.FC<GameHUDProps> = ({
  day,
  timePhase,
  clockText,
  isShopOpenNow,
  hasNightEmergency = false,
  scene,
  sceneLabel,
  gold,
  reputation,
  herbs,
  potions,
  emptyVials,
  labelPaper,
  activeOrderCount,
  isNpcDirectoryOpen,
  muted,
  musicOn,
  isPanoramic,
  isDecoratingShop,
  hasGuildAlert = false,
  onSelectScene,
  onTogglePanoramic,
  onToggleNpcDirectory,
  onToggleDecorateShop,
  onOpenBrew,
  onOpenCounter,
  onOpenGrimoire,
  onRestMorning,
  onCycleTimePhase,
  onToggleMute,
  onToggleMusic,
  onPause,
  isResting,
  onToggleResting,
  onExportSave,
  onImportSave,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const [satchelOpen, setSatchelOpen] = useState(false);
  const [mapMenuOpen, setMapMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  // Close the map / satchel / more popovers when the player clicks anywhere outside the HUD
  useEffect(() => {
    if (!satchelOpen && !mapMenuOpen && !moreMenuOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSatchelOpen(false);
        setMapMenuOpen(false);
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [satchelOpen, mapMenuOpen, moreMenuOpen]);

  const PhaseIcon =
    timePhase === 'MORNING'
      ? Sunrise
      : timePhase === 'AFTERNOON'
        ? Sun
        : timePhase === 'DUSK'
          ? Sunset
          : Moon;

  const totalIngredientCount = (Object.values(herbs) as number[]).reduce(
    (sum, n) => sum + (n || 0),
    0,
  );
  const topHeldHerbs = (Object.keys(HERBS) as HerbId[])
    .filter((id) => (herbs[id] || 0) > 0)
    .sort((a, b) => (herbs[b] || 0) - (herbs[a] || 0))
    .slice(0, 8);

  const isGathering = scene !== 'shop' && scene !== 'plaza' && scene !== 'guild';
  const activeGatherMeta = isGathering ? GATHERING_SCENES_META[scene as GatheringSceneId] : null;
  const totalNpcCount = Object.keys(NPCS).length;

  const closePopovers = () => {
    setSatchelOpen(false);
    setMapMenuOpen(false);
    setMoreMenuOpen(false);
  };

  if (isPanoramic) {
    return (
      <div className="fixed top-3 right-3 z-40">
        <button
          type="button"
          onClick={onTogglePanoramic}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/95 px-3 py-1.5 text-xs font-semibold text-[#2c221a] shadow-lg hover:bg-[#efe4d0] transition-colors cursor-pointer whitespace-nowrap"
          title="Hiện lại giao diện (H)"
        >
          <Eye className="w-4 h-4 text-[#5d4677]" />
          <span>Hiện giao diện</span>
        </button>
      </div>
    );
  }

  return (
    <header ref={headerRef} className="shrink-0 relative z-30 w-full border-b border-[#cbb99b] bg-[#fbf6ec] text-[#2c221a] shadow-[0_2px_10px_rgba(60,40,20,0.12)] px-3 sm:px-5 py-2">
      <div className="mx-auto w-full max-w-[1440px] flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        {/* Cluster 1: Day/Time · Gold · Reputation */}
        <div
          className="flex items-center gap-2 text-[13px] font-semibold"
          title={sceneLabel}
        >
          <button
            type="button"
            onClick={onCycleTimePhase}
            className={`inline-flex items-center gap-1.5 h-9 rounded-lg border px-2.5 transition-colors cursor-pointer whitespace-nowrap ${
              hasNightEmergency
                ? 'border-[#fca5a5] bg-[#fef2f2] text-[#991b1b] hover:bg-[#fee2e2]'
                : isShopOpenNow
                  ? 'border-[#dfd1ba] bg-white text-[#2c221a] hover:bg-[#efe4d0]'
                  : 'border-[#cfc2dd] bg-[#f4effa] text-[#3b2a52] hover:bg-[#e8def5]'
            }`}
            title="Giờ mở cửa tiệm: 07:00 – 19:00 (19:00 – 07:00 là giờ nghỉ đêm). Nhấn để tua nhanh sang khung giờ tiếp theo."
          >
            <PhaseIcon
              className={`w-4 h-4 shrink-0 ${
                hasNightEmergency
                  ? 'text-[#b91c1c]'
                  : isShopOpenNow
                    ? 'text-[#7c5c3c]'
                    : 'text-[#5d4677]'
              }`}
            />
            <span className="tabular-nums">Ngày {day}</span>
            <span className="tabular-nums font-bold">· {clockText}</span>
            <span className="text-[#6d5a47] font-medium hidden xl:inline">
              ({PHASE_LABELS[timePhase]})
            </span>
            <span
              className={`hidden md:inline-block rounded px-1.5 py-0.5 text-[10px] font-bold tracking-tight ${
                hasNightEmergency
                  ? 'bg-[#dc2626] text-white'
                  : isShopOpenNow
                    ? 'bg-[#e7f4ec] text-[#166534]'
                    : 'bg-[#e5dcf0] text-[#4a3761]'
              }`}
            >
              {hasNightEmergency ? 'Khẩn cấp!' : isShopOpenNow ? 'Mở cửa' : 'Nghỉ đêm'}
            </span>
          </button>
          <span className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#dfd1ba] bg-white px-2.5 text-[#2c221a] tabular-nums whitespace-nowrap">
            <Coins className="w-4 h-4 shrink-0 text-[#b45309]" />
            {gold}
          </span>
          <span className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#dfd1ba] bg-white px-2.5 text-[#2c221a] tabular-nums whitespace-nowrap">
            <Star className="w-4 h-4 text-[#b45309] fill-[#b45309] shrink-0" />
            {reputation}
          </span>
        </div>

        {/* Cluster 2: Location Switcher */}
        <nav
          aria-label="Chọn địa điểm"
          className="relative flex items-center gap-0.5 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] p-1"
        >
          <button
            type="button"
            onClick={() => {
              closePopovers();
              onSelectScene('shop');
            }}
            className={`relative h-8 rounded-lg px-3 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              scene === 'shop'
                ? 'bg-white text-[#2c221a] shadow-sm ring-1 ring-[#cbb99b]'
                : 'text-[#5c4938] hover:bg-[#e5d8c3] hover:text-[#2c221a]'
            }`}
            title={
              hasNightEmergency
                ? 'Có người gõ cửa khẩn cấp ngoài tiệm thuốc!'
                : 'Tiệm Thuốc — Pha chế, bài trí & đón khách (07:00 – 19:00)'
            }
          >
            Tiệm Thuốc
            {hasNightEmergency && scene !== 'shop' && (
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full bg-[#dc2626] ring-2 ring-[#f3ead8] animate-pulse"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onSelectScene('plaza');
            }}
            className={`h-8 rounded-lg px-3 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              scene === 'plaza'
                ? 'bg-white text-[#2c221a] shadow-sm ring-1 ring-[#cbb99b]'
                : 'text-[#5c4938] hover:bg-[#e5d8c3] hover:text-[#2c221a]'
            }`}
            title="Quảng Trường Làng — Gặp dân làng & sạp hàng"
          >
            Làng Sương
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onSelectScene('guild');
            }}
            className={`relative h-8 rounded-lg px-3 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              scene === 'guild'
                ? 'bg-white text-[#2c221a] shadow-sm ring-1 ring-[#cbb99b]'
                : 'text-[#5c4938] hover:bg-[#e5d8c3] hover:text-[#2c221a]'
            }`}
            title="Hội Mạo Hiểm Giả — Gặp lễ tân Thảo Chi, gửi & hỏi thăm ủy thác"
          >
            Hội Mạo Hiểm
            {hasGuildAlert && (
              <span
                aria-hidden="true"
                className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#b45309] ring-2 ring-[#f3ead8]"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setSatchelOpen(false);
              setMoreMenuOpen(false);
              setMapMenuOpen((o) => !o);
            }}
            className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isGathering || mapMenuOpen
                ? 'bg-white text-[#2c221a] shadow-sm ring-1 ring-[#cbb99b]'
                : 'text-[#5c4938] hover:bg-[#e5d8c3] hover:text-[#2c221a]'
            }`}
            title="Mở bản đồ 9 khu vực hái thuốc"
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>{activeGatherMeta ? activeGatherMeta.shortLabel : '9 Vùng Hái'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                mapMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* 9-Map Selector Popover */}
          <AnimatePresence>
            {mapMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[310px] sm:w-[430px] rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-3 shadow-2xl text-[#2c221a] z-50"
              >
                <div className="flex items-center justify-between border-b border-[#e5d8c3] pb-2 mb-2.5">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#5d4677]" />
                    Bản Đồ 9 Vùng Thu Thập Nguyên Liệu
                  </span>
                  <button
                    type="button"
                    onClick={() => setMapMenuOpen(false)}
                    className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {GATHERING_SCENE_IDS.map((mId) => {
                    const m = GATHERING_SCENES_META[mId];
                    const active = scene === mId;
                    return (
                      <button
                        key={mId}
                        type="button"
                        onClick={() => {
                          setMapMenuOpen(false);
                          onSelectScene(mId);
                        }}
                        className={`flex items-start gap-2 rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#5d4677] bg-[#edf7f0]'
                            : 'border-[#dfd1ba] bg-white hover:border-[#8a6d4b] hover:bg-[#f7f0e2]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#2c221a] truncate">
                            {m.name}
                          </div>
                          <div className="text-[10px] text-[#6d5a47] leading-snug line-clamp-2">
                            {m.specialty}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        {/* Cluster 3: Unified Tools Bar (NPCs, Dược Thư, Pha Chế, Sắp Xếp, Túi, Tiện ích) */}
        <div className="relative flex flex-wrap items-center gap-1">
          <button
            type="button"
            onClick={() => {
              closePopovers();
              onToggleNpcDirectory();
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isNpcDirectoryOpen
                ? 'bg-[#e5d8c3] text-[#2c221a] ring-1 ring-inset ring-[#bfa98a]'
                : 'text-[#2c221a] hover:bg-[#efe4d0]'
            }`}
            title="Danh sách Dân Làng, Sạp Hàng & Đơn Thuốc"
          >
            <Users
              className="w-4 h-4 shrink-0 text-[#7c5c3c]"
            />
            <span className="hidden lg:inline">Dân Làng</span>
            <span className="tabular-nums opacity-85">({totalNpcCount})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onOpenGrimoire('recipes');
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Dược Thư — Công thức, cẩm nang kiếm nguyên liệu & dự báo (G)"
          >
            <BookOpen className="w-4 h-4 text-[#7c5c3c] shrink-0" />
            <span className="hidden lg:inline">Dược Thư</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onOpenBrew();
            }}
            disabled={isDecoratingShop}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#cfc2dd] bg-[#f0eaf5] px-3 text-[13px] font-semibold text-[#5d4677] hover:bg-[#5d4677] hover:border-[#5d4677] hover:text-white disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Mở Vạc Pha Chế (B)"
          >
            <FlaskConical className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Pha Chế</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onToggleDecorateShop();
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isDecoratingShop
                ? 'bg-[#e5d8c3] text-[#2c221a] ring-1 ring-inset ring-[#bfa98a]'
                : 'text-[#2c221a] hover:bg-[#efe4d0]'
            }`}
            title="Sắp xếp & trang trí đồ đạc trong Tiệm Thuốc"
          >
            <Move className="w-4 h-4 shrink-0 text-[#7c5c3c]" />
            <span className="hidden 2xl:inline">{isDecoratingShop ? 'Xong Sắp Xếp' : 'Sắp Xếp'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              setMoreMenuOpen(false);
              setSatchelOpen((o) => !o);
            }}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              satchelOpen ? 'bg-[#e5d8c3] text-[#2c221a] ring-1 ring-inset ring-[#bfa98a]' : 'text-[#2c221a] hover:bg-[#efe4d0]'
            }`}
            title="Xem nhanh túi đồ & nguyên liệu"
          >
            <Backpack className="w-4 h-4 shrink-0 text-[#7c5c3c]" />
            <span className="hidden lg:inline">Túi</span>
            <span className="tabular-nums opacity-85">({potions.length})</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`h-9 w-9 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              musicOn && !muted
                ? 'bg-[#f0eaf5] text-[#5d4677] ring-1 ring-inset ring-[#cfc2dd] hover:bg-[#e5dcf0]'
                : 'text-[#5c4938] hover:bg-[#efe4d0]'
            }`}
            title={musicOn ? 'Đang phát nhạc nền (Nhấn để tắt)' : 'Bật nhạc nền game'}
            aria-label={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          >
            <Music className={`w-4 h-4 ${musicOn && !muted ? '' : 'opacity-55'}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              setSatchelOpen(false);
              setMoreMenuOpen((o) => !o);
            }}
            className={`h-9 w-9 inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              moreMenuOpen ? 'bg-[#e5d8c3] text-[#2c221a] ring-1 ring-inset ring-[#bfa98a]' : 'text-[#5c4938] hover:bg-[#efe4d0]'
            }`}
            title="Tiện ích (Quầy hàng, Nâng cấp tiệm, Ngày mới, Toàn cảnh, Âm thanh, Bản lưu, Tạm dừng)"
            aria-label="Tiện ích khác"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {/* Compact Satchel Popover */}
          <AnimatePresence>
            {satchelOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-3.5 shadow-2xl text-[#2c221a] z-50"
              >
                <div className="flex items-center justify-between border-b border-[#e5d8c3] pb-2 mb-2.5">
                  <span className="text-xs font-bold tabular-nums">
                    Túi Đồ · {totalIngredientCount} NL · {potions.length} lọ thuốc
                  </span>
                  <button
                    type="button"
                    onClick={() => setSatchelOpen(false)}
                    className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mb-2.5 text-[11px] font-semibold">
                  <div className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1.5 text-[#2c221a] tabular-nums flex items-center justify-between">
                    <span>Lọ rỗng</span>
                    <span>{emptyVials}</span>
                  </div>
                  <div className="rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1.5 text-[#2c221a] tabular-nums flex items-center justify-between">
                    <span>Giấy nhãn</span>
                    <span>{labelPaper}</span>
                  </div>
                </div>
                {topHeldHerbs.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    {topHeldHerbs.map((id) => (
                      <div
                        key={id}
                        className="flex items-center gap-1.5 rounded-lg border border-[#e4d6c0] bg-white px-2 py-1"
                      >
                        <HerbIconSVG herbId={id} size={22} />
                        <span className="text-[11px] font-medium leading-tight line-clamp-2 flex-1 min-w-0">
                          {HERBS[id].name}
                        </span>
                        <span className="text-[11px] font-bold text-[#5d4677] tabular-nums">
                          {herbs[id] || 0}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6d5a47] py-2">
                    Túi nguyên liệu đang trống — hãy ghé 9 vùng hái thuốc để thu thập nhé!
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#e5d8c3]">
                  <button
                    type="button"
                    onClick={() => {
                      setSatchelOpen(false);
                      onOpenGrimoire('herbs');
                    }}
                    className="flex-1 rounded-lg bg-[#5d4677] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Xem Dược Thư ({Object.keys(HERBS).length} loại)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSatchelOpen(false);
                      onOpenBrew();
                    }}
                    className="rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Pha chế
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Compact Utilities Popover */}
          <AnimatePresence>
            {moreMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-1.5 shadow-2xl text-[#2c221a] z-50 space-y-0.5"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onOpenCounter();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Quầy Trưng Bày Thuốc</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onOpenGrimoire('upgrades');
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Store className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Nâng Cấp Tiệm</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onOpenGrimoire('forecast');
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Dự Báo Thảo Mộc</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onToggleResting();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  {isResting ? (
                    <Store className="w-4 h-4 text-[#7c5c3c]" />
                  ) : (
                    <BedDouble className="w-4 h-4 text-[#7c5c3c]" />
                  )}
                  <span>{isResting ? 'Mở Cửa Tiệm' : 'Đóng Tiệm & Nghỉ Ngơi'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onRestMorning();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Sunrise className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Nghỉ Sang Ngày Mới</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onTogglePanoramic();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <EyeOff className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Ẩn Giao Diện (Toàn cảnh)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleMute();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-[#7c5c3c]" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-[#7c5c3c]" />
                  )}
                  <span>{muted ? 'Bật Âm Thanh' : 'Tắt Âm Thanh'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onToggleMusic();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Music className={`w-4 h-4 ${musicOn ? 'text-[#5d4677]' : 'text-[#7c5c3c] opacity-60'}`} />
                  <span>{musicOn ? 'Tắt Nhạc Nền' : 'Bật Nhạc Nền'}</span>
                </button>
                <div className="my-1 border-t border-[#e5d8c3]" />
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onExportSave();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Xuất Bản Lưu</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    importInputRef.current?.click();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Nhập Bản Lưu</span>
                </button>
                <div className="my-1 border-t border-[#e5d8c3]" />
                <button
                  type="button"
                  onClick={() => {
                    setMoreMenuOpen(false);
                    onPause();
                  }}
                  className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
                >
                  <Pause className="w-4 h-4 text-[#7c5c3c]" />
                  <span>Tạm Dừng (Esc)</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onImportSave(file);
        }}
      />
    </header>
  );
};
