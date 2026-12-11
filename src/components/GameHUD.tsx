import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Backpack,
  BookOpen,
  ChevronDown,
  Coins,
  Compass,
  Eye,
  EyeOff,
  FlaskConical,
  Moon,
  Pause,
  Star,
  Store,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  HERBS,
  HerbId,
  PotionItem,
  SceneId,
  TimePhase,
} from '../types/game';
import { HerbIconSVG } from './PotionSVG';

interface GameHUDProps {
  day: number;
  timePhase: TimePhase;
  scene: SceneId;
  sceneLabel: string;
  gold: number;
  reputation: number;
  herbs: Record<HerbId, number>;
  potions: PotionItem[];
  emptyVials: number;
  labelPaper: number;
  muted: boolean;
  toast: string | null;
  isPanoramic: boolean;
  isDecoratingShop: boolean;
  onSelectScene: (scene: SceneId) => void;
  onTogglePanoramic: () => void;
  onOpenBrew: () => void;
  onOpenGrimoire: (tab: 'recipes' | 'herbs' | 'upgrades' | 'forecast') => void;
  onRestMorning: () => void;
  onCycleTimePhase: () => void;
  onToggleMute: () => void;
  onPause: () => void;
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
  scene,
  sceneLabel,
  gold,
  reputation,
  herbs,
  potions,
  emptyVials,
  labelPaper,
  muted,
  toast,
  isPanoramic,
  isDecoratingShop,
  onSelectScene,
  onTogglePanoramic,
  onOpenBrew,
  onOpenGrimoire,
  onRestMorning,
  onCycleTimePhase,
  onToggleMute,
  onPause,
}) => {
  const [satchelOpen, setSatchelOpen] = useState(false);
  const [mapMenuOpen, setMapMenuOpen] = useState(false);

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

  const isGathering = scene !== 'shop' && scene !== 'plaza';
  const activeGatherMeta = isGathering ? GATHERING_SCENES_META[scene as GatheringSceneId] : null;

  if (isPanoramic) {
    return (
      <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3">
        <div className="flex items-start justify-end">
          <button
            type="button"
            onClick={onTogglePanoramic}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/92 px-3 py-1.5 text-xs font-semibold text-[#2c221a] shadow-lg hover:bg-[#e9dec9] transition-all duration-200 cursor-pointer whitespace-nowrap"
            title="Hiện lại giao diện (H)"
          >
            <Eye className="w-4 h-4 text-[#2d5a3d]" />
            <span>Hiện giao diện</span>
          </button>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mb-2 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/95 px-4 py-2 text-xs sm:text-sm font-medium text-[#fbf6ec] shadow-lg"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
        <div />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 pointer-events-none flex flex-col items-stretch p-2 sm:p-2.5">
      {/* Unified Compact Single Top Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Compact Day, Gold, Reputation */}
        <div
          className="pointer-events-auto flex items-center gap-2 sm:gap-2.5 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 px-2.5 py-1.5 shadow-md text-[#2c221a] text-xs font-semibold"
          title={sceneLabel}
        >
          <button
            type="button"
            onClick={onCycleTimePhase}
            className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[#2d5a3d] hover:bg-[#e9dec9] transition-colors cursor-pointer whitespace-nowrap"
            title="Nhấn để đổi thời gian trong ngày (Sáng · Chiều · Hoàng hôn · Đêm)"
          >
            <PhaseIcon className="w-3.5 h-3.5" />
            <span className="tabular-nums">N.{day}</span>
            <span className="text-[#7c6955] font-normal hidden sm:inline">
              · {PHASE_LABELS[timePhase]}
            </span>
          </button>
          <span className="text-[#c8b393]">|</span>
          <span className="inline-flex items-center gap-1 text-[#b45309] tabular-nums whitespace-nowrap">
            <Coins className="w-3.5 h-3.5" />
            {gold}
          </span>
          <span className="text-[#c8b393] hidden sm:inline">|</span>
          <span className="hidden sm:inline-flex items-center gap-0.5 text-[#6d5a47] tabular-nums whitespace-nowrap">
            <Star className="w-3.5 h-3.5 text-[#d97706] fill-[#d97706]" />
            {reputation}
          </span>
        </div>

        {/* Center: Compact Scene Switcher (Tiệm · Làng · 8 Khu Thu Thập Dropdown) */}
        <nav
          aria-label="Chọn địa điểm"
          className="relative pointer-events-auto order-3 sm:order-2 mx-auto sm:mx-0 inline-flex items-center gap-1 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 p-1 shadow-md"
        >
          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              onSelectScene('shop');
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              scene === 'shop'
                ? 'bg-[#2d5a3d] text-white shadow-sm'
                : 'text-[#47382b] hover:bg-[#e9dec9]'
            }`}
            title="Tiệm Thuốc — Pha chế, trang trí & đón khách"
          >
            Tiệm
          </button>

          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              onSelectScene('plaza');
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              scene === 'plaza'
                ? 'bg-[#2d5a3d] text-white shadow-sm'
                : 'text-[#47382b] hover:bg-[#e9dec9]'
            }`}
            title="Quảng Trường Làng — Trò chuyện & mua nguyên liệu ở sạp dân làng"
          >
            Làng
          </button>

          <button
            type="button"
            onClick={() => {
              setSatchelOpen(false);
              setMapMenuOpen((o) => !o);
            }}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
              isGathering || mapMenuOpen
                ? 'bg-[#2d5a3d] text-white shadow-sm'
                : 'text-[#47382b] hover:bg-[#e9dec9]'
            }`}
            title="Mở bản đồ 8 khu vực thu thập nguyên liệu"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{activeGatherMeta ? activeGatherMeta.shortLabel : 'Bản Đồ (8 khu)'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                mapMenuOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* Animated 8-Map Selector Popover */}
          <AnimatePresence>
            {mapMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-[320px] sm:w-[440px] rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/98 p-3 shadow-2xl text-[#2c221a] z-40"
              >
                <div className="flex items-center justify-between border-b border-[#e5d8c3] pb-2 mb-2.5">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-[#2d5a3d]" />
                    Bản Đồ 8 Khu Thu Thập Nguyên Liệu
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
                        className={`flex items-start gap-2 rounded-xl border p-2 text-left transition-all duration-200 cursor-pointer ${
                          active
                            ? 'border-[#2d5a3d] bg-[#edf7f0] ring-1 ring-[#2d5a3d]'
                            : 'border-[#dfd1ba] bg-white hover:border-[#7c5c3c] hover:bg-[#f7f0e2]'
                        }`}
                      >
                        <span
                          className="mt-1 w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                          style={{ backgroundColor: m.accentColor }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#2c221a] truncate">{m.name}</div>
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

        {/* Right: Compact Action Toolbar + Expandable Satchel */}
        <div className="relative pointer-events-auto order-2 sm:order-3 flex items-center gap-1 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 p-1 shadow-md">
          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              setSatchelOpen((o) => !o);
            }}
            className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              satchelOpen ? 'bg-[#2d5a3d] text-white' : 'text-[#2c221a] hover:bg-[#e9dec9]'
            }`}
            title="Xem nhanh túi nguyên liệu & số lọ thuốc"
          >
            <Backpack className={`w-3.5 h-3.5 ${satchelOpen ? 'text-white' : 'text-[#2d5a3d]'}`} />
            <span className="tabular-nums">{potions.length}</span>
            <span className="hidden lg:inline">Lọ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMapMenuOpen(false);
              onOpenBrew();
            }}
            disabled={isDecoratingShop}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#2c221a] hover:bg-[#e9dec9] disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            title="Pha chế thuốc (B)"
          >
            <FlaskConical className="w-3.5 h-3.5 text-[#2d5a3d]" />
            <span className="hidden md:inline">Pha Chế</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSatchelOpen(false);
              setMapMenuOpen(false);
              onOpenGrimoire('recipes');
            }}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#2c221a] hover:bg-[#e9dec9] transition-colors whitespace-nowrap cursor-pointer"
            title="Sổ Tay Phù Thủy (G)"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#6d5a47]" />
            <span className="hidden md:inline">Sổ Tay</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSatchelOpen(false);
              setMapMenuOpen(false);
              onOpenGrimoire('upgrades');
            }}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#2c221a] hover:bg-[#e9dec9] transition-colors whitespace-nowrap cursor-pointer"
            title="Nâng cấp tiệm"
          >
            <Store className="w-3.5 h-3.5 text-[#b45309]" />
            <span className="hidden lg:inline">Tiệm</span>
          </button>

          <button
            type="button"
            onClick={onRestMorning}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#2c221a] hover:bg-[#e9dec9] transition-colors whitespace-nowrap cursor-pointer"
            title="Nghỉ ngơi sang ngày mới (làm mới nguyên liệu & khách hàng)"
          >
            <Sunrise className="w-3.5 h-3.5 text-[#d97706]" />
            <span className="hidden xl:inline">Ngày Mới</span>
          </button>

          <button
            type="button"
            onClick={onTogglePanoramic}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#47382b] hover:bg-[#e9dec9] transition-colors whitespace-nowrap cursor-pointer"
            title="Thu gọn toàn bộ giao diện để ngắm toàn cảnh (H)"
            aria-label="Toàn cảnh"
          >
            <EyeOff className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Toàn cảnh</span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e9dec9] transition-colors cursor-pointer"
            title={muted ? 'Bật nhạc nền' : 'Tắt âm thanh'}
            aria-label="Âm thanh"
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onPause}
            className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e9dec9] transition-colors cursor-pointer"
            title="Tạm dừng (Esc)"
            aria-label="Tạm dừng"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>

          {/* Compact Expandable Satchel Popover */}
          <AnimatePresence>
            {satchelOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/97 p-3 shadow-2xl text-[#2c221a] z-40"
              >
                <div className="flex items-center justify-between border-b border-[#e5d8c3] pb-2 mb-2">
                  <span className="text-xs font-bold">
                    Túi Đồ Nhanh ({totalIngredientCount} nguyên liệu · {potions.length} lọ)
                  </span>
                  <button
                    type="button"
                    onClick={() => setSatchelOpen(false)}
                    className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-1.5 mb-2 text-[11px] font-semibold">
                  <div className="rounded-lg border border-[#bae6fd] bg-[#f0f9ff] px-2 py-1 text-[#0369a1] tabular-nums flex items-center justify-between">
                    <span>Lọ rỗng</span>
                    <span>{emptyVials}</span>
                  </div>
                  <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-2 py-1 text-[#92400e] tabular-nums flex items-center justify-between">
                    <span>Giấy nhãn</span>
                    <span>{labelPaper}</span>
                  </div>
                </div>
                {topHeldHerbs.length > 0 ? (
                  <div className="grid grid-cols-2 gap-1.5">
                    {topHeldHerbs.map((id) => (
                      <div
                        key={id}
                        className="flex items-center gap-1.5 rounded-lg border border-[#dfd1ba] bg-white px-2 py-1"
                      >
                        <HerbIconSVG herbId={id} size={22} />
                        <span className="text-[11px] font-medium truncate flex-1">
                          {HERBS[id].name}
                        </span>
                        <span className="text-[11px] font-bold text-[#2d5a3d] tabular-nums">
                          {herbs[id] || 0}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#6d5a47] py-2">
                    Túi nguyên liệu đang trống — hãy chọn một trong 8 bản đồ thu thập để đi hái nhé!
                  </p>
                )}
                <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-[#e5d8c3]">
                  <button
                    type="button"
                    onClick={() => {
                      setSatchelOpen(false);
                      onOpenGrimoire('herbs');
                    }}
                    className="flex-1 rounded-lg bg-[#2d5a3d] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Xem đủ {Object.keys(HERBS).length} nguyên liệu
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
        </div>
      </div>

      {/* Smooth Animated Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/95 px-4 py-1.5 text-xs sm:text-sm font-medium text-[#fbf6ec] shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
