import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Compass,
  Lock,
  MapPin,
  Search,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react';
import { NPCS, NpcId, POTIONS } from '../types/game';
import { MIN_COMMISSION_REPUTATION } from '../game/npcCommissions';
import { getNpcScheduleStatus } from '../game/npcSchedules';
import { SHOP_OPEN_MINUTE } from '../game/timeSystem';
import { soundEngine } from '../game/audio';
import { isSupplyVendor } from '../game/shopVisit';
import { AffectionBadge } from './AffectionBadge';
import type { RomanceState } from '../game/affection';

interface NpcDirectoryPanelProps {
  activeNpcId: NpcId | null;
  clockMinute?: number;
  isPlayerAsleep?: boolean;
  dailyShopVisitors: NpcId[];
  rarePresentNpcs?: NpcId[];
  departedNpcs: NpcId[];
  npcHearts: Record<NpcId, number>;
  npcRomance?: Partial<Record<NpcId, RomanceState>>;
  npcOrders: Record<NpcId, number | null>;
  reputation?: number;
  /** Every customer in the shop agreed to wait while the keeper runs out for vials / paper. */
  isSupplyRunAllowed?: boolean;
  onMeetNpc: (npcId: NpcId, scene: 'shop' | 'plaza' | 'guild') => void;
  onOpenNpcShop: (npcId: NpcId, tab: 'shop' | 'order' | 'story' | 'gather') => void;
  onClose: () => void;
}

