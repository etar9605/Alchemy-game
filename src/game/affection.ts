import { POTIONS, type NpcDef, type NpcId, type NpcStoryLine, type PotionId, type PotionQuality } from '../types/game';
import { HEART_SCENES } from './heartScenes';

/** Affection runs 0..AFFECTION_MAX per NPC (stored in save.npcHearts). */
export const AFFECTION_MAX = 1000;
/** Every old "+1 tim" reward is now worth this many points. */
export const HEART_POINTS = 20;

/** No single event may move affection by more than this, so the high stages stay earned. */
export const MAX_GAIN_PER_EVENT = 9;

/** How readily each NPC warms up: open hearts gain faster, guarded ones slower (default 1). */
export const NPC_WARMTH: Partial<Record<NpcId, number>> = {
  ti_na: 1.3, linnea: 1.3, moc_lan: 1.2, ba_may: 1.2, phong_vu: 1.2, da_huong: 1.2, lancel: 1.2,
  rowan: 1.1, linh_lan: 1.1, bram: 1.1, huu_dien: 1.1,
  lao_thao: 0.9, lyra: 0.9, nguyet_linh: 0.9, ba_loc: 0.9,
  tuyet_lan: 0.8, gorm: 0.8, garen: 0.8,
  to_tam: 0.7, kael: 0.7, ayinviel: 0.7, illiasviel: 0.6,
};

/** Points for one kind act: base scaled by personality, a little jitter, always 1..MAX_GAIN_PER_EVENT. */
export function affectionGain(npcId: NpcId, base: number, rng: () => number = Math.random): number {
  const raw = base * (NPC_WARMTH[npcId] ?? 1) + (rng() - 0.5);
  return Math.max(1, Math.min(MAX_GAIN_PER_EVENT, Math.round(raw)));
}

/** Points lost for brushing someone off: guarded NPCs take it harder. Always 1..3. */
export function affectionLoss(npcId: NpcId, base: number): number {
  return Math.max(1, Math.min(3, Math.round(base / (NPC_WARMTH[npcId] ?? 1))));
}

const QUALITY_BONUS: Record<PotionQuality, number> = { common: 0, uncommon: 0, fine: 1, epic: 1, legendary: 2 };

/** Night emergencies: the harder the potion you brought, the more it means to them. */
export function emergencyAffectionGain(
  npcId: NpcId,
  potion: { potionId: PotionId; quality: PotionQuality },
  rng: () => number = Math.random,
): number {
  const price = POTIONS[potion.potionId]?.basePrice ?? 40;
  const difficulty = price < 40 ? 2 : price < 80 ? 3 : price < 150 ? 4 : price < 300 ? 5 : 6;
  return affectionGain(npcId, difficulty + QUALITY_BONUS[potion.quality], rng);
}

/** A fixed roll in [0,1) for a key: the same key always gives the same number, so the amount a
 *  button shows is exactly the amount the click gives (and reloading can't re-roll it). */
