import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DialogBackdrop } from './DialogBackdrop';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  ScrollText,
  Search,
  Shuffle,
  Sparkles,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import {
  HERBS,
  HerbId,
  INGREDIENT_SUBTYPE_META,
  IngredientSubType,
  NpcId,
  POTION_QUALITY_META,
  POTION_QUALITY_ORDER,
  PotionDef,
  PotionId,
  PotionItem,
  RECIPE_LIST,
  UpgradeId,
  VIAL_ORDER,
  VIALS,
  VialShapeId,
  getIngredientSubType,
  getPotionDisplay,
  matchPotionRecipe,
  rollPotionQuality,
  synthesizeCustomPotion,
} from '../types/game';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';

const MAX_CAULDRON_SLOTS = 16;

interface AlchemyModalProps {
  herbs: Record<HerbId, number>;
  emptyVials: number;
  emptyVialsByType?: Record<VialShapeId, number>;
  labelPaper: number;
  discoveredPotions: PotionId[];
  upgrades: UpgradeId[];
  hasHatCauldron?: boolean;
  onClose: () => void;
  onGoToNpcVendor: (npcId: NpcId) => void;
  onBrewComplete: (
    usedHerbs: HerbId[],
    result: PotionItem,
    isNewDiscovery: boolean,
  ) => HerbId | null | void;
  /** The herbalist's notebook, shown beside the cauldron or stacked below on narrow screens. */
  sidePanel?: React.ReactNode;
  isSidePanelOpen?: boolean;
  onToggleSidePanel?: () => void;
}

interface RecipeRequirement {
  herbId: HerbId;
  needed: number;
  held: number;
}

function getRecipeRequirements(
  ingredients: HerbId[],
  herbs: Record<HerbId, number>,
): { list: RecipeRequirement[]; canMake: boolean } {
  const counts = new Map<HerbId, number>();
  for (const ing of ingredients) {
    counts.set(ing, (counts.get(ing) || 0) + 1);
  }
  const list: RecipeRequirement[] = [];
  let canMake = true;
  counts.forEach((needed, herbId) => {
    const held = herbs[herbId] || 0;
    if (held < needed) canMake = false;
    list.push({ herbId, needed, held });
  });
  return { list, canMake };
}

