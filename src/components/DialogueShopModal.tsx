import React, { useState } from 'react';
import { Heart, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  NPCS,
  NpcId,
  POTIONS,
  PlayerGender,
  PotionItem,
  UpgradeId,
  formatNpcDialogue,
  getPotionDisplay,
} from '../types/game';
import { PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';

interface DialogueShopModalProps {
  mode: 'npc' | 'counter';
  npcId?: NpcId;
  playerGender: PlayerGender;
  potions: PotionItem[];
  shelfPotionIds: (string | null)[];
  upgrades: UpgradeId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  npcActiveOrders: Record<NpcId, number | null>;
  onClose: () => void;
  onSellPotionToNpc: (npcId: NpcId, potionUid: string) => void;
  onAdvanceStory: (npcId: NpcId) => void;
  onUpdateShelf: (slotIndex: number, potionUid: string | null) => void;
  onQuickSellFromShelf: (slotIndex: number) => void;
}

export const DialogueShopModal: React.FC<DialogueShopModalProps> = ({
  mode,
  npcId,
  playerGender,
  potions,
  shelfPotionIds,
  upgrades,
  npcHearts,
  npcStoryIndex,
  npcActiveOrders,
  onClose,
  onSellPotionToNpc,
  onAdvanceStory,
  onUpdateShelf,
  onQuickSellFromShelf,
}) => {
  const [tab, setTab] = useState<'order' | 'story'>('order');
  const [storyStep, setStoryStep] = useState(0);
  const [soldFeedback, setSoldFeedback] = useState<string | null>(null);
  const [selectedShelfSlot, setSelectedShelfSlot] = useState<number>(0);

  if (mode === 'npc' && npcId) {
    const npc = NPCS[npcId];
    const orderIdx = npcActiveOrders[npcId];
    const order = orderIdx !== null ? npc.orders[orderIdx % npc.orders.length] : null;
    const sIdx = npcStoryIndex[npcId] % npc.stories.length;
    const storyLines = npc.stories[sIdx];
    const hearts = npcHearts[npcId] || 0;
    const bonusGold =
      (upgrades.includes('forest_lanterns') ? 5 : 0) +
      (upgrades.includes('enchanted_broom') ? 8 : 0);

    const handleNextStory = () => {
      soundEngine.playTalk();
      if (storyStep + 1 < storyLines.length) {
        setStoryStep(storyStep + 1);
      } else {
        setStoryStep(0);
        onAdvanceStory(npcId);
      }
    };

    const handleSell = (item: PotionItem) => {
      soundEngine.playCoin();
      onSellPotionToNpc(npcId, item.uid);
      const rawThank = order ? order.thankYouText : 'Cảm ơn cô chủ tiệm rất nhiều!';
      setSoldFeedback(formatNpcDialogue(rawThank, playerGender));
    };

    const portraitUrl = npc.portraitImg || '/assets/sprites/npc_lyra.png';

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4">
        <div className="w-full max-w-2xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-6 py-3.5">
            <div className="flex items-center gap-3.5">
              <div className="flex items-center -space-x-2 shrink-0">
                <img
                  src={portraitUrl}
                  alt={npc.name}
                  referrerPolicy="no-referrer"
                  className="h-14 w-auto rounded-xl border border-[#dfd1ba] bg-white px-1 py-0.5 object-contain shadow-sm"
                  draggable={false}
                />
                {npc.portraitImgSecondary && (
                  <img
                    src={npc.portraitImgSecondary}
                    alt={npc.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-auto rounded-xl border border-[#dfd1ba] bg-white px-1 py-0.5 object-contain shadow-sm"
                    draggable={false}
                  />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-xl font-bold">{npc.name}</h2>
                  <img
                    src={npc.emblemImg}
                    alt={npc.emblemName}
                    title={npc.emblemName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 object-contain"
                    draggable={false}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-[#6d5a47] mt-0.5">
                  <span>{npc.role}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-[#b91c1c] font-medium">
                    <Heart className="w-3.5 h-3.5 fill-current" />
                    <span className="tabular-nums">{hearts} Thân thiết</span>
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors"
              aria-label="Đóng hội thoại"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Segmented Tabs */}
          <div className="flex gap-2 border-b border-[#e5d8c3] bg-[#f7f0e2] px-6 py-2.5">
            <button
              onClick={() => {
                soundEngine.playTalk();
                setTab('order');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'order' ? 'bg-[#2d5a3d] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bán Thuốc ({order ? 'Có nhu cầu' : 'Thăm hỏi'})</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playTalk();
                setTab('story');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'story' ? 'bg-[#b45309] text-white' : 'text-[#5c4938] hover:bg-[#e5d8c3]'
              }`}
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Nghe Kể Chuyện Thế Giới</span>
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto space-y-4">
            {tab === 'order' ? (
              <>
                <div className="rounded-xl border border-[#dfd1ba] bg-white p-4">
                  <p className="text-sm leading-relaxed text-[#2c221a]">
                    “{soldFeedback ? soldFeedback : formatNpcDialogue(order ? order.requestText : npc.greeting, playerGender)}”
                  </p>
                  {order && !soldFeedback && (
                    <div className="mt-2.5 text-xs text-[#6d5a47]">
                      Gợi ý phù hợp:{' '}
                      <span className="font-semibold text-[#2d5a3d]">
                        {order.acceptedPotions.map((id) => POTIONS[id].name).join(' · ')}
                      </span>
                      <span className="ml-2 text-[#b45309] font-semibold tabular-nums">
                        (+{order.rewardBonus + bonusGold} Vàng thưởng)
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#5c4938] mb-2">
                    Chọn lọ thuốc trong túi để bán cho {npc.name}:
                  </h4>
                  {potions.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-5 text-center text-xs text-[#6d5a47]">
                      Túi hiện chưa có lọ thuốc nào. Hãy ra Vạc Giả Kim để pha chế thảo mộc nhé!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {potions.map((item) => {
                        const disp = getPotionDisplay(item);
                        const isMatch = order ? order.acceptedPotions.includes(item.potionId) : false;
                        const totalPay =
                          item.sellPrice + (isMatch && order ? order.rewardBonus : 0) + bonusGold;
                        return (
                          <button
                            key={item.uid}
                            onClick={() => handleSell(item)}
                            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                              isMatch
                                ? 'border-[#2d5a3d] bg-[#edf7f0] hover:bg-[#dff1e5]'
                                : 'border-[#dfd1ba] bg-white hover:bg-[#f6efe2]'
                            }`}
                          >
                            <PotionBottleSVG
                              vial={item.vial}
                              liquidColor={disp.liquidColor}
                              highlightColor={disp.liquidHighlight}
                              masterwork={item.quality === 'masterwork'}
                              size={46}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold truncate">{disp.name}</div>
                              <div className="text-[11px] text-[#5c4938] mt-0.5">
                                {isMatch ? 'Đúng nhu cầu' : 'Thuốc khác'} ·{' '}
                                <span className="font-semibold text-[#b45309] tabular-nums">
                                  +{totalPay} Vàng
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#dfd1ba] bg-white p-5">
                  <div className="text-xs font-semibold text-[#b45309] mb-1.5">
                    {storyLines[storyStep]?.speaker}
                  </div>
                  <p className="text-sm leading-relaxed text-[#2c221a]">
                    “{formatNpcDialogue(storyLines[storyStep]?.text || '', playerGender)}”
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-[#7c6955] tabular-nums">
                      Đoạn {storyStep + 1} / {storyLines.length}
                    </span>
                    <button
                      onClick={handleNextStory}
                      className="rounded-xl bg-[#b45309] px-4 py-2 text-xs font-semibold text-white hover:bg-[#92400e] transition-colors"
                    >
                      {storyStep + 1 < storyLines.length ? 'Nghe tiếp' : 'Hoàn thành câu chuyện (+1 Thân thiết)'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Shop Counter Mode
  const maxSlots = upgrades.includes('extra_shelf') ? 4 : 2;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between border-b border-[#e5d8c3] bg-[#f3ead8] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#2d5a3d]" />
            <h2 className="font-display text-xl font-bold">Quầy Trưng Bày Cửa Hàng</h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors"
            aria-label="Đóng quầy hàng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[#5c4938] mb-2.5">
              Các ô trưng bày trước tiệm (Lọ thuốc đặt lên kệ sẽ hiển thị ngay trên Quầy Tiệm Thuốc 2D!)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: maxSlots }).map((_, idx) => {
                const uid = shelfPotionIds[idx];
                const item = uid ? potions.find((p) => p.uid === uid) : null;
                const disp = item ? getPotionDisplay(item) : null;
                const active = selectedShelfSlot === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedShelfSlot(idx)}
                    className={`rounded-xl border p-3 flex flex-col items-center text-center cursor-pointer transition-colors ${
                      active
                        ? 'border-[#2d5a3d] bg-[#e9f5ee] ring-1 ring-[#2d5a3d]'
                        : 'border-[#dfd1ba] bg-white hover:border-[#a38b6d]'
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[#6d5a47] mb-1">Ô kệ #{idx + 1}</span>
                    {item && disp ? (
                      <>
                        <PotionBottleSVG
                          vial={item.vial}
                          liquidColor={disp.liquidColor}
                          highlightColor={disp.liquidHighlight}
                          masterwork={item.quality === 'masterwork'}
                          size={50}
                        />
                        <div className="text-xs font-bold mt-1 line-clamp-1">{disp.name}</div>
                        <div className="text-[11px] text-[#b45309] font-semibold tabular-nums">
                          {item.sellPrice} Vàng
                        </div>
                        <div className="mt-2 flex gap-1.5 w-full">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              soundEngine.playCoin();
                              onQuickSellFromShelf(idx);
                            }}
                            className="flex-1 rounded-lg bg-[#2d5a3d] py-1 text-[11px] font-semibold text-white hover:bg-[#234730]"
                          >
                            Bán Nhanh
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onUpdateShelf(idx, null);
                            }}
                            className="rounded-lg border border-[#dfd1ba] px-2 py-1 text-[11px] hover:bg-[#f3ead8]"
                          >
                            Gỡ
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="my-auto py-5 text-xs text-[#9c8770]">
                        Ô trống — Chọn thuốc bên dưới
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#5c4938] mb-2">
              Đặt thuốc từ túi lên Ô kệ #{selectedShelfSlot + 1}
            </h3>
            {potions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#cbb99b] bg-[#f6efe2] p-4 text-center text-xs text-[#6d5a47]">
                Túi thuốc trống. Hãy ghé Vạc Giả Kim bên cạnh để chế thêm lọ thuốc mới!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {potions.map((item) => {
                  const disp = getPotionDisplay(item);
                  const onShelfIdx = shelfPotionIds.indexOf(item.uid);
                  return (
                    <button
                      key={item.uid}
                      disabled={onShelfIdx !== -1}
                      onClick={() => {
                        soundEngine.playBubble();
                        onUpdateShelf(selectedShelfSlot, item.uid);
                      }}
                      className="flex items-center gap-3 rounded-xl border border-[#dfd1ba] bg-white p-2.5 text-left hover:border-[#2d5a3d] disabled:opacity-45 transition-colors"
                    >
                      <PotionBottleSVG
                        vial={item.vial}
                        liquidColor={disp.liquidColor}
                        highlightColor={disp.liquidHighlight}
                        masterwork={item.quality === 'masterwork'}
                        size={42}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold truncate">{disp.name}</div>
                        <div className="text-[11px] text-[#5c4938] tabular-nums">
                          {onShelfIdx !== -1
                            ? `Đang bày ở Ô #${onShelfIdx + 1}`
                            : `${item.sellPrice} Vàng · Nhấn để bày`}
                        </div>
                      </div>
                      <Sparkles className="w-4 h-4 text-[#d97706] shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
