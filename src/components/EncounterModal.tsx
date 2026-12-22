import React from 'react';
import { motion } from 'motion/react';
import { DialogBackdrop } from './DialogBackdrop';
import {
  AlertTriangle,
  Compass,
  Dices,
  Footprints,
  ScrollText,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GatheringSceneId,
  GuildQuestId,
  HERBS,
  NPCS,
  NpcId,
} from '../types/game';
import {
  GUILD_QUEST_DEFS,
  GUILD_QUEST_MONSTER_ART,
  WILD_ENCOUNTER_MONSTER_ART,
  WildEncounterDef,
} from '../game/guildQuests';

export type ActiveEncounter =
  | { kind: 'relic'; questId: GuildQuestId; scene: GatheringSceneId; d100Roll: number }
  | { kind: 'wild'; event: WildEncounterDef; scene: GatheringSceneId; d100Roll: number };

interface EncounterModalProps {
  encounter: ActiveEncounter;
  onDetour: () => void;
  onReturnToVillage: (suggestedNpcId: NpcId) => void;
  onGoToGuildHouse: (focusQuestId?: GuildQuestId) => void;
}

export const EncounterModal: React.FC<EncounterModalProps> = ({
  encounter,
  onDetour,
  onReturnToVillage,
  onGoToGuildHouse,
}) => {
  const sceneMeta = GATHERING_SCENES_META[encounter.scene];

  if (encounter.kind === 'relic') {
    const def = GUILD_QUEST_DEFS[encounter.questId];
    const advNpc = NPCS[def.adventurerNpcId];
    return (
      <DialogBackdrop
        label={def.encounterTitle}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-xl rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#dfd1ba] bg-[#f3ead8] px-5 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl border border-[#cbb99b] bg-[#fef3c7] flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#b45309]" />
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-bold uppercase tracking-wide text-[#7c5c3c]">
                  Sự Kiện Bất Ngờ · {sceneMeta.name}
                </div>
                <h2 className="font-display text-base sm:text-lg font-bold text-[#2c221a] truncate">
                  {def.encounterTitle}
                </h2>
              </div>
            </div>
            <button
              type="button"
              onClick={onDetour}
              className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
              aria-label="Đi đường vòng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 sm:p-5 space-y-4 max-h-[78vh] overflow-y-auto">
            {/* Relic Mystery Preview & Story */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5 rounded-xl border border-[#dfd1ba] bg-white p-3.5 shadow-sm">
              <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
                <span
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full blur-md"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(139,92,246,0.28) 0%, rgba(139,92,246,0) 70%)',
                  }}
                />
                <img
                  src={def.relicImg}
                  alt={def.relicName}
                  referrerPolicy="no-referrer"
                  className="relative w-20 h-20 object-contain drop-shadow-md"
                  draggable={false}
                />
              </div>
              {GUILD_QUEST_MONSTER_ART[encounter.questId] && (
                <div className="relative w-24 h-24 rounded-xl border border-[#fecaca] bg-[#fdf3f0] flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={GUILD_QUEST_MONSTER_ART[encounter.questId]}
                    alt={def.monsterName}
                    referrerPolicy="no-referrer"
                    className="relative w-[88px] h-[88px] object-contain drop-shadow-md"
                    draggable={false}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#fef3c7] border border-[#f59e0b] px-2 py-0.5 text-[12px] font-bold text-[#92400e] tabular-nums">
                    <Dices className="w-3.5 h-3.5 shrink-0" />
                    d100: {encounter.d100Roll}/100 · Bảo Vật (80–100)
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-[#fef2f2] border border-[#fecaca] px-2 py-0.5 text-[12px] font-bold text-[#991b1b]">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    Hộ vệ cố định: {def.monsterName} ({def.crLabel})
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#ede9fe] border border-[#ddd6fe] px-2 py-0.5 text-[12px] font-bold text-[#5d4677]">
                    {def.difficultyLabel} · Đề xuất {def.recommendedPartySize} người
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#3d3024] leading-relaxed">
                  {def.encounterStory}
                </p>
              </div>
            </div>

            {/* Clues witnessed by the player */}
            <div className="rounded-xl border border-[#d6c6ab] bg-[#f8f1e4] p-3.5">
              <div className="text-xs font-bold text-[#2c221a] mb-1.5 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#5d4677]" />
                Những manh mối bạn vừa quan sát được:
              </div>
              <ul className="space-y-1 text-xs text-[#47382b] list-disc pl-4">
                {def.observedClues.map((clue, idx) => (
                  <li key={idx}>{clue}</li>
                ))}
              </ul>
            </div>

            {/* Action Choices */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onGoToGuildHouse(def.id)}
                className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#5d4677] px-4 py-2.5 text-left text-white hover:bg-[#4a3761] transition-colors cursor-pointer shadow-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ScrollText className="w-4 h-4 shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-bold">
                      Treo ủy thác ở Hội
                    </div>
                    <div className="text-[12px] text-white/80">
                      Độ khó {def.difficultyLabel} · Đề xuất {def.recommendedPartySize} mạo hiểm giả
                    </div>
                  </div>
                </div>
                <span className="text-xs font-bold shrink-0">Vào Hội →</span>
              </button>

              <button
                type="button"
                onClick={() => onReturnToVillage(def.adventurerNpcId)}
                className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#bfa98a] bg-white px-4 py-2.5 text-left text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Users className="w-4 h-4 text-[#5d4677] shrink-0" />
                  <div>
                    <div className="text-xs sm:text-sm font-bold">
                      Về tìm {advNpc.name} nhờ trực tiếp
                    </div>
                    <div className="text-[12px] text-[#6d5a47]">
                      Thương lượng thẳng với {advNpc.name}, không cần treo ủy thác
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onDetour}
                className="w-full flex items-center gap-2.5 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-4 py-2 text-left text-xs font-semibold text-[#5c4938] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
              >
                <Footprints className="w-4 h-4 shrink-0" />
                <span>
                  Rút lui (giữ manh mối)
                </span>
              </button>
            </div>
          </div>
        </motion.div>
      </DialogBackdrop>
    );
  }

  // Wild outdoor monster encounter or populated-area troublemaker encounter (unlocks matching Guild Bounty)
  const { event } = encounter;
  const bountyDef = GUILD_QUEST_DEFS[event.bountyQuestId];
  const suggestedNpc = NPCS[event.suggestedNpcId];
  const isHuman = Boolean(event.isHumanTroublemaker);

  return (
    <DialogBackdrop
      label={event.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-lg rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#dfd1ba] bg-[#f3ead8] px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
                isHuman
                  ? 'border-[#fcd34d] bg-[#fef3c7]'
                  : 'border-[#fca5a5] bg-[#fef2f2]'
              }`}
            >
              <AlertTriangle
                className={`w-5 h-5 ${isHuman ? 'text-[#b45309]' : 'text-[#b91c1c]'}`}
              />
            </div>
            <div className="min-w-0">
              <div
                className={`text-[12px] font-bold uppercase tracking-wide ${
                  isHuman ? 'text-[#92400e]' : 'text-[#991b1b]'
                }`}
              >
                {isHuman ? 'Sự Cố Gây Rối' : 'Gặp Ma Vật Nơi Hoang Vắng'} · {sceneMeta.name}
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#2c221a] truncate">
                {event.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onDetour}
            className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {WILD_ENCOUNTER_MONSTER_ART[event.id] && (
            <div
              className={`relative flex items-center justify-center rounded-xl border overflow-hidden h-44 sm:h-52 ${
                isHuman ? 'border-[#fcd34d] bg-[#fdf6e3]' : 'border-[#fecaca] bg-[#f6efe6]'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-8 bottom-2 h-6 rounded-[50%] blur-md"
                style={{ background: 'radial-gradient(ellipse at center, rgba(40,28,18,0.22) 0%, rgba(40,28,18,0) 70%)' }}
              />
              <img
                src={WILD_ENCOUNTER_MONSTER_ART[event.id]}
                alt={event.monsterName}
                referrerPolicy="no-referrer"
                className="relative h-full w-full object-contain p-2 drop-shadow-[0_4px_8px_rgba(24,16,10,0.3)]"
                draggable={false}
              />
            </div>
          )}
          <div className="rounded-xl border border-[#dfd1ba] bg-white p-3.5 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                  isHuman
                    ? 'border-[#fcd34d] bg-[#fef3c7] text-[#92400e]'
                    : event.difficulty === 'hard'
                      ? 'border-[#fca5a5] bg-[#fee2e2] text-[#991b1b]'
                      : event.difficulty === 'medium'
                        ? 'border-[#fed7aa] bg-[#ffedd5] text-[#9a3412]'
                        : 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
                }`}
              >
                <Dices className="w-3 h-3 shrink-0" />
                d100: {encounter.d100Roll}/100 · {event.dangerLabel} ({event.crLabel})
              </span>
              <span className={`text-xs font-bold ${isHuman ? 'text-[#92400e]' : 'text-[#991b1b]'}`}>
                {event.monsterName}
              </span>
              <span className="rounded-md bg-[#ede9fe] px-2 py-0.5 text-[11px] font-bold text-[#5d4677]">
                Đề xuất {bountyDef.recommendedPartySize} người
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#3d3024] leading-relaxed">{event.story}</p>
            {event.relatedHerbIds && event.relatedHerbIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[12px] font-semibold text-[#6d5a47]">Vật phẩm liên quan:</span>
                {event.relatedHerbIds.map((hId) => {
                  const h = HERBS[hId];
                  if (!h) return null;
                  return (
                    <span
                      key={hId}
                      className="inline-flex items-center gap-1 rounded-md border border-[#e4d6c0] bg-[#fbf6ec] px-1.5 py-0.5 text-[11px] font-semibold text-[#3d3024]"
                    >
                      {h.iconImg && (
                        <img
                          src={h.iconImg}
                          alt={h.name}
                          className="w-3.5 h-3.5 object-contain"
                          draggable={false}
                        />
                      )}
                      {h.name}
                    </span>
                  );
                })}
              </div>
            )}
            <p className="text-[12px] text-[#6d5a47] pt-1 border-t border-[#f3ead8]">
              {event.clueNote}
            </p>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => onGoToGuildHouse(event.bountyQuestId)}
              className="w-full flex items-center justify-between gap-2.5 rounded-xl bg-[#5d4677] px-4 py-2.5 text-left text-xs sm:text-sm font-bold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ScrollText className="w-4 h-4 shrink-0" />
                <span>Về Hội Mạo Hiểm Giả treo ủy thác ({bountyDef.recommendedPartySize} người)</span>
              </span>
              <span className="text-xs shrink-0">Vào Hội →</span>
            </button>

            <button
              type="button"
              onClick={() => onReturnToVillage(event.suggestedNpcId)}
              className="w-full flex items-center gap-2.5 rounded-xl border border-[#bfa98a] bg-white px-4 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
            >
              <Users className="w-4 h-4 text-[#5d4677] shrink-0" />
              <span>Về tìm {suggestedNpc.name} nhờ trực tiếp (không cần treo ủy thác)</span>
            </button>

            <button
              type="button"
              onClick={onDetour}
              className="w-full flex items-center gap-2.5 rounded-xl border border-[#dfd1ba] bg-[#f3ead8] px-4 py-2.5 text-left text-xs sm:text-sm font-semibold text-[#47382b] hover:bg-[#e5d8c3] transition-colors cursor-pointer"
            >
              <Footprints className="w-4 h-4 shrink-0" />
              <span>Từ bỏ lối này, khéo léo đi đường vòng an toàn</span>
            </button>
          </div>
        </div>
      </motion.div>
    </DialogBackdrop>
  );
};
