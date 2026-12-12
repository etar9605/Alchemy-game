// Self-check for everyday NPC lines by closeness and personality (docs/ke-hoach-thoai-than-thiet.md).
// Run: npx tsx scripts/check-thoai-than-thiet.ts
import assert from 'node:assert/strict';
import { NPCS, formatNpcDialogue, type NpcId, type PlayerGender } from '../src/types/game';
import { ROMANCE_NPCS } from '../src/game/affection';
import {
  BOND_GREETINGS,
  BOND_WORK_LINES,
  ROMANCE_FAREWELLS,
  allSharedBondLines,
  firstSentence,
  getBondStage,
  getBondTone,
} from '../src/game/npcBondLines';
import { getContextualTimeRemark, getScriptedTopicReply, type ConversationTopic } from '../src/game/npcDialogueHelper';

const ids = Object.keys(NPCS) as NpcId[];
const TOKEN = /^\{(ta|Ta|ban|Ban|[^{}|]+\|[^{}|]+)\}$/;
const checkTokens = (key: string, text: string) => {
  assert.ok(text.trim().length > 0, `empty line ${key}`);
  for (const tok of text.match(/\{[^}]*\}/g) ?? []) assert.match(tok, TOKEN, `${key}: bad token ${tok}`);
};

// Data is complete.
for (const id of ids) {
  const g = BOND_GREETINGS[id];
  assert.ok(g, `${id}: no bond greetings`);
  checkTokens(`${id}.far`, g.far);
  checkTokens(`${id}.close`, g.close);
  assert.ok(BOND_WORK_LINES[id]?.length >= 3, `${id}: needs at least 3 close-only stories`);
  BOND_WORK_LINES[id].forEach((t, i) => checkTokens(`${id}.work.${i}`, t));
  if (ROMANCE_NPCS.has(id)) {
    assert.ok(g.romance, `${id}: romance greeting missing`);
    checkTokens(`${id}.romance`, g.romance!);
    assert.ok(ROMANCE_FAREWELLS[id], `${id}: romance farewell missing`);
    checkTokens(`${id}.farewell.romance`, ROMANCE_FAREWELLS[id]!);
  } else {
    assert.ok(!g.romance && !ROMANCE_FAREWELLS[id], `${id}: has romance lines but no romance branch`);
  }
}
for (const l of allSharedBondLines()) checkTokens(l.key, l.text);

// Stages.
assert.equal(getBondStage('rowan', 0), 'far');
assert.equal(getBondStage('rowan', 149), 'far');
assert.equal(getBondStage('rowan', 150), 'known');
assert.equal(getBondStage('rowan', 579), 'known');
assert.equal(getBondStage('rowan', 580), 'close');
assert.equal(getBondStage('rowan', 10, 'romance'), 'romance');
assert.equal(getBondStage('gorm', 900, 'romance'), 'close', 'no romance stage without a romance branch');
assert.equal(firstSentence('Một câu. Hai câu!'), 'Một câu.');

// Every NPC × stage × gender gives a finished line, and the stages read differently.
const POINTS = { far: 0, known: 300, close: 700 } as const;
const TOPICS: ConversationTopic[] = ['smalltalk_work', 'smalltalk_village', 'smalltalk_tea', 'ask_tip', 'farewell'];
const opts = (gender: PlayerGender, day: number, bond?: { points: number; romance?: 'romance' }) => ({
  day,
  playerGender: gender,
  hasVendorShop: false,
  scene: 'shop' as const,
  bond,
});
for (const id of ids) {
  const npc = NPCS[id];
  for (const gender of ['female', 'male'] as PlayerGender[]) {
    const greet = {
      far: getContextualTimeRemark(npc, 'MORNING', 'shop', 1, gender, { points: POINTS.far }),
      known: getContextualTimeRemark(npc, 'MORNING', 'shop', 1, gender, { points: POINTS.known }),
      close: getContextualTimeRemark(npc, 'MORNING', 'shop', 1, gender, { points: POINTS.close }),
    };
    assert.equal(greet.known, getContextualTimeRemark(npc, 'MORNING', 'shop', 1, gender), `${id}: "quen" must keep the old wording`);
    assert.notEqual(greet.far, greet.known, `${id}: far greeting same as known`);
    assert.notEqual(greet.close, greet.known, `${id}: close greeting same as known`);
    if (ROMANCE_NPCS.has(id)) {
      const rom = getContextualTimeRemark(npc, 'MORNING', 'shop', 1, gender, { points: POINTS.close, romance: 'romance' });
      assert.notEqual(rom, greet.close, `${id}: romance greeting same as close`);
    }
    for (const day of [1, 2, 3, 4]) {
      for (const topic of TOPICS) {
        for (const [stage, points] of Object.entries(POINTS)) {
          const text = getScriptedTopicReply(npc, topic, opts(gender, day, { points }));
          assert.ok(text.trim().length > 0, `${id} ${topic} ${stage}: empty`);
          assert.ok(!/[{}]/.test(text), `${id} ${topic} ${stage}: unresolved token in "${text}"`);
        }
        const rom = getScriptedTopicReply(npc, topic, opts(gender, day, { points: POINTS.close, romance: 'romance' }));
        assert.ok(!/[{}]/.test(rom), `${id} ${topic} romance: unresolved token`);
      }
      // Small talk about themselves differs between far, known and close.
      const work = (points: number) => getScriptedTopicReply(npc, 'smalltalk_work', opts(gender, day, { points }));
      assert.notEqual(work(POINTS.far), work(POINTS.known), `${id}: work far = known`);
      // Without bond info nothing changes from before.
      assert.equal(
        getScriptedTopicReply(npc, 'smalltalk_work', opts(gender, day)),
        work(POINTS.known),
        `${id}: missing bond info must read as "quen"`,
      );
    }
  }
}

// Every close-only story can come up in "Công việc" once close (variantOffset walks the pool).
for (const id of ids) {
  const heard = new Set<string>();
  for (let v = 0; v < 12; v++) {
    heard.add(getScriptedTopicReply(NPCS[id], 'smalltalk_work', { ...opts('female', 1, { points: 700 }), variantOffset: v }));
  }
  for (const story of BOND_WORK_LINES[id]) {
    assert.ok([...heard].some((t) => t.includes(formatNpcDialogue(story, 'female', id))), `${id}: close story never told`);
  }
}

// Personality shows when far: guarded NPCs never tell their own story, ordinary ones change the subject.
for (const id of ids) {
  const tone = getBondTone(id);
  const far = getScriptedTopicReply(NPCS[id], 'smalltalk_work', opts('female', 1, { points: 0 }));
  if (tone === 'reserved') assert.ok(far.length < 40, `${id}: guarded NPC talks too much when far: ${far}`);
  if (tone === 'neutral') assert.ok(/chuyện|trời đẹp/.test(far), `${id}: ordinary NPC should change the subject: ${far}`);
}

console.log('closeness dialogue self-check OK');
