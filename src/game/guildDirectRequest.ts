import {
  GuildQuestId,
  GuildQuestState,
  NPCS,
  NpcId,
  POTIONS,
  PlayerGender,
  PotionId,
  formatNpcDialogue,
} from '../types/game';
import { FRIEND_DISCOUNT_MIN } from './affection';
import { isNpcAvailableAtClock } from './npcSchedules';
import {
  GUILD_QUEST_DEFS,
  GUILD_QUEST_ORDER,
  WILD_ENCOUNTERS,
  getPartyGoldTargets,
  getPotionGoldSubstitute,
} from './guildQuests';

/**
 * Asking an adventurer face to face, instead of posting a contract at the guild board.
 * Works for any danger the player has seen in the wild but not yet handed to anyone.
 */
export function canNpcLeadQuest(npcId: NpcId, questId: GuildQuestId): boolean {
  const def = GUILD_QUEST_DEFS[questId];
  return (
    def.adventurerNpcId === npcId ||
    def.eligibleNpcIds.includes(npcId) ||
    WILD_ENCOUNTERS.some((w) => w.bountyQuestId === questId && w.suggestedNpcId === npcId)
  );
}

/** Seen in the wild, or posted on the board but not yet taken: asking in person still works. */
export const isDirectRequestStage = (stage?: string) => stage === 'encountered' || stage === 'posted';

export function getDirectRequestQuests(
  npcId: NpcId,
  guildQuests: Partial<Record<GuildQuestId, GuildQuestState>> | undefined,
): GuildQuestId[] {
  return GUILD_QUEST_ORDER.filter(
    (id) => isDirectRequestStage(guildQuests?.[id]?.stage) && canNpcLeadQuest(npcId, id),
  );
}

export interface DirectRequestDeal {
  questId: GuildQuestId;
  npcId: NpcId;
  party: NpcId[];
  gold: number;
  substituteGold: number;
  requiredPotions: PotionId[];
  askLine: string;
  replyLine: string;
  acceptLine: string;
}

export function buildDirectRequestDeal(
  questId: GuildQuestId,
  npcId: NpcId,
  affection: number,
  gender: PlayerGender,
  clockMinute?: number,
): DirectRequestDeal {
  const def = GUILD_QUEST_DEFS[questId];
  const npc = NPCS[npcId];
  const say = (t: string) => formatNpcDialogue(t, gender, npcId);
  const others = [def.adventurerNpcId, ...def.eligibleNpcIds].filter(
    (id, i, arr) =>
      id !== npcId &&
      arr.indexOf(id) === i &&
      // only companions who are actually around right now
      (clockMinute === undefined || isNpcAvailableAtClock(id, clockMinute)),
  );
  const party = [npcId, ...others].slice(0, Math.max(1, def.recommendedPartySize));
  const { recommendedGold } = getPartyGoldTargets(questId, party.length);
  // Friends ask less than the guild rate, and nobody charges a board fee.
  const gold = affection >= FRIEND_DISCOUNT_MIN ? Math.round(recommendedGold * 0.9) : recommendedGold;
  const substituteGold = getPotionGoldSubstitute(questId);
  const potionNames = def.requiredPotions
    .slice(0, 2)
    .map((id) => POTIONS[id]?.name)
    .filter(Boolean)
    .join(' hoặc ');
  const companions = party.slice(1).map((id) => NPCS[id].name);
  const crew =
    companions.length > 0
      ? `{Ta} sẽ rủ thêm ${companions.join(', ')} đi cùng cho chắc.`
      : '{Ta} đi một mình cũng xoay xở được.';

  return {
    questId,
    npcId,
    party,
    gold,
    substituteGold,
    requiredPotions: def.requiredPotions,
    askLine: say(
      `{Goi} ${npc.name} ơi, lúc đi thu thập ở ${def.locationLabel.split(' · ')[0]}, {xung} bắt gặp ${def.monsterName}. {Xung} không dám tới gần. {Goi} giúp {xung} một tay được không{ạ}?`,
    ),
    replyLine: say(
      `${def.monsterName} à… Chuyện này không đùa được đâu. ${crew} Công cả đội ${gold} Vàng, kèm một lọ ${potionNames} để phòng thân. Không có sẵn thuốc thì gửi thêm ${substituteGold} Vàng, {ta} tự mua.`,
    ),
    acceptLine: say(
      'Chốt vậy nhé! Ghé Hội kể lại thật kỹ những gì {ban} đã thấy, rồi cả đội lên đường.',
    ),
  };
}