export const AlchemyModal: React.FC<AlchemyModalProps> = ({
  herbs,
  emptyVials,
  emptyVialsByType,
  labelPaper,
  discoveredPotions,
  upgrades,
  hasHatCauldron = false,
  onClose,
  onGoToNpcVendor,
  onBrewComplete,
  sidePanel,
  isSidePanelOpen = Boolean(sidePanel),
  onToggleSidePanel,
}) => {
  const vialStock: Record<VialShapeId, number> = emptyVialsByType ?? {
    round: emptyVials,
    teardrop: 0,
    gourd: 0,
    star: 0,
  };
  const [workspaceTab, setWorkspaceTab] = useState<'recipes' | 'herbs'>('recipes');
  const [selectedHerbs, setSelectedHerbs] = useState<HerbId[]>([]);
  const [selectedVial, setSelectedVial] = useState<VialShapeId>(
    () => VIAL_ORDER.find((id) => (vialStock[id] || 0) > 0) ?? 'round',
  );
  const [isBrewing, setIsBrewing] = useState(false);
  const [brewProgress, setBrewProgress] = useState(0);
  const [brewedResult, setBrewedResult] = useState<{
    item: PotionItem;
    displayName: string;
    liquidColor: string;
    liquidHighlight: string;
    description: string;
    isNew: boolean;
  } | null>(null);
  const [deductionFeed, setDeductionFeed] = useState<{
    batchId: number;
    items: Array<
      | { key: string; kind: 'vial'; label: string; amount: number; img: string }
      | { key: string; kind: 'paper'; label: string; amount: number }
      | { key: string; kind: 'herb'; label: string; amount: number; herbId: HerbId }
    >;
  } | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'all' | IngredientSubType>('all');
  const [herbSearchQuery, setHerbSearchQuery] = useState('');

  const [recipeSearchQuery, setRecipeSearchQuery] = useState('');

  const timerRef = useRef<number | null>(null);
  const sidePanelRef = useRef<HTMLDivElement | null>(null);

  const allHerbIds = useMemo(() => Object.keys(HERBS) as HerbId[], []);
  const subTypeCounts = useMemo(
    () =>
      INGREDIENT_SUBTYPE_META.reduce(
        (acc, item) => {
          acc[item.id] = allHerbIds.filter((id) => getIngredientSubType(id) === item.id).length;
          return acc;
        },
        {} as Record<IngredientSubType, number>,
      ),
    [allHerbIds],
  );

  const filteredHerbIds = useMemo(() => {
    const q = herbSearchQuery.trim().toLowerCase();
    return allHerbIds.filter((id) => {
      const matchCat = categoryFilter === 'all' || getIngredientSubType(id) === categoryFilter;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        HERBS[id].name.toLowerCase().includes(q) ||
        HERBS[id].subtitle.toLowerCase().includes(q)
      );
    });
  }, [allHerbIds, categoryFilter, herbSearchQuery]);

  const enrichedRecipes = useMemo(() => {
    return RECIPE_LIST.map((def) => {
      const req = getRecipeRequirements(def.ingredients, herbs);
      return {
        def,
        requirements: req.list,
        canMake: req.canMake,
      };
    });
  }, [herbs]);

  const brewableCount = useMemo(
    () => enrichedRecipes.filter((r) => r.canMake).length,
    [enrichedRecipes],
  );

  const filteredRecipes = useMemo(() => {
    const q = recipeSearchQuery.trim().toLowerCase();
    return enrichedRecipes
      .filter(({ def }) => {
        if (!q) return true;
        if (
          def.name.toLowerCase().includes(q) ||
          def.effectTag.toLowerCase().includes(q) ||
          def.description.toLowerCase().includes(q)
        ) {
          return true;
        }
        return def.ingredients.some((ing) => HERBS[ing].name.toLowerCase().includes(q));
      })
      .sort((a, b) => Number(b.canMake) - Number(a.canMake));
  }, [enrichedRecipes, recipeSearchQuery]);

  const hasCopperCauldron = upgrades.includes('copper_cauldron');
  const hasStarVials = upgrades.includes('star_vials');
  const hasMortar = upgrades.includes('mortar_pestle');
  const hasScale = upgrades.includes('brass_scale');
  const hasHourglass = upgrades.includes('alchemy_hourglass');

  const getRemainingCount = (id: HerbId) => {
    const used = selectedHerbs.filter((h) => h === id).length;
    return Math.max(0, (herbs[id] || 0) - used);
  };

  const addHerb = (id: HerbId) => {
    if (isBrewing) return;
    if (selectedHerbs.length >= MAX_CAULDRON_SLOTS) return;
    if (getRemainingCount(id) <= 0) return;
    soundEngine.playBubble();
    setSelectedHerbs((prev) => [...prev, id]);
  };

  const removeHerbAt = (idx: number) => {
    if (isBrewing) return;
    setSelectedHerbs((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearCauldron = () => {
    if (isBrewing) return;
    setSelectedHerbs([]);
  };

  const fillRandomCombo = () => {
    if (isBrewing) return;
    const pool: HerbId[] = [];
    allHerbIds.forEach((id) => {
      const count = herbs[id] || 0;
      for (let i = 0; i < Math.min(count, 2); i++) {
        pool.push(id);
      }
    });
    if (pool.length < 2) return;
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const targetLen = Math.min(
      pool.length,
      Math.max(2, Math.min(6, Math.floor(Math.random() * 5) + 2)),
    );
    soundEngine.playBubble();
    setSelectedHerbs(pool.slice(0, targetLen));
  };

  const loadKnownRecipe = (potion: PotionDef) => {
    if (isBrewing) return;
    const tempCounts: Record<string, number> = { ...herbs };
    for (const h of potion.ingredients) {
      if ((tempCounts[h] || 0) <= 0) return;
      tempCounts[h] -= 1;
    }
    soundEngine.playBubble();
    setSelectedHerbs([...potion.ingredients]);
  };

  const matchedExact = selectedHerbs.length >= 2 ? matchPotionRecipe(selectedHerbs) : null;
  const isExactNamed = matchedExact !== null && matchedExact.id !== 'mystery_brew';
  const isAlreadyKnown =
    isExactNamed && matchedExact ? discoveredPotions.includes(matchedExact.id) : false;
  const customPreview =
    selectedHerbs.length >= 2 && !isExactNamed ? synthesizeCustomPotion(selectedHerbs) : null;

  const activeLiquidColor =
    isExactNamed && matchedExact
      ? matchedExact.liquidColor
      : customPreview
        ? customPreview.liquidColor
        : '#34d399';

  const selectedVialCount = vialStock[selectedVial] || 0;
  const hasEnoughSupplies = selectedVialCount >= 1 && labelPaper >= 1;

  // Auto-switch to another owned vial shape if the currently selected one just ran out
  useEffect(() => {
    if (selectedVialCount > 0) return;
    const nextAvail = VIAL_ORDER.find((id) => (vialStock[id] || 0) > 0);
    if (nextAvail && nextAvail !== selectedVial) {
      setSelectedVial(nextAvail);
    }
  }, [selectedVialCount, selectedVial, vialStock]);

  const startBrewing = () => {
    if (selectedHerbs.length < 2 || isBrewing || !hasEnoughSupplies) return;
    setIsBrewing(true);
    setBrewProgress(0);

    let durationMs = hasCopperCauldron ? 900 : 1350;
    if (hasHourglass) durationMs = Math.round(durationMs * 0.6);
    const start = performance.now();

    const step = () => {
      const elapsed = performance.now() - start;
      const p = Math.min(1, elapsed / durationMs);
      setBrewProgress(p);
      if (Math.random() < 0.2) soundEngine.playBubble();

      if (p < 1) {
        timerRef.current = requestAnimationFrame(step);
      } else {
        finishBrew();
      }
    };
    timerRef.current = requestAnimationFrame(step);
  };

  const finishBrew = () => {
    const def = matchPotionRecipe(selectedHerbs);
    const isExact = def.id !== 'mystery_brew';
    const synth = isExact ? null : synthesizeCustomPotion(selectedHerbs);
    const basePrice = isExact ? def.basePrice : synth?.basePrice || def.basePrice;

    const vialDef = VIALS[selectedVial];
    const quality = rollPotionQuality(
      selectedHerbs,
      isExact,
      hasCopperCauldron,
      hasScale,
      hasHatCauldron,
    );
    const qualityMeta = POTION_QUALITY_META[quality];
    const mortarMultiplier = hasMortar ? 1.1 : 1.0;
    const sellPrice = Math.round(
      basePrice * vialDef.bonusMultiplier * qualityMeta.priceMultiplier * mortarMultiplier,
    );

    const newItem: PotionItem = {
      uid: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      potionId: def.id,
      vial: selectedVial,
      quality,
      sellPrice,
      ...(synth
        ? {
            customName: synth.name,
            customColor: synth.liquidColor,
            customHighlight: synth.liquidHighlight,
            customEffect: synth.effectTag,
            ingredientCount: selectedHerbs.length,
          }
        : { ingredientCount: selectedHerbs.length }),
    };

    const disp = getPotionDisplay(newItem);
    const isNew = isExact && !discoveredPotions.includes(def.id);
    soundEngine.playBrewSuccess(quality === 'legendary' || quality === 'epic');
    setIsBrewing(false);
    setBrewedResult({
      item: newItem,
      displayName: disp.name,
      liquidColor: disp.liquidColor,
      liquidHighlight: disp.liquidHighlight,
      description: synth ? synth.description : def.description,
      isNew,
    });
    const sparedHerb = onBrewComplete(selectedHerbs, newItem, isNew) ?? null;

    const herbCounts = new Map<HerbId, number>();
    for (const h of selectedHerbs) {
      herbCounts.set(h, (herbCounts.get(h) || 0) + 1);
    }
    if (sparedHerb) {
      const rem = (herbCounts.get(sparedHerb) || 0) - 1;
      if (rem > 0) herbCounts.set(sparedHerb, rem);
      else herbCounts.delete(sparedHerb);
    }
    const feedItems: NonNullable<typeof deductionFeed>['items'] = [
      {
        key: 'vial',
        kind: 'vial',
        label: vialDef.name,
        amount: 1,
        img: vialDef.emptyImg,
      },
      {
        key: 'paper',
        kind: 'paper',
        label: 'Giấy nhãn',
        amount: 1,
      },
      ...Array.from(herbCounts.entries()).map(([herbId, amount]) => ({
        key: `herb_${herbId}`,
        kind: 'herb' as const,
        label: HERBS[herbId].name,
        amount,
        herbId,
      })),
    ];
    setDeductionFeed({ batchId: Date.now(), items: feedItems });

    // No "brew again / done" step: the cauldron is ready for the next batch at once,
    // and the result shows as a short note above it.
    setSelectedHerbs([]);
    setBrewProgress(0);
  };

  // The result note fades away on its own after a few seconds.
  useEffect(() => {
    if (!brewedResult) return;
    const id = window.setTimeout(() => setBrewedResult(null), 5200);
    return () => window.clearTimeout(id);
  }, [brewedResult]);

  useEffect(() => {
    if (!deductionFeed) return;
    const id = window.setTimeout(() => setDeductionFeed(null), 3200);
    return () => window.clearTimeout(id);
  }, [deductionFeed]);

  useEffect(() => {
    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    };
  }, []);

  return (
    <DialogBackdrop
      label="Vạc Giả Kim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-2 sm:p-4"
    >
      <div
        className={`flex flex-col md:flex-row w-full max-h-[94dvh] md:max-h-[92dvh] md:h-[92dvh] overflow-y-auto md:overflow-visible items-stretch md:justify-center gap-2.5 sm:gap-3 ${
          isSidePanelOpen && sidePanel ? 'max-w-[1460px]' : 'max-w-5xl'
        }`}
      >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full flex-1 max-w-5xl min-w-0 rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col shrink-0 md:shrink md:h-full"
      >
        {/* Clean Header with Supplies */}
        <div className="relative flex flex-wrap items-center justify-between gap-2.5 border-b border-[#dfd1ba] bg-[#f3ead8] px-4 sm:px-5 py-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#2c221a] leading-tight">
              Vạc Giả Kim
            </h2>
            <p className="text-[12px] text-[#6d5a47]">
              Mỗi thuốc tốn 1 lọ và 1 nhãn giấy
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums ${
                emptyVials > 0
                  ? 'border-[#dfd1ba] bg-white text-[#2c221a]'
                  : 'border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Lọ rỗng: {emptyVials}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums ${
                labelPaper > 0
                  ? 'border-[#dfd1ba] bg-white text-[#2c221a]'
                  : 'border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c]'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              Giấy nhãn: {labelPaper}
            </span>

            {emptyVials <= 2 && (
              <button
                type="button"
                onClick={() => onGoToNpcVendor('lao_thao')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap"
              >
                <Store className="w-3 h-3" />
                Mua Lọ
              </button>
            )}
            {labelPaper <= 2 && (
              <button
                type="button"
                onClick={() => onGoToNpcVendor('linh_lan')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap"
              >
                <Store className="w-3 h-3" />
                Mua Giấy
              </button>
            )}

            {onToggleSidePanel && (
              <button
                type="button"
                onClick={() => {
                  const willOpen = !isSidePanelOpen;
                  onToggleSidePanel();
                  if (willOpen) {
                    window.requestAnimationFrame(() => {
                      sidePanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    });
                  }
                }}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isSidePanelOpen
                    ? 'border-[#5d4677] bg-[#5d4677] text-white hover:bg-[#4a3761]'
                    : 'border-[#cbb99b] bg-white text-[#47382b] hover:bg-[#efe5d2]'
                }`}
                title={isSidePanelOpen ? 'Ẩn Sổ Tay Hái Thuốc' : 'Mở Sổ Tay Hái Thuốc'}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Sổ Tay</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="absolute top-2 right-2 p-3 lg:static lg:p-1.5 rounded-lg text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
              aria-label="Đóng bàn pha chế"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Studio Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
          {/* LEFT WORKSPACE: Fast Recipe Search OR Manual Herb Selection + Vial Picker */}
          <div className="lg:col-span-7 flex flex-col lg:min-h-0 border-b lg:border-b-0 lg:border-r border-[#dfd1ba] bg-[#fbf6ec]">
            {/* Clean Mode Switcher */}
            <div className="px-3 sm:px-5 pt-3 pb-2.5 border-b border-[#ebe0ce] bg-[#f8f1e4]">
              <div className="flex flex-wrap items-stretch gap-1 rounded-xl border border-[#dfd1ba] bg-[#efe5d2] p-1 w-full">
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('recipes')}
                  className={`flex-1 min-w-fit max-w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-[12px] sm:text-xs font-bold leading-snug text-center transition-colors cursor-pointer ${
                    workspaceTab === 'recipes'
                      ? 'bg-white text-[#2c221a] shadow-sm ring-1 ring-[#cbb99b]'
                      : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Tìm Công Thức ({brewableCount}/{RECIPE_LIST.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('herbs')}
                  className={`flex-1 min-w-fit max-w-full inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-[12px] sm:text-xs font-bold leading-snug text-center transition-colors cursor-pointer ${
                    workspaceTab === 'herbs'
                      ? 'bg-white text-[#2c221a] shadow-sm ring-1 ring-[#cbb99b]'
                      : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Chọn Nguyên Liệu ({allHerbIds.length})</span>
                </button>
              </div>
            </div>

            {/* Active Workspace Content */}
            <div className="flex-1 min-h-0 flex flex-col p-4 sm:px-5 sm:py-3.5 overflow-hidden">
              {workspaceTab === 'recipes' ? (
                <>
                  {/* Fast Recipe Search */}
                  <div className="relative mb-3">
                    <Search className="w-4 h-4 text-[#7c6955] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={recipeSearchQuery}
                      onChange={(e) => setRecipeSearchQuery(e.target.value)}
                      placeholder="Tìm thuốc hoặc nguyên liệu..."
                      className="w-full rounded-xl border border-[#d6c6ab] bg-white pl-9 pr-8 py-2 text-xs sm:text-sm text-[#2c221a] placeholder:text-[#6d5a47] focus:outline-none focus:border-[#5d4677]"
                    />
                    {recipeSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setRecipeSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7c6955] hover:text-[#2c221a] cursor-pointer"
                        aria-label="Xóa từ khóa tìm kiếm"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Scrollable Recipe Cards */}
                  <div className="flex-1 min-h-[210px] max-h-[45dvh] lg:max-h-none overflow-y-auto pr-1 space-y-2">
                    {filteredRecipes.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f7f0e2] p-6 text-center text-xs text-[#6d5a47]">
                        Không tìm thấy công thức phù hợp với &ldquo;{recipeSearchQuery}&rdquo;.
                      </div>
                    ) : (
                      filteredRecipes.map(({ def, requirements, canMake }) => {
                        const isLoaded = isExactNamed && matchedExact?.id === def.id;
                        return (
                          <div
                            key={def.id}
                            className={`rounded-xl border p-2.5 sm:p-3 transition-colors ${
                              isLoaded
                                ? 'border-[#5d4677] bg-[#edf7f0] ring-1 ring-[#5d4677]'
                                : canMake
                                  ? 'border-[#d6c6ab] bg-white hover:border-[#7c5c3c]'
                                  : 'border-[#e5d8c3] bg-[#faf5eb]/90'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                <div className="w-10 h-10 flex items-center justify-center shrink-0">
                                  <PotionBottleSVG
                                    vial={selectedVial}
                                    liquidColor={def.liquidColor}
                                    highlightColor={def.liquidHighlight}
                                    size={36}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs sm:text-sm font-bold text-[#2c221a] leading-snug">
                                    {def.name}
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-md bg-[#f3ead8] px-1.5 py-0.5 text-[11px] font-semibold text-[#5c4938] whitespace-nowrap">
                                      {def.effectTag}
                                    </span>
                                    <span className="text-[12px] font-bold text-[#b45309] tabular-nums whitespace-nowrap">
                                      ~{def.basePrice} Vàng
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-[12px] text-[#6d5a47] line-clamp-1">
                                    {def.description}
                                  </p>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => loadKnownRecipe(def)}
                                disabled={!canMake || isBrewing}
                                className={`shrink-0 inline-flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-bold transition-colors max-w-[108px] sm:max-w-[118px] text-center leading-tight ${
                                  isLoaded
                                    ? 'bg-[#5d4677] text-white cursor-default'
                                    : canMake
                                      ? 'border border-[#cfc2dd] bg-[#f0eaf5] text-[#5d4677] hover:bg-[#5d4677] hover:border-[#5d4677] hover:text-white cursor-pointer'
                                      : 'border border-[#dfd1ba] bg-[#f3ead8] text-[#6d5a47] cursor-not-allowed'
                                } disabled:opacity-70`}
                              >
                                {isLoaded ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                    <span>Đã cho nguyên liệu</span>
                                  </>
                                ) : canMake ? (
                                  'Chế thuốc này'
                                ) : (
                                  'Thiếu vị'
                                )}
                              </button>
                            </div>

                            {/* Ingredient Requirements Row */}
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {requirements.map(({ herbId, needed, held }) => {
                                const ok = held >= needed;
                                return (
                                  <span
                                    key={herbId}
                                    className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[12px] font-medium tabular-nums ${
                                      ok
                                        ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
                                        : 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]'
                                    }`}
                                  >
                                    <HerbIconSVG herbId={herbId} size={15} />
                                    <span>{HERBS[herbId].name}</span>
                                    <span className="font-bold">
                                      ({held}/{needed})
                                    </span>
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Manual Herb Search + Categories */}
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <div className="relative flex-1 min-w-[180px]">
                      <Search className="w-4 h-4 text-[#7c6955] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={herbSearchQuery}
                        onChange={(e) => setHerbSearchQuery(e.target.value)}
                        placeholder={`Tìm trong ${allHerbIds.length} nguyên liệu...`}
                        className="w-full rounded-xl border border-[#d6c6ab] bg-white pl-9 pr-8 py-1.5 text-xs sm:text-sm text-[#2c221a] placeholder:text-[#6d5a47] focus:outline-none focus:border-[#5d4677]"
                      />
                      {herbSearchQuery && (
                        <button
                          type="button"
                          onClick={() => setHerbSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7c6955] hover:text-[#2c221a] cursor-pointer"
                          aria-label="Xóa tìm kiếm nguyên liệu"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[12px] font-semibold mb-2.5">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter('all')}
                      className={`rounded-lg px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                        categoryFilter === 'all'
                          ? 'bg-[#5d4677] text-white'
                          : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                      }`}
                    >
                      Tất cả ({allHerbIds.length})
                    </button>
                    {INGREDIENT_SUBTYPE_META.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setCategoryFilter(f.id)}
                        className={`rounded-lg px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                          categoryFilter === f.id
                            ? 'bg-[#5d4677] text-white'
                            : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                        }`}
                      >
                        {f.label} ({subTypeCounts[f.id]})
                      </button>
                    ))}
                  </div>

                  <div className="flex-1 min-h-[210px] max-h-[45dvh] lg:max-h-none overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 gap-2 content-start">
                    {filteredHerbIds.map((herbId) => {
                      const def = HERBS[herbId];
                      const rem = getRemainingCount(herbId);
                      const inPotCount = selectedHerbs.filter((h) => h === herbId).length;
                      return (
                        <button
                          key={herbId}
                          type="button"
                          onClick={() => addHerb(herbId)}
                          disabled={
                            rem <= 0 ||
                            selectedHerbs.length >= MAX_CAULDRON_SLOTS ||
                            isBrewing
                          }
                          className={`flex items-center gap-2 rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                            inPotCount > 0
                              ? 'border-[#5d4677] bg-[#eef8f1]'
                              : 'border-[#dfd1ba] bg-white hover:border-[#5d4677] hover:bg-[#f2f9f4]'
                          } disabled:opacity-45 disabled:hover:border-[#dfd1ba] disabled:hover:bg-white`}
                        >
                          <HerbIconSVG herbId={herbId} size={30} />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-semibold truncate">{def.name}</div>
                            <div className="flex items-center justify-between text-[12px] text-[#6d5a47] tabular-nums">
                              <span>Còn: {rem}</span>
                              {inPotCount > 0 && (
                                <span className="font-bold text-[#5d4677]">+{inPotCount}</span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Always-Accessible Vial Picker Footer inside Left Column */}
            <div className="border-t border-[#ebe0ce] bg-[#f8f1e4] px-4 sm:px-5 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span className="text-[12px] font-bold text-[#5c4938]">
                  Chọn mẫu Lọ Thủy Tinh Rỗng
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-[#7c6955]">
                    Lọ xịn tăng thêm giá bán thuốc
                  </span>
                  <button
                    type="button"
                    onClick={() => onGoToNpcVendor('lao_thao')}
                    className="inline-flex items-center gap-1 rounded-md border border-[#cbb99b] bg-white px-2 py-0.5 text-[11px] font-bold text-[#5d4677] hover:bg-[#efe4d0] cursor-pointer"
                  >
                    <Store className="w-3 h-3" />
                    Mua thêm lọ
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-2">
                {VIAL_ORDER.map((vId) => {
                  const v = VIALS[vId];
                  const count = vialStock[vId] || 0;
                  const unlocked = v.unlockedByDefault || (vId === 'star' && hasStarVials);
                  const active = selectedVial === vId;
                  const outOfStock = count <= 0;
                  return (
                    <button
                      key={vId}
                      type="button"
                      onClick={() => unlocked && !isBrewing && setSelectedVial(vId)}
                      disabled={!unlocked}
                      className={`relative flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                        active
                          ? outOfStock
                            ? 'border-[#dc2626] bg-[#fef2f2] ring-1 ring-[#dc2626]'
                            : 'border-[#5d4677] bg-[#e9f5ee] ring-1 ring-[#5d4677]'
                          : outOfStock
                            ? 'border-dashed border-[#d8cbb8] bg-[#f6efe2]/70 opacity-70 hover:opacity-100'
                            : 'border-[#dfd1ba] bg-white hover:border-[#a38b6d]'
                      } disabled:opacity-45`}
                      title={`${v.name} · Giá mua: ${v.unitPrice} Vàng/lọ · ${
                        v.bonusMultiplier > 1
                          ? `+${Math.round((v.bonusMultiplier - 1) * 100)}% giá bán`
                          : 'Giá gốc 1.0x'
                      } · Hiện có: ${count}`}
                    >
                      <img
                        src={v.emptyImg}
                        alt={v.name}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_2px_3px_rgba(44,34,26,0.18)]"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12px] font-bold leading-tight line-clamp-1" title={v.name}>
                          {v.name}
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-1 text-[11px] tabular-nums">
                          <span className="text-[#5d4677] font-semibold">
                            {v.bonusMultiplier > 1
                              ? `+${Math.round((v.bonusMultiplier - 1) * 100)}%`
                              : 'Cơ bản'}
                          </span>
                          <span
                            className={`font-bold ${
                              count > 0 ? 'text-[#166534]' : 'text-[#b91c1c]'
                            }`}
                          >
                            Còn {count}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT WORKSPACE: Cauldron Preview, 16-Slot Grid & Result */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#f3ead8] p-4 sm:p-5 overflow-y-auto">
              <>
                <div>
                  <AnimatePresence>
                    {brewedResult && (
                      <motion.div
                        key={brewedResult.item.uid}
                        initial={{ opacity: 0, y: -8, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => setBrewedResult(null)}
                        className="mb-3 flex items-center gap-3 rounded-2xl border border-[#9fc3a6] bg-[#eef7ee] p-2.5 shadow-sm cursor-pointer"
                        title="Nhấn để ẩn"
                      >
                        <div className="shrink-0">
                          <PotionBottleSVG
                            vial={brewedResult.item.vial}
                            liquidColor={brewedResult.liquidColor}
                            highlightColor={brewedResult.liquidHighlight}
                            quality={brewedResult.item.quality}
                            size={48}
                          />
                        </div>
                        <div className="min-w-0 flex-1 text-left">
                          <div className="text-[11px] font-bold uppercase tracking-wide text-[#5d4677]">
                            {brewedResult.isNew ? 'Công thức mới · Đã cất vào túi' : 'Đã cất vào túi'}
                          </div>
                          <div className="font-display text-sm font-bold text-[#2c221a] leading-snug truncate">
                            {brewedResult.displayName}
                          </div>
                          {(() => {
                            const qMeta = POTION_QUALITY_META[brewedResult.item.quality];
                            return (
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px]">
                                <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-px font-bold ${qMeta.badgeClass}`}>
                                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: qMeta.swatchHex }} />
                                  {qMeta.label}
                                </span>
                                <span className="font-bold text-[#b45309] tabular-nums">
                                  {brewedResult.item.sellPrice} Vàng
                                </span>
                              </div>
                            );
                          })()}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {/* Cauldron Preview Card */}
                  <div className="rounded-2xl border border-[#d6c6ab] bg-[#fbf6ec] p-3.5 flex items-center gap-3.5 shadow-sm">
                    <div className="w-20 h-20 rounded-full bg-[#e9dec9] border-2 border-[#bfa98a] flex items-center justify-center relative shrink-0 shadow-inner">
                      <div
                        className="absolute inset-1.5 rounded-full transition-all duration-300"
                        style={{
                          backgroundColor: activeLiquidColor,
                          opacity: selectedHerbs.length > 0 ? 0.34 : 0.12,
                        }}
                      />
                      <img
                        src="/assets/sprites/cauldron.webp"
                        alt="Vạc Giả Kim"
                        referrerPolicy="no-referrer"
                        className={`relative w-14 h-14 object-contain drop-shadow-md transition-transform ${
                          isBrewing ? 'scale-105 animate-bounce' : ''
                        }`}
                        draggable={false}
                      />
                      {selectedHerbs.length > 0 && (
                        <Sparkles
                          className={`absolute top-1 right-1 w-3.5 h-3.5 ${
                            isBrewing ? 'animate-spin' : ''
                          }`}
                          style={{ color: activeLiquidColor }}
                        />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-semibold uppercase tracking-wide text-[#7c6955]">
                        Dự kiến thành phẩm
                      </div>
                      {selectedHerbs.length > 0 && (
                        <div className="mt-0.5 text-sm font-bold text-[#2c221a] leading-snug">
                          {selectedHerbs.length === 1 && 'Cần thêm ít nhất 1 nguyên liệu nữa'}
                          {selectedHerbs.length >= 2 &&
                            isExactNamed &&
                            matchedExact &&
                            (isAlreadyKnown
                              ? matchedExact.name
                              : `Công thức mới: ${matchedExact.name}`)}
                          {selectedHerbs.length >= 2 &&
                            !isExactNamed &&
                            customPreview &&
                            customPreview.name}
                        </div>
                      )}
                      {selectedHerbs.length >= 2 && (
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px]">
                          {isExactNamed && matchedExact ? (
                            <>
                              <span className="rounded-md bg-[#e9f5ee] border border-[#bbf7d0] px-1.5 py-0.5 font-semibold text-[#166534]">
                                {matchedExact.effectTag}
                              </span>
                              <span className="font-bold text-[#b45309] tabular-nums">
                                Giá gốc ~{matchedExact.basePrice} Vàng
                              </span>
                            </>
                          ) : customPreview ? (
                            <>
                              <span className="rounded-md bg-[#fef3c7] border border-[#fde68a] px-1.5 py-0.5 font-semibold text-[#92400e]">
                                Phối chế tự do
                              </span>
                              <span className="font-bold text-[#b45309] tabular-nums">
                                ~{customPreview.basePrice} Vàng
                              </span>
                            </>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cauldron Slot Header & Controls */}
                  <div className="mt-3.5 flex items-center justify-between text-xs text-[#5c4938]">
                    <span className="font-bold tabular-nums">
                      Trong vạc: {selectedHerbs.length} / {MAX_CAULDRON_SLOTS} ô
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={fillRandomCombo}
                        disabled={isBrewing}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#cbb99b] bg-[#fbf6ec] px-2.5 py-1 text-[12px] font-semibold hover:bg-white cursor-pointer whitespace-nowrap"
                        title="Thử phối nhanh 2–6 nguyên liệu ngẫu nhiên"
                      >
                        <Shuffle className="w-3 h-3" />
                        Ngẫu nhiên
                      </button>
                      {selectedHerbs.length > 0 && (
                        <button
                          type="button"
                          onClick={clearCauldron}
                          disabled={isBrewing}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#cbb99b] bg-[#fbf6ec] px-2.5 py-1 text-[12px] font-semibold text-[#991b1b] hover:bg-white cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="w-3 h-3" />
                          Làm trống
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 16-Slot Cauldron Grid */}
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {Array.from({ length: MAX_CAULDRON_SLOTS }).map((_, slotIdx) => {
                      const hId = selectedHerbs[slotIdx];
                      return (
                        <button
                          key={slotIdx}
                          type="button"
                          onClick={() => hId && removeHerbAt(slotIdx)}
                          disabled={!hId || isBrewing}
                          className={`h-11 rounded-lg border flex items-center justify-center transition-colors ${
                            hId
                              ? 'border-[#7c5c3c] bg-[#fbf6ec] hover:border-[#991b1b] cursor-pointer'
                              : 'border-dashed border-[#cbb99b] bg-[#fbf6ec]/55'
                          }`}
                          title={hId ? `Nhấn để bỏ ${HERBS[hId].name}` : `Ô số ${slotIdx + 1}`}
                        >
                          {hId ? (
                            <HerbIconSVG herbId={hId} size={28} />
                          ) : (
                            <span className="text-[11px] text-[#a38b6d] tabular-nums">
                              {slotIdx + 1}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Compact Quality Tier Legend */}
                  <div className="mt-3 rounded-xl border border-[#dfd1ba] bg-[#fbf6ec]/80 px-2.5 py-2">
                    <div className="text-[11px] font-bold text-[#6d5a47] mb-1">
                      Tỉ lệ phẩm chất lọ thuốc:
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      {POTION_QUALITY_ORDER.map((qId) => {
                        const qm = POTION_QUALITY_META[qId];
                        return (
                          <span
                            key={qId}
                            title={qm.description}
                            className="inline-flex items-center gap-1 rounded-md border border-[#dfd1ba] bg-white px-1.5 py-0.5 font-semibold text-[#47382b]"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: qm.swatchHex }}
                            />
                            {qm.label} x{qm.priceMultiplier}
                          </span>
                        );
                      })}
                    </div>
                    {hasHatCauldron && (
                      <div className="mt-2 flex items-center gap-2 rounded-lg border border-[#a7f3d0] bg-[#ecfdf5] px-2 py-1 text-[12px] font-semibold text-[#065f46]">
                        <img
                          src="/assets/sprites/decor_hat_cauldron.webp"
                          alt="Vạc Đội Mũ Rừng Sương"
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 object-contain shrink-0"
                        />
                        <span>
                          Phúc Lành Vạc Đội Mũ: tăng mạnh phẩm chất thuốc &amp; 25% cơ hội giữ lại 1 nguyên liệu!
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress & Brew CTA */}
                <div className="mt-4 relative">
                  <AnimatePresence>
                    {deductionFeed && (
                      <motion.div
                        key={deductionFeed.batchId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 0.72, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="pointer-events-none absolute bottom-full left-0 right-0 mb-2 z-10 flex flex-col items-end gap-1"
                      >
                        {deductionFeed.items.map((entry, idx) => (
                          <motion.div
                            key={`${deductionFeed.batchId}_${entry.key}`}
                            initial={{ opacity: 0, y: 6, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              duration: 0.2,
                              delay: Math.min(idx * 0.045, 0.28),
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#7c5c3c]/50 bg-[#2c221a]/80 px-2.5 py-1 text-[12px] font-semibold text-[#fdf8f0] shadow-sm backdrop-blur-[2px]"
                          >
                            {entry.kind === 'vial' ? (
                              <img
                                src={entry.img}
                                alt=""
                                draggable={false}
                                className="w-3.5 h-3.5 object-contain shrink-0"
                              />
                            ) : entry.kind === 'paper' ? (
                              <ScrollText className="w-3.5 h-3.5 text-[#f3ead8] shrink-0" />
                            ) : (
                              <HerbIconSVG herbId={entry.herbId} size={15} />
                            )}
                            <span className="font-bold text-[#fca5a5] tabular-nums">
                              -{entry.amount}
                            </span>
                            <span>{entry.label}</span>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {isBrewing && (
                    <div className="mb-2.5">
                      <div className="flex justify-between text-xs font-medium text-[#5c4938] mb-1">
                        <span>Đang nấu {selectedHerbs.length} nguyên liệu...</span>
                        <span className="tabular-nums">{Math.round(brewProgress * 100)}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#dfd1ba] overflow-hidden">
                        <div
                          className="h-full bg-[#5d4677] transition-all duration-75"
                          style={{ width: `${brewProgress * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {!hasEnoughSupplies && (
                    <div className="mb-2 rounded-lg border border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-[12px] font-medium text-[#991b1b]">
                      {selectedVialCount < 1 && labelPaper < 1
                        ? `Thiếu cả ${VIALS[selectedVial].name} và Giấy nhãn! Hãy chọn mẫu lọ khác hoặc ghé Làng mua thêm.`
                        : selectedVialCount < 1
                          ? `Hết ${VIALS[selectedVial].name}! Chọn mẫu lọ khác hoặc ghé Lão Thảo / Lyra mua thêm.`
                          : 'Hết Giấy nhãn! Ghé Tiệm Linh Lan hoặc Lão Thảo mua thêm.'}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={startBrewing}
                    disabled={selectedHerbs.length < 2 || isBrewing || !hasEnoughSupplies}
                    className="w-full rounded-xl bg-[#5d4677] py-2.5 px-4 text-sm font-bold text-white hover:bg-[#4a3761] disabled:bg-[#e5d8c3] disabled:text-[#6d5a47] disabled:shadow-none disabled:cursor-not-allowed transition-colors cursor-pointer shadow-sm"
                  >
                    {isBrewing
                      ? 'Đang khuấy vạc...'
                      : !hasEnoughSupplies
                        ? 'Thiếu Lọ rỗng hoặc Giấy nhãn'
                        : 'Khuấy Vạc'}
                  </button>
                </div>
              </>
          </div>
        </div>
      </motion.div>
      {isSidePanelOpen && sidePanel && (
        <div
          ref={sidePanelRef}
          className="w-full h-[420px] md:h-auto md:w-[clamp(270px,31vw,400px)] shrink-0"
        >
          {sidePanel}
        </div>
      )}
      </div>
    </DialogBackdrop>
  );
};