export const NpcDirectoryPanel: React.FC<NpcDirectoryPanelProps> = ({
  activeNpcId,
  clockMinute = SHOP_OPEN_MINUTE,
  isPlayerAsleep = false,
  dailyShopVisitors,
  rarePresentNpcs = [],
  departedNpcs,
  npcHearts,
  npcRomance = {},
  npcOrders,
  reputation = 0,
  isSupplyRunAllowed = false,
  onMeetNpc,
  onOpenNpcShop,
  onClose,
}) => {
  const [filter, setFilter] = useState<'all' | 'orders' | 'vendors'>('all');
  const [search, setSearch] = useState('');

  const allNpcs = useMemo(() => Object.values(NPCS), []);
  const hasWaitingInShop = useMemo(
    () => dailyShopVisitors.some((id) => !departedNpcs.includes(id)),
    [dailyShopVisitors, departedNpcs],
  );

  const counts = useMemo(() => {
    let orders = 0;
    let vendors = 0;
    for (const v of allNpcs) {
      const hasOrder = !departedNpcs.includes(v.id) && npcOrders[v.id] !== null;
      const isVendor = Boolean((v.shopGoods && v.shopGoods.length > 0) || v.sellsFurniture);
      if (hasOrder) orders += 1;
      if (isVendor) vendors += 1;
    }
    return { total: allNpcs.length, orders, vendors };
  }, [allNpcs, departedNpcs, npcOrders]);

  const filteredNpcs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allNpcs
      .filter((v) => {
        const hasOrder = !departedNpcs.includes(v.id) && npcOrders[v.id] !== null;
        const isVendor = Boolean((v.shopGoods && v.shopGoods.length > 0) || v.sellsFurniture);
        if (filter === 'orders' && !hasOrder) return false;
        if (filter === 'vendors' && !isVendor) return false;
        if (!q) return true;
        return (
          v.name.toLowerCase().includes(q) ||
          v.role.toLowerCase().includes(q) ||
          (v.shopTitle && v.shopTitle.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const aShop = dailyShopVisitors.includes(a.id) && !departedNpcs.includes(a.id) ? 1 : 0;
        const bShop = dailyShopVisitors.includes(b.id) && !departedNpcs.includes(b.id) ? 1 : 0;
        if (aShop !== bShop) return bShop - aShop;
        const aOrd = !departedNpcs.includes(a.id) && npcOrders[a.id] !== null ? 1 : 0;
        const bOrd = !departedNpcs.includes(b.id) && npcOrders[b.id] !== null ? 1 : 0;
        if (aOrd !== bOrd) return bOrd - aOrd;
        return 0;
      });
  }, [allNpcs, dailyShopVisitors, departedNpcs, filter, npcOrders, search]);

  return (
    <motion.aside
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 24 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Danh sách dân làng"
      className="absolute top-2.5 right-2.5 sm:right-3.5 bottom-2.5 w-[calc(100vw-1.25rem)] sm:w-[440px] z-35 flex flex-col rounded-xl border border-[#8a6d4b] bg-[#fbf6ec]/98 text-[#2c221a] shadow-2xl overflow-hidden pointer-events-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#b45309] shrink-0" />
            <h2 className="font-display text-base font-bold truncate">
              Dân Làng Sương ({counts.total})
            </h2>
          </div>
          <p className="text-[11px] text-[#6d5a47] mt-0.5 tabular-nums">
            {counts.orders} người đang cần thuốc · {counts.vendors} sạp hàng tại Quảng Trường
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
          aria-label="Đóng danh sách dân làng"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search & Filter */}
      <div className="border-b border-[#e5d8c3] bg-[#f7f0e2] px-4 py-2.5 space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#7c6955] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên dân làng, nghề nghiệp, sạp hàng..."
            className="w-full rounded-lg border border-[#dfd1ba] bg-white pl-8 pr-3 py-1.5 text-xs text-[#2c221a] placeholder:text-[#9c8770] focus:outline-none focus:border-[#5d4677]"
          />
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-[11px] font-semibold">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-md py-1 transition-colors cursor-pointer ${
              filter === 'all' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            Tất cả ({counts.total})
          </button>
          <button
            type="button"
            onClick={() => setFilter('orders')}
            className={`rounded-md py-1 transition-colors cursor-pointer ${
              filter === 'orders' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            Đang cần thuốc ({counts.orders})
          </button>
          <button
            type="button"
            onClick={() => setFilter('vendors')}
            className={`rounded-md py-1 transition-colors cursor-pointer ${
              filter === 'vendors' ? 'bg-[#5d4677] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
            }`}
          >
            Bán hàng ({counts.vendors})
          </button>
        </div>
      </div>

      {/* NPC List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filteredNpcs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-6 text-center text-xs text-[#6d5a47]">
            Không tìm thấy dân làng phù hợp với bộ lọc hiện tại.
          </div>
        ) : (
          filteredNpcs.map((v) => {
            const isActive = v.id === activeNpcId;
            const boughtToday = departedNpcs.includes(v.id);
            const inShopWaiting = dailyShopVisitors.includes(v.id) && !boughtToday;
            const scheduleInfo = getNpcScheduleStatus(v.id, clockMinute, {
              rarePresentNpcs,
              inShopWaiting,
            });
            const isRareAbsentToday = Boolean(
              v.isUltraRare && !inShopWaiting && !rarePresentNpcs.includes(v.id),
            );
            const isScheduleUnavailable = !inShopWaiting && !scheduleInfo.available;
            const orderIdx = npcOrders[v.id];
            // A sale clears the order, so one still here after they left the shop can be delivered (plan 3.8).
            const activeOrder = orderIdx !== null ? v.orders[orderIdx % v.orders.length] : null;
            const isVendor = Boolean((v.shopGoods && v.shopGoods.length > 0) || v.sellsFurniture);
            const hearts = npcHearts[v.id] || 0;
            const blockedByShopCustomer = hasWaitingInShop && !inShopWaiting;
            // Customers who agreed to wait for the supply run still let the keeper go meet / buy from
            // a vial or paper seller. Every other errand stays locked.
            const blockedForSupply =
              blockedByShopCustomer && !(isSupplyRunAllowed && isSupplyVendor(v.id));

            const vendorLabel =
              v.id === 'ba_tung'
                ? 'Tiệm Mộc & Nội Thất'
                : v.id === 'lyra'
                  ? 'Bảo Vật Chiêm Tinh'
                  : v.id === 'lao_thao'
                    ? 'Lọ Rỗng & Dược Liệu'
                    : v.id === 'linh_lan'
                      ? 'Giấy Nhãn & Thủ Công'
                      : isVendor
                        ? v.shopTitle || 'Sạp Nguyên Liệu'
                        : null;

            return (
              <div
                key={v.id}
                className={`rounded-xl border p-3 transition-colors ${
                  isActive
                    ? 'border-[#5d4677] bg-[#f2f9f4] shadow-sm'
                    : 'border-[#dfd1ba] bg-white hover:border-[#bfa98a]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={v.portraitImg || '/assets/sprites/npc_lyra.webp'}
                    alt={v.name}
                    referrerPolicy="no-referrer"
                    className={`npc-cameo w-14 h-14 shrink-0 ${
                      isRareAbsentToday && hearts === 0 ? 'opacity-65 grayscale-[30%]' : ''
                    }`}
                    draggable={false}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-display text-sm font-bold text-[#2c221a] truncate">
                          {v.name}
                        </div>
                        <div className="text-[11px] text-[#6d5a47] truncate">{v.role}</div>
                      </div>
                      <AffectionBadge
                        points={hearts}
                        romance={npcRomance[v.id]}
                        className="text-[11px] font-bold text-[#b91c1c]"
                      />
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                      {inShopWaiting && (
                        <span className="font-semibold text-[#166534]">
                          ● Đang chờ tại Tiệm
                        </span>
                      )}
                      {v.isUltraRare && !isRareAbsentToday && !inShopWaiting && (
                        <span className="font-semibold text-[#7c3aed]">
                          ✦ Hiếm gặp · Đang xuất hiện hôm nay!
                        </span>
                      )}
                      {isRareAbsentToday && (
                        <span className="font-medium text-[#7c6955]">
                          ✦ Hành tung bí ẩn · Cực kỳ hiếm gặp
                        </span>
                      )}
                      {activeOrder && (
                        <span className="font-semibold text-[#b45309]">
                          Cần: {activeOrder.acceptedPotions.slice(0, 2).map((p) => POTIONS[p].name).join(' / ')}
                        </span>
                      )}
                      {boughtToday && (
                        <span className="text-[#7c6955]">
                          {activeOrder ? 'Đã về, chưa mua được thuốc' : 'Đã ghé tiệm hôm nay'}
                        </span>
                      )}
                      {vendorLabel && (
                        <span className="font-medium text-[#7c5c3c]">· {vendorLabel}</span>
                      )}
                      {v.homeScene === 'guild' && (
                        <span className="font-medium text-[#5d4677]">· Hội Mạo Hiểm Giả</span>
                      )}
                      {!isRareAbsentToday && !inShopWaiting && (scheduleInfo.period !== 'day' || !scheduleInfo.available) && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            scheduleInfo.available
                              ? 'bg-[#ede9fe] text-[#4c1d95]'
                              : 'bg-[#f3ead8] text-[#7c6955]'
                          }`}
                        >
                          {scheduleInfo.shortTag}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-[#efe5d5] flex flex-wrap items-center gap-1.5">
                  {isPlayerAsleep ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5d4677]">
                      <Lock className="w-3 h-3" />
                      Chủ tiệm đang ngủ
                    </span>
                  ) : isRareAbsentToday ? (
                    <span className="text-[11px] italic text-[#7c6955]">
                      Chưa thấy tung tích hôm nay — chỉ tình cờ ghé qua rất hiếm
                    </span>
                  ) : isScheduleUnavailable ? (
                    <span className="text-[11px] italic text-[#7c6955]">
                      {scheduleInfo.reasonText}
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playTalk();
                          const targetLoc: 'shop' | 'plaza' | 'guild' = inShopWaiting
                            ? 'shop'
                            : v.homeScene === 'guild'
                              ? 'guild'
                              : 'plaza';
                          onMeetNpc(v.id, targetLoc);
                          if (!blockedForSupply) onClose();
                        }}
                        title={
                          blockedForSupply
                            ? 'Trong tiệm đang có khách chờ — hãy xử lý xong khách trong tiệm trước!'
                            : undefined
                        }
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          blockedForSupply
                            ? 'border border-[#dfd1ba] bg-[#f3ead8] text-[#7c6955] opacity-70 hover:bg-[#e5d8c3]'
                            : 'bg-[#5d4677] text-white hover:bg-[#4a3761]'
                        }`}
                      >
                        {blockedForSupply ? (
                          <Lock className="w-3 h-3" />
                        ) : (
                          <MapPin className="w-3 h-3" />
                        )}
                        {inShopWaiting
                          ? 'Tiếp tại Tiệm'
                          : v.homeScene === 'guild'
                            ? 'Gặp ở Hội'
                            : 'Gặp ở Làng'}
                      </button>

                      {isVendor && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playTalk();
                            onOpenNpcShop(v.id, 'shop');
                            if (!blockedForSupply) onClose();
                          }}
                          title={
                            blockedForSupply
                              ? 'Trong tiệm đang có khách chờ — hãy xử lý xong khách trong tiệm trước!'
                              : undefined
                          }
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            blockedForSupply
                              ? 'border border-[#dfd1ba] bg-[#f3ead8] text-[#7c6955] opacity-70 hover:bg-[#e5d8c3]'
                              : 'bg-[#5d4677] text-white hover:bg-[#4a3761]'
                          }`}
                        >
                          <Store className="w-3 h-3" />
                          Mở Sạp
                        </button>
                      )}

                      {activeOrder && (
                        <button
                          type="button"
                          onClick={() => {
                            soundEngine.playTalk();
                            onOpenNpcShop(v.id, 'order');
                            if (!blockedByShopCustomer) onClose();
                          }}
                          title={
                            blockedByShopCustomer
                              ? 'Trong tiệm đang có khách chờ — hãy xử lý xong khách trong tiệm trước!'
                              : undefined
                          }
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            blockedByShopCustomer
                              ? 'border-[#dfd1ba] bg-[#f3ead8] text-[#7c6955] opacity-70 hover:bg-[#e5d8c3]'
                              : 'border-[#bfa98a] bg-white text-[#2c221a] hover:bg-[#f3ead8]'
                          }`}
                        >
                          {blockedByShopCustomer ? (
                            <Lock className="w-3 h-3" />
                          ) : (
                            <ShoppingBag className="w-3 h-3" />
                          )}
                          Giao Thuốc
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playTalk();
                          onOpenNpcShop(v.id, 'gather');
                          if (!blockedByShopCustomer) onClose();
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          blockedByShopCustomer
                            ? 'border-[#dfd1ba] bg-[#f3ead8] text-[#7c6955] opacity-70 hover:bg-[#e5d8c3]'
                            : 'border-[#bfa98a] bg-white text-[#2c221a] hover:bg-[#f3ead8]'
                        }`}
                        title={
                          blockedByShopCustomer
                            ? 'Trong tiệm đang có khách chờ — hãy xử lý xong khách trong tiệm trước!'
                            : reputation < MIN_COMMISSION_REPUTATION
                              ? `Cần ${MIN_COMMISSION_REPUTATION} Uy tín để nhờ thu thập`
                              : `Nhờ ${v.name} đi thu thập nguyên liệu`
                        }
                      >
                        {reputation < MIN_COMMISSION_REPUTATION ? (
                          <Lock className="w-3 h-3 text-[#9a3412]" />
                        ) : (
                          <Compass className="w-3 h-3 text-[#0f766e]" />
                        )}
                        Nhờ thu
                      </button>
                    </>
                  )}

                  {!isPlayerAsleep && !isScheduleUnavailable && (!isRareAbsentToday || hearts > 0) && (
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playTalk();
                        onOpenNpcShop(v.id, 'story');
                        if (!blockedByShopCustomer) onClose();
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ml-auto ${
                        blockedByShopCustomer
                          ? 'border-[#dfd1ba] bg-[#f3ead8] text-[#7c6955] opacity-70 hover:bg-[#e5d8c3]'
                          : 'border-[#dfd1ba] bg-[#f6efe2] text-[#47382b] hover:bg-[#e5d8c3]'
                      }`}
                      title={
                        blockedByShopCustomer
                          ? 'Trong tiệm đang có khách chờ — hãy xử lý xong khách trong tiệm trước!'
                          : 'Đọc cốt truyện & trò chuyện'
                      }
                    >
                      <BookOpen className="w-3 h-3" />
                      Trò chuyện
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </motion.aside>
  );
};
