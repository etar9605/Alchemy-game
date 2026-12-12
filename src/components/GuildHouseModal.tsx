import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  Flame,
  Heart,
  MapPin,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Swords,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  GATHERING_SCENES_META,
  GatheringSceneId,
  GuildQuestId,
  GuildQuestState,
  HERBS,
  NPCS,
  NpcId,
  POTIONS,
  POTION_QUALITY_META,
  PlayerGender,
  PotionItem,
  RelicId,
  formatNpcDialogue,
  getPotionDisplay,
  normalizePotionQuality,
} from '../types/game';
import {
  GUILD_QUEST_DEFS,
  GUILD_QUEST_ORDER,
  RELIC_QUEST_ORDER,
  WILD_BOUNTY_ORDER,
  evaluateContractAppeal,
  formatPartyNames,
  getGuildPostingFee,
  getPartyGoldTargets,
  getPotionGoldSubstitute,
  getQuestRewardSummaryText,
} from '../game/guildQuests';
import { formatDayRelativeTime } from '../game/timeSystem';
import { PotionBottleSVG } from './PotionSVG';
import { soundEngine } from '../game/audio';
import { VILLAGE_GUILD_POSTINGS } from '../game/villageGuildBoard';

interface GuildHouseModalProps {
  initialQuestId?: GuildQuestId;
  initialTab?: 'mine' | 'village';
  day?: number;
  completedVillagePostings?: Record<string, number>;
  playerGender: PlayerGender;
  gold: number;
  potions: PotionItem[];
  guildQuests: Partial<Record<GuildQuestId, GuildQuestState>>;
  unlockedRelics: RelicId[];
  onClose: () => void;
  onGoToScene: (scene: GatheringSceneId) => void;
  onOpenBrew: () => void;
  onPostContract: (
    questId: GuildQuestId,
    goldBounty: number,
    potionUid: string | null,
    partyNpcIds: NpcId[],
    useGoldSubstitute?: boolean,
  ) => void;
  onCheckContractStatus: (questId: GuildQuestId) => {
    accepted: boolean;
    message: string;
  };
  onBoostContractGold: (questId: GuildQuestId, extraGold: number) => void;
  onCompleteExpedition: (questId: GuildQuestId) => void;
  onResetBountyQuest?: (questId: GuildQuestId) => void;
  onFulfillVillagePosting?: (postingId: string, potionUid: string) => void;
  onGoToShopDecorate: () => void;
}

