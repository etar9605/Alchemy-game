import {
  NPCS,
  NpcId,
  POTIONS,
  PlayerGender,
  PotionItem,
  SceneId,
  TimePhase,
} from '../types/game';

export type NpcChatMode = 'greeting' | 'chat' | 'story';

export interface RoleplayTurn {
  role: 'player' | 'npc';
  text: string;
}

export interface NpcChatResponse {
  reply: string;
  shouldLeave: boolean;
  heartDelta: number;
}

function buildNpcLoreSummary(npcId: NpcId): string {
  const npc = NPCS[npcId];
  const sampleLines = npc.stories
    .flatMap((chapter) => chapter.slice(0, 2).map((l) => l.text))
    .slice(0, 3)
    .join(' ');
  return sampleLines.slice(0, 420);
}

export async function sendNpcRoleplayChat(params: {
  mode?: NpcChatMode;
  npcId: NpcId;
  playerMessage?: string;
  scene: SceneId;
  timePhase: TimePhase;
  day: number;
  playerGender: PlayerGender;
  orderIdx: number | null;
  potions: PotionItem[];
  history: RoleplayTurn[];
  npcHearts?: number;
  alreadyVisited?: boolean;
  signal?: AbortSignal;
}): Promise<NpcChatResponse> {
  const npc = NPCS[params.npcId];
  const order =
    params.orderIdx !== null ? npc.orders[params.orderIdx % npc.orders.length] : null;
  const neededPotions = order ? order.acceptedPotions.map((id) => POTIONS[id].name) : [];
  const hasMatchingPotion = order
    ? params.potions.some((p) => order.acceptedPotions.includes(p.potionId))
    : false;
  const shopGoodsSummary = npc.shopGoods?.length
    ? npc.shopGoods.map((g) => `${g.title} (${g.cost} Vàng: ${g.harvestNote})`).join('; ')
    : null;

  const response = await fetch('/api/npc-chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: params.signal,
    body: JSON.stringify({
      mode: params.mode || 'chat',
      npcName: npc.name,
      npcRole: npc.role,
      npcGreeting: npc.greeting,
      npcLore: buildNpcLoreSummary(params.npcId),
      npcHearts: params.npcHearts ?? 0,
      alreadyVisited: Boolean(params.alreadyVisited),
      playerMessage: params.playerMessage || '',
      scene: params.scene,
      timePhase: params.timePhase,
      day: params.day,
      playerGender: params.playerGender,
      orderRequestText: order ? order.requestText : null,
      neededPotions,
      hasMatchingPotion,
      playerPotionCount: params.potions.length,
      shopGoodsSummary,
      history: params.history,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as Partial<NpcChatResponse> & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || `Lỗi kết nối hội thoại AI (${response.status})`);
  }

  return {
    reply: data.reply || 'Cảm ơn chủ tiệm nhiều nhé!',
    shouldLeave: Boolean(data.shouldLeave),
    heartDelta: data.heartDelta ? 1 : 0,
  };
}
