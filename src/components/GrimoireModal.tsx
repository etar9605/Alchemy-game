import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Check,
  Clock,
  Coins,
  Compass,
  Leaf,
  Lock,
  MapPin,
  Search,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import {
  AcquisitionTier,
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  GuildQuestId,
  GuildQuestState,
  HERBS,
  HerbId,
  INGREDIENT_SUBTYPE_META,
  IngredientSubType,
  NPCS,
  NpcId,
  PlayerGender,
  PotionId,
  RECIPE_LIST,
  RelicId,
  SHOP_DECOR_CATALOG,
  SceneId,
  TimePhase,
  UPGRADES,
  UpgradeId,
  getDecorVendorNpcId,
  getIngredientAcquisition,
  getIngredientGuide,
  getIngredientSubType,
} from '../types/game';
import { TIME_PHASE_VI, getHerbForecast } from '../game/forecast';
import { GUILD_QUEST_DEFS, RELIC_QUEST_ORDER } from '../game/guildQuests';
import {
  evaluateNpcCommission,
  getGatherersForHerb,
  getHerbCommissionReputation,
} from '../game/npcCommissions';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';

const WITCH_BELONGINGS = [
  {
    name: 'Mũ Phù Thủy Bạc',
    img: '/assets/sprites/witch_hat.webp',
    tag: 'Trang phục',
    note: 'Chiếc mũ dạ rộng vành quấn dải băng nâu cài trâm đồng, che nắng che sương mỗi sớm vào rừng.',
  },
  {
    name: 'Áo Choàng Đêm Sao',
    img: '/assets/sprites/cloak.webp',
    tag: 'Trang phục',
    note: 'Tấm áo choàng len mềm thêu họa tiết tinh tú, giữ ấm giữa những đêm sương dày.',
  },
  {
    name: 'Ủng Da Bền Bỉ',
    img: '/assets/sprites/boots.webp',
    tag: 'Trang phục',
    note: 'Đôi ủng da khâu tay giúp bước qua suối đá và rễ cây cổ thụ thật nhẹ nhàng.',
  },
  {
    name: 'Túi Da Thảo Dược',
    img: '/assets/sprites/satchel.webp',
    tag: 'Trang bị',
    note: 'Chiếc túi đeo hông đựng đầy lọ thủy tinh nhỏ và sổ tay ghi chép thảo mộc.',
  },
  {
    name: 'Găng Tay Da Hái Thuốc',
    img: '/assets/sprites/gloves.webp',
    tag: 'Trang bị',
    note: 'Bảo vệ đôi tay khi hái cành tầm xuân gai và hạt dẻ rừng gai.',
  },
  {
    name: 'Kẹp Tóc Trăng Khuyết',
    img: '/assets/sprites/hairpin.webp',
    tag: 'Kỷ vật',
    note: 'Món kỷ vật đính đá ngọc lam giúp cảm nhận luồng ma lực dịu nhẹ trong rừng sâu.',
  },
  {
    name: 'Sách Phép Trăng Khuyết',
    img: '/assets/sprites/grimoire.webp',
    tag: 'Bảo vật',
    note: 'Quyển sổ bìa da mở sẵn toàn bộ công thức cổ truyền từ 2 đến 16 vị của tiệm Rừng Sương.',
  },
  {
    name: 'Cuộn Giấy Công Thức Cổ',
    img: '/assets/sprites/scroll.webp',
    tag: 'Bảo vật',
    note: 'Bản thảo viết tay của bậc thầy giả kim tiền nhiệm về mạch ma lực quanh Làng Sương.',
  },
  {
    name: 'Gương Bạc Soi Ánh Trăng',
    img: '/assets/sprites/mirror.webp',
    tag: 'Bảo vật',
    note: 'Tấm gương nhỏ phản chiếu ánh trăng non để kiểm tra độ tinh khiết của thuốc ma lực.',
  },
  {
    name: 'Chìa Khóa Cổ Tiệm Thuốc',
    img: '/assets/sprites/key.webp',
    tag: 'Bảo vật',
    note: 'Chiếc chìa khóa đồng mở kho hầm ủ tinh chất thảo mộc bí mật dưới sàn gỗ.',
  },
  {
    name: 'Cụm Thạch Anh Tím',
    img: '/assets/sprites/amethyst.webp',
    tag: 'Khoáng thạch',
    note: 'Khối tinh thể giúp ổn định ma lực xung quanh vạc giả kim.',
  },
  {
    name: 'Lọ Hạt Giống Phát Sáng',
    img: '/assets/sprites/seed_jar.webp',
    tag: 'Nguyên liệu',
    note: 'Những hạt giống vàng lấp lánh dùng để ươm mầm hoa rừng sau mỗi mùa thu hoạch.',
  },
  {
    name: 'Chân Nến Đồng Ấm Áp',
    img: '/assets/sprites/candle.webp',
    tag: 'Đồ tiệm',
    note: 'Thắp sáng góc bàn pha chế mỗi tối khi sương mù buông xuống thị trấn.',
  },
  {
    name: 'Bình Gốm Đựng Tinh Chất',
    img: '/assets/sprites/clay_jug.webp',
    tag: 'Đồ tiệm',
    note: 'Giữ nước suối trong vắt lấy từ Suối Ngọc để làm dung môi nấu thuốc.',
  },
  {
    name: 'Bát Gỗ Thảo Mộc Đỏ',
    img: '/assets/sprites/herb_bowl.webp',
    tag: 'Đồ tiệm',
    note: 'Đựng các loại quả mọng và lá thảo dược mới hái về từ bìa rừng.',
  },
  {
    name: 'Túi Vải Nguyên Liệu',
    img: '/assets/sprites/pouch.webp',
    tag: 'Đồ tiệm',
    note: 'Đựng bột rễ cây và thảo mộc sấy khô ngăn nắp trên kệ gỗ.',
  },
  {
    name: 'Bó Thảo Mộc Khô',
    img: '/assets/sprites/herb_bundle.webp',
    tag: 'Đồ tiệm',
    note: 'Hương thơm dịu của hương thảo và bạc hà phơi nắng treo trước cửa tiệm.',
  },
  {
    name: 'Trượng Đá Hổ Phách',
    img: '/assets/sprites/staff.webp',
    tag: 'Kỷ vật khách',
    note: 'Cây trượng phép của Pháp Sư Lyra trong những chuyến khảo sát cổ tích.',
  },
  {
    name: 'Thanh Kiếm Bạc Tuần Tra',
    img: '/assets/sprites/sword.webp',
    tag: 'Kỷ vật khách',
    note: 'Thanh kiếm được bác thợ rèn Gorm tôi luyện dành tặng Hiệp Sĩ Rowan.',
  },
  {
    name: 'Cung Tên Gỗ Sồi',
    img: '/assets/sprites/bow.webp',
    tag: 'Kỷ vật khách',
    note: 'Vũ khí quen thuộc của Thợ Săn Kael và Cung Thủ Phong Vũ trong rừng sâu.',
  },
  {
    name: 'Dao Găm Khắc Cổ Ngữ',
    img: '/assets/sprites/dagger.webp',
    tag: 'Kỷ vật khách',
    note: 'Con dao nhỏ tinh xảo do bác thợ rèn Gorm chế tác để phòng thân và cắt rễ cây quý.',
  },
];

