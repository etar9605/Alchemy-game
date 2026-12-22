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
  Home,
  Moon,
  Music,
  MoreHorizontal,
  Move,
  Pause,
  ShoppingBag,
  SkipForward,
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
  ShopRoomId,
  TimePhase,
} from '../types/game';
import { HerbIconSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';
import { goToEtarbox, insideEtarbox } from '../game/etarbox';

// Places reachable from the top bar; add a new room or village map by adding a row here.
const SHOP_PLACES: { id: ShopRoomId; label: string; title: string }[] = [
  { id: 'shop', label: 'Tiệm Thuốc', title: 'Tiệm Thuốc — Pha chế, bài trí & đón khách (07:00 – 19:00)' },
  { id: 'tea_room', label: 'Phòng Trà', title: 'Phòng Trà — Góc lò sưởi tiếp khách' },
  { id: 'bedroom', label: 'Phòng Ngủ', title: 'Phòng Ngủ — Nơi nghỉ ngơi của chủ tiệm' },
];
const VILLAGE_PLACES: { id: SceneId; label: string; title: string }[] = [
  { id: 'plaza', label: 'Quảng Trường', title: 'Quảng Trường Làng — Gặp dân làng & sạp hàng' },
  { id: 'guild', label: 'Hội Mạo Hiểm', title: 'Hội Mạo Hiểm Giả — Gặp lễ tân Thảo Chi, gửi & hỏi thăm ủy thác' },
];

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
  shopRoom?: ShopRoomId;
  onSelectShopRoom?: (room: ShopRoomId) => void;
  onSelectScene: (scene: SceneId) => void;
  onTogglePanoramic: () => void;
  onToggleNpcDirectory: () => void;
  onToggleDecorateShop: () => void;
  onOpenBrew: () => void;
  onOpenCounter: () => void;
  onOpenGrimoire: (tab: 'recipes' | 'herbs' | 'upgrades' | 'forecast') => void;
  onRestMorning: () => void;
  onCycleTimePhase: () => void;
  /** What the clock menu's skip button will do right now. */
  skipTimeLabel: string;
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
  shopRoom = 'shop',
  onSelectShopRoom,
  onSelectScene,
  onTogglePanoramic,
  onToggleNpcDirectory,
  onToggleDecorateShop,
  onOpenBrew,
  onOpenCounter,
  onOpenGrimoire,
  onRestMorning,
  onCycleTimePhase,
  skipTimeLabel,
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
  const [placeMenu, setPlaceMenu] = useState<'shop' | 'village' | 'clock' | null>(null);
  const [trackInfo, setTrackInfo] = useState(() => soundEngine.getTrackInfo());
  const headerRef = useRef<HTMLElement | null>(null);

  // Close the map / satchel / more popovers when the player clicks anywhere outside the HUD
  useEffect(() => {
    if (!satchelOpen && !mapMenuOpen && !moreMenuOpen && !placeMenu) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSatchelOpen(false);
        setMapMenuOpen(false);
        setMoreMenuOpen(false);
        setPlaceMenu(null);
      }
    };
    // Escape closes the open menu; stopped here so App does not also pause the game.
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'Escape') return;
      e.stopPropagation();
      closePopovers();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [satchelOpen, mapMenuOpen, moreMenuOpen, placeMenu]);

  // The bar wraps to several rows on phones: publish its height so notices and menus sit below it.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      document.documentElement.style.setProperty('--hud-h', `${el.offsetHeight}px`);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPanoramic]);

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
    setPlaceMenu(null);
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
    <header
      ref={headerRef}
      className="shrink-0 relative z-30 w-full border-b border-[#cbb99b] bg-[#fbf6ec] text-[#2c221a] shadow-[0_2px_10px_rgba(60,40,20,0.12)] px-1.5 sm:px-2.5 py-1.5"
    >
      <div className="w-full flex flex-wrap md:flex-nowrap items-center gap-1.5">
        {/* Group 1: Time / Day / Open-Night Status */}
        <div className="relative shrink-0 inline-flex">
        <div
          className={`shrink-0 inline-flex items-stretch h-8 pointer-coarse:h-11 rounded-[10px] overflow-hidden ${
            hasNightEmergency
              ? 'bg-[#fee2e2] text-[#991b1b]'
              : isShopOpenNow
                ? 'bg-[#f4e8d2] text-[#2c221a]'
                : 'bg-[#e6dcf3] text-[#33214a]'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              const next = placeMenu === 'clock' ? null : 'clock';
              closePopovers();
              setPlaceMenu(next);
            }}
            aria-haspopup="menu"
            aria-expanded={placeMenu === 'clock'}
            className={`inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              hasNightEmergency
                ? 'hover:bg-[#fecaca]'
                : isShopOpenNow
                  ? 'hover:bg-[#e8d6b6]'
                  : 'hover:bg-[#d8c8ec]'
            }`}
            title={`${sceneLabel} · Giờ mở cửa tiệm: 07:00 – 19:00 (19:00 – 07:00 là giờ nghỉ đêm). Nhấn để xem giờ và tua nhanh.`}
          >
            <PhaseIcon
              className={`w-3.5 h-3.5 shrink-0 ${
                hasNightEmergency
                  ? 'text-[#b91c1c]'
                  : isShopOpenNow
                    ? 'text-[#7c5c3c]'
                    : 'text-[#5d4677]'
              }`}
            />
            <span className="tabular-nums">N.{day}</span>
            <span className="tabular-nums font-bold">· {clockText}</span>
            <span className="text-[#6d5a47] font-medium hidden 2xl:inline">
              ({PHASE_LABELS[timePhase]})
            </span>
            <span
              className={`hidden xl:inline-block rounded px-1.5 py-0.5 text-[11px] font-bold tracking-tight ${
                hasNightEmergency
                  ? 'bg-[#dc2626] text-white'
                  : isShopOpenNow
                    ? 'bg-[#dff0e5] text-[#166534]'
                    : 'bg-[#d5c5ea] text-[#3a2654]'
              }`}
            >
              {hasNightEmergency ? 'Khẩn cấp!' : isShopOpenNow ? 'Mở cửa' : 'Nghỉ đêm'}
            </span>
          </button>
        </div>

        {placeMenu === 'clock' && (
          <div className="absolute left-0 top-full mt-1.5 w-60 rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-3 shadow-2xl z-50 text-xs text-[#2c221a]">
            <div className="font-bold tabular-nums">
              Ngày {day} · {clockText} ({PHASE_LABELS[timePhase]})
            </div>
            <p className="mt-1 text-[#6d5a47] leading-relaxed">Tiệm mở cửa 07:00 – 19:00.</p>
            <button
              type="button"
              onClick={() => {
                closePopovers();
                onCycleTimePhase();
              }}
              className="mt-2.5 w-full rounded-lg bg-[#5d4677] px-3 py-2 pointer-coarse:py-3 font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
            >
              {skipTimeLabel}
            </button>
          </div>
        )}
        </div>

        {/* Group 2: Treasury (Gold | Reputation) */}
        <div className="shrink-0 inline-flex items-stretch h-8 pointer-coarse:h-11 gap-0.5">
          <span
            className="inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] font-semibold text-[#2c221a] tabular-nums whitespace-nowrap"
            title="Vàng hiện có"
          >
            <Coins className="w-3.5 h-3.5 shrink-0 text-[#b45309]" />
            {gold}
          </span>
          <span
            className="inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] font-semibold text-[#2c221a] tabular-nums whitespace-nowrap"
            title="Uy tín tiệm thuốc"
          >
            <Star className="w-3.5 h-3.5 text-[#b45309] fill-[#b45309] shrink-0" />
            {reputation}
          </span>
        </div>

        {/* Group 3: Maps / Locations (flush 1px dividers, darker shade for active location) */}
        <div className="flex-auto min-w-0 inline-flex items-stretch h-8 pointer-coarse:h-11 gap-0.5">
          {(
            [
              {
                id: 'shop',
                label: 'Tiệm Thuốc',
                current: scene === 'shop' ? SHOP_PLACES.find((p) => p.id === shopRoom)?.label : undefined,
                alert: hasNightEmergency && scene !== 'shop' ? 'bg-[#dc2626] animate-pulse' : null,
                places: SHOP_PLACES.map((p) => ({
                  ...p,
                  active: scene === 'shop' && shopRoom === p.id,
                  go: () => (onSelectShopRoom ? onSelectShopRoom(p.id) : onSelectScene('shop')),
                })),
              },
              {
                id: 'village',
                label: 'Làng Sương',
                current: VILLAGE_PLACES.find((p) => p.id === scene)?.label,
                alert: null,
                places: VILLAGE_PLACES.map((p) => ({
                  ...p,
                  active: scene === p.id,
                  go: () => onSelectScene(p.id),
                })),
              },
            ] as const
          ).map((group) => {
            const isOpen = placeMenu === group.id;
            const isHere = group.places.some((p) => p.active);
            return (
              <div key={group.id} className="relative flex-1 min-w-0 flex">
                <button
                  type="button"
                  onClick={() => {
                    setSatchelOpen(false);
                    setMapMenuOpen(false);
                    setMoreMenuOpen(false);
                    setPlaceMenu((cur) => (cur === group.id ? null : group.id));
                  }}
                  aria-haspopup="menu"
                  aria-expanded={isOpen}
                  className={`flex-1 min-w-0 rounded-[10px] relative inline-flex items-center justify-center gap-1 px-[clamp(6px,0.7vw,10px)] text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
                    isHere || isOpen
                      ? 'bg-[#c7aa7b] text-[#1f140b] font-bold hover:bg-[#be9f6d]'
                      : 'bg-transparent text-[#5a4532] font-semibold hover:bg-[#e3cfa9] hover:text-[#2c221a]'
                  }`}
                  title={`${group.label} — chọn khu vực`}
                >
                  <span className="truncate">{group.current ?? group.label}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                  {group.alert && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-1 right-1 w-2 h-2 rounded-full ring-2 ring-[#efe1c8] ${group.alert}`}
                    />
                  )}
                </button>
                {isOpen && (
                  <div
                    role="menu"
                    className="absolute left-0 top-full mt-1.5 min-w-full w-max rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-1 shadow-2xl z-50 flex flex-col gap-0.5"
                  >
                    {group.places.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          closePopovers();
                          p.go();
                        }}
                        className={`text-left rounded-[5px] px-3 py-1.5 pointer-coarse:py-3 text-xs cursor-pointer whitespace-nowrap transition-colors ${
                          p.active
                            ? 'bg-[#c7aa7b] text-[#1f140b] font-bold'
                            : 'text-[#5a4532] font-semibold hover:bg-[#e3cfa9] hover:text-[#2c221a]'
                        }`}
                        title={p.title}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setSatchelOpen(false);
              setMoreMenuOpen(false);
              setPlaceMenu(null);
              setMapMenuOpen((o) => !o);
            }}
            aria-expanded={mapMenuOpen}
            className={`flex-1 min-w-0 rounded-[10px] inline-flex items-center justify-center gap-1 px-[clamp(6px,0.7vw,10px)] text-[12px] transition-colors cursor-pointer whitespace-nowrap ${
              isGathering || mapMenuOpen
                ? 'bg-[#c7aa7b] text-[#1f140b] font-bold hover:bg-[#be9f6d]'
                : 'bg-transparent text-[#5a4532] font-semibold hover:bg-[#e3cfa9] hover:text-[#2c221a]'
            }`}
            title="Mở bản đồ vùng thu thập"
          >
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate max-w-[96px] xl:max-w-[120px]">
              {activeGatherMeta ? activeGatherMeta.shortLabel : 'Vùng Thu Thập'}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
                mapMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Group 4: Shop & Alchemy Tools */}
        <div className="flex-auto min-w-0 inline-flex items-stretch h-8 pointer-coarse:h-11 gap-0.5">
          <button
            type="button"
            onClick={() => {
              closePopovers();
              onToggleNpcDirectory();
            }}
            className={`flex-auto min-w-0 rounded-[10px] inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] transition-colors whitespace-nowrap cursor-pointer ${
              isNpcDirectoryOpen
                ? 'bg-[#c5b2db] text-[#241635] font-bold hover:bg-[#b9a2d3]'
                : 'bg-transparent text-[#463459] font-semibold hover:bg-[#ddd1ea] hover:text-[#241635]'
            }`}
            title={`Danh sách Dân Làng, Sạp Hàng & Đơn Thuốc (${activeOrderCount} đơn đang chờ)`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline truncate">Dân Làng</span>
            <span className="tabular-nums opacity-85">({totalNpcCount})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onOpenGrimoire('recipes');
            }}
            className="flex-auto min-w-0 rounded-[10px] inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] font-semibold bg-transparent text-[#463459] hover:bg-[#ddd1ea] hover:text-[#241635] transition-colors whitespace-nowrap cursor-pointer"
            title="Dược Thư — Công thức, cẩm nang kiếm nguyên liệu & dự báo (G)"
          >
            <BookOpen className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline truncate">Dược Thư</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onOpenBrew();
            }}
            disabled={isDecoratingShop}
            className="flex-auto min-w-0 rounded-[10px] inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] font-semibold bg-transparent text-[#463459] hover:bg-[#ddd1ea] hover:text-[#241635] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
            title="Mở Vạc Pha Chế (B)"
          >
            <FlaskConical className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Pha Chế</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onToggleDecorateShop();
            }}
            className={`flex-auto min-w-0 rounded-[10px] inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] transition-colors whitespace-nowrap cursor-pointer ${
              isDecoratingShop
                ? 'bg-[#b69cd2] text-[#1f1130] font-bold hover:bg-[#aa8cc9]'
                : 'bg-transparent text-[#463459] font-semibold hover:bg-[#ddd1ea] hover:text-[#241635]'
            }`}
            title="Sắp xếp & trang trí đồ đạc trong Tiệm Thuốc"
          >
            <Move className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline truncate">{isDecoratingShop ? 'Xong' : 'Sắp Xếp'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              closePopovers();
              onOpenCounter();
            }}
            className="flex-auto min-w-0 rounded-[10px] inline-flex items-center justify-center gap-1 px-[clamp(6px,0.65vw,10px)] text-[12px] font-semibold bg-transparent text-[#463459] hover:bg-[#ddd1ea] hover:text-[#241635] transition-colors whitespace-nowrap cursor-pointer"
            title="Quầy Trưng Bày Thuốc"
          >
            <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xl:inline truncate">Quầy Thuốc</span>
          </button>
        </div>

        {/* Group 5: Audio & More Utilities */}
        <div className="shrink-0 inline-flex items-stretch h-8 pointer-coarse:h-11 gap-0.5">
          <button
            type="button"
            onClick={onToggleMusic}
            className={`w-8 pointer-coarse:w-10 inline-flex rounded-[10px] items-center justify-center transition-colors cursor-pointer ${
              musicOn && !muted
                ? 'bg-[#ccb58f] text-[#261a0e] hover:bg-[#c2a87e]'
                : 'bg-transparent text-[#6b5744] hover:bg-[#e1d1b5]'
            }`}
            title={musicOn ? 'Đang phát nhạc nền (Nhấn để tắt)' : 'Bật nhạc nền game'}
            aria-label={musicOn ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          >
            <Music className={`w-3.5 h-3.5 ${musicOn && !muted ? '' : 'opacity-60'}`} />
          </button>

          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              setSatchelOpen(false);
              setPlaceMenu(null);
              setTrackInfo(soundEngine.getTrackInfo());
              setMoreMenuOpen((o) => !o);
            }}
            aria-expanded={moreMenuOpen}
            className={`w-8 pointer-coarse:w-10 inline-flex rounded-[10px] items-center justify-center transition-colors cursor-pointer ${
              moreMenuOpen
                ? 'bg-[#ccb58f] text-[#261a0e] hover:bg-[#c2a87e]'
                : 'bg-transparent text-[#5c4938] hover:bg-[#e1d1b5]'
            }`}
            title="Tiện ích (Túi đồ, Ngày mới, Toàn cảnh, Âm thanh, Bản lưu, Tạm dừng)"
            aria-label="Tiện ích khác"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 9-Map Selector Popover (anchored cleanly to header) */}
      <AnimatePresence>
        {mapMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 w-[310px] sm:w-[430px] max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-var(--hud-h,3rem)-1rem)] overflow-y-auto rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-3 shadow-2xl text-[#2c221a] z-50"
          >
            <div className="flex items-center justify-between border-b border-[#e5d8c3] pb-2 mb-2.5">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#5d4677]" />
                Vùng Thu Thập Nguyên Liệu
              </span>
              <button
                type="button"
                onClick={() => setMapMenuOpen(false)}
                className="text-[12px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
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
                      <div className="text-[11px] text-[#6d5a47] leading-snug line-clamp-2">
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

      {/* Compact Satchel Popover */}
      <AnimatePresence>
        {satchelOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-2 sm:right-3 top-full mt-1.5 w-72 sm:w-80 max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-var(--hud-h,3rem)-1rem)] overflow-y-auto rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-3.5 shadow-2xl text-[#2c221a] z-50"
          >
            <div className="flex items-center justify-between border-b border-[#e5d8c3] pb-2 mb-2.5">
              <span className="text-xs font-bold tabular-nums">
                Túi Đồ · {totalIngredientCount} NL · {potions.length} lọ thuốc
              </span>
              <button
                type="button"
                onClick={() => setSatchelOpen(false)}
                className="text-[12px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
              >
                Đóng
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mb-2.5 text-[12px] font-semibold">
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
                    <span className="text-[12px] font-medium leading-tight line-clamp-2 flex-1 min-w-0">
                      {HERBS[id].name}
                    </span>
                    <span className="text-[12px] font-bold text-[#5d4677] tabular-nums">
                      {herbs[id] || 0}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6d5a47] py-2">
                Túi nguyên liệu trống.
              </p>
            )}
            <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#e5d8c3]">
              <button
                type="button"
                onClick={() => {
                  setSatchelOpen(false);
                  onOpenGrimoire('herbs');
                }}
                className="flex-1 rounded-lg bg-[#5d4677] px-2.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
              >
                Xem Dược Thư ({Object.keys(HERBS).length} loại)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSatchelOpen(false);
                  onOpenBrew();
                }}
                className="rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1.5 text-[12px] font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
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
            className="absolute right-2 sm:right-3 top-full mt-1.5 w-56 max-w-[calc(100vw-1rem)] max-h-[calc(100dvh-var(--hud-h,3rem)-1rem)] overflow-y-auto rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 p-1.5 shadow-2xl text-[#2c221a] z-50 space-y-0.5"
          >
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen(false);
                setSatchelOpen(true);
              }}
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
            >
              <Backpack className="w-4 h-4 text-[#7c5c3c]" />
              <span>Túi Đồ ({potions.length} lọ)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen(false);
                onToggleResting();
              }}
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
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
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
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
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
            >
              <EyeOff className="w-4 h-4 text-[#7c5c3c]" />
              <span>Ẩn Giao Diện (Toàn cảnh)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onToggleMute();
              }}
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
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
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
            >
              <Music
                className={`w-4 h-4 ${musicOn ? 'text-[#5d4677]' : 'text-[#7c5c3c] opacity-60'}`}
              />
              <span>{musicOn ? 'Tắt Nhạc Nền' : 'Bật Nhạc Nền'}</span>
            </button>
            {musicOn && trackInfo.total > 1 && (
              <button
                type="button"
                onClick={() => {
                  setTrackInfo(soundEngine.nextTrack());
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4 text-[#7c5c3c]" />
                <span>
                  Đổi Bài Nhạc ({trackInfo.current}/{trackInfo.total})
                </span>
              </button>
            )}
            <div className="my-1 border-t border-[#e5d8c3]" />
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen(false);
                onExportSave();
              }}
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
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
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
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
              className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
            >
              <Pause className="w-4 h-4 text-[#7c5c3c]" />
              <span>
                Tạm Dừng<span className="pointer-coarse:hidden"> (Esc)</span>
              </span>
            </button>
            {insideEtarbox && (
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  goToEtarbox();
                }}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 pointer-coarse:py-3 text-[13px] font-semibold text-[#2c221a] hover:bg-[#efe4d0] transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4 text-[#7c5c3c]" />
                <span>Về Etarbox</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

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