export const GuildHouseModal: React.FC<GuildHouseModalProps> = ({
  initialQuestId,
  initialTab = 'mine',
  day = 1,
  completedVillagePostings = {},
  playerGender,
  gold,
  potions,
  guildQuests,
  unlockedRelics,
  onClose,
  onGoToScene,
  onOpenBrew,
  onPostContract,
  onCheckContractStatus,
  onBoostContractGold,
  onCompleteExpedition,
  onResetBountyQuest,
  onFulfillVillagePosting,
  onGoToShopDecorate,
}) => {
  const [boardTab, setBoardTab] = useState<'mine' | 'village'>(initialTab);
  const defaultQuestId: GuildQuestId = useMemo(() => {
    if (initialQuestId) return initialQuestId;
    const accepted = GUILD_QUEST_ORDER.find((id) => guildQuests[id]?.stage === 'accepted');
    if (accepted) return accepted;
    const posted = GUILD_QUEST_ORDER.find((id) => guildQuests[id]?.stage === 'posted');
    if (posted) return posted;
    const encountered = GUILD_QUEST_ORDER.find((id) => guildQuests[id]?.stage === 'encountered');
    if (encountered) return encountered;
    return GUILD_QUEST_ORDER[0];
  }, [guildQuests, initialQuestId]);

  const [selectedQuestId, setSelectedQuestId] = useState<GuildQuestId>(defaultQuestId);
  const def = GUILD_QUEST_DEFS[selectedQuestId];
  const questState: GuildQuestState = guildQuests[selectedQuestId] || { stage: 'undiscovered' };
  const isCompleted =
    questState.stage === 'completed' ||
    (def.kind === 'relic' && unlockedRelics.includes(selectedQuestId as RelicId));

  // Party & Contract drafting state
  const [partySize, setPartySize] = useState<number>(def.recommendedPartySize);
  const [selectedPartyIds, setSelectedPartyIds] = useState<NpcId[]>(() =>
    def.eligibleNpcIds.slice(0, def.recommendedPartySize),
  );
  const [goldBounty, setGoldBounty] = useState<number>(
    getPartyGoldTargets(defaultQuestId, def.recommendedPartySize).recommendedGold,
  );
  const [selectedPotionUid, setSelectedPotionUid] = useState<string>(() => {
    const match = potions.find((p) => def.requiredPotions.includes(p.potionId));
    return match?.uid || potions[0]?.uid || '';
  });
  const [useGoldSubstitute, setUseGoldSubstitute] = useState<boolean>(false);
  const [statusInquiryNote, setStatusInquiryNote] = useState<string | null>(null);

  // Interactive NPC Briefing & Expedition state
  const [briefingSelectedIds, setBriefingSelectedIds] = useState<string[]>([]);
  const [lastClueReaction, setLastClueReaction] = useState<{
    text: string;
    isAccurate: boolean;
  } | null>(null);
  const [expeditionStepIdx, setExpeditionStepIdx] = useState<number>(-1);
  const [justAwardedQuestId, setJustAwardedQuestId] = useState<GuildQuestId | null>(null);

  const handleSelectQuest = (qId: GuildQuestId) => {
    setSelectedQuestId(qId);
    const qDef = GUILD_QUEST_DEFS[qId];
    setPartySize(qDef.recommendedPartySize);
    setSelectedPartyIds(qDef.eligibleNpcIds.slice(0, qDef.recommendedPartySize));
    setGoldBounty(getPartyGoldTargets(qId, qDef.recommendedPartySize).recommendedGold);
    const match = potions.find((p) => qDef.requiredPotions.includes(p.potionId));
    setSelectedPotionUid(match?.uid || potions[0]?.uid || '');
    setUseGoldSubstitute(false);
    setBriefingSelectedIds([]);
    setLastClueReaction(null);
    setStatusInquiryNote(null);
    setExpeditionStepIdx(-1);
    setJustAwardedQuestId(null);
  };

  const handleChangePartySize = (nextSize: number) => {
    const clamped = Math.max(def.minPartySize, Math.min(def.maxPartySize, nextSize));
    setPartySize(clamped);
    setSelectedPartyIds((prev) => {
      const kept = prev.filter((id) => def.eligibleNpcIds.includes(id)).slice(0, clamped);
      for (const cand of def.eligibleNpcIds) {
        if (kept.length >= clamped) break;
        if (!kept.includes(cand)) kept.push(cand);
      }
      return kept;
    });
    const nextTargets = getPartyGoldTargets(selectedQuestId, clamped);
    setGoldBounty(nextTargets.recommendedGold);
  };

  const handleTogglePartyMember = (npcId: NpcId) => {
    setSelectedPartyIds((prev) => {
      if (prev.includes(npcId)) {
        if (prev.length <= 1) return prev;
        const next = prev.filter((id) => id !== npcId);
        return next;
      }
      if (prev.length >= partySize) {
        return [...prev.slice(1), npcId];
      }
      return [...prev, npcId];
    });
  };

  const selectedPotion = useMemo(
    () => potions.find((p) => p.uid === selectedPotionUid) || null,
    [potions, selectedPotionUid],
  );
  const substituteGoldCost = useMemo(
    () => getPotionGoldSubstitute(selectedQuestId),
    [selectedQuestId],
  );
  const postingFeeGold = getGuildPostingFee(def.difficulty);

  const appeal = useMemo(
    () =>
      evaluateContractAppeal(
        selectedQuestId,
        goldBounty,
        useGoldSubstitute ? null : selectedPotion,
        partySize,
        useGoldSubstitute,
      ),
    [selectedQuestId, goldBounty, selectedPotion, partySize, useGoldSubstitute],
  );

  const totalUpfrontGold = goldBounty + appeal.postingFeeGold + appeal.substituteGold;
  const hasEnoughGold = gold >= totalUpfrontGold;

  const accurateCluesPickedCount = useMemo(
    () =>
      briefingSelectedIds.filter((cid) =>
        def.briefingClues.some((c) => c.id === cid && c.isAccurate),
      ).length,
    [briefingSelectedIds, def.briefingClues],
  );

  const contractPartyIds: NpcId[] =
    questState.contract?.acceptedNpcIds && questState.contract.acceptedNpcIds.length > 0
      ? questState.contract.acceptedNpcIds
      : questState.contract?.acceptedNpcId
        ? [questState.contract.acceptedNpcId]
        : [def.adventurerNpcId];
  const acceptedNpcId = contractPartyIds[0] || def.adventurerNpcId;
  const acceptedNpc = NPCS[acceptedNpcId];
  const receptionist = NPCS.thao_chi;
  const sayNpc = (raw: string) => formatNpcDialogue(raw, playerGender, acceptedNpcId);
  const sayReceptionist = (raw: string) => formatNpcDialogue(raw, playerGender, 'thao_chi');

  const handleToggleClue = (clueId: string) => {
    const clue = def.briefingClues.find((c) => c.id === clueId);
    if (!clue) return;
    soundEngine.playTalk();
    setLastClueReaction({ text: sayNpc(clue.npcReaction), isAccurate: clue.isAccurate });
    if (clue.isAccurate && !briefingSelectedIds.includes(clueId)) {
      setBriefingSelectedIds((prev) => [...prev, clueId]);
    }
  };

  const handlePostClick = () => {
    if ((!selectedPotion && !useGoldSubstitute) || !appeal.isAttractive || !hasEnoughGold) return;
    soundEngine.playCoin();
    const partyToAssign = selectedPartyIds.slice(0, partySize);
    onPostContract(
      selectedQuestId,
      goldBounty,
      useGoldSubstitute ? null : selectedPotion?.uid || null,
      partyToAssign.length > 0 ? partyToAssign : [def.adventurerNpcId],
      useGoldSubstitute,
    );
    setUseGoldSubstitute(false);
    setBriefingSelectedIds([]);
    setLastClueReaction(null);
    setStatusInquiryNote(null);
    setExpeditionStepIdx(-1);
  };

  const handleCheckStatusClick = () => {
    soundEngine.playTalk();
    const result = onCheckContractStatus(selectedQuestId);
    setStatusInquiryNote(result.message);
  };

  const renderQuestButton = (qId: GuildQuestId) => {
    const qDef = GUILD_QUEST_DEFS[qId];
    const qState = guildQuests[qId] || { stage: 'undiscovered' };
    const done =
      qState.stage === 'completed' ||
      (qDef.kind === 'relic' && unlockedRelics.includes(qId as RelicId));
    const active = selectedQuestId === qId;
    const partyNames =
      qState.contract?.acceptedNpcIds && qState.contract.acceptedNpcIds.length > 0
        ? formatPartyNames(qState.contract.acceptedNpcIds)
        : NPCS[qState.contract?.acceptedNpcId || qDef.adventurerNpcId].name;

    const statusText = done
      ? qDef.kind === 'relic'
        ? 'Đã sở hữu báu vật'
        : 'Đã hoàn thành tuần tra'
      : qState.stage === 'accepted'
        ? `${partyNames} đã nhận kèo`
        : qState.stage === 'posted'
          ? 'Đang treo bảng · Chờ người nhận'
          : qState.stage === 'encountered'
            ? 'Sẵn sàng gửi Thảo Chi'
            : 'Chưa phát hiện ngoài bản đồ';

    return (
      <button
        key={qId}
        type="button"
        onClick={() => handleSelectQuest(qId)}
        className={`w-full flex items-center gap-2.5 rounded-xl border p-2 text-left transition-colors cursor-pointer ${
          active
            ? 'border-[#5d4677] bg-white ring-1 ring-[#5d4677] shadow-sm'
            : 'border-[#dfd1ba] bg-[#fbf6ec] hover:border-[#bfa98a]'
        }`}
      >
        <div className="w-11 h-11 rounded-xl border border-[#e5d8c3] bg-[#f3ead8] flex items-center justify-center shrink-0">
          <img
            src={qDef.relicImg}
            alt={qDef.relicName}
            referrerPolicy="no-referrer"
            className={`w-9 h-9 object-contain ${
              qState.stage === 'undiscovered' && !done ? 'opacity-55 grayscale-[35%]' : ''
            }`}
            draggable={false}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-[#2c221a] truncate">{qDef.relicName}</div>
          <div className="text-[10px] text-[#6d5a47] truncate">
            {qDef.difficultyLabel} · Đề xuất {qDef.recommendedPartySize} người
          </div>
          <div
            className={`mt-0.5 text-[10px] font-semibold truncate ${
              done
                ? 'text-[#166534]'
                : qState.stage === 'accepted'
                  ? 'text-[#5d4677]'
                  : qState.stage === 'posted'
                    ? 'text-[#0369a1]'
                    : qState.stage === 'encountered'
                      ? 'text-[#b45309]'
                      : 'text-[#7c6955]'
            }`}
          >
            {statusText}
          </div>
        </div>
      </button>
    );
  };

  const minRequired = getPartyGoldTargets(selectedQuestId, partySize).minGold;
  const recRequired = getPartyGoldTargets(selectedQuestId, partySize).recommendedGold;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-2.5 sm:p-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-5xl max-h-[92vh] rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec] text-[#2c221a] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#dfd1ba] bg-[#f3ead8] px-4 sm:px-5 py-3">
          <div className="flex items-center gap-2.5">
            <img
              src={receptionist.portraitImg}
              alt={receptionist.name}
              referrerPolicy="no-referrer"
              className="w-10 h-10 npc-cameo shrink-0"
              draggable={false}
            />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#2c221a] leading-tight">
                Quầy Ủy Thác Hội Mạo Hiểm Giả · Lễ tân {receptionist.name}
              </h2>
              <p className="text-[11px] text-[#6d5a47]">
                Tiếp nhận tờ ủy thác theo độ khó · Đề xuất tổ đội · Theo dõi tình trạng mạo hiểm giả
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-white px-2.5 py-1 text-xs font-bold text-[#b45309] tabular-nums">
              <Coins className="w-3.5 h-3.5" />
              {gold} Vàng
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#5c4938] hover:bg-[#e5d8c3] cursor-pointer"
              aria-label="Đóng Quầy Ủy Thác"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Board Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#dfd1ba] bg-[#f8f1e4] px-4 sm:px-5 py-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playTalk();
              setBoardTab('mine');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              boardTab === 'mine'
                ? 'bg-[#5d4677] text-white shadow-sm'
                : 'border border-[#dfd1ba] bg-white text-[#47382b] hover:bg-[#f3ead8]'
            }`}
          >
            <ScrollText className="w-3.5 h-3.5" />
            Ủy Thác Của Bạn (Treo &amp; Theo Dõi)
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playTalk();
              setBoardTab('village');
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              boardTab === 'village'
                ? 'bg-[#5d4677] text-white shadow-sm'
                : 'border border-[#dfd1ba] bg-white text-[#47382b] hover:bg-[#f3ead8]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Ủy Thác Dân Làng &amp; NPC Khác ({VILLAGE_GUILD_POSTINGS.length})
          </button>
        </div>

        {/* Body */}
        {boardTab === 'village' ? (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 bg-[#fbf6ec] space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-[#dfd1ba] bg-[#f8f1e4] p-3">
              <img
                src={receptionist.portraitImg}
                alt={receptionist.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 npc-cameo shrink-0"
              />
              <div className="text-xs text-[#47382b] leading-relaxed">
                <strong className="text-[#2c221a]">Lễ tân {receptionist.name}:</strong> “
                {sayReceptionist(
                  'Đây là các tờ ủy thác của bà con Làng Sương và các đội mạo hiểm giả gửi tại Hội hôm nay. Những đơn cần tiếp tế thuốc thì {ban} có thể giao trực tiếp ngay tại quầy để nhận Vàng, Uy tín và thêm thân thiết với người gửi nhé!',
                )}
                ”
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {VILLAGE_GUILD_POSTINGS.map((posting) => {
                const poster = NPCS[posting.posterNpcId];
                const isDoneToday = completedVillagePostings[posting.id] === day;
                const reqPotionDef = posting.requiredPotionId
                  ? POTIONS[posting.requiredPotionId]
                  : null;
                const matchingPotion = posting.requiredPotionId
                  ? potions.find((p) => p.potionId === posting.requiredPotionId) || null
                  : null;

                return (
                  <div
                    key={posting.id}
                    className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${
                      posting.kind === 'potion_supply'
                        ? isDoneToday
                          ? 'border-[#bbf7d0] bg-[#f0fdf4]'
                          : 'border-[#d6c2a5] bg-white shadow-sm'
                        : 'border-[#dfd1ba] bg-[#f8f1e4]/85'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-start gap-2.5">
                        <img
                          src={poster.portraitImg}
                          alt={poster.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 npc-cameo shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                            <span className="rounded bg-[#5d4677] px-1.5 py-0.5 text-[10px] font-bold text-white">
                              Hạng {posting.rank}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                posting.kind === 'potion_supply'
                                  ? 'bg-[#fef3c7] text-[#92400e]'
                                  : 'bg-[#e5e7eb] text-[#374151]'
                              }`}
                            >
                              {posting.kind === 'potion_supply'
                                ? 'Đơn tiếp tế thuốc'
                                : 'Thông báo mạo hiểm giả'}
                            </span>
                            {isDoneToday && (
                              <span className="inline-flex items-center gap-0.5 rounded bg-[#166534] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                <CheckCircle2 className="w-3 h-3" />
                                Đã giao hôm nay
                              </span>
                            )}
                          </div>
                          <h3 className="text-xs sm:text-sm font-bold text-[#2c221a] leading-snug">
                            {posting.title}
                          </h3>
                          <div className="text-[10px] text-[#6d5a47] mt-0.5">
                            Người gửi: <strong>{poster.name}</strong> · {posting.locationLabel}
                          </div>
                        </div>
                      </div>

                      <p className="text-xs text-[#47382b] leading-relaxed">{posting.description}</p>
                    </div>

                    {posting.kind === 'potion_supply' && reqPotionDef ? (
                      <div className="rounded-xl border border-[#dfd1ba] bg-[#fbf6ec] p-2.5 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <div className="inline-flex items-center gap-1.5 font-bold text-[#2c221a]">
                            <PotionBottleSVG
                              vial="round"
                              liquidColor={reqPotionDef.liquidColor}
                              highlightColor={reqPotionDef.liquidHighlight}
                              size={20}
                            />
                            <span>Cần: 1 × {reqPotionDef.name}</span>
                          </div>
                          <span className="font-bold text-[#b45309] tabular-nums">
                            +{posting.rewardGold}G · +{posting.rewardReputation} Uy tín · +
                            {posting.rewardHearts}♥
                          </span>
                        </div>

                        {isDoneToday ? (
                          <div className="text-[11px] font-semibold text-[#166534]">
                            Thảo Chi đã chuyển thuốc tận tay {poster.name}. Cảm ơn bạn đã hỗ trợ làng!
                          </div>
                        ) : matchingPotion && onFulfillVillagePosting ? (
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playCoin();
                              onFulfillVillagePosting(posting.id, matchingPotion.uid);
                            }}
                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#5d4677] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4a3761] transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Giao {getPotionDisplay(matchingPotion).name} (+{posting.rewardGold} Vàng)
                          </button>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] text-[#7c6955]">
                              Chưa có {reqPotionDef.name} trong túi
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenBrew();
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#bfa98a] bg-white px-2.5 py-1 text-[11px] font-bold text-[#2c221a] hover:bg-[#f3ead8] cursor-pointer"
                            >
                              <Flame className="w-3 h-3 text-[#5d4677]" />
                              Về Vạc Pha
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-[#dfd1ba] bg-white/80 p-2.5 text-[11px] text-[#5c4938] space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#2c221a]">
                            {posting.assignedParty || 'Đang mở tại bảng Hội'}
                          </span>
                          <span className="font-bold text-[#b45309] tabular-nums">
                            Thù lao: {posting.rewardGold}G
                          </span>
                        </div>
                        {posting.statusNote && (
                          <div className="text-[10px] text-[#6d5a47]">{posting.statusNote}</div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0 overflow-y-auto md:overflow-hidden">
          {/* Left Quest List Sidebar */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#dfd1ba] bg-[#f6efe2] p-3.5 space-y-3 overflow-y-auto">
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#7c6955]">
                Báu Vật Ma Thuật ({unlockedRelics.length}/{RELIC_QUEST_ORDER.length})
              </div>
              <div className="space-y-2">{RELIC_QUEST_ORDER.map(renderQuestButton)}</div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#7c6955]">
                Ủy Thác Dọn Quái &amp; Giữ Trật Tự ({WILD_BOUNTY_ORDER.length})
              </div>
              <div className="space-y-2">{WILD_BOUNTY_ORDER.map(renderQuestButton)}</div>
            </div>

            <div className="rounded-xl border border-[#dfd1ba] bg-[#fbf6ec] p-3 text-[11px] text-[#5c4938] leading-relaxed">
              <div className="font-bold text-[#2c221a] mb-1">Quy trình qua lễ tân Thảo Chi:</div>
              <ol className="list-decimal pl-4 space-y-0.5">
                <li>Gặp sự kiện ngoài bản đồ để ghi lại manh mối về ma vật hoặc kẻ gây rối.</li>
                <li>Gửi Thảo Chi chọn số mạo hiểm giả theo độ khó, đặt thưởng &amp; bình thuốc.</li>
                <li>Hỏi thăm Thảo Chi xem đã có đội ký nhận chưa rồi giải thích manh mối &amp; xuất phát!</li>
              </ol>
            </div>
          </div>

          {/* Right Workspace */}
          <div className="md:col-span-8 p-4 sm:p-5 overflow-y-auto bg-[#fbf6ec]">
            {justAwardedQuestId === selectedQuestId ? (
              /* Celebration Panel immediately after expedition */
              <div className="rounded-2xl border-2 border-[#a7f3d0] bg-[#ecfdf5] p-5 text-center space-y-4">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-[#166534] px-3 py-1 text-xs font-bold text-white">
                  <Sparkles className="w-3.5 h-3.5" />
                  {def.kind === 'relic'
                    ? 'Thu Hồi Thành Công Báu Vật Ma Thuật!'
                    : 'Hoàn Thành Xuất Sắc Ủy Thác Tuần Tra!'}
                </div>
                <div className="mx-auto w-28 h-28 rounded-2xl border border-[#a7f3d0] bg-white flex items-center justify-center shadow-md">
                  <img
                    src={def.relicImg}
                    alt={def.relicName}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 object-contain animate-relic-float"
                    draggable={false}
                  />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[#065f46]">{def.relicName}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#064e3b] max-w-md mx-auto leading-relaxed">
                    {getQuestRewardSummaryText(def)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#a7f3d0] bg-white/80 p-3 text-xs text-[#065f46]">
                  {def.kind === 'relic'
                    ? `Đã cất vào kho đồ trang trí tiệm · +2 ♥ cùng ${formatPartyNames(contractPartyIds)} · +${def.rewardReputation} Danh tiếng!`
                    : `Đã chuyển chiến lợi phẩm vào túi · +2 ♥ cùng ${formatPartyNames(contractPartyIds)} · +${def.rewardReputation} Danh tiếng!`}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {def.kind === 'relic' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToShopDecorate();
                      }}
                      className="rounded-xl bg-[#5d4677] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#4a3761] cursor-pointer"
                    >
                      Về Tiệm Đặt Báu Vật Ngay
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setJustAwardedQuestId(null)}
                    className="rounded-xl border border-[#6ee7b7] bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#065f46] hover:bg-[#f0fdf4] cursor-pointer"
                  >
                    Xem Hồ Sơ Hội
                  </button>
                </div>
              </div>
            ) : isCompleted ? (
              /* Completed Quest Card */
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 rounded-2xl border border-[#a7f3d0] bg-[#ecfdf5] p-4">
                  <div className="w-24 h-24 rounded-2xl border border-[#a7f3d0] bg-white flex items-center justify-center shrink-0 shadow-sm">
                    <img
                      src={def.relicImg}
                      alt={def.relicName}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 object-contain"
                      draggable={false}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#166534] px-2 py-0.5 text-[11px] font-bold text-white">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã Hoàn Thành Ủy Thác
                      </span>
                      <span className="rounded-md bg-white border border-[#bbf7d0] px-2 py-0.5 text-[11px] font-bold text-[#065f46]">
                        {def.difficultyLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#065f46]">{def.relicName}</h3>
                    <p className="text-xs sm:text-sm text-[#064e3b] leading-relaxed">
                      {getQuestRewardSummaryText(def)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-[#dfd1ba] bg-white p-3.5">
                  <img
                    src={acceptedNpc.portraitImg}
                    alt={acceptedNpc.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 npc-cameo shrink-0"
                  />
                  <div className="text-xs text-[#47382b]">
                    <div className="font-bold text-[#2c221a]">
                      Tổ đội tham gia: {formatPartyNames(contractPartyIds)}
                    </div>
                    <p className="mt-0.5 italic">“{sayNpc(def.completionDialogue)}”</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {def.kind === 'relic' ? (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onGoToShopDecorate();
                      }}
                      className="rounded-xl bg-[#5d4677] px-4 py-2 text-xs font-bold text-white hover:bg-[#4a3761] cursor-pointer"
                    >
                      Sắp Xếp Báu Vật Trong Tiệm
                    </button>
                  ) : (
                    onResetBountyQuest && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playTalk();
                          onResetBountyQuest(selectedQuestId);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs font-bold text-white hover:bg-[#4a3761] cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Treo Lại Ủy Thác Tuần Tra Này
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : questState.stage === 'undiscovered' ? (
              /* Undiscovered Rumors Panel */
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-[#dfd1ba] bg-[#f8f1e4] p-3">
                  <img
                    src={receptionist.portraitImg}
                    alt={receptionist.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 npc-cameo shrink-0"
                  />
                  <div className="text-xs text-[#47382b] leading-relaxed">
                    <strong className="text-[#2c221a]">Lễ tân Thảo Chi:</strong> “
                    {sayReceptionist(
                      'Sự kiện này mới chỉ có tin đồn ngoài làng, chưa có nhân chứng thực địa nên chị chưa mở đơn ủy thác chính thức được. {Ban} thử ghé các vùng đất dưới đây hái thảo dược xem có chạm trán manh mối không nhé!',
                    )}
                    ”
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 rounded-2xl border border-[#dfd1ba] bg-white p-4">
                  <div className="w-24 h-24 rounded-2xl border border-[#dfd1ba] bg-[#f3ead8] flex items-center justify-center shrink-0">
                    <img
                      src={def.relicImg}
                      alt={def.relicName}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 object-contain opacity-65"
                      draggable={false}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-[#7c5c3c]">
                        Tin Đồn Chưa Xác Thực
                      </span>
                      <span className="rounded-md bg-[#ede9fe] px-2 py-0.5 text-[10px] font-bold text-[#5d4677]">
                        {def.difficultyLabel} · Đề xuất {def.recommendedPartySize} người
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#2c221a]">{def.relicName}</h3>
                    <p className="text-xs sm:text-sm text-[#47382b] leading-relaxed">
                      {def.contractDescription}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#d6c6ab] bg-[#f8f1e4] p-3.5 space-y-2.5">
                  <div className="text-xs font-bold text-[#2c221a] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#5d4677]" />
                    {def.kind === 'relic'
                      ? `Vị trí cố định duy nhất & Hộ vệ (${def.crLabel}):`
                      : 'Các vùng thường xuất hiện dấu vết:'}
                  </div>
                  {def.kind === 'relic' && (
                    <div className="text-[11px] text-[#5c4938] leading-relaxed">
                      • <strong>Địa điểm:</strong> {def.locationLabel}
                      <br />• <strong>Ma vật canh giữ cố định:</strong> {def.monsterName} ({def.crLabel})
                      <br />• <strong>Điều kiện gặp:</strong> Tung sự kiện <strong>d100 ra từ 80–100</strong> khi khám phá đúng vùng này.
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {def.biomes.slice(0, 4).map((bId) => {
                      const bm = GATHERING_SCENES_META[bId];
                      return (
                        <button
                          key={bId}
                          type="button"
                          onClick={() => {
                            onClose();
                            onGoToScene(bId);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#bfa98a] bg-white px-3 py-1.5 text-xs font-semibold text-[#2c221a] hover:border-[#5d4677] hover:bg-[#f2f9f4] transition-colors cursor-pointer"
                        >
                          <Compass className="w-3.5 h-3.5 text-[#5d4677]" />
                          Đến {bm.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : questState.stage === 'posted' ? (
              /* Posted on Guild Board -> Ask Receptionist Thảo Chi about applicant status! */
              <div className="space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border-2 border-[#bae6fd] bg-white p-4 shadow-sm">
                  <img
                    src={receptionist.portraitImg}
                    alt={receptionist.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 npc-cameo shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-[#2c221a]">
                        Lễ tân {receptionist.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#e0f2fe] px-2 py-0.5 text-[10px] font-bold text-[#0369a1]">
                        <Clock className="w-3 h-3" />
                        Đang niêm yết trên bảng · Chờ người nhận
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#3d3024] leading-relaxed">
                      “
                      {statusInquiryNote ||
                        sayReceptionist(
                          `Chị đã đóng dấu niêm yết tờ ủy thác (${questState.contract?.requestedPartySize || def.recommendedPartySize} người, ${questState.contract?.goldBounty} Vàng + ${questState.contract?.potionName}) lên bảng gỗ của Hội rồi nhé! {Ban} nhấn kiểm tra sổ bên dưới để xem đã có ai ký nhận chưa nào.`,
                        )}
                      ”
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-[#dfd1ba] bg-[#f8f1e4] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#2c221a]">
                      Đội hình dự kiến: {formatPartyNames(contractPartyIds)} (
                      {contractPartyIds.length} người)
                    </span>
                    <span className="font-semibold text-[#b45309] tabular-nums">
                      Thù lao đã treo: {questState.contract?.goldBounty} Vàng
                    </span>
                  </div>
                  {typeof questState.contract?.acceptDay === 'number' &&
                    typeof questState.contract?.acceptMinute === 'number' && (
                      <div className="text-[11px] text-[#5c4938] tabular-nums">
                        Thời gian dự kiến có đội ký nhận:{' '}
                        <strong className="text-[#0369a1]">
                          {questState.contract.acceptDay === day
                            ? `Hôm nay ~${formatDayRelativeTime(questState.contract.acceptMinute)}`
                            : `Ngày ${questState.contract.acceptDay} ~${formatDayRelativeTime(questState.contract.acceptMinute)}`}
                        </strong>{' '}
                        (tùy mức thù lao hậu hĩnh hay vừa đủ).
                      </div>
                    )}

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCheckStatusClick}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#4a3761] transition-colors cursor-pointer shadow-sm"
                    >
                      <UserCheck className="w-4 h-4" />
                      Hỏi Thăm Thảo Chi Xem Có Ai Nhận Chưa
                    </button>

                    {gold >= 20 && (
                      <button
                        type="button"
                        onClick={() => {
                          soundEngine.playCoin();
                          onBoostContractGold(selectedQuestId, 20);
                          setStatusInquiryNote(
                            sayReceptionist(
                              'Đã cộng thêm +20 Vàng vào quỹ thưởng! Với mức thù lao hấp dẫn hơn thế này, mạo hiểm giả chắc chắn ký nhận ngay thôi!',
                            ),
                          );
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#f59e0b] bg-[#fef3c7] px-3 py-2 text-xs font-bold text-[#92400e] hover:bg-[#fde68a] transition-colors cursor-pointer"
                      >
                        <Coins className="w-3.5 h-3.5" />
                        Tăng Thưởng +20 Vàng
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : questState.stage === 'accepted' ? (
              /* Adventurer Party Accepted -> Briefing -> Joint Expedition */
              <div className="space-y-4">
                <div className="flex items-start gap-3.5 rounded-2xl border-2 border-[#cfc2dd] bg-white p-4 shadow-sm">
                  <div className="flex items-center -space-x-3 shrink-0">
                    {contractPartyIds.map((mId) => (
                      <img
                        key={mId}
                        src={NPCS[mId].portraitImg}
                        alt={NPCS[mId].name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 npc-cameo bg-[#fbf6ec]"
                      />
                    ))}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold text-[#2c221a]">
                        {formatPartyNames(contractPartyIds)}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#ede9fe] px-2 py-0.5 text-[10px] font-bold text-[#5d4677]">
                        <ShieldCheck className="w-3 h-3" />
                        Đã ký nhận tại Hội ({questState.contract?.goldBounty} Vàng +{' '}
                        {questState.contract?.potionName})
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#3d3024] leading-relaxed">
                      “{sayNpc(def.npcAcceptLine)}”
                    </p>
                  </div>
                </div>

                {expeditionStepIdx < 0 ? (
                  /* Step 1: Player Explains Observed Clues */
                  <div className="rounded-2xl border border-[#d6c6ab] bg-[#f8f1e4] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs sm:text-sm font-bold text-[#2c221a]">
                        Giải thích cho {formatPartyNames(contractPartyIds)} những gì bạn đã tận mắt thấy:
                      </div>
                      <span className="rounded-md bg-white border border-[#dfd1ba] px-2 py-0.5 text-[11px] font-bold text-[#5d4677] tabular-nums">
                        Manh mối đúng: {accurateCluesPickedCount}/
                        {def.briefingClues.filter((c) => c.isAccurate).length}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {def.briefingClues.map((clue) => {
                        const picked = briefingSelectedIds.includes(clue.id);
                        return (
                          <button
                            key={clue.id}
                            type="button"
                            onClick={() => handleToggleClue(clue.id)}
                            className={`w-full flex items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition-colors cursor-pointer ${
                              picked
                                ? 'border-[#5d4677] bg-[#f0fdf4] text-[#166534] font-semibold'
                                : 'border-[#dfd1ba] bg-white text-[#2c221a] hover:border-[#7c5c3c]'
                            }`}
                          >
                            <CheckCircle2
                              className={`w-4 h-4 mt-0.5 shrink-0 ${
                                picked ? 'text-[#166534]' : 'text-[#cbb99b]'
                              }`}
                            />
                            <span>{clue.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    {lastClueReaction && (
                      <div
                        className={`rounded-xl border p-3 text-xs leading-relaxed ${
                          lastClueReaction.isAccurate
                            ? 'border-[#bbf7d0] bg-[#ecfdf5] text-[#065f46]'
                            : 'border-[#fed7aa] bg-[#fff7ed] text-[#9a3412]'
                        }`}
                      >
                        <strong>{acceptedNpc.name}:</strong> “{lastClueReaction.text}”
                      </div>
                    )}

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-[#6d5a47]">
                        {accurateCluesPickedCount < 2
                          ? `Hãy chia sẻ ít nhất 2 manh mối chính xác để tổ đội nắm rõ địa hình.`
                          : `Tổ đội đã nắm rõ kế hoạch và sẵn sàng xuất phát cùng bạn!`}
                      </span>
                      <button
                        type="button"
                        disabled={accurateCluesPickedCount < 2}
                        onClick={() => {
                          soundEngine.playTalk();
                          setExpeditionStepIdx(0);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#4a3761] disabled:bg-[#e5d8c3] disabled:text-[#8c7862] disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Swords className="w-4 h-4" />
                        Cùng Tổ Đội Lên Đường
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Step 2: Interactive Joint Expedition Scenes */
                  (() => {
                    const step = def.expeditionSteps[expeditionStepIdx];
                    const isLastStep = expeditionStepIdx >= def.expeditionSteps.length - 1;
                    return (
                      <div className="rounded-2xl border-2 border-[#7c5c3c] bg-white p-4 space-y-3.5 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold uppercase tracking-wide text-[#5d4677]">
                            Thực Hiện Nhiệm Vụ · {def.locationLabel}
                          </span>
                          <span className="rounded-md bg-[#f3ead8] px-2 py-0.5 text-[11px] font-bold text-[#47382b] tabular-nums">
                            Chặng {expeditionStepIdx + 1}/{def.expeditionSteps.length}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-[#2c221a] leading-relaxed">
                          {step.narration}
                        </p>

                        <div className="rounded-xl border border-[#dfd1ba] bg-[#f8f1e4] p-3 text-xs text-[#47382b] leading-relaxed">
                          <strong className="text-[#2c221a]">{acceptedNpc.name}:</strong> “
                          {sayNpc(step.npcDialogue)}”
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              if (!isLastStep) {
                                soundEngine.playBubble();
                                setExpeditionStepIdx((i) => i + 1);
                              } else {
                                soundEngine.playBrewSuccess(true);
                                onCompleteExpedition(selectedQuestId);
                                setJustAwardedQuestId(selectedQuestId);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#4a3761] transition-colors cursor-pointer shadow-sm"
                          >
                            <Sparkles className="w-4 h-4" />
                            {step.actionLabel}
                          </button>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            ) : (
              /* Stage === 'encountered': Contract Drafting Form with Thảo Chi + Difficulty Party Picker */
              <div className="space-y-4">
                <div className="rounded-2xl border-2 border-[#d6c2a5] bg-[#fffdf7] p-4 space-y-3 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-[#b45309]">
                          Tờ Giao Ủy Thác · Thảo Chi Duyệt
                        </span>
                        <span className="rounded-md bg-[#ede9fe] px-2 py-0.5 text-[10px] font-bold text-[#5d4677]">
                          {def.difficultyLabel} · Đề xuất {def.recommendedPartySize} người
                        </span>
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#2c221a]">
                        {def.contractTitle}
                      </h3>
                      <p className="text-xs text-[#47382b] leading-relaxed">
                        {def.contractDescription}
                      </p>
                    </div>
                    <img
                      src={def.relicImg}
                      alt={def.relicName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 object-contain rounded-xl border border-[#e5d8c3] bg-[#f7f0e2] p-1 shrink-0"
                      draggable={false}
                    />
                  </div>

                  {/* Difficulty-based Party Size & Adventurer Roster Selector */}
                  <div className="rounded-xl border border-[#d6c6ab] bg-[#f8f1e4] p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#2c221a] flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-[#5d4677]" />
                        1. Chọn số mạo hiểm giả theo độ khó (Đề xuất: {def.recommendedPartySize}{' '}
                        người):
                      </span>
                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: def.maxPartySize - def.minPartySize + 1 },
                          (_, i) => def.minPartySize + i,
                        ).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleChangePartySize(sz)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                              partySize === sz
                                ? 'border-[#5d4677] bg-[#5d4677] text-white'
                                : 'border-[#dfd1ba] bg-white text-[#47382b] hover:bg-[#f3ead8]'
                            }`}
                          >
                            {sz} người{sz === def.recommendedPartySize ? ' ★' : ''}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {def.eligibleNpcIds.map((candId) => {
                        const cand = NPCS[candId];
                        const picked = selectedPartyIds.includes(candId);
                        return (
                          <button
                            key={candId}
                            type="button"
                            onClick={() => handleTogglePartyMember(candId)}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                              picked
                                ? 'border-[#5d4677] bg-white text-[#2c221a] ring-1 ring-[#5d4677]'
                                : 'border-[#dfd1ba] bg-[#fbf6ec] text-[#5c4938] hover:border-[#bfa98a]'
                            }`}
                          >
                            <img
                              src={cand.portraitImg}
                              alt={cand.name}
                              referrerPolicy="no-referrer"
                              className="w-6 h-6 npc-cameo shrink-0"
                            />
                            <span>{cand.name}</span>
                            {picked && <span className="text-[#5d4677] font-bold">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Required Potions explicitly printed on the contract */}
                  <div className="rounded-xl border border-[#dfd1ba] bg-[#f8f1e4] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-[#2c221a]">
                        Thuốc ghi trên tờ giao nhiệm vụ (chọn 1 lọ trong danh sách sau):
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenBrew();
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                      >
                        <Flame className="w-3 h-3" />
                        Về Vạc Pha Thuốc
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {def.requiredPotions.map((pId) => {
                        const pDef = POTIONS[pId];
                        const owned = potions.some((p) => p.potionId === pId);
                        return (
                          <span
                            key={pId}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                              owned
                                ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
                                : 'border-[#dfd1ba] bg-white text-[#5c4938]'
                            }`}
                          >
                            <PotionBottleSVG
                              vial="round"
                              liquidColor={pDef.liquidColor}
                              highlightColor={pDef.liquidHighlight}
                              size={18}
                            />
                            <span>{pDef.name}</span>
                            {owned && <span className="font-bold">✓</span>}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Attach Potion from Bag OR Gold Substitute */}
                <div className="rounded-xl border border-[#dfd1ba] bg-white p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#2c221a]">
                      2. Đính kèm 1 bình thuốc từ túi ({potions.length} lọ hiện có):
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playTalk();
                        setUseGoldSubstitute((v) => !v);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer tabular-nums ${
                        useGoldSubstitute
                          ? 'border-[#5d4677] bg-[#5d4677] text-white'
                          : 'border-[#bfa98a] bg-[#faf5eb] text-[#5c4938] hover:bg-[#f3ead8]'
                      }`}
                    >
                      <Coins className="w-3.5 h-3.5" />
                      {useGoldSubstitute
                        ? `Đang dùng Vàng bù thay thuốc (+${substituteGoldCost}g) ✓`
                        : `Chưa có thuốc? Bù Vàng thay thuốc (+${substituteGoldCost}g)`}
                    </button>
                  </div>

                  {useGoldSubstitute ? (
                    <div className="rounded-lg border border-[#d8ccf2] bg-[#f7f4ff] p-3 text-xs text-[#4a3761] leading-relaxed">
                      Thảo Chi sẽ xuất bình <strong>{POTIONS[def.requiredPotions[0]]?.name || 'thuốc phù hợp'}</strong> từ kho dự phòng của Hội giao cho tổ đội với mức bù{' '}
                      <strong className="tabular-nums">{substituteGoldCost} Vàng</strong> (tính theo giá thị trường bình thường). Nhấn nút phía trên nếu bạn muốn quay lại chọn lọ từ túi.
                    </div>
                  ) : potions.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-[#cbb99b] bg-[#faf5eb] p-3 text-xs text-[#6d5a47] flex flex-wrap items-center justify-between gap-2">
                      <span>Trong túi bạn chưa có bình thuốc nào (bạn vẫn có thể chọn Bù Vàng thay thuốc ở nút trên).</span>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenBrew();
                        }}
                        className="rounded-lg bg-[#5d4677] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#4a3761] cursor-pointer shrink-0"
                      >
                        Pha Thuốc Ngay
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
                      {potions.map((p) => {
                        const disp = getPotionDisplay(p);
                        const isMatch = def.requiredPotions.includes(p.potionId);
                        const qm = POTION_QUALITY_META[normalizePotionQuality(p.quality)];
                        const active = selectedPotionUid === p.uid;
                        return (
                          <button
                            key={p.uid}
                            type="button"
                            onClick={() => setSelectedPotionUid(p.uid)}
                            className={`flex items-center gap-2 rounded-xl border p-2 text-left transition-colors cursor-pointer ${
                              active
                                ? 'border-[#5d4677] bg-[#f2f9f4] ring-1 ring-[#5d4677]'
                                : 'border-[#dfd1ba] bg-[#fbf6ec] hover:border-[#bfa98a]'
                            }`}
                          >
                            <PotionBottleSVG
                              vial={p.vial}
                              liquidColor={disp.liquidColor}
                              highlightColor={disp.liquidHighlight}
                              quality={p.quality}
                              size={30}
                            />
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#2c221a] truncate">
                                {disp.name}
                              </div>
                              <div className="flex items-center gap-1.5 text-[10px]">
                                <span className="font-semibold text-[#6d5a47]">{qm.label}</span>
                                <span
                                  className={`font-bold ${
                                    isMatch ? 'text-[#166534]' : 'text-[#b45309]'
                                  }`}
                                >
                                  {isMatch ? '· Đúng yêu cầu' : '· Khác loại'}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Gold Bounty Selector */}
                <div className="rounded-xl border border-[#dfd1ba] bg-white p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2c221a]">
                      3. Đặt thù lao Vàng trả cho tổ đội ({partySize} người):
                    </span>
                    <span className="text-xs font-bold text-[#b45309] tabular-nums">
                      {goldBounty} Vàng{' '}
                      <span className="font-normal text-[#6d5a47]">
                        (Đề xuất nhận nhanh: {recRequired}+ Vàng · Phí đăng bảng Hội: +{postingFeeGold}g)
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="range"
                      min={20}
                      max={Math.max(240, recRequired + 60)}
                      step={5}
                      value={goldBounty}
                      onChange={(e) => setGoldBounty(Number(e.target.value))}
                      className="flex-1 min-w-[140px] accent-[#b45309] cursor-pointer"
                      aria-label="Mức thù lao Vàng"
                    />
                    {[minRequired, recRequired, recRequired + 30].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setGoldBounty(preset)}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-bold tabular-nums cursor-pointer ${
                          goldBounty === preset
                            ? 'border-[#b45309] bg-[#fef3c7] text-[#92400e]'
                            : 'border-[#dfd1ba] bg-[#f3ead8] text-[#5c4938] hover:bg-[#e5d8c3]'
                        }`}
                      >
                        {preset}G
                      </button>
                    ))}
                  </div>
                </div>

                {/* Appeal Evaluator & Post Button */}
                <div
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    appeal.isAttractive && hasEnoughGold
                      ? 'border-[#bbf7d0] bg-[#ecfdf5]'
                      : 'border-[#fde68a] bg-[#fffbeb]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-xs font-bold ${
                        appeal.isAttractive && hasEnoughGold
                          ? 'text-[#166534]'
                          : 'text-[#92400e]'
                      }`}
                    >
                      Nhận xét của Thảo Chi: {appeal.appealLabel}
                    </span>
                    {!hasEnoughGold && (
                      <span className="text-[11px] font-bold text-[#b91c1c] tabular-nums">
                        Cần {totalUpfrontGold}g (bạn có {gold}g)!
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#47382b]">{appeal.npcComment}</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#5c4938] tabular-nums">
                    <span>Thù lao tổ đội: <strong>{goldBounty}g</strong></span>
                    <span>Phí đăng bảng Hội: <strong>+{appeal.postingFeeGold}g</strong></span>
                    {appeal.substituteGold > 0 && (
                      <span>Bù thuốc kho Hội: <strong>+{appeal.substituteGold}g</strong></span>
                    )}
                    <span>Tổng chi: <strong className="text-[#b45309]">{totalUpfrontGold} Vàng</strong></span>
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#5c4938]">
                      <Heart className="w-3.5 h-3.5 text-[#b91c1c]" />
                      <span>
                        Đội mời tham gia:{' '}
                        <strong>{formatPartyNames(selectedPartyIds.slice(0, partySize))}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!appeal.isAttractive || !hasEnoughGold}
                      onClick={handlePostClick}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#5d4677] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#4a3761] disabled:bg-[#e5d8c3] disabled:text-[#8c7862] disabled:cursor-not-allowed transition-colors cursor-pointer shadow-sm tabular-nums"
                    >
                      <ScrollText className="w-4 h-4" />
                      Gửi Thảo Chi Treo Ủy Thác (-{totalUpfrontGold} Vàng{useGoldSubstitute ? ' · Kho Hội cấp thuốc' : ' & 1 Thuốc'})
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        )}
      </motion.div>
    </motion.div>
  );
};