type RecipeTierFilter = 'all' | 'basic' | 'mid' | 'high' | 'grand';
export type GrimoireTabId = 'recipes' | 'herbs' | 'guide' | 'forecast' | 'upgrades' | 'wardrobe';

const TIER_BADGE_CLASSES: Record<AcquisitionTier, string> = {
  easy: 'bg-[#dcfce7] text-[#166534] border-[#bbf7d0]',
  medium: 'bg-[#fef3c7] text-[#92400e] border-[#fde68a]',
  rare: 'bg-[#f3e8ff] text-[#6b21a8] border-[#e9d5ff]',
  npc_shop: 'bg-[#ffedd5] text-[#9a3412] border-[#fed7aa]',
};

interface GrimoireModalProps {
  initialTab?: GrimoireTabId;
  day: number;
  timePhase: TimePhase;
  playerGender: PlayerGender;
  gold: number;
  reputation?: number;
  herbs: Record<HerbId, number>;
  discoveredPotions: PotionId[];
  upgrades: UpgradeId[];
  ownedDecor?: Record<string, number>;
  unlockedRelics?: RelicId[];
  guildQuests?: Partial<Record<GuildQuestId, GuildQuestState>>;
  onBuyUpgrade: (id: UpgradeId) => void;
  onGoToNpcVendor?: (npcId: NpcId) => void;
  onOpenNpcGather?: (npcId: NpcId, herbId?: HerbId) => void;
  onOpenGuildHouse?: (focusQuestId?: GuildQuestId) => void;
  onGoToScene?: (scene: SceneId) => void;
  onClose: () => void;
}

