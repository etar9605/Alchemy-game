import React, { useState } from 'react';
import { BookOpen, Check, Coins, Leaf, Search, Sparkles, Store, X } from 'lucide-react';
import {
  HERBS,
  HerbId,
  PlayerGender,
  PotionId,
  RECIPE_LIST,
  UPGRADES,
  UpgradeId,
} from '../types/game';
import { HerbIconSVG, PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';

const WITCH_BELONGINGS = [
  {
    name: 'Mũ Phù Thủy Bạc',
    img: '/assets/sprites/witch_hat.png',
    tag: 'Trang phục',
    note: 'Chiếc mũ dạ rộng vành đính dải ruy băng tím nhạt, che nắng che sương mỗi sớm vào rừng.',
  },
  {
    name: 'Áo Choàng Đêm Sao',
    img: '/assets/sprites/cloak.png',
    tag: 'Trang phục',
    note: 'Tấm áo choàng len mềm thêu họa tiết tinh tú, giữ ấm giữa những đêm sương dày.',
  },
  {
    name: 'Ủng Da Bền Bỉ',
    img: '/assets/sprites/boots.png',
    tag: 'Trang phục',
    note: 'Đôi ủng da khâu tay giúp bước qua suối đá và rễ cây cổ thụ thật nhẹ nhàng.',
  },
  {
    name: 'Túi Da Thảo Dược',
    img: '/assets/sprites/satchel.png',
    tag: 'Trang bị',
    note: 'Chiếc túi đeo hông đựng đầy lọ thủy tinh nhỏ và sổ tay ghi chép thảo mộc.',
  },
  {
    name: 'Găng Tay Da Hái Thuốc',
    img: '/assets/sprites/gloves.png',
    tag: 'Trang bị',
    note: 'Bảo vệ đôi tay khi hái cành tầm xuân gai và hạt dẻ rừng gai.',
  },
  {
    name: 'Kẹp Tóc Trăng Khuyết',
    img: '/assets/sprites/hairpin.png',
    tag: 'Kỷ vật',
    note: 'Món kỷ vật đính đá ngọc lam giúp cảm nhận luồng ma lực dịu nhẹ trong rừng sâu.',
  },
  {
    name: 'Sách Phép Trăng Khuyết',
    img: '/assets/sprites/grimoire.png',
    tag: 'Bảo vật',
    note: 'Quyển sổ bìa da lưu giữ hơn một trăm bài thuốc cổ truyền từ 2 đến 16 vị của tiệm Rừng Sương.',
  },
  {
    name: 'Cuộn Giấy Công Thức Cổ',
    img: '/assets/sprites/scroll.png',
    tag: 'Bảo vật',
    note: 'Bản thảo viết tay của bậc thầy giả kim tiền nhiệm về mạch ma lực quanh Làng Sương.',
  },
  {
    name: 'Gương Bạc Soi Ánh Trăng',
    img: '/assets/sprites/mirror.png',
    tag: 'Bảo vật',
    note: 'Tấm gương nhỏ phản chiếu ánh trăng non để kiểm tra độ tinh khiết của thuốc ma lực.',
  },
  {
    name: 'Chìa Khóa Cổ Tiệm Thuốc',
    img: '/assets/sprites/key.png',
    tag: 'Bảo vật',
    note: 'Chiếc chìa khóa đồng mở kho hầm ủ tinh chất thảo mộc bí mật dưới sàn gỗ.',
  },
  {
    name: 'Cụm Thạch Anh Tím',
    img: '/assets/sprites/amethyst.png',
    tag: 'Khoáng thạch',
    note: 'Khối tinh thể giúp ổn định ma lực xung quanh vạc giả kim.',
  },
  {
    name: 'Lọ Hạt Giống Phát Sáng',
    img: '/assets/sprites/seed_jar.png',
    tag: 'Nguyên liệu',
    note: 'Những hạt giống vàng lấp lánh dùng để ươm mầm hoa rừng sau mỗi mùa thu hoạch.',
  },
  {
    name: 'Chân Nến Đồng Ấm Áp',
    img: '/assets/sprites/candle.png',
    tag: 'Đồ tiệm',
    note: 'Thắp sáng góc bàn pha chế mỗi tối khi sương mù buông xuống thị trấn.',
  },
  {
    name: 'Bình Gốm Đựng Tinh Chất',
    img: '/assets/sprites/clay_jug.png',
    tag: 'Đồ tiệm',
    note: 'Giữ nước suối trong vắt lấy từ Suối Ngọc để làm dung môi nấu thuốc.',
  },
  {
    name: 'Bát Gỗ Thảo Mộc Đỏ',
    img: '/assets/sprites/herb_bowl.png',
    tag: 'Đồ tiệm',
    note: 'Đựng các loại quả mọng và lá thảo dược mới hái về từ bìa rừng.',
  },
  {
    name: 'Túi Vải Nguyên Liệu',
    img: '/assets/sprites/pouch.png',
    tag: 'Đồ tiệm',
    note: 'Đựng bột rễ cây và thảo mộc sấy khô ngăn nắp trên kệ gỗ.',
  },
  {
    name: 'Bó Thảo Mộc Khô',
    img: '/assets/sprites/herb_bundle.png',
    tag: 'Đồ tiệm',
    note: 'Hương thơm dịu của hương thảo và bạc hà phơi nắng treo trước cửa tiệm.',
  },
  {
    name: 'Trượng Đá Hổ Phách',
    img: '/assets/sprites/staff.png',
    tag: 'Kỷ vật khách',
    note: 'Cây trượng phép của Pháp Sư Lyra trong những chuyến khảo sát cổ tích.',
  },
  {
    name: 'Thanh Kiếm Bạc Tuần Tra',
    img: '/assets/sprites/sword.png',
    tag: 'Kỷ vật khách',
    note: 'Thanh kiếm được bác thợ rèn Gorm tôi luyện dành tặng Hiệp Sĩ Rowan.',
  },
  {
    name: 'Cung Tên Gỗ Sồi',
    img: '/assets/sprites/bow.png',
    tag: 'Kỷ vật khách',
    note: 'Vũ khí quen thuộc của Thợ Săn Bram mỗi khi tuần tra rừng sâu ban đêm.',
  },
  {
    name: 'Dao Găm Khắc Cổ Ngữ',
    img: '/assets/sprites/dagger.png',
    tag: 'Kỷ vật khách',
    note: 'Con dao nhỏ tinh xảo do bác thợ rèn Gorm chế tác để phòng thân và cắt rễ cây quý.',
  },
];

type RecipeTierFilter = 'all' | 'basic' | 'mid' | 'high' | 'grand';

interface GrimoireModalProps {
  initialTab?: 'recipes' | 'herbs' | 'upgrades';
  playerGender: PlayerGender;
  gold: number;
  herbs: Record<HerbId, number>;
  discoveredPotions: PotionId[];
  upgrades: UpgradeId[];
  onBuyUpgrade: (id: UpgradeId) => void;
  onClose: () => void;
}

export const GrimoireModal: React.FC<GrimoireModalProps> = ({
  initialTab = 'recipes',
  playerGender,
  gold,
  herbs,
  discoveredPotions,
  upgrades,
  onBuyUpgrade,
  onClose,
}) => {
  const [tab, setTab] = useState<'recipes' | 'herbs' | 'upgrades' | 'wardrobe'>(initialTab);
  const [herbFilter, setHerbFilter] = useState<'all' | 'herb' | 'reagent' | 'curio' | 'arcane'>('all');
  const [recipeTier, setRecipeTier] = useState<RecipeTierFilter>('all');
  const [recipeSearch, setRecipeSearch] = useState('');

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

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-4xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-[#2d5a3d]" />
            <h2 className="font-display text-xl font-bold">Sổ Tay Phù Thủy &amp; Sổ Cửa Hàng</h2>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#b45309] tabular-nums">
              <Coins className="w-4 h-4" />
              {gold} Vàng
            </span>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
              aria-label="Đóng sổ tay"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#e5d8c3] bg-[#f7f0e2] px-6 py-2.5">
          <button
            onClick={() => setTab('recipes')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'recipes' ? 'bg-[#2d5a3d] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Công Thức ({discoveredPotions.length}/{RECIPE_LIST.length})</span>
          </button>
          <button
            onClick={() => setTab('herbs')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'herbs' ? 'bg-[#2d5a3d] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>Nguyên Liệu ({Object.keys(HERBS).length})</span>
          </button>
          <button
            onClick={() => setTab('upgrades')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'upgrades' ? 'bg-[#b45309] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Dụng Cụ &amp; Nâng Cấp ({upgrades.length}/{UPGRADES.length})</span>
          </button>
          <button
            onClick={() => setTab('wardrobe')}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              tab === 'wardrobe' ? 'bg-[#4f46e5] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hành Trang &amp; Bảo Vật</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto">
          {tab === 'recipes' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#dfd1ba] bg-[#f7f0e2] px-4 py-3 text-xs text-[#47382b] leading-relaxed">
                Sổ tay ghi chép <strong className="text-[#2d5a3d]">{RECIPE_LIST.length} công thức định danh</strong> từ 2 đến 16 nguyên liệu. Ngoài ra, Vạc Giả Kim cho phép bạn phối tự do bất kỳ <strong className="text-[#b45309]">2–16 nguyên liệu</strong> nào trong số 114 loại (hơn 10<sup>19</sup> tổ hợp cấp số nhân) để tạo ra Hợp Dược Đa Vị có giá trị tăng dần theo độ phức tạp!
              </div>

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
                          ? 'bg-[#2d5a3d] text-white'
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
                    className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-2.5 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#2d5a3d]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filteredRecipes.map((r) => {
                  const known = discoveredPotions.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      className={`flex items-start gap-3.5 rounded-xl border p-4 ${
                        known
                          ? 'border-[#dfd1ba] bg-white'
                          : 'border-dashed border-[#cbb99b] bg-[#f6efe2]'
                      }`}
                    >
                      <PotionBottleSVG
                        vial="round"
                        liquidColor={known ? r.liquidColor : '#cbd5e1'}
                        highlightColor={known ? r.liquidHighlight : '#e2e8f0'}
                        size={50}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-display text-sm font-bold">
                            {known ? r.name : `Công thức ${r.ingredients.length} vị chưa mở khóa`}
                          </h4>
                          <span className="text-xs font-semibold text-[#b45309] tabular-nums shrink-0">
                            {r.basePrice} Vàng
                          </span>
                        </div>
                        <div className="text-[11px] font-medium text-[#2d5a3d] mt-0.5">
                          {r.effectTag}
                        </div>
                        {known ? (
                          <>
                            <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">
                              {r.description}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-1.5">
                              {r.ingredients.map((hId, i) => (
                                <span
                                  key={`${hId}-${i}`}
                                  className="inline-flex items-center gap-1 text-[11px] text-[#47382b] bg-[#f3ead8] rounded px-2 py-0.5"
                                >
                                  <HerbIconSVG herbId={hId} size={15} />
                                  {HERBS[hId].name}
                                </span>
                              ))}
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-[#7c6955] mt-1.5">
                            Gợi ý: Cần {r.ingredients.length} nguyên liệu tại Vạc Giả Kim (khởi đầu với{' '}
                            {HERBS[r.ingredients[0]].name}
                            {r.ingredients.length >= 4
                              ? ` và ${HERBS[r.ingredients[1]].name}`
                              : ''}
                            ).
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'herbs' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-[#5c4938]">
                  Kho nguyên liệu giả kim gồm 40 thảo mộc, 26 bột khoáng, 32 sinh vật rừng và 16 bảo vật bí thuật.
                </p>
                <div className="inline-flex flex-wrap rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-xs font-semibold">
                  {(
                    [
                      { id: 'all', label: 'Tất cả (114)' },
                      { id: 'herb', label: 'Thảo mộc (40)' },
                      { id: 'reagent', label: 'Bột & Khoáng (26)' },
                      { id: 'curio', label: 'Sinh vật & Vỏ (32)' },
                      { id: 'arcane', label: 'Bí thuật (16)' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setHerbFilter(f.id)}
                      className={`rounded-md px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap ${
                        herbFilter === f.id
                          ? 'bg-[#2d5a3d] text-white'
                          : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {(Object.keys(HERBS) as HerbId[])
                  .filter((id) => herbFilter === 'all' || HERBS[id].category === herbFilter)
                  .map((id) => {
                    const h = HERBS[id];
                    return (
                      <div
                        key={id}
                        className="flex items-start gap-3.5 rounded-xl border border-[#dfd1ba] bg-white p-4"
                      >
                        <HerbIconSVG herbId={id} size={48} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-display text-sm font-bold">{h.name}</h4>
                            <span className="text-xs font-semibold text-[#2d5a3d] tabular-nums">
                              Đang có: {herbs[id] || 0}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#6d5a47] mt-0.5">
                            {h.subtitle} · Nguồn: {h.zone}
                          </div>
                          <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">{h.description}</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {tab === 'upgrades' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {UPGRADES.map((u) => {
                const owned = upgrades.includes(u.id);
                const canAfford = gold >= u.cost;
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
                          <span className="text-xs font-semibold text-[#2d5a3d] shrink-0">
                            {u.effectLabel}
                          </span>
                        </div>
                        <p className="text-xs text-[#5c4938] mt-1.5 leading-relaxed">
                          {u.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-sm font-bold text-[#b45309] tabular-nums">
                        {u.cost} Vàng
                      </span>
                      {owned ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2d5a3d]">
                          <Check className="w-4 h-4" /> Đã sở hữu
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            soundEngine.playCoin();
                            onBuyUpgrade(u.id);
                          }}
                          disabled={!canAfford}
                          className="rounded-xl bg-[#b45309] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#92400e] disabled:opacity-45 transition-colors cursor-pointer"
                        >
                          Mua Nâng Cấp
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'wardrobe' && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] p-4">
                <img
                  src={playerGender === 'male' ? '/assets/sprites/player_witch_male.png' : '/assets/sprites/player_witch.png'}
                  alt="Nhân vật hiện tại"
                  referrerPolicy="no-referrer"
                  className="h-24 w-auto object-contain shrink-0"
                  draggable={false}
                />
                <div>
                  <div className="text-xs font-semibold text-[#2d5a3d]">Nhân Vật Chính</div>
                  <h4 className="font-display text-base font-bold">
                    {playerGender === 'male' ? 'Nam Phù Thủy Tiệm Rừng Sương' : 'Nữ Phù Thủy Tiệm Rừng Sương'}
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
      </div>
    </div>
  );
};
