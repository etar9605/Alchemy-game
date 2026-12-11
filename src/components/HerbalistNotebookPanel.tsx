import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertTriangle,
  Check,
  ClipboardList,
  Compass,
  Flame,
  FlaskConical,
  ListChecks,
  Plus,
  Search,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GatheringSceneId,
  HERBS,
  HerbId,
  NPCS,
  NpcId,
  POTIONS,
  PotionId,
  PotionItem,
  RECIPE_LIST,
  SceneId,
  getIngredientGuide,
} from '../types/game';
import { ActiveNightEmergency, NIGHT_EMERGENCY_DEFS } from '../game/nightEmergencies';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';

interface HerbalistNotebookPanelProps {
  herbs: Record<HerbId, number>;
  potions: PotionItem[];
  emptyVials: number;
  labelPaper: number;
  dailyShopVisitors: NpcId[];
  departedNpcs: NpcId[];
  npcOrders: Record<NpcId, number | null>;
  activeNightEmergency?: ActiveNightEmergency | null;
  notebookChecks: Record<string, boolean>;
  pinnedRecipes: PotionId[];
  onToggleCheck: (key: string, nextChecked: boolean) => void;
  onTogglePinRecipe: (potionId: PotionId) => void;
  onGoToScene: (scene: SceneId) => void;
  onGoToNpcVendor: (npcId: NpcId) => void;
  onGoToNpcCustomer: (npcId: NpcId, location: 'shop' | 'plaza' | 'guild') => void;
  onGoToNightEmergency?: () => void;
  onOpenBrew?: () => void;
  onClose: () => void;
  /** Shown beside the brewing cauldron instead of floating over the scene. */
  docked?: boolean;
}

interface GroupedIngredient {
  herbId: HerbId;
  needed: number;
}

function groupRecipeIngredients(ingredients: HerbId[]): GroupedIngredient[] {
  const map = new Map<HerbId, number>();
  for (const h of ingredients) {
    map.set(h, (map.get(h) || 0) + 1);
  }
  return Array.from(map.entries()).map(([herbId, needed]) => ({ herbId, needed }));
}

