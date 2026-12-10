import React, { useState } from 'react';
import {
  Backpack,
  BookOpen,
  Coins,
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
import { HERBS, HerbId, PotionItem, SceneId, TimePhase } from '../types/game';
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
  muted: boolean;
  toast: string | null;
  isPanoramic: boolean;
  isDecoratingShop: boolean;
  onSelectScene: (scene: SceneId) => void;
  onTogglePanoramic: () => void;
  onOpenBrew: () => void;
  onOpenGrimoire: (tab: 'recipes' | 'herbs' | 'upgrades') => void;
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

const SCENE_TABS: { id: SceneId; label: string; subtitle: string }[] = [
  { id: 'shop', label: 'Tiệm', subtitle: 'Tiệm Thuốc — Pha chế, trang trí & đón khách' },
  { id: 'forest', label: 'Rừng', subtitle: 'Rừng Sương Mù — Hái thảo mộc & nguyên liệu' },
  { id: 'brook', label: 'Suối', subtitle: 'Suối Ngọc — Khoáng chất & sinh vật suối' },
  { id: 'plaza', label: 'Làng', subtitle: 'Quảng Trường — Trò chuyện cùng dân làng' },
];

export const GameHUD: React.FC<GameHUDProps> = ({
  day,
  timePhase,
  scene,
  sceneLabel,
  gold,
  reputation,
  herbs,
  potions,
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

  if (isPanoramic) {
    return (
      <div className="fixed inset-0 z-30 pointer-events-none flex flex-col justify-between p-2.5 sm:p-3">
        <div className="flex items-start justify-end">
          <button
            type="button"
            onClick={onTogglePanoramic}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/92 px-3 py-1.5 text-xs font-semibold text-[#2c221a] shadow-lg hover:bg-[#e9dec9] transition-colors cursor-pointer whitespace-nowrap"
            title="Hiện lại giao diện (H)"
          >
            <Eye className="w-4 h-4 text-[#2d5a3d]" />
            <span>Hiện giao diện</span>
          </button>
        </div>

        {toast && (
          <div className="mx-auto mb-2 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/95 px-4 py-2 text-xs sm:text-sm font-medium text-[#fbf6ec] shadow-lg">
            {toast}
          </div>
        )}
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

        {/* Center: Inline Scene Switcher */}
        <nav
          aria-label="Chọn địa điểm"
          className="pointer-events-auto order-3 sm:order-2 mx-auto sm:mx-0 inline-flex items-center gap-1 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 p-1 shadow-md"
        >
          {SCENE_TABS.map((tab) => {
            const active = scene === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectScene(tab.id)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#2d5a3d] text-white shadow-sm'
                    : 'text-[#47382b] hover:bg-[#e9dec9]'
                }`}
                title={tab.subtitle}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Compact Action Toolbar + Expandable Satchel */}
        <div className="relative pointer-events-auto order-2 sm:order-3 flex items-center gap-1 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 p-1 shadow-md">
          <button
            type="button"
            onClick={() => setSatchelOpen((o) => !o)}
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
            onClick={onOpenBrew}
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
          {satchelOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec]/97 p-3 shadow-2xl text-[#2c221a] z-40">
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
                  Túi nguyên liệu đang trống — hãy ra Rừng Sương hoặc Suối Ngọc hái nhé!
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
            </div>
          )}
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="mx-auto mt-2 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/95 px-4 py-1.5 text-xs sm:text-sm font-medium text-[#fbf6ec] shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
};
