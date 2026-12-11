import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Flame, FlaskConical, ScrollText, Search, Shuffle, Sparkles, Store, Trash2, X } from 'lucide-react';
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
  labelPaper: number;
  discoveredPotions: PotionId[];
  upgrades: UpgradeId[];
  onClose: () => void;
  onGoToNpcVendor: (npcId: NpcId) => void;
  onBrewComplete: (usedHerbs: HerbId[], result: PotionItem, isNewDiscovery: boolean) => void;
}

export const AlchemyModal: React.FC<AlchemyModalProps> = ({
  herbs,
  emptyVials,
  labelPaper,
  discoveredPotions,
  upgrades,
  onClose,
  onGoToNpcVendor,
  onBrewComplete,
}) => {
  const [selectedHerbs, setSelectedHerbs] = useState<HerbId[]>([]);
  const [selectedVial, setSelectedVial] = useState<VialShapeId>('round');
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
  const [categoryFilter, setCategoryFilter] = useState<'all' | IngredientSubType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const timerRef = useRef<number | null>(null);

  const allHerbIds = Object.keys(HERBS) as HerbId[];
  const subTypeCounts = INGREDIENT_SUBTYPE_META.reduce(
    (acc, item) => {
      acc[item.id] = allHerbIds.filter((id) => getIngredientSubType(id) === item.id).length;
      return acc;
    },
    {} as Record<IngredientSubType, number>,
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredHerbIds = allHerbIds.filter((id) => {
    const matchCat = categoryFilter === 'all' || getIngredientSubType(id) === categoryFilter;
    if (!matchCat) return false;
    if (!normalizedQuery) return true;
    return (
      HERBS[id].name.toLowerCase().includes(normalizedQuery) ||
      HERBS[id].subtitle.toLowerCase().includes(normalizedQuery)
    );
  });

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
    if (isBrewing || brewedResult) return;
    if (selectedHerbs.length >= MAX_CAULDRON_SLOTS) return;
    if (getRemainingCount(id) <= 0) return;
    soundEngine.playBubble();
    setSelectedHerbs((prev) => [...prev, id]);
  };

  const removeHerbAt = (idx: number) => {
    if (isBrewing || brewedResult) return;
    setSelectedHerbs((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearCauldron = () => {
    if (isBrewing || brewedResult) return;
    setSelectedHerbs([]);
  };

  const fillRandomCombo = () => {
    if (isBrewing || brewedResult) return;
    const pool: HerbId[] = [];
    (Object.keys(HERBS) as HerbId[]).forEach((id) => {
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
    const targetLen = Math.min(pool.length, Math.max(2, Math.min(6, Math.floor(Math.random() * 5) + 2)));
    soundEngine.playBubble();
    setSelectedHerbs(pool.slice(0, targetLen));
  };

  const loadKnownRecipe = (potion: PotionDef) => {
    if (isBrewing || brewedResult) return;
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
  const isAlreadyKnown = isExactNamed && matchedExact ? discoveredPotions.includes(matchedExact.id) : false;
  const customPreview =
    selectedHerbs.length >= 2 && !isExactNamed ? synthesizeCustomPotion(selectedHerbs) : null;

  const activeLiquidColor = isExactNamed && matchedExact
    ? matchedExact.liquidColor
    : customPreview
      ? customPreview.liquidColor
      : '#34d399';

  const hasEnoughSupplies = emptyVials >= 1 && labelPaper >= 1;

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
    const basePrice = isExact ? def.basePrice : (synth?.basePrice || def.basePrice);

    const vialDef = VIALS[selectedVial];
    const quality = rollPotionQuality(selectedHerbs, isExact, hasCopperCauldron, hasScale);
    const qualityMeta = POTION_QUALITY_META[quality];
    const mortarMultiplier = hasMortar ? 1.2 : 1.0;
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
    onBrewComplete(selectedHerbs, newItem, isNew);
  };

  const resetForNext = () => {
    setSelectedHerbs([]);
    setBrewedResult(null);
    setBrewProgress(0);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) cancelAnimationFrame(timerRef.current);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#c2410c]" />
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#2c221a]">
              Vạc Giả Kim — Phối Chế 2–16 Nguyên Liệu
            </h2>
            <span className="text-xs text-[#6d5a47]">
              · {RECIPE_LIST.length} công thức định danh
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
            aria-label="Đóng bàn pha chế"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Supply Cost Bar (Empty Glass Vials + Label Paper) & Quality Tier Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e5d8c3] bg-[#faf4e8] px-5 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#47382b]">Vật tư đóng lọ (mỗi mẻ tốn 1 lọ + 1 giấy):</span>
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-bold tabular-nums ${
                emptyVials > 0
                  ? 'border-[#bae6fd] bg-[#f0f9ff] text-[#0369a1]'
                  : 'border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Lọ rỗng: {emptyVials}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-bold tabular-nums ${
                labelPaper > 0
                  ? 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]'
                  : 'border-[#fca5a5] bg-[#fef2f2] text-[#b91c1c]'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              Giấy nhãn: {labelPaper}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {emptyVials <= 2 && (
              <button
                type="button"
                onClick={() => onGoToNpcVendor('lao_thao')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#b45309] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#92400e] cursor-pointer whitespace-nowrap"
              >
                <Store className="w-3 h-3" />
                Mua Lọ (Thương Nhân Thảo Nguyên)
              </button>
            )}
            {labelPaper <= 2 && (
              <button
                type="button"
                onClick={() => onGoToNpcVendor('linh_lan')}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2d5a3d] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#234730] cursor-pointer whitespace-nowrap"
              >
                <Store className="w-3 h-3" />
                Mua Giấy (Thủ Công Linh Lan)
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-b border-[#e5d8c3] bg-[#f7f0e2] px-5 py-1.5 text-[11px]">
          <span className="font-semibold text-[#5c4938]">Phẩm chất theo màu lọ:</span>
          {POTION_QUALITY_ORDER.map((qId) => {
            const qm = POTION_QUALITY_META[qId];
            return (
              <span
                key={qId}
                title={qm.description}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-semibold ${qm.badgeClass}`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: qm.swatchHex }}
                />
                {qm.label} ({qm.colorName} · x{qm.priceMultiplier})
              </span>
            );
          })}
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 p-4 sm:p-5 overflow-y-auto">
          {/* Left: Herb Satchel, Vials & Known Recipes */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h3 className="text-xs sm:text-sm font-semibold text-[#5c4938]">
                  1. Chọn 2–16 nguyên liệu từ túi
                </h3>
                <div className="relative flex-1 min-w-[160px] max-w-[220px]">
                  <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Tìm trong ${allHerbIds.length} loại...`}
                    className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-2.5 py-1 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#2d5a3d]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[11px] font-semibold mb-2">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`rounded-md px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                    categoryFilter === 'all'
                      ? 'bg-[#2d5a3d] text-white'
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
                    className={`rounded-md px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                      categoryFilter === f.id
                        ? 'bg-[#2d5a3d] text-white'
                        : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                    }`}
                  >
                    {f.label} ({subTypeCounts[f.id]})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
                {filteredHerbIds.map((herbId) => {
                  const def = HERBS[herbId];
                  const rem = getRemainingCount(herbId);
                  return (
                    <button
                      key={herbId}
                      onClick={() => addHerb(herbId)}
                      disabled={
                        rem <= 0 ||
                        selectedHerbs.length >= MAX_CAULDRON_SLOTS ||
                        isBrewing ||
                        Boolean(brewedResult)
                      }
                      className="flex items-center gap-2 rounded-xl border border-[#dfd1ba] bg-white p-2 text-left hover:border-[#2d5a3d] hover:bg-[#f2f9f4] disabled:opacity-45 disabled:hover:border-[#dfd1ba] disabled:hover:bg-white transition-colors cursor-pointer"
                    >
                      <HerbIconSVG herbId={herbId} size={30} />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold truncate">{def.name}</div>
                        <div className="text-[11px] text-[#6d5a47] tabular-nums">Còn: {rem}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Glass Vial Selector */}
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-[#5c4938] mb-2">
                2. Chọn mẫu Lọ Thủy Tinh
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(VIALS) as VialShapeId[]).map((vId) => {
                  const v = VIALS[vId];
                  const unlocked = v.unlockedByDefault || (vId === 'star' && hasStarVials);
                  const active = selectedVial === vId;
                  return (
                    <button
                      key={vId}
                      onClick={() => unlocked && !isBrewing && !brewedResult && setSelectedVial(vId)}
                      disabled={!unlocked}
                      className={`flex flex-col items-center rounded-xl border p-2 text-center transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2d5a3d] bg-[#e9f5ee] ring-1 ring-[#2d5a3d]'
                          : 'border-[#dfd1ba] bg-white hover:border-[#a38b6d]'
                      } disabled:opacity-45`}
                    >
                      <PotionBottleSVG vial={vId} liquidColor={activeLiquidColor} size={36} />
                      <span className="mt-1 text-[11px] font-semibold leading-tight">{v.name}</span>
                      <span className="text-[10px] text-[#6d5a47] mt-0.5 tabular-nums">
                        {unlocked
                          ? v.bonusMultiplier > 1
                            ? `+${Math.round((v.bonusMultiplier - 1) * 100)}% giá`
                            : 'Cơ bản'
                          : 'Mua nâng cấp'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Known Recipes Strip */}
            <div>
              <h3 className="text-xs sm:text-sm font-semibold text-[#5c4938] mb-1.5">
                Tất cả công thức ({RECIPE_LIST.length}/{RECIPE_LIST.length} — nhấn để điền nhanh)
              </h3>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pr-1">
                {RECIPE_LIST.map((r) => {
                  const canMake = r.ingredients.every((ing) => {
                    const needed = r.ingredients.filter((x) => x === ing).length;
                    return (herbs[ing] || 0) >= needed;
                  });
                  return (
                    <button
                      key={r.id}
                      onClick={() => loadKnownRecipe(r)}
                      disabled={!canMake || isBrewing || Boolean(brewedResult)}
                      className="flex items-center gap-1.5 rounded-lg border border-[#dfd1ba] bg-[#f6efe2] px-2 py-1 text-[11px] font-medium hover:bg-[#ebe0cc] disabled:opacity-45 transition-colors whitespace-nowrap cursor-pointer"
                      title={`${r.name} (${r.ingredients.length} vị)`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: r.liquidColor }}
                      />
                      <span>{r.name}</span>
                      <span className="text-[#7c6955] tabular-nums">({r.ingredients.length})</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Bubbling 16-Slot Cauldron & Result */}
          <div className="md:col-span-5 flex flex-col justify-between rounded-2xl border border-[#dfd1ba] bg-[#f3ead8] p-4 sm:p-5">
            {!brewedResult ? (
              <>
                <div>
                  <div className="text-center">
                    <div className="mx-auto w-28 h-28 rounded-full bg-[#e9dec9] border-2 border-[#bfa98a] flex items-center justify-center relative shadow-inner">
                      <div
                        className="absolute inset-2 rounded-full transition-all duration-300"
                        style={{
                          backgroundColor: activeLiquidColor,
                          opacity: selectedHerbs.length > 0 ? 0.3 : 0.12,
                        }}
                      />
                      <img
                        src="/assets/sprites/cauldron.webp"
                        alt="Vạc Giả Kim"
                        referrerPolicy="no-referrer"
                        className={`relative w-20 h-20 object-contain drop-shadow-md transition-transform ${
                          isBrewing ? 'scale-105 animate-bounce' : ''
                        }`}
                        draggable={false}
                      />
                      {selectedHerbs.length > 0 && (
                        <Sparkles
                          className={`absolute top-2 right-2 w-4 h-4 ${isBrewing ? 'animate-spin' : ''}`}
                          style={{ color: activeLiquidColor }}
                        />
                      )}
                    </div>

                    <div className="mt-2.5 text-xs sm:text-sm font-semibold text-[#2c221a]">
                      {selectedHerbs.length === 0 && 'Thả từ 2 đến 16 nguyên liệu vào vạc'}
                      {selectedHerbs.length === 1 && 'Thêm ít nhất 1 nguyên liệu nữa (tối đa 16)'}
                      {selectedHerbs.length >= 2 &&
                        isExactNamed &&
                        matchedExact &&
                        (isAlreadyKnown
                          ? `Công thức chuẩn: ${matchedExact.name}`
                          : `Phát hiện công thức định danh mới (${selectedHerbs.length} vị)!`)}
                      {selectedHerbs.length >= 2 &&
                        !isExactNamed &&
                        customPreview &&
                        `${customPreview.name} · ~${customPreview.basePrice} Vàng`}
                    </div>
                  </div>

                  {/* Cauldron Slot Controls */}
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#5c4938]">
                    <span className="font-semibold tabular-nums">
                      Trong vạc: {selectedHerbs.length} / {MAX_CAULDRON_SLOTS} vị
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={fillRandomCombo}
                        disabled={isBrewing}
                        className="inline-flex items-center gap-1 rounded-md border border-[#cbb99b] bg-[#fbf6ec] px-2 py-0.5 font-semibold hover:bg-white cursor-pointer whitespace-nowrap"
                        title="Thử phối nhanh 2–6 nguyên liệu ngẫu nhiên"
                      >
                        <Shuffle className="w-3 h-3" />
                        Thử ngẫu nhiên
                      </button>
                      {selectedHerbs.length > 0 && (
                        <button
                          type="button"
                          onClick={clearCauldron}
                          disabled={isBrewing}
                          className="inline-flex items-center gap-1 rounded-md border border-[#cbb99b] bg-[#fbf6ec] px-2 py-0.5 font-semibold text-[#991b1b] hover:bg-white cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="w-3 h-3" />
                          Xóa vạc
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 16-Slot Compact Cauldron Grid */}
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {Array.from({ length: MAX_CAULDRON_SLOTS }).map((_, slotIdx) => {
                      const hId = selectedHerbs[slotIdx];
                      return (
                        <button
                          key={slotIdx}
                          onClick={() => hId && removeHerbAt(slotIdx)}
                          disabled={!hId || isBrewing}
                          className={`h-12 rounded-lg border flex items-center justify-center transition-colors ${
                            hId
                              ? 'border-[#7c5c3c] bg-[#fbf6ec] hover:border-[#991b1b] cursor-pointer'
                              : 'border-dashed border-[#cbb99b] bg-[#fbf6ec]/55'
                          }`}
                          title={hId ? `Nhấn để bỏ ${HERBS[hId].name}` : `Ô số ${slotIdx + 1}`}
                        >
                          {hId ? (
                            <HerbIconSVG herbId={hId} size={30} />
                          ) : (
                            <span className="text-[10px] text-[#a38b6d] tabular-nums">
                              {slotIdx + 1}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Progress & Brew CTA */}
                <div className="mt-4">
                  {isBrewing && (
                    <div className="mb-2.5">
                      <div className="flex justify-between text-xs font-medium text-[#5c4938] mb-1">
                        <span>Đang nấu {selectedHerbs.length} nguyên liệu...</span>
                        <span className="tabular-nums">{Math.round(brewProgress * 100)}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#dfd1ba] overflow-hidden">
                        <div
                          className="h-full bg-[#2d5a3d] transition-all duration-75"
                          style={{ width: `${brewProgress * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {!hasEnoughSupplies && (
                    <div className="mb-2 rounded-lg border border-[#fca5a5] bg-[#fef2f2] px-3 py-1.5 text-[11px] font-medium text-[#991b1b]">
                      {emptyVials < 1 && labelPaper < 1
                        ? 'Thiếu cả Lọ thủy tinh rỗng và Giấy làm nhãn! Hãy ra Làng mua thêm.'
                        : emptyVials < 1
                          ? 'Hết Lọ thủy tinh rỗng! Hãy ghé Thương Nhân Lữ Hành Thảo Nguyên mua thêm.'
                          : 'Hết Giấy làm nhãn dán! Hãy ghé Tiệm Thủ Công Linh Lan hoặc Thương Nhân mua thêm.'}
                    </div>
                  )}

                  <button
                    onClick={startBrewing}
                    disabled={selectedHerbs.length < 2 || isBrewing || !hasEnoughSupplies}
                    className="w-full rounded-xl bg-[#2d5a3d] py-2.5 px-4 text-sm font-semibold text-white hover:bg-[#234730] disabled:opacity-45 transition-colors cursor-pointer"
                  >
                    {isBrewing
                      ? 'Đang khuấy vạc...'
                      : !hasEnoughSupplies
                        ? 'Thiếu Lọ rỗng hoặc Giấy nhãn'
                        : `Khuấy Vạc (${selectedHerbs.length} vị · -1 Lọ, -1 Giấy)`}
                  </button>
                </div>
              </>
            ) : (
              /* Brew Complete Card */
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center text-center my-auto py-3"
              >
                {brewedResult.isNew && (
                  <div className="mb-2 text-xs font-semibold text-[#b45309]">
                    Khám phá công thức mới trong Sổ Tay!
                  </div>
                )}
                <PotionBottleSVG
                  vial={brewedResult.item.vial}
                  liquidColor={brewedResult.liquidColor}
                  highlightColor={brewedResult.liquidHighlight}
                  quality={brewedResult.item.quality}
                  size={92}
                />
                <h4 className="mt-3 font-display text-lg font-bold text-[#2c221a]">
                  {brewedResult.displayName}
                </h4>
                {(() => {
                  const qMeta = POTION_QUALITY_META[brewedResult.item.quality];
                  return (
                    <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 font-bold ${qMeta.badgeClass}`}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: qMeta.swatchHex }}
                        />
                        {qMeta.label} · Lọ {qMeta.colorName}
                      </span>
                      <span className="font-bold text-[#b45309] tabular-nums">
                        {brewedResult.item.sellPrice} Vàng
                      </span>
                    </div>
                  );
                })()}
                <p className="mt-2.5 text-xs text-[#5c4938] leading-relaxed">
                  {brewedResult.description}
                </p>
                <div className="mt-5 flex w-full gap-2.5">
                  <button
                    onClick={resetForNext}
                    className="flex-1 rounded-xl bg-[#2d5a3d] py-2.5 px-3 text-sm font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer"
                  >
                    Chế Tiếp
                  </button>
                  <button
                    onClick={onClose}
                    className="rounded-xl border border-[#bfa98a] bg-white py-2.5 px-4 text-sm font-semibold text-[#2c221a] hover:bg-[#e9dec9] transition-colors cursor-pointer"
                  >
                    Xong
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
