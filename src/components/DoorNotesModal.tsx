import React from 'react';
import { motion } from 'motion/react';
import { DialogBackdrop } from './DialogBackdrop';
import { CheckCircle2, Clock, FlaskConical, MailOpen, MapPin, X } from 'lucide-react';
import {
  NPCS,
  NpcId,
  POTIONS,
  PlayerGender,
  PotionItem,
  formatNpcDialogue,
} from '../types/game';
import { DoorNote } from '../game/shopTraffic';
import { getNpcScheduleStatus } from '../game/npcSchedules';
import { formatClockTime } from '../game/timeSystem';
import { PotionBottleSVG } from './PotionSVG';

interface DoorNotesModalProps {
  notes: DoorNote[];
  playerGender: PlayerGender;
  potions: PotionItem[];
  clockMinute: number;
  rarePresentNpcs: NpcId[];
  onOpenBrew: () => void;
  onMeetNoteAuthor: (npcId: NpcId, location: 'plaza' | 'guild') => void;
  onClose: () => void;
}

export const DoorNotesModal: React.FC<DoorNotesModalProps> = ({
  notes,
  playerGender,
  potions,
  clockMinute,
  rarePresentNpcs,
  onOpenBrew,
  onMeetNoteAuthor,
  onClose,
}) => {
  return (
    <DialogBackdrop
      label="Giấy nhắn trước cửa"
      onEscape={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b140d]/60 backdrop-blur-[2px] p-3 sm:p-5 pointer-events-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.97 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-2xl border-2 border-[#8a6d4b] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd1ba] bg-[#f3ead8] px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cbb99b] bg-[#fbf6ec] text-[#9a5b13] shadow-xs">
              <MailOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base font-bold text-[#2c221a] truncate">
                Giấy Nhắn Gài Trên Khe Cửa ({notes.length})
              </h2>
              <p className="text-[12px] text-[#6d5a47]">
                Lời nhắn khách để lại khi bạn vắng tiệm hôm nay
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
            aria-label="Đóng giấy nhắn"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notes list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notes.map((note) => {
            const npc = NPCS[note.npcId];
            if (!npc) return null;
            const order = npc.orders[note.orderIdx % npc.orders.length];
            const acceptedPotions = order.acceptedPotions
              .map((pid) => POTIONS[pid])
              .filter(Boolean);
            const hasMatching = potions.some((p) =>
              order.acceptedPotions.includes(p.potionId),
            );
            const scheduleStatus = getNpcScheduleStatus(note.npcId, clockMinute, {
              rarePresentNpcs,
            });
            const homeLoc: 'plaza' | 'guild' =
              npc.homeScene === 'guild' ? 'guild' : 'plaza';
            const locLabel =
              homeLoc === 'guild' ? 'Hội Mạo Hiểm Giả' : 'Quảng Trường';

            return (
              <div
                key={note.id}
                className={`rounded-xl border p-3.5 shadow-xs ${
                  note.fulfilled
                    ? 'border-[#b7d3be] bg-[#f3faf5]'
                    : 'border-[#d6c2a1] bg-[#fffcf5]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <img
                    src={npc.portraitImg}
                    alt={npc.name}
                    referrerPolicy="no-referrer"
                    className="npc-cameo w-12 h-12 shrink-0"
                    draggable={false}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="min-w-0">
                        <span className="font-display text-sm font-bold text-[#2c221a]">
                          {npc.name}
                        </span>
                        <span className="ml-1.5 text-[12px] text-[#7c6955]">
                          · {npc.role}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#f3ead8] px-2 py-0.5 text-[11px] font-semibold text-[#6d5a47] tabular-nums">
                        <Clock className="w-3 h-3" />
                        Ghé lúc ~{formatClockTime(note.visitedAt)}
                      </span>
                    </div>

                    {/* Handwritten note body */}
                    <p className="mt-2 rounded-lg border border-dashed border-[#dfd1ba] bg-[#fbf6ec] px-3 py-2 text-xs italic leading-relaxed text-[#3b2c1e]">
                      “{formatNpcDialogue(note.message, playerGender, note.npcId)}”
                    </p>

                    {/* Requested potions */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      {acceptedPotions.map((pot) => {
                        const matchingItem = potions.find((p) => p.potionId === pot.id);
                        const inBag = Boolean(matchingItem);
                        return (
                          <span
                            key={pot.id}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[12px] font-semibold ${
                              inBag
                                ? 'border-[#86efac] bg-[#ecfdf5] text-[#166534]'
                                : 'border-[#dfd1ba] bg-white text-[#4a392a]'
                            }`}
                          >
                            <PotionBottleSVG
                              vial={matchingItem?.vial ?? 'round'}
                              liquidColor={pot.liquidColor}
                              size={18}
                            />
                            <span>{pot.name}</span>
                            {inBag && <span className="text-[11px]">(có sẵn)</span>}
                          </span>
                        );
                      })}
                    </div>

                    {/* Status / Actions */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#efe4d0] pt-2.5">
                      {note.fulfilled ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#166534]">
                          <CheckCircle2 className="w-4 h-4" />
                          Đã mang thuốc giao cho {npc.name}
                        </span>
                      ) : (
                        <>
                          <span className="text-[12px] text-[#6d5a47]">
                            {scheduleStatus.available
                              ? `Hiện ở ${locLabel} (${scheduleStatus.shortTag})`
                              : `${scheduleStatus.shortTag} — chưa gặp được lúc này`}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {!hasMatching && (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenBrew();
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#cfc2dd] bg-[#f5f0fb] px-2.5 py-1 text-[12px] font-semibold text-[#5d4677] hover:bg-[#ebe1f7] cursor-pointer"
                              >
                                <FlaskConical className="w-3.5 h-3.5" />
                                Nhóm Vạc Pha
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={!scheduleStatus.available}
                              onClick={() => {
                                onClose();
                                onMeetNoteAuthor(note.npcId, homeLoc);
                              }}
                              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-bold transition-colors ${
                                scheduleStatus.available
                                  ? 'bg-[#5d4677] text-white hover:bg-[#4a3761] cursor-pointer'
                                  : 'bg-[#e5d8c3] text-[#8a7660] cursor-not-allowed'
                              }`}
                            >
                              <MapPin className="w-3.5 h-3.5" />
                              {hasMatching ? `Đi giao ở ${locLabel}` : `Tìm gặp ở ${locLabel}`}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-[#dfd1ba] bg-[#f7f0e2] px-4 py-2.5">
          <p className="text-[12px] text-[#6d5a47]">
            Đơn từ giấy nhắn đã đọc được ghi vào Sổ Tay Dược Sư &amp; Danh Sách Dân Làng.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#5d4677] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#4a3761] cursor-pointer shrink-0"
          >
            Cất giấy nhắn
          </button>
        </div>
      </motion.div>
    </DialogBackdrop>
  );
};