export const HerbalistNotebookPanel: React.FC<HerbalistNotebookPanelProps> = ({
  herbs,
  potions,
  emptyVials,
  labelPaper,
  dailyShopVisitors,
  departedNpcs,
  npcOrders,
  activeNightEmergency = null,
  notebookChecks,
  pinnedRecipes,
  onToggleCheck,
  onTogglePinRecipe,
  onGoToScene,
  onGoToNpcVendor,
  onGoToNpcCustomer,
  onGoToNightEmergency,
  onOpenBrew,
  onClose,
  docked = false,
}) => {
  const [viewMode, setViewMode] = useState<'orders' | 'summary'>('orders');
  const [selectedOrderPotion, setSelectedOrderPotion] = useState<Partial<Record<NpcId, PotionId>>>(
    {},
  );
  const [selectedEmergencyPotion, setSelectedEmergencyPotion] = useState<PotionId | null>(null);
  const [onlyMissing, setOnlyMissing] = useState(false);
  const [showPinPicker, setShowPinPicker] = useState(false);
  const [pinSearch, setPinSearch] = useState('');

  const emergencyEntry = useMemo(() => {
    if (!activeNightEmergency) return null;
    const def = NIGHT_EMERGENCY_DEFS[activeNightEmergency.id];
    if (!def) return null;
    const npc = NPCS[def.npcId];
    const targetPotionId =
      selectedEmergencyPotion && def.acceptedPotions.includes(selectedEmergencyPotion)
        ? selectedEmergencyPotion
        : def.acceptedPotions[0];
    const hasMatchInBag = potions.some((p) => def.acceptedPotions.includes(p.potionId));
    return { emergency: activeNightEmergency, def, npc, targetPotionId, hasMatchInBag };
  }, [activeNightEmergency, potions, selectedEmergencyPotion]);

  const activeOrderEntries = useMemo(() => {
    const allIds = Object.keys(NPCS) as NpcId[];
    const list = allIds
      .filter((id) => npcOrders[id] !== null && !departedNpcs.includes(id))
      .map((id) => {
        const npc = NPCS[id];
        const orderIdx = npcOrders[id]!;
        const order = npc.orders[orderIdx % npc.orders.length];
        const isInShop = dailyShopVisitors.includes(id);
        const targetPotionId =
          selectedOrderPotion[id] && order.acceptedPotions.includes(selectedOrderPotion[id]!)
            ? selectedOrderPotion[id]!
            : order.acceptedPotions[0];
        const hasMatchInBag = potions.some((p) => order.acceptedPotions.includes(p.potionId));
        return {
          npc,
          order,
          isInShop,
          targetPotionId,
          hasMatchInBag,
        };
      });

    // Prioritize shop visitors first, then plaza villagers
    list.sort((a, b) => (a.isInShop === b.isInShop ? 0 : a.isInShop ? -1 : 1));
    return list;
  }, [dailyShopVisitors, departedNpcs, npcOrders, potions, selectedOrderPotion]);

  const aggregatedIngredients = useMemo(() => {
    const totals = new Map<HerbId, { needed: number; sources: string[] }>();

    const addFromPotion = (potionId: PotionId, label: string) => {
      const def = POTIONS[potionId];
      if (!def) return;
      for (const h of def.ingredients) {
        const prev = totals.get(h) || { needed: 0, sources: [] };
        if (!prev.sources.includes(label)) prev.sources.push(label);
        totals.set(h, { needed: prev.needed + 1, sources: prev.sources });
      }
    };

    if (emergencyEntry && !emergencyEntry.hasMatchInBag) {
      addFromPotion(emergencyEntry.targetPotionId, `KHẨN CẤP: ${emergencyEntry.npc.name}`);
    }
    for (const entry of activeOrderEntries) {
      if (!entry.hasMatchInBag) {
        addFromPotion(entry.targetPotionId, entry.npc.name);
      }
    }
    for (const pId of pinnedRecipes) {
      const pDef = POTIONS[pId];
      if (pDef) addFromPotion(pId, pDef.name);
    }

    const rows = Array.from(totals.entries()).map(([herbId, info]) => ({
      herbId,
      needed: info.needed,
      held: herbs[herbId] || 0,
      sources: info.sources,
      guide: getIngredientGuide(herbId),
    }));

    // Sort missing items first, then alphabetically
    rows.sort((a, b) => {
      const aDone = a.held >= a.needed;
      const bDone = b.held >= b.needed;
      if (aDone !== bDone) return aDone ? 1 : -1;
      return HERBS[a.herbId].name.localeCompare(HERBS[b.herbId].name, 'vi');
    });
    return rows;
  }, [activeOrderEntries, emergencyEntry, herbs, pinnedRecipes]);

  const readyCount = aggregatedIngredients.filter((r) => r.held >= r.needed).length;
  const displayedSummaryRows = onlyMissing
    ? aggregatedIngredients.filter((r) => r.held < r.needed)
    : aggregatedIngredients;

  const pinCandidates = useMemo(() => {
    const q = pinSearch.trim().toLowerCase();
    return RECIPE_LIST.filter((r) => {
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.ingredients.some((h) => HERBS[h].name.toLowerCase().includes(q))
      );
    }).slice(0, 18);
  }, [pinSearch]);

  const renderIngredientCheckRow = (
    checkKey: string,
    herbId: HerbId,
    needed: number,
    subtitleNote?: string,
  ) => {
    const herb = HERBS[herbId];
    const held = herbs[herbId] || 0;
    const isEnough = held >= needed;
    const override = notebookChecks[checkKey];
    const isChecked = override !== undefined ? override : isEnough;
    const guide = getIngredientGuide(herbId);
    const vendorNpc = guide.vendorNpcId ? NPCS[guide.vendorNpcId] : null;
    const mapMeta =
      guide.targetScene !== 'plaza' && guide.targetScene !== 'shop'
        ? GATHERING_SCENES_META[guide.targetScene as GatheringSceneId]
        : null;

    return (
      <div
        key={checkKey}
        className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors ${
          isChecked
            ? 'border-[#bde0c7] bg-[#f1faf4]'
            : 'border-[#e4d6c0] bg-white'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            soundEngine.playTalk();
            onToggleCheck(checkKey, !isChecked);
          }}
          aria-pressed={isChecked}
          aria-label={`Đánh dấu ${herb.name}`}
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors cursor-pointer ${
            isChecked
              ? 'border-[#5d4677] bg-[#5d4677] text-white'
              : 'border-[#b9a385] bg-[#fbf6ec] text-transparent hover:border-[#5d4677]'
          }`}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.6]" />
        </button>

        <HerbIconSVG herbId={herbId} size={26} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-semibold truncate ${
                isChecked ? 'text-[#1e462d] line-through decoration-[#5d4677]/45' : 'text-[#2c221a]'
              }`}
            >
              {herb.name}
            </span>
            <span
              className={`text-xs font-bold tabular-nums shrink-0 ${
                isEnough ? 'text-[#15803d]' : held > 0 ? 'text-[#b45309]' : 'text-[#6d5a47]'
              }`}
            >
              {held}/{needed}
            </span>
          </div>
          <div className="text-[10px] text-[#6d5a47] truncate">
            {subtitleNote ? `${subtitleNote} · ` : ''}
            {guide.summaryLocation}
          </div>
        </div>

        {!isEnough && (mapMeta || vendorNpc) && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playTalk();
              if (mapMeta) {
                onGoToScene(mapMeta.id);
              } else if (vendorNpc) {
                onGoToNpcVendor(vendorNpc.id);
              }
            }}
            title={
              mapMeta
                ? `Đi tới ${mapMeta.name} để hái ${herb.name}`
                : `Ghé ${vendorNpc?.name} mua ${herb.name}`
            }
            className="shrink-0 inline-flex items-center gap-1 rounded-md border border-[#d9c8ae] bg-[#f6efe2] px-2 py-1 text-[10px] font-semibold text-[#3f3023] hover:bg-[#e8dcc7] transition-colors cursor-pointer whitespace-nowrap"
          >
            {mapMeta ? (
              <>
                <Compass className="w-3 h-3 text-[#5d4677]" />
                <span>{mapMeta.shortLabel}</span>
              </>
            ) : (
              <>
                <Store className="w-3 h-3 text-[#b45309]" />
                <span>Ghé sạp</span>
              </>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <motion.aside
      {...(docked
        ? {
            // Unfolds like a sheet of paper opening out from the cauldron's side.
            initial: { opacity: 0, rotateY: -78, scaleX: 0.55 },
            animate: { opacity: 1, rotateY: 0, scaleX: 1 },
            exit: { opacity: 0, rotateY: -60, scaleX: 0.7 },
            transition: { duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
            style: { transformOrigin: 'left center', transformPerspective: 1400 },
          }
        : {
            initial: { opacity: 0, x: 24 },
            animate: { opacity: 1, x: 0 },
            exit: { opacity: 0, x: 24 },
            transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
          })}
      aria-label="Sổ tay hái thuốc"
      className={`${
        docked
          ? 'relative h-full w-full'
          : 'absolute top-2.5 right-2.5 sm:right-3.5 bottom-2.5 w-[calc(100vw-1.25rem)] sm:w-[420px] z-35'
      } flex flex-col rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/97 text-[#2c221a] shadow-2xl overflow-hidden pointer-events-auto`}
    >
      {docked && (
        // A soft crease that fades as the page finishes opening.
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0.55 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(90deg, rgba(92,64,38,0.28) 0%, rgba(92,64,38,0) 18%, rgba(255,250,240,0) 48%, rgba(92,64,38,0.16) 50%, rgba(255,250,240,0) 52%)',
          }}
        />
      )}
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-[#5d4677] shrink-0" />
            <h2 className="font-display text-base font-bold truncate">Sổ Tay Hái Thuốc</h2>
          </div>
          <p className="text-[11px] text-[#6d5a47] mt-0.5 tabular-nums">
            {emergencyEntry ? '1 đơn khẩn cấp · ' : ''}
            {activeOrderEntries.length} đơn đang chờ · {readyCount}/{aggregatedIngredients.length} nguyên liệu đã đủ
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
          aria-label="Đóng sổ tay hái thuốc"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5d8c3] bg-[#f7f0e2] px-3 sm:px-4 py-2">
        <div className="inline-flex rounded-lg border border-[#dfd1ba] bg-[#eee3cf] p-0.5 text-[11px] sm:text-xs font-semibold">
          <button
            type="button"
            onClick={() => setViewMode('orders')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'orders'
                ? 'bg-[#5d4677] text-white shadow-sm'
                : 'text-[#5c4938] hover:text-[#2c221a]'
            }`}
          >
            <ClipboardList className="w-3.5 h-3.5" />
            <span>
              Đơn ({(emergencyEntry ? 1 : 0) + activeOrderEntries.length + pinnedRecipes.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('summary')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
              viewMode === 'summary'
                ? 'bg-[#5d4677] text-white shadow-sm'
                : 'text-[#5c4938] hover:text-[#2c221a]'
            }`}
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>Cần hái ({aggregatedIngredients.length})</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setShowPinPicker((v) => !v)}
          className="inline-flex items-center gap-1 rounded-lg border border-[#d6c2a5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#5d4677] hover:bg-[#edf7f0] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ghim thuốc</span>
        </button>
      </div>

      {/* Optional Recipe Pin Picker */}
      {showPinPicker && (
        <div className="border-b border-[#e5d8c3] bg-[#f5eee0] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[#47382b]">
              Ghim thêm công thức vào Sổ Hái Thuốc
            </span>
            <button
              type="button"
              onClick={() => setShowPinPicker(false)}
              className="text-[11px] font-semibold text-[#6d5a47] hover:text-[#2c221a] cursor-pointer"
            >
              Đóng
            </button>
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={pinSearch}
              onChange={(e) => setPinSearch(e.target.value)}
              placeholder="Tìm tên thuốc muốn theo dõi..."
              className="w-full rounded-lg border border-[#d6c2a5] bg-white pl-8 pr-3 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none"
            />
          </div>
          <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
            {pinCandidates.map((r) => {
              const pinned = pinnedRecipes.includes(r.id);
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playTalk();
                    onTogglePinRecipe(r.id);
                  }}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                    pinned
                      ? 'border-[#5d4677] bg-[#edf7f0] text-[#166534] font-semibold'
                      : 'border-[#e4d6c0] bg-white text-[#2c221a] hover:bg-[#f7f0e2]'
                  }`}
                >
                  <span className="truncate">{r.name}</span>
                  <span className="text-[10px] shrink-0">
                    {pinned ? 'Đang ghim ✓' : `${r.ingredients.length} vị · + Ghim`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5">
        {viewMode === 'orders' ? (
          <>
            {!emergencyEntry && activeOrderEntries.length === 0 && pinnedRecipes.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-5 text-center space-y-2">
                <p className="text-xs font-semibold text-[#47382b]">
                  Hôm nay chưa còn đơn đặt thuốc nào đang chờ.
                </p>
                <p className="text-[11px] text-[#6d5a47] leading-relaxed">
                  Bạn có thể nhấn <strong>Ghim thuốc</strong> ở trên để tự theo dõi nguyên liệu cần hái, hoặc qua ngày mới để đón thêm đơn từ dân làng.
                </p>
              </div>
            ) : (
              <>
                {/* Red-Framed Urgent Night Emergency Card pinned at the VERY TOP */}
                {emergencyEntry &&
                  (() => {
                    const { emergency, def, npc, targetPotionId, hasMatchInBag } = emergencyEntry;
                    const targetDef = POTIONS[targetPotionId];
                    const grouped = groupRecipeIngredients(targetDef.ingredients);
                    const allIngredientsReady = grouped.every(
                      (g) => (herbs[g.herbId] || 0) >= g.needed,
                    );
                    return (
                      <div className="rounded-xl border-2 border-[#dc2626] bg-[#fef2f2] p-3 space-y-2.5 shadow-sm">
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#fecaca]">
                          <span className="inline-flex items-center gap-1 rounded bg-[#dc2626] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                            <AlertTriangle className="w-3 h-3" />
                            Đơn Khẩn Cấp Đêm · {emergency.triggeredTimeText}
                          </span>
                          <span className="text-[10px] font-bold text-[#991b1b] tabular-nums">
                            d100: {emergency.d100Roll}
                          </span>
                        </div>

                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={npc.portraitImg || '/assets/sprites/npc_lyra.webp'}
                              alt={npc.name}
                              referrerPolicy="no-referrer"
                              className="npc-cameo w-10 h-10 shrink-0 ring-2 ring-[#fca5a5]"
                              draggable={false}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-[#7f1d1d] truncate">
                                {npc.name}
                              </div>
                              <div className="text-[11px] text-[#991b1b] truncate">
                                {def.urgencyTag}
                              </div>
                            </div>
                          </div>

                          {onGoToNightEmergency && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playTalk();
                                onGoToNightEmergency();
                              }}
                              className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                                hasMatchInBag
                                  ? 'bg-[#166534] text-white hover:bg-[#14532d]'
                                  : 'bg-[#dc2626] text-white hover:bg-[#b91c1c]'
                              }`}
                            >
                              {hasMatchInBag ? 'Giao gấp ngay!' : 'Về tiệm'}
                            </button>
                          )}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-[#7f1d1d]">
                            <span className="font-semibold">Thuốc cấp cứu cần gấp:</span>
                            {hasMatchInBag && (
                              <span className="font-bold text-[#15803d]">Đã có thuốc ✓</span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {def.acceptedPotions.map((pId) => {
                              const pDef = POTIONS[pId];
                              const selected = pId === targetPotionId;
                              const inBag = potions.some((p) => p.potionId === pId);
                              return (
                                <button
                                  key={pId}
                                  type="button"
                                  onClick={() => setSelectedEmergencyPotion(pId)}
                                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                    selected
                                      ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                                      : 'border-[#fca5a5] bg-white text-[#7f1d1d] hover:bg-[#fee2e2]'
                                  }`}
                                >
                                  <span className="truncate max-w-[165px]">{pDef.name}</span>
                                  {inBag && <Check className="w-3 h-3 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-1 border-t border-[#fecaca]">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-[#7f1d1d]">
                              Nguyên liệu cho {targetDef.name}:
                            </span>
                            {allIngredientsReady && !hasMatchInBag && onOpenBrew && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playBubble();
                                  onOpenBrew();
                                }}
                                className="inline-flex items-center gap-1 font-bold text-[#b91c1c] hover:underline cursor-pointer"
                              >
                                <Flame className="w-3 h-3" />
                                Đủ đồ — Pha ngay
                              </button>
                            )}
                          </div>
                          {grouped.map(({ herbId, needed }) =>
                            renderIngredientCheckRow(
                              `emergency:${emergency.id}:${targetPotionId}:${herbId}`,
                              herbId,
                              needed,
                            ),
                          )}
                        </div>
                      </div>
                    );
                  })()}

                {activeOrderEntries.map(({ npc, order, isInShop, targetPotionId, hasMatchInBag }) => {
                  const targetDef = POTIONS[targetPotionId];
                  const grouped = groupRecipeIngredients(targetDef.ingredients);
                  const allIngredientsReady = grouped.every(
                    (g) => (herbs[g.herbId] || 0) >= g.needed,
                  );

                  return (
                    <div
                      key={npc.id}
                      className="rounded-xl border border-[#dfd1ba] bg-[#faf5eb] p-3 space-y-2.5"
                    >
                      {/* Order Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={npc.portraitImg || '/assets/sprites/npc_lyra.webp'}
                            alt={npc.name}
                            referrerPolicy="no-referrer"
                            className="npc-cameo w-10 h-10 shrink-0"
                            draggable={false}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#2c221a] truncate">
                              {npc.name}
                            </div>
                            <div className="text-[11px] text-[#6d5a47] tabular-nums">
                              {isInShop
                                ? 'Khách trong tiệm'
                                : npc.homeScene === 'guild'
                                  ? 'Hội Mạo Hiểm Giả'
                                  : 'Ngoài Quảng Trường'}{' '}
                              · +{order.rewardBonus} Vàng
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playTalk();
                            onGoToNpcCustomer(
                              npc.id,
                              isInShop
                                ? 'shop'
                                : npc.homeScene === 'guild'
                                  ? 'guild'
                                  : 'plaza',
                            );
                          }}
                          className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            hasMatchInBag
                              ? 'bg-[#5d4677] text-white hover:bg-[#4a3761]'
                              : 'border border-[#d6c2a5] bg-white text-[#47382b] hover:bg-[#f3ead8]'
                          }`}
                        >
                          {hasMatchInBag ? 'Giao thuốc ngay' : 'Đến gặp'}
                        </button>
                      </div>

                      {/* Target Potion Selector */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-[#5c4938]">
                          <span>Thuốc khách cần (chọn 1 công thức để xem):</span>
                          {hasMatchInBag && (
                            <span className="font-semibold text-[#15803d]">Đã có thuốc ✓</span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {order.acceptedPotions.map((pId) => {
                            const pDef = POTIONS[pId];
                            const selected = pId === targetPotionId;
                            const inBag = potions.some((p) => p.potionId === pId);
                            return (
                              <button
                                key={pId}
                                type="button"
                                onClick={() =>
                                  setSelectedOrderPotion((prev) => ({ ...prev, [npc.id]: pId }))
                                }
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-[#5d4677] bg-[#5d4677] text-white'
                                    : 'border-[#dfd1ba] bg-white text-[#47382b] hover:bg-[#f3ead8]'
                                }`}
                              >
                                <span className="truncate max-w-[165px]">{pDef.name}</span>
                                {inBag && <Check className="w-3 h-3 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ingredient Checklist for Selected Potion */}
                      <div className="space-y-1.5 pt-1 border-t border-[#e5d8c3]">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-[#47382b]">
                            Nguyên liệu cho {targetDef.name}:
                          </span>
                          {allIngredientsReady && !hasMatchInBag && onOpenBrew && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playBubble();
                                onOpenBrew();
                              }}
                              className="inline-flex items-center gap-1 font-semibold text-[#b45309] hover:underline cursor-pointer"
                            >
                              <Flame className="w-3 h-3" />
                              Đủ đồ — Pha ngay
                            </button>
                          )}
                        </div>
                        {grouped.map(({ herbId, needed }) =>
                          renderIngredientCheckRow(
                            `order:${npc.id}:${targetPotionId}:${herbId}`,
                            herbId,
                            needed,
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Pinned Custom Recipes */}
                {pinnedRecipes.map((pId) => {
                  const pDef = POTIONS[pId];
                  if (!pDef) return null;
                  const grouped = groupRecipeIngredients(pDef.ingredients);
                  const allReady = grouped.every((g) => (herbs[g.herbId] || 0) >= g.needed);

                  return (
                    <div
                      key={`pin_${pId}`}
                      className="rounded-xl border border-[#d4c4aa] bg-[#faf5eb] p-3 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <PotionBottleSVG
                            vial="round"
                            liquidColor={pDef.liquidColor}
                            highlightColor={pDef.liquidHighlight}
                            size={34}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#2c221a] truncate">
                              {pDef.name}
                            </div>
                            <div className="text-[11px] text-[#6d5a47] tabular-nums">
                              Công thức tự ghim · {pDef.basePrice} Vàng
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {allReady && onOpenBrew && (
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playBubble();
                                onOpenBrew();
                              }}
                              className="rounded-md bg-[#5d4677] px-2 py-1 text-[10px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                            >
                              Pha ngay
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onTogglePinRecipe(pId)}
                            className="rounded-md p-1 text-[#7c6955] hover:bg-[#e5d8c3] hover:text-[#991b1b] cursor-pointer"
                            title="Bỏ ghim"
                            aria-label={`Bỏ ghim ${pDef.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1.5 pt-1 border-t border-[#e5d8c3]">
                        {grouped.map(({ herbId, needed }) =>
                          renderIngredientCheckRow(`pin:${pId}:${herbId}`, herbId, needed),
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </>
        ) : (
          /* Tab 2: Aggregated Foraging Summary */
          <div className="space-y-3">
            {/* Bottle & Label supplies check */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 ${
                  emptyVials > 0
                    ? 'border-[#bde0c7] bg-[#f1faf4] text-[#166534]'
                    : 'border-[#fca5a5] bg-[#fef2f2] text-[#991b1b]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <FlaskConical className="w-3.5 h-3.5" />
                  Lọ rỗng
                </span>
                <span className="font-bold tabular-nums">{emptyVials}</span>
              </div>
              <div
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 ${
                  labelPaper > 0
                    ? 'border-[#bde0c7] bg-[#f1faf4] text-[#166534]'
                    : 'border-[#fca5a5] bg-[#fef2f2] text-[#991b1b]'
                }`}
              >
                <span className="font-semibold">Giấy nhãn</span>
                <span className="font-bold tabular-nums">{labelPaper}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[#5c4938] font-medium tabular-nums">
                Đã có đủ {readyCount}/{aggregatedIngredients.length} loại
              </span>
              <button
                type="button"
                onClick={() => setOnlyMissing((v) => !v)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  onlyMissing
                    ? 'border-[#5d4677] bg-[#5d4677] text-white'
                    : 'border-[#dfd1ba] bg-white text-[#5c4938] hover:bg-[#f3ead8]'
                }`}
              >
                {onlyMissing ? 'Đang lọc: Còn thiếu' : 'Chỉ xem món thiếu'}
              </button>
            </div>

            {displayedSummaryRows.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-5 text-center text-xs text-[#5c4938]">
                {aggregatedIngredients.length === 0
                  ? 'Chưa có nguyên liệu nào cần theo dõi. Hãy xem đơn đang có hoặc ghim thêm công thức!'
                  : 'Tuyệt vời! Bạn đã gom đủ toàn bộ nguyên liệu cần thiết rồi.'}
              </div>
            ) : (
              <div className="space-y-1.5">
                {displayedSummaryRows.map((row) =>
                  renderIngredientCheckRow(
                    `agg:${row.herbId}`,
                    row.herbId,
                    row.needed,
                    `Cho: ${row.sources.join(', ')}`,
                  ),
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.aside>
  );
};