export function seededRoll(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

export const seededRng = (key: string) => () => seededRoll(key);

/** Listening to a story: 1 or 2 points, fixed per NPC and day (one story a day). */
export function storyListenGain(npcId: NpcId, day: number): number {
  return 1 + Math.floor(seededRoll(`story:${npcId}:${day}`) * 2);
}

/** Night emergency: what one bottle is worth to them; giving it free adds 1. */
export function emergencyHeartGain(
  npcId: NpcId,
  potion: { uid: string; potionId: PotionId; quality: PotionQuality },
  free: boolean,
  day: number,
): number {
  const base = emergencyAffectionGain(npcId, potion, seededRng(`emergency:${npcId}:${day}:${potion.uid}`));
  return Math.min(MAX_GAIN_PER_EVENT, base + (free ? 1 : 0));
}

/** Night emergency: the second person who was there. */
export function emergencySecondaryGain(npcId: NpcId, day: number): number {
  return affectionGain(npcId, 2, seededRng(`emergency2:${npcId}:${day}`));
}

/** Village board potion request: points for the poster, fixed per posting and day. */
export function postingHeartGain(
  posting: { id: string; posterNpcId: NpcId; rewardHearts: number },
  day: number,
): number {
  if (posting.rewardHearts <= 0) return 0;
  return affectionGain(posting.posterNpcId, posting.rewardHearts * 2, seededRng(`posting:${posting.id}:${day}`));
}

export interface AffectionStage {
  min: number;
  label: string;
  /** Label once the player is dating this NPC. */
  romanceLabel?: string;
}

export const AFFECTION_STAGES: AffectionStage[] = [
  { min: 0, label: 'Xa lạ' },
  { min: 60, label: 'Quen mặt' },
  { min: 150, label: 'Quen biết' },
  { min: 280, label: 'Thân thiện' },
  { min: 420, label: 'Thân thiết' },
  { min: 580, label: 'Tin cậy' },
  { min: 750, label: 'Tri kỷ', romanceLabel: 'Hẹn hò' },
  { min: 900, label: 'Gắn bó', romanceLabel: 'Người thương' },
];

export const BOND_SCENE_MIN = 420;
export const SOUL_SCENE_MIN = 750;
export const ROMANCE_SCENE_MIN = 900;
/** From this point an NPC gives friend discounts on gathering commissions. */
export const FRIEND_DISCOUNT_MIN = 280;

/** NPCs with a romance branch: adults addressed as anh/chị–em or as peers.
 *  Illiasviel, children, the teenage Ayinviel and the older generation (bác/chú/bà–cháu) stay friends only. */
export const ROMANCE_NPCS: ReadonlySet<NpcId> = new Set<NpcId>([
  'rowan', 'lyra', 'bram', 'aria', 'kael', 'linh_lan', 'da_huong',
  'phong_vu', 'tuyet_lan', 'thao_chi', 'nguyet_linh', 'to_tam', 'minh_khoi',
]);

export type RomanceState = 'romance' | 'friend';
export type HeartSceneKind = 'bond' | 'soul' | 'romance';

export const clampAffection = (v: number) => Math.max(0, Math.min(AFFECTION_MAX, Math.round(v)));

export function getAffectionStage(points: number): { index: number; stage: AffectionStage } {
  let index = 0;
  AFFECTION_STAGES.forEach((s, i) => {
    if (points >= s.min) index = i;
  });
  return { index, stage: AFFECTION_STAGES[index] };
}

export function getAffectionLabel(points: number, romance?: RomanceState): string {
  const { stage } = getAffectionStage(points);
  return romance === 'romance' && stage.romanceLabel ? stage.romanceLabel : stage.label;
}

/** Points the first pass through chapter k needs: chapter 0 is free, later ones follow the stages. */
export function getStoryChapterRequirement(storyIndex: number, chapterCount: number): number {
  if (storyIndex >= chapterCount) return 0; // re-telling old chapters is never gated
  return AFFECTION_STAGES[Math.min(storyIndex, 5)].min;
}

export type NextStory =
  | { kind: 'chapter'; lines: NpcStoryLine[] }
  | { kind: 'scene'; scene: HeartSceneKind; lines: NpcStoryLine[]; isConfession: boolean }
  | { kind: 'locked'; need: number; needLabel: string };

/** What "Nghe kể chuyện" plays next: an unseen heart scene first, otherwise the next chapter. */
export function getNextNpcStory(
  npc: NpcDef,
  p: {
    storyIndex: number;
    points: number;
    romance: Partial<Record<NpcId, RomanceState>>;
    seenScenes: Partial<Record<NpcId, HeartSceneKind[]>>;
  },
): NextStory {
  const set = HEART_SCENES[npc.id];
  const seen = p.seenScenes[npc.id] || [];
  const state = p.romance[npc.id];
  if (set) {
    if (p.points >= BOND_SCENE_MIN && !seen.includes('bond'))
      return { kind: 'scene', scene: 'bond', lines: set.bond, isConfession: false };
    if (p.points >= SOUL_SCENE_MIN && !seen.includes('soul'))
      return { kind: 'scene', scene: 'soul', lines: set.soul, isConfession: ROMANCE_NPCS.has(npc.id) };
    if (p.points >= ROMANCE_SCENE_MIN && state === 'romance' && set.romance && !seen.includes('romance'))
      return { kind: 'scene', scene: 'romance', lines: set.romance, isConfession: false };
  }
  const count = npc.stories.length;
  const need = getStoryChapterRequirement(p.storyIndex, count);
  if (p.points < need) return { kind: 'locked', need, needLabel: getAffectionStage(need).stage.label };
  return { kind: 'chapter', lines: npc.stories[p.storyIndex % count] };
}

/** The NPC the player is currently dating, if any (only one at a time). */
export function getRomancePartner(romance: Partial<Record<NpcId, RomanceState>>): NpcId | null {
  const hit = (Object.entries(romance) as [NpcId, RomanceState][]).find(([, s]) => s === 'romance');
  return hit ? hit[0] : null;
}

export interface StoryResult {
  scene?: HeartSceneKind;
  choice?: RomanceState;
}