export const GrimoireModal: React.FC<GrimoireModalProps> = ({
  initialTab = 'recipes',
  day,
  timePhase,
  playerGender,
  gold,
  reputation = 0,
  herbs,
  upgrades,
  ownedDecor = {},
  unlockedRelics = [],
  guildQuests = {},
  onBuyUpgrade,
  onGoToNpcVendor,
  onOpenNpcGather,
  onOpenGuildHouse,
  onGoToScene,
  onClose,
}) => {
  const [tab, setTab] = useState<GrimoireTabId>(initialTab);
  const [subTypeFilter, setSubTypeFilter] = useState<'all' | IngredientSubType>('all');
  const [tierFilter, setTierFilter] = useState<'all' | AcquisitionTier>('all');
  const [herbSearch, setHerbSearch] = useState('');
  const [recipeTier, setRecipeTier] = useState<RecipeTierFilter>('all');
  const [recipeSearch, setRecipeSearch] = useState('');
  const [forecastSearch, setForecastSearch] = useState('');
  const [forecastMapFilter, setForecastMapFilter] = useState<'all' | GatheringSceneId>('all');
  const [forecastModeFilter, setForecastModeFilter] = useState<'all' | 'now' | 'rare'>('all');

  const allHerbIds = Object.keys(HERBS) as HerbId[];
  const magicDecorItems = useMemo(
    () => SHOP_DECOR_CATALOG.filter((d) => d.isMagical && !d.relicOnly),
    [],
  );
  const ownedRelicCount = RELIC_QUEST_ORDER.filter(
    (rId) =>
      unlockedRelics.includes(rId) ||
      (ownedDecor[rId] || 0) > 0 ||
      guildQuests[rId]?.stage === 'completed',
  ).length;
  const ownedMagicDecorCount = magicDecorItems.filter((d) => (ownedDecor[d.id] || 0) > 0).length;
  const totalMagicItems = UPGRADES.length + RELIC_QUEST_ORDER.length + magicDecorItems.length;
  const ownedMagicItems = upgrades.length + ownedRelicCount + ownedMagicDecorCount;

  const hasCompass =
    upgrades.includes('divination_compass') || upgrades.includes('astrology_lens');
  const hasAstrology = upgrades.includes('astrology_lens');
  const hasStarChime = upgrades.includes('star_chime');
  const forecastDaysAhead: 1 | 3 = hasAstrology ? 3 : 1;

  const forecastEntries = useMemo(() => {
    if (!hasCompass) return [];
    const list = allHerbIds
      .map((id) => getHerbForecast(id, day, timePhase, forecastDaysAhead, hasStarChime))
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    list.sort((a, b) => {
      if (a.spawningNow !== b.spawningNow) return a.spawningNow ? -1 : 1;
      const aHas = a.upcomingWindows.length > 0;
      const bHas = b.upcomingWindows.length > 0;
      if (aHas !== bHas) return aHas ? -1 : 1;
      if (aHas && bHas) {
        const aFirst = a.upcomingWindows[0];
        const bFirst = b.upcomingWindows[0];
        if (aFirst.dayOffset !== bFirst.dayOffset) return aFirst.dayOffset - bFirst.dayOffset;
      }
      return b.chancePctNow - a.chancePctNow;
    });
    return list;
  }, [allHerbIds, day, forecastDaysAhead, hasCompass, hasStarChime, timePhase]);

  const spawningNowCount = useMemo(
    () => forecastEntries.filter((e) => e.spawningNow).length,
    [forecastEntries],
  );

  const filteredForecasts = useMemo(() => {
    const q = forecastSearch.trim().toLowerCase();
    return forecastEntries.filter((entry) => {
      if (forecastMapFilter !== 'all' && entry.scene !== forecastMapFilter) return false;
      if (forecastModeFilter === 'now' && !entry.spawningNow) return false;
      if (
        forecastModeFilter === 'rare' &&
        getIngredientAcquisition(entry.herbId).tier !== 'rare'
      ) {
        return false;
      }
      if (!q) return true;
      const herb = HERBS[entry.herbId];
      const mapName = GATHERING_SCENES_META[entry.scene].name.toLowerCase();
      return herb.name.toLowerCase().includes(q) || mapName.includes(q);
    });
  }, [forecastEntries, forecastMapFilter, forecastModeFilter, forecastSearch]);

  const subTypeCounts = INGREDIENT_SUBTYPE_META.reduce(
    (acc, item) => {
      acc[item.id] = allHerbIds.filter((id) => getIngredientSubType(id) === item.id).length;
      return acc;
    },
    {} as Record<IngredientSubType, number>,
  );

  const countBasic = RECIPE_LIST.filter((r) => r.ingredients.length <= 3).length;
  const countMid = RECIPE_LIST.filter(
    (r) => r.ingredients.length >= 4 && r.ingredients.length <= 6,
  ).length;
  const countHigh = RECIPE_LIST.filter(
    (r) => r.ingredients.length >= 7 && r.ingredients.length <= 10,
  ).length;
  const countGrand = RECIPE_LIST.filter((r) => r.ingredients.length >= 12).length;

  const filteredRecipes = RECIPE_LIST.filter((r) => {
    const len = r.ingredients.length;
    if (recipeTier === 'basic' && len > 3) return false;
    if (recipeTier === 'mid' && (len < 4 || len > 6)) return false;
    if (recipeTier === 'high' && (len < 7 || len > 10)) return false;
    if (recipeTier === 'grand' && len < 12) return false;
    const q = recipeSearch.trim().toLowerCase();
    if (!q) return true;
    const matchName = r.name.toLowerCase().includes(q) || r.effectTag.toLowerCase().includes(q);
    const matchIng = r.ingredients.some((h) => HERBS[h].name.toLowerCase().includes(q));
    return matchName || matchIng;
  });

  const filteredHerbIds = allHerbIds.filter((id) => {
    if (subTypeFilter !== 'all' && getIngredientSubType(id) !== subTypeFilter) return false;
    const acq = getIngredientAcquisition(id);
    if (tierFilter !== 'all' && acq.tier !== tierFilter) return false;
    const q = herbSearch.trim().toLowerCase();
    if (!q) return true;
    const guide = getIngredientGuide(id);
    return (
      HERBS[id].name.toLowerCase().includes(q) ||
      HERBS[id].zone.toLowerCase().includes(q) ||
      acq.sourceLabel.toLowerCase().includes(q) ||
      guide.subTypeLabel.toLowerCase().includes(q) ||
      guide.summaryLocation.toLowerCase().includes(q)
    );
  });

  const handleInspectIngredientGuide = (herbId: HerbId) => {
    soundEngine.playTalk();
    setSubTypeFilter('all');
    setTierFilter('all');
    setHerbSearch(HERBS[herbId].name);
    setTab('guide');
  };

  const renderCategoryAndTierFilters = () => (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative min-w-[200px] flex-1 max-w-[300px]">
          <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={herbSearch}
            onChange={(e) => setHerbSearch(e.target.value)}
            placeholder="Tìm tên nguyên liệu, loài hoa, NPC..."
            className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-7 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#5d4677]"
          />
          {herbSearch && (
            <button
              type="button"
              onClick={() => setHerbSearch('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7c6955] hover:text-[#2c221a] cursor-pointer"
              aria-label="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Acquisition Tier Filter */}
        <div className="flex flex-wrap items-center gap-1 text-xs">
          {(
            [
              { id: 'all', label: 'Mọi nguồn' },
              { id: 'easy', label: 'Dễ tìm' },
              { id: 'medium', label: 'Trung bình' },
              { id: 'rare', label: 'Hiếm' },
              { id: 'npc_shop', label: 'Mua ở NPC' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTierFilter(t.id)}
              className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tierFilter === t.id
                  ? 'border-[#5d4677] bg-[#5d4677] text-white'
                  : 'border-[#dfd1ba] bg-white text-[#5c4938] hover:bg-[#f3ead8]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Granular 9-Category Classification Filter */}
      <div className="flex flex-wrap gap-1 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[11px] font-semibold">
        <button
          type="button"
          onClick={() => setSubTypeFilter('all')}
          className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
            subTypeFilter === 'all'
              ? 'bg-[#5d4677] text-white shadow-sm'
              : 'text-[#5c4938] hover:bg-[#e5d8c3]'
          }`}
        >
          Tất cả ({allHerbIds.length})
        </button>
        {INGREDIENT_SUBTYPE_META.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSubTypeFilter(cat.id)}
            className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
              subTypeFilter === cat.id
                ? 'bg-[#5d4677] text-white shadow-sm'
                : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            {cat.label} ({subTypeCounts[cat.id]})
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-5 sm:px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#5d4677]" />
            <h2 className="font-display text-lg sm:text-xl font-bold">
              Dược Thư — Công Thức &amp; Cẩm Nang Nguyên Liệu
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#b45309] tabular-nums whitespace-nowrap">
              <Coins className="w-4 h-4" />
              {gold} Vàng
            </span>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
              aria-label="Đóng Dược Thư"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div role="tablist" className="no-scrollbar shrink-0 flex gap-0.5 overflow-x-auto border-b border-[#e5d8c3] bg-[#f7f0e2] px-3 sm:px-5">
          <button
            onClick={() => setTab('recipes')}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'recipes' ? 'border-[#5d4677] text-[#2c221a]' : 'border-transparent text-[#6d5a47] hover:text-[#2c221a] hover:border-[#cbb99b]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Công Thức ({RECIPE_LIST.length})</span>
          </button>
          <button
            onClick={() => setTab('guide')}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'guide' ? 'border-[#5d4677] text-[#2c221a]' : 'border-transparent text-[#6d5a47] hover:text-[#2c221a] hover:border-[#cbb99b]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Cách Kiếm Nguyên Liệu</span>
          </button>
          <button
            onClick={() => setTab('forecast')}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'forecast' ? 'border-[#5d4677] text-[#2c221a]' : 'border-transparent text-[#6d5a47] hover:text-[#2c221a] hover:border-[#cbb99b]'
            }`}
          >
            {hasCompass ? <Sparkles className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              Dự Báo Thảo Mộc{hasCompass ? ` (${spawningNowCount} đang mọc)` : ''}
            </span>
          </button>
          <button
            onClick={() => setTab('herbs')}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'herbs' ? 'border-[#5d4677] text-[#2c221a]' : 'border-transparent text-[#6d5a47] hover:text-[#2c221a] hover:border-[#cbb99b]'
            }`}
          >
            <Leaf className="w-4 h-4" />
            <span>Phân Loại ({allHerbIds.length})</span>
          </button>
          <button
            onClick={() => setTab('upgrades')}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'upgrades' ? 'border-[#5d4677] text-[#2c221a]' : 'border-transparent text-[#6d5a47] hover:text-[#2c221a] hover:border-[#cbb99b]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Vật Phẩm Ma Thuật ({ownedMagicItems}/{totalMagicItems})</span>
          </button>
          <button
            onClick={() => setTab('wardrobe')}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-2.5 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'wardrobe' ? 'border-[#5d4677] text-[#2c221a]' : 'border-transparent text-[#6d5a47] hover:text-[#2c221a] hover:border-[#cbb99b]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Hành Trang</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {tab === 'recipes' && (
            <div className="space-y-4">
              <p className="text-xs text-[#6d5a47]">
                Mẹo: nhấn vào nguyên liệu dưới mỗi công thức để xem cách kiếm.
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex flex-wrap rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-xs font-semibold">
                  {(
                    [
                      { id: 'all', label: `Tất cả (${RECIPE_LIST.length})` },
                      { id: 'basic', label: `2–3 vị (${countBasic})` },
                      { id: 'mid', label: `4–6 vị (${countMid})` },
                      { id: 'high', label: `7–10 vị (${countHigh})` },
                      { id: 'grand', label: `12–16 vị (${countGrand})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setRecipeTier(f.id)}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                        recipeTier === f.id
                          ? 'bg-[#5d4677] text-white'
                          : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[180px] flex-1 max-w-[240px]">
                  <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={recipeSearch}
                    onChange={(e) => setRecipeSearch(e.target.value)}
                    placeholder="Tìm tên thuốc / nguyên liệu..."
                    className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-2.5 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#5d4677]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredRecipes.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-start gap-3.5 rounded-xl border border-[#dfd1ba] bg-white p-4"
                  >
                    <PotionBottleSVG
                      vial="round"
                      liquidColor={r.liquidColor}
                      highlightColor={r.liquidHighlight}
                      size={50}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-bold">{r.name}</h4>
                        <span className="text-xs font-semibold text-[#b45309] tabular-nums shrink-0">
                          {r.basePrice} Vàng
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-[#5d4677] mt-0.5">
                        {r.effectTag}
                      </div>
                      <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">
                        {r.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {r.ingredients.map((hId, i) => {
                          const held = herbs[hId] || 0;
                          return (
                            <button
                              type="button"
                              key={`${hId}-${i}`}
                              onClick={() => handleInspectIngredientGuide(hId)}
                              title={`Nhấn để xem cách kiếm ${HERBS[hId].name}`}
                              className={`inline-flex items-center gap-1 text-[11px] rounded px-2 py-0.5 transition-colors cursor-pointer ${
                                held > 0
                                  ? 'text-[#166534] bg-[#edf7f0] border border-[#cde5d5] hover:bg-[#dcfce7]'
                                  : 'text-[#47382b] bg-[#f3ead8] hover:bg-[#e5d8c3]'
                              }`}
                            >
                              <HerbIconSVG herbId={hId} size={15} />
                              {HERBS[hId].name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* NEW TAB: Step-by-Step Gathering Guide for EVERY Ingredient */}
          {tab === 'guide' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#b5dfd8] bg-[#edf8f6] px-4 py-3 text-xs text-[#134e4a] leading-relaxed">
                <strong className="font-bold">Cẩm Nang Thu Thập Từng Bước:</strong> Gõ tên nguyên liệu bạn cần hoặc lọc theo nhóm (Hoa, Hạt, Quả, Rễ, Côn trùng, Khoáng...) để xem rõ <strong>đi bản đồ nào, gặp NPC nào, mua món gì</strong> và nhấn nút đi tới ngay!
              </div>

              {renderCategoryAndTierFilters()}

              <div className="text-xs text-[#6d5a47]">
                Đang hiển thị <strong>{filteredHerbIds.length}</strong> / {allHerbIds.length} nguyên liệu
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredHerbIds.map((id) => {
                  const h = HERBS[id];
                  const guide = getIngredientGuide(id);
                  const vendorNpc = guide.vendorNpcId ? NPCS[guide.vendorNpcId] : null;
                  const gatherers = getGatherersForHerb(id);
                  const reqRep = getHerbCommissionReputation(id);
                  const gatherUnlocked = reputation >= reqRep;
                  return (
                    <div
                      key={id}
                      className="flex flex-col justify-between rounded-xl border border-[#dfd1ba] bg-white p-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-start gap-3">
                          <div className="rounded-xl bg-[#f7f0e2] border border-[#e5d8c3] p-1.5 shrink-0">
                            <HerbIconSVG herbId={id} size={44} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-display text-sm font-bold text-[#2c221a] truncate">
                                {h.name}
                              </h4>
                              <span className="text-xs font-semibold text-[#5d4677] tabular-nums shrink-0">
                                Túi: {herbs[id] || 0}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-[#f3ead8] px-1.5 py-0.5 text-[10px] font-semibold text-[#5c4938]">
                                {guide.subTypeLabel}
                              </span>
                              <span
                                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${TIER_BADGE_CLASSES[guide.tier]}`}
                              >
                                {guide.tierLabel}
                              </span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-[#0f766e]">
                              <MapPin className="w-3 h-3 shrink-0" />
                              <span className="truncate">{guide.summaryLocation}</span>
                            </div>
                          </div>
                        </div>

                        <ol className="mt-3 space-y-1.5 rounded-lg bg-[#faf6ee] border border-[#efe5d5] p-3 text-xs text-[#47382b] leading-relaxed">
                          {guide.steps.map((step, sIdx) => (
                            <li key={sIdx}>{step}</li>
                          ))}
                        </ol>

                        <div className="mt-2.5 rounded-lg border border-[#e5d8c3] bg-[#f7f0e2] px-3 py-2 text-[11px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#47382b]">Nhờ NPC thu thập:</span>
                            <span
                              className={`font-semibold tabular-nums ${
                                gatherUnlocked ? 'text-[#166534]' : 'text-[#9a3412]'
                              }`}
                            >
                              {gatherUnlocked
                                ? `Đã mở (≥ ${reqRep} Uy tín)`
                                : `Cần ${reqRep} Uy tín (hiện có ${reputation})`}
                            </span>
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {gatherers.map((gNpcId) => {
                              const gNpc = NPCS[gNpcId];
                              const quote = evaluateNpcCommission({
                                npcId: gNpcId,
                                herbId: id,
                                amount: 1,
                                reputation,
                                npcHearts: 0,
                                currentDay: day,
                                currentClockMinute: 420,
                              });
                              const pName = quote.partnerNpcId
                                ? NPCS[quote.partnerNpcId].name
                                : null;
                              return gatherUnlocked && onOpenNpcGather ? (
                                <button
                                  key={gNpcId}
                                  type="button"
                                  onClick={() => onOpenNpcGather(gNpcId, id)}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#cbb99b] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#2c221a] hover:border-[#5d4677] hover:bg-[#f4effa] transition-colors cursor-pointer"
                                  title={
                                    pName
                                      ? `Nhờ ${gNpc.name} (sẽ rủ thêm ${pName}) · ~${quote.totalGold} Vàng`
                                      : `Nhờ ${gNpc.name} · ~${quote.totalGold} Vàng`
                                  }
                                >
                                  <span>{gNpc.name}</span>
                                  {pName && (
                                    <span className="text-[10px] text-[#5d4677]">(+{pName})</span>
                                  )}
                                </button>
                              ) : (
                                <span
                                  key={gNpcId}
                                  className="inline-flex items-center gap-1 rounded-md border border-[#e5d8c3] bg-white/75 px-2 py-0.5 text-[11px] text-[#6d5a47]"
                                >
                                  {!gatherUnlocked && <Lock className="w-2.5 h-2.5" />}
                                  <span>{gNpc.name}</span>
                                  {pName && <span className="text-[10px]">(+{pName})</span>}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {guide.targetScene !== 'plaza' && guide.targetScene !== 'shop' && onGoToScene && (
                          <button
                            type="button"
                            onClick={() => {
                              onGoToScene(guide.targetScene);
                              onClose();
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            Đến {GATHERING_SCENES_META[guide.targetScene as GatheringSceneId]?.shortLabel || 'Bản Đồ'}
                          </button>
                        )}
                        {vendorNpc && onGoToNpcVendor && (
                          <button
                            type="button"
                            onClick={() => onGoToNpcVendor(vendorNpc.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                          >
                            <Store className="w-3.5 h-3.5" />
                            Ghé {vendorNpc.name}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Categorized Ingredients Encyclopedia */}
          {tab === 'herbs' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] px-4 py-3 text-xs text-[#47382b] leading-relaxed">
                Tất cả <strong className="text-[#5d4677]">{allHerbIds.length} nguyên liệu</strong> được phân loại rõ thành 9 nhóm: Hoa, Thực vật &amp; Dây leo, Rễ &amp; Vỏ cây, Quả, Hạt, Nấm &amp; Rêu, Côn trùng &amp; Sinh vật, Khoáng thạch và Gia vị.
              </div>

              {renderCategoryAndTierFilters()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredHerbIds.map((id) => {
                  const h = HERBS[id];
                  const guide = getIngredientGuide(id);
                  const vendorNpc = guide.vendorNpcId ? NPCS[guide.vendorNpcId] : null;
                  const gatherers = getGatherersForHerb(id);
                  const reqRep = getHerbCommissionReputation(id);
                  const gatherUnlocked = reputation >= reqRep;
                  return (
                    <div
                      key={id}
                      className="flex items-start gap-3.5 rounded-xl border border-[#dfd1ba] bg-white p-4"
                    >
                      <HerbIconSVG herbId={id} size={48} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-sm font-bold truncate">{h.name}</h4>
                          <span className="text-xs font-semibold text-[#5d4677] tabular-nums shrink-0">
                            Đang có: {herbs[id] || 0}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#f3ead8] px-1.5 py-0.5 text-[10px] font-semibold text-[#5c4938]">
                            {guide.subTypeLabel}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${TIER_BADGE_CLASSES[guide.tier]}`}
                          >
                            {guide.tierLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">
                          {h.description}
                        </p>
                        <div className="mt-2 rounded-lg bg-[#faf6ee] border border-[#efe5d5] px-2.5 py-1.5 text-[11px] text-[#47382b]">
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-semibold">Nhờ thu thập:</span>
                            <span
                              className={`text-[10px] font-semibold tabular-nums ${
                                gatherUnlocked ? 'text-[#166534]' : 'text-[#9a3412]'
                              }`}
                            >
                              {gatherUnlocked
                                ? `${gatherers.map((nid) => NPCS[nid].name).join(', ')}`
                                : `Cần ${reqRep} Uy tín (${gatherers.map((nid) => NPCS[nid].name).join(', ')})`}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleInspectIngredientGuide(id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f7f0e2] px-2.5 py-1 text-[11px] font-semibold text-[#0f766e] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
                          >
                            <Compass className="w-3 h-3" />
                            Xem cách kiếm
                          </button>
                          {gatherUnlocked && onOpenNpcGather && gatherers[0] && (
                            <button
                              type="button"
                              onClick={() => onOpenNpcGather(gatherers[0], id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
                            >
                              Nhờ {NPCS[gatherers[0]].name}
                            </button>
                          )}
                          {vendorNpc && onGoToNpcVendor && (
                            <button
                              type="button"
                              onClick={() => onGoToNpcVendor(vendorNpc.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                            >
                              <Store className="w-3 h-3" />
                              Ghé {vendorNpc.name}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ASTROLOGICAL HERB FORECAST TAB (Unlocked via Pháp Sư Lyra's Divination Items) */}
          {tab === 'forecast' && (
            <div className="space-y-4">
              {!hasCompass ? (
                <div className="rounded-2xl border border-[#d8ccf2] bg-gradient-to-br from-[#f8f5ff] to-[#f3ead8] p-6 text-center space-y-4">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-[#edf7f0] border border-[#cde5d5] flex items-center justify-center text-[#5d4677]">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div className="max-w-lg mx-auto space-y-2">
                    <h3 className="font-display text-lg font-bold text-[#3b1d6b]">
                      Thiên Văn Đài Thảo Mộc Đang Khóa
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4c3a5c] leading-relaxed">
                      Thảo mộc và nguyên liệu quý ngoài hoang dã chỉ xuất hiện rải rác theo từng{' '}
                      <strong>buổi trong ngày</strong> và <strong>chu kỳ ngày</strong>. Để xem trước
                      chính xác nguyên liệu nào sắp mọc ở bản đồ nào và tỉ lệ xuất hiện, hãy mua{' '}
                      <strong>bảo vật chiêm tinh</strong> tại quầy của{' '}
                      <strong>Pháp Sư Lyra (Hiền Giả &amp; Nhà Chiêm Tinh)</strong> ở Quảng Trường!
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-2xl mx-auto">
                    <div className="rounded-xl border border-[#e0d4f5] bg-white p-3">
                      <div className="text-xs font-bold text-[#5d4677]">
                        La Bàn Dò Mạch Thảo Mộc
                      </div>
                      <div className="text-[11px] font-semibold text-[#b45309] mt-0.5">75 Vàng</div>
                      <p className="text-[11px] text-[#5c4938] mt-1 leading-relaxed">
                        Mở khóa Dự Báo trong ngày: thấy rõ thảo mộc đang mọc ngay &amp; khung giờ sắp nở hôm nay.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#e0d4f5] bg-white p-3">
                      <div className="text-xs font-bold text-[#5d4677]">
                        Kính Chiêm Tinh 3 Ngày
                      </div>
                      <div className="text-[11px] font-semibold text-[#b45309] mt-0.5">145 Vàng</div>
                      <p className="text-[11px] text-[#5c4938] mt-1 leading-relaxed">
                        Tiên đoán trước mạch thảo mộc quý suốt 3 ngày liền kèm thời điểm vàng trên 9 bản đồ.
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#e0d4f5] bg-white p-3">
                      <div className="text-xs font-bold text-[#5d4677]">
                        Chuông Gió Dẫn Tinh
                      </div>
                      <div className="text-[11px] font-semibold text-[#b45309] mt-0.5">110 Vàng</div>
                      <p className="text-[11px] text-[#5c4938] mt-1 leading-relaxed">
                        Khuếch đại mạch đất, tăng tỷ lệ xuất hiện nguyên liệu hiếm (+45%) và thêm điểm thu thập.
                      </p>
                    </div>
                  </div>

                  {onGoToNpcVendor && (
                    <button
                      type="button"
                      onClick={() => onGoToNpcVendor('lyra')}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#5d4677] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4a3761] shadow-md transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      Ghé Quầy Chiêm Tinh Pháp Sư Lyra
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {/* Active Divination Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d8ccf2] bg-[#f5f0ff] px-4 py-3 text-xs text-[#3b1d6b]">
                    <div className="space-y-0.5">
                      <div className="font-bold flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#5d4677]" />
                        <span>
                          Đang soi mạch: Ngày {day} · {TIME_PHASE_VI[timePhase]} (Tầm nhìn:{' '}
                          {hasAstrology ? '3 ngày tới' : 'Hôm nay'})
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5c4678]">
                        Hiện có <strong>{spawningNowCount}</strong> nguyên liệu đang xuất hiện trên 9 bản đồ.
                        {hasStarChime
                          ? ' Chuông Gió Dẫn Tinh đang tăng mạnh tỉ lệ mọc đồ hiếm!'
                          : ' Mỗi bản đồ chỉ mọc 2–4 điểm mỗi buổi — hãy đi đúng khung giờ!'}
                      </p>
                    </div>
                    {(!hasAstrology || !hasStarChime) && onGoToNpcVendor && (
                      <button
                        type="button"
                        onClick={() => onGoToNpcVendor('lyra')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#5d4677] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer shrink-0"
                      >
                        <Store className="w-3.5 h-3.5" />
                        Tìm mua ở Pháp Sư Lyra
                      </button>
                    )}
                  </div>

                  {/* Forecast Filters */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="relative min-w-[200px] flex-1 max-w-[280px]">
                        <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={forecastSearch}
                          onChange={(e) => setForecastSearch(e.target.value)}
                          placeholder="Tìm tên thảo mộc hoặc bản đồ..."
                          className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-7 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#5d4677]"
                        />
                        {forecastSearch && (
                          <button
                            type="button"
                            onClick={() => setForecastSearch('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7c6955] hover:text-[#2c221a] cursor-pointer"
                            aria-label="Xóa tìm kiếm"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                        {(
                          [
                            { id: 'all', label: `Tất cả (${forecastEntries.length})` },
                            { id: 'now', label: `Đang mọc ngay (${spawningNowCount})` },
                            { id: 'rare', label: 'Nguyên liệu hiếm' },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => setForecastModeFilter(mode.id)}
                            className={`rounded-lg border px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                              forecastModeFilter === mode.id
                                ? 'border-[#5d4677] bg-[#5d4677] text-white'
                                : 'border-[#dfd1ba] bg-white text-[#5c4938] hover:bg-[#f3ead8]'
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Map Filter Pills */}
                    <div className="flex flex-wrap gap-1 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] p-1 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setForecastMapFilter('all')}
                        className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                          forecastMapFilter === 'all'
                            ? 'bg-[#5d4677] text-white shadow-sm'
                            : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                        }`}
                      >
                        Mọi bản đồ ({GATHERING_SCENE_IDS.length})
                      </button>
                      {GATHERING_SCENE_IDS.map((sceneId) => (
                        <button
                          key={sceneId}
                          type="button"
                          onClick={() => setForecastMapFilter(sceneId)}
                          className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                            forecastMapFilter === sceneId
                              ? 'bg-[#5d4677] text-white shadow-sm'
                              : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                          }`}
                        >
                          {GATHERING_SCENES_META[sceneId].shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Forecast Cards Grid */}
                  {filteredForecasts.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#d8ccf2] bg-white p-6 text-center text-xs text-[#6d5a47]">
                      Không tìm thấy nguyên liệu phù hợp bộ lọc hiện tại.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {filteredForecasts.map((entry) => {
                        const herb = HERBS[entry.herbId];
                        const acq = getIngredientAcquisition(entry.herbId);
                        const mapMeta = GATHERING_SCENES_META[entry.scene];
                        const futureWindows = entry.upcomingWindows.filter((w) => !w.isNow);

                        return (
                          <div
                            key={entry.herbId}
                            className={`flex flex-col justify-between rounded-xl border p-3.5 shadow-sm transition-colors ${
                              entry.spawningNow
                                ? 'border-[#86efac] bg-[#f5fdf7]'
                                : 'border-[#dfd1ba] bg-white'
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="rounded-xl bg-[#f7f0e2] border border-[#e5d8c3] p-1.5 shrink-0">
                                <HerbIconSVG herbId={entry.herbId} size={42} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h4 className="font-display text-sm font-bold text-[#2c221a] truncate">
                                    {herb.name}
                                  </h4>
                                  <span className="text-[11px] font-semibold text-[#5d4677] tabular-nums shrink-0">
                                    Túi: {herbs[entry.herbId] || 0}
                                  </span>
                                </div>

                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span className="inline-flex items-center gap-0.5 rounded bg-[#f3ead8] px-1.5 py-0.5 text-[10px] font-semibold text-[#47382b]">
                                    <MapPin className="w-2.5 h-2.5" />
                                    {mapMeta.name}
                                  </span>
                                  <span
                                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${TIER_BADGE_CLASSES[acq.tier]}`}
                                  >
                                    {acq.tierLabel}
                                  </span>
                                  <span className="rounded bg-[#f3ead8] px-1.5 py-0.5 text-[10px] font-semibold text-[#5c4938] tabular-nums">
                                    Tỉ lệ hiện tại: ~{entry.chancePctNow}%
                                  </span>
                                </div>

                                <div className="mt-2 space-y-1 text-[11px]">
                                  <div className="flex items-center gap-1 text-[#5c4938]">
                                    <Clock className="w-3 h-3 text-[#5d4677] shrink-0" />
                                    <span>
                                      Ưa thích:{' '}
                                      <strong>
                                        {entry.preferredPhases.map((p) => TIME_PHASE_VI[p]).join(', ')}
                                      </strong>
                                    </span>
                                  </div>

                                  {entry.spawningNow ? (
                                    <div className="inline-flex items-center gap-1 rounded-md bg-[#7b4f9e] px-2 py-0.5 text-[10px] font-bold text-white">
                                      <Sparkles className="w-3 h-3" />
                                      Đang mọc ngay lúc này tại {mapMeta.shortLabel}!
                                    </div>
                                  ) : futureWindows.length > 0 ? (
                                    <div className="text-[#4c1d95] font-medium">
                                      Sắp mọc:{' '}
                                      {futureWindows
                                        .slice(0, 3)
                                        .map((w) =>
                                          w.dayOffset === 0
                                            ? `Hôm nay (${TIME_PHASE_VI[w.phase]})`
                                            : `Ngày ${w.day} (${TIME_PHASE_VI[w.phase]})`,
                                        )
                                        .join(' · ')}
                                    </div>
                                  ) : (
                                    <div className="text-[#8a7560] italic">
                                      Chưa thấy mạch nở trong {forecastDaysAhead} ngày tới.
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>

                            {onGoToScene && (
                              <div className="mt-2.5 flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onGoToScene(entry.scene);
                                    onClose();
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-white transition-colors cursor-pointer ${
                                    entry.spawningNow
                                      ? 'bg-[#7b4f9e] hover:bg-[#673f87]'
                                      : 'bg-[#5d4677] hover:bg-[#4a3761]'
                                  }`}
                                >
                                  <Compass className="w-3.5 h-3.5" />
                                  {entry.spawningNow
                                    ? `Đi hái ngay (${mapMeta.shortLabel})`
                                    : `Đến ${mapMeta.shortLabel}`}
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'upgrades' && (
            <div className="space-y-6">
              {/* 1. Magical Relics earned from Guild quests & events */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[#2c221a]">
                    Bảo Vật Phép Thuật Từ Ủy Thác &amp; Sự Kiện ({ownedRelicCount}/{RELIC_QUEST_ORDER.length})
                  </h4>
                  <span className="text-[11px] text-[#6d5a47]">
                    Thu hồi qua Hội Mạo Hiểm Giả &amp; sự kiện kỳ bí
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {RELIC_QUEST_ORDER.map((relicId) => {
                    const qDef = GUILD_QUEST_DEFS[relicId];
                    const stage = guildQuests[relicId]?.stage || 'undiscovered';
                    const isOwned =
                      unlockedRelics.includes(relicId) ||
                      (ownedDecor[relicId] || 0) > 0 ||
                      stage === 'completed';
                    return (
                      <div
                        key={relicId}
                        className={`flex flex-col justify-between rounded-xl border p-4 ${
                          isOwned
                            ? 'border-[#c4b5fd] bg-[#faf7ff]'
                            : 'border-[#dfd1ba] bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={qDef.relicImg}
                            alt={qDef.relicName}
                            referrerPolicy="no-referrer"
                            className={`w-12 h-12 object-contain shrink-0 ${
                              isOwned ? '' : 'opacity-70 grayscale-[35%]'
                            }`}
                            draggable={false}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="font-display text-sm font-bold text-[#2c221a]">
                                {qDef.relicName}
                              </h5>
                              <span className="text-[11px] font-semibold text-[#5d4677] shrink-0">
                                Bảo vật sự kiện
                              </span>
                            </div>
                            <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">
                              {qDef.powerSummary}
                            </p>
                            <div className="mt-1.5 text-[11px] font-semibold text-[#6d5a47]">
                              Địa điểm: {qDef.locationLabel}
                            </div>
                          </div>
                        </div>
                        <div className="mt-3.5 flex items-center justify-between gap-2">
                          {isOwned ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5d4677]">
                              <Check className="w-4 h-4" /> Đã thu hồi &amp; cất trong kho bày tiệm
                            </span>
                          ) : (
                            <>
                              <span className="text-[11px] font-semibold text-[#92400e]">
                                {stage === 'undiscovered'
                                  ? 'Chưa gặp sự kiện ngoài rừng'
                                  : stage === 'encountered'
                                    ? 'Đã phát hiện — chờ đăng ủy thác'
                                    : stage === 'posted'
                                      ? 'Đã đăng bảng — chờ người nhận'
                                      : 'Đã có đội nhận — chờ xuất phát'}
                              </span>
                              {onOpenGuildHouse && stage !== 'undiscovered' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onOpenGuildHouse(relicId);
                                  }}
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                                >
                                  <Compass className="w-3.5 h-3.5" />
                                  Mở Hội Mạo Hiểm Giả
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Shop Magical Tools & Upgrades */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[#2c221a]">
                    Vật Phẩm Ma Thuật &amp; Dụng Cụ Tiệm Thuốc ({upgrades.length}/{UPGRADES.length})
                  </h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {UPGRADES.map((u) => {
                    const owned = upgrades.includes(u.id);
                    const canAfford = gold >= u.cost;
                    const vendorNpc = u.vendorOnlyNpcId ? NPCS[u.vendorOnlyNpcId] : null;
                    return (
                      <div
                        key={u.id}
                        className="flex flex-col justify-between rounded-xl border border-[#dfd1ba] bg-white p-4"
                      >
                        <div className="flex items-start gap-3">
                          <img
                            src={u.iconImg}
                            alt={u.name}
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 object-contain shrink-0"
                            draggable={false}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-display text-sm font-bold">{u.name}</h4>
                              <span className="text-xs font-semibold text-[#5d4677] shrink-0">
                                {u.effectLabel}
                              </span>
                            </div>
                            <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">
                              {u.description}
                            </p>
                            {vendorNpc && (
                              <div className="mt-1.5 text-[11px] font-semibold text-[#5d4677]">
                                Bán độc quyền tại quầy {vendorNpc.name} (Quảng Trường)
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-sm font-bold text-[#b45309] tabular-nums">
                            {u.cost} Vàng
                          </span>
                          {owned ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#5d4677]">
                              <Check className="w-4 h-4" /> Đã sở hữu
                            </span>
                          ) : vendorNpc && onGoToNpcVendor ? (
                            <button
                              type="button"
                              onClick={() => onGoToNpcVendor(vendorNpc.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Mua tại {vendorNpc.name}
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                soundEngine.playCoin();
                                onBuyUpgrade(u.id);
                              }}
                              disabled={!canAfford}
                              className="rounded-xl bg-[#5d4677] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#4a3761] disabled:opacity-45 transition-colors cursor-pointer"
                            >
                              Mua Vật Phẩm
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Magical Curios & Arcane Books (excluding raw ingredients) */}
              {magicDecorItems.length > 0 && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="font-display text-sm font-bold text-[#2c221a]">
                      Cổ Thư &amp; Đồ Ma Thuật Trưng Bày ({ownedMagicDecorCount}/{magicDecorItems.length})
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {magicDecorItems.map((item) => {
                      const count = ownedDecor[item.id] || 0;
                      const vendorId = getDecorVendorNpcId(item) || 'ba_tung';
                      const vendorName = NPCS[vendorId].name;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#dfd1ba] bg-white p-3.5"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.img}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 object-contain shrink-0"
                              draggable={false}
                            />
                            <div className="min-w-0">
                              <h5 className="font-display text-xs font-bold text-[#2c221a] truncate">
                                {item.name}
                              </h5>
                              <div className="text-[11px] text-[#6d5a47] mt-0.5 tabular-nums">
                                {item.price} Vàng · {count > 0 ? `Đang có ×${count}` : `Bán tại ${vendorName}`}
                              </div>
                            </div>
                          </div>
                          {onGoToNpcVendor && (
                            <button
                              type="button"
                              onClick={() => onGoToNpcVendor(vendorId)}
                              className="shrink-0 rounded-lg border border-[#bfa98a] bg-[#f7f0e2] px-2.5 py-1 text-[11px] font-semibold text-[#2c221a] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
                            >
                              Tới {vendorName}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'wardrobe' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] p-4">
                <img
                  src={
                    playerGender === 'male'
                      ? '/assets/sprites/player_witch_male.webp'
                      : '/assets/sprites/player_witch.webp'
                  }
                  alt="Nhân vật hiện tại"
                  referrerPolicy="no-referrer"
                  className="h-24 w-auto object-contain shrink-0"
                  draggable={false}
                />
                <div>
                  <div className="text-xs font-semibold text-[#5d4677]">Nhân Vật Chính</div>
                  <h4 className="font-display text-base font-bold">
                    {playerGender === 'male'
                      ? 'Nam Phù Thủy Tiệm Rừng Sương'
                      : 'Nữ Phù Thủy Tiệm Rừng Sương'}
                  </h4>
                  <p className="text-xs text-[#5c4938] mt-1 leading-relaxed">
                    Dưới đây là các trang bị cá nhân, dụng cụ tiệm thuốc và kỷ vật quý mà các mạo hiểm giả ghé thăm tiệm.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {WITCH_BELONGINGS.map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center gap-3.5 rounded-xl border border-[#dfd1ba] bg-white p-3.5"
                  >
                    <img
                      src={item.img}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-contain shrink-0"
                      draggable={false}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-bold">{item.name}</h4>
                        <span className="text-[10px] font-semibold text-[#6d5a47] bg-[#f3ead8] px-2 py-0.5 rounded shrink-0">
                          {item.tag}
                        </span>
                      </div>
                      <p className="text-xs text-[#5c4938] mt-1 leading-relaxed">{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
