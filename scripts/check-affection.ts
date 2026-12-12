// Run: npx tsx scripts/check-affection.ts
import assert from 'node:assert';
import { NPCS } from '../src/types/game.ts';
import { getNextNpcStory, getAffectionLabel, ROMANCE_NPCS } from '../src/game/affection.ts';
import { HEART_SCENES } from '../src/game/heartScenes.ts';
const n = NPCS.rowan; const base = { romance: {}, seenScenes: {} };
assert.equal(getNextNpcStory(n, { ...base, storyIndex: 0, points: 0 }).kind, 'chapter');
assert.equal(getNextNpcStory(n, { ...base, storyIndex: 1, points: 0 }).kind, 'locked');
assert.equal(getNextNpcStory(n, { ...base, storyIndex: 1, points: 60 }).kind, 'chapter');
assert.equal(getNextNpcStory(n, { ...base, storyIndex: 99, points: 0 }).kind, 'chapter'); // re-tell not gated
const soul = getNextNpcStory(n, { ...base, storyIndex: 3, points: 760, seenScenes: { rowan: ['bond'] } });
assert.ok(soul.kind === 'scene' && soul.scene === 'soul' && soul.isConfession);
const gorm = getNextNpcStory(NPCS.gorm, { ...base, storyIndex: 3, points: 760, seenScenes: { gorm: ['bond'] } });
assert.ok(gorm.kind === 'scene' && !gorm.isConfession);
assert.equal(getNextNpcStory(n, { storyIndex: 3, points: 950, romance: { rowan: 'friend' }, seenScenes: { rowan: ['bond', 'soul'] } }).kind, 'chapter');
assert.ok((getNextNpcStory(n, { storyIndex: 3, points: 950, romance: { rowan: 'romance' }, seenScenes: { rowan: ['bond', 'soul'] } }) as any).scene === 'romance');
assert.equal(getAffectionLabel(800, 'romance'), 'Hẹn hò');
for (const id of Object.keys(NPCS)) assert.ok(HEART_SCENES[id as keyof typeof HEART_SCENES], 'scenes for ' + id);
for (const id of ROMANCE_NPCS) { const s = HEART_SCENES[id]; assert.ok(s.romance && s.confessAccept && s.confessFriend, id); }
console.log('affection self-check OK');

// One event never moves affection by tens: every gain stays 1..9, harder potions and warmer NPCs give more.
{
  const { affectionGain, emergencyAffectionGain, MAX_GAIN_PER_EVENT } = await import('../src/game/affection');
  const { POTIONS } = await import('../src/types/game');
  const mid = () => 0.5;
  for (const id of Object.keys(POTIONS) as (keyof typeof POTIONS)[]) {
    for (const q of ['common', 'legendary'] as const) {
      for (const npc of ['ti_na', 'illiasviel', 'phong_vu'] as const) {
        const g = emergencyAffectionGain(npc, { potionId: id, quality: q }, Math.random);
        if (g < 1 || g > MAX_GAIN_PER_EVENT) throw new Error(`gain ${g} out of range`);
      }
    }
  }
  if (affectionGain('ti_na', 4, mid) <= affectionGain('illiasviel', 4, mid)) throw new Error('warmth not applied');
  if (affectionGain('gorm', 50, mid) !== MAX_GAIN_PER_EVENT) throw new Error('cap not applied');
  console.log('affection gain self-check OK');
}

// A shown amount is the amount given: the rolls behind buttons are fixed for the same key.
{
  const { storyListenGain, postingHeartGain, emergencyHeartGain, MAX_GAIN_PER_EVENT } = await import('../src/game/affection');
  const seen = new Set<number>();
  for (let day = 1; day <= 60; day++) {
    const g = storyListenGain('rowan', day);
    if (g !== storyListenGain('rowan', day)) throw new Error('story gain not fixed');
    if (g !== 1 && g !== 2) throw new Error(`story gain ${g}`);
    seen.add(g);
  }
  if (seen.size !== 2) throw new Error('story gain never varies');
  const posting = { id: 'p1', posterNpcId: 'lyra' as const, rewardHearts: 1 };
  if (postingHeartGain(posting, 5) !== postingHeartGain(posting, 5)) throw new Error('posting gain not fixed');
  if (postingHeartGain({ ...posting, rewardHearts: 0 }, 5) !== 0) throw new Error('posting without hearts');
  const bottle = { uid: 'u1', potionId: 'ruby_vitality' as const, quality: 'common' as const };
  const paid = emergencyHeartGain('bram', bottle, false, 3);
  const free = emergencyHeartGain('bram', bottle, true, 3);
  if (paid !== emergencyHeartGain('bram', bottle, false, 3)) throw new Error('emergency gain not fixed');
  if (free !== Math.min(MAX_GAIN_PER_EVENT, paid + 1)) throw new Error('free gift bonus');
  console.log('fixed reward self-check OK');
}
