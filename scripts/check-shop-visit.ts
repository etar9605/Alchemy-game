// Self-check for the customer-visit rules (docs/ke-hoach-khach-ghe-tiem.md). Run: npx tsx scripts/check-shop-visit.ts
import assert from 'node:assert/strict';
import { NPCS, type NpcId, type PotionItem } from '../src/types/game';
import {
  allShopVisitLines,
  applyPromisedVisits,
  emptyVisitLog,
  findLieClue,
  isNpcWithKeeper,
  isSupplyGood,
  isSupplyVendor,
  resolveFarewell,
  shopLeaveBlockers,
  supplyBackLine,
  supplyGraceMinutes,
  supplyLatePenalty,
  supplyLateness,
  supplyWaitReply,
  supplyWaitedMinutes,
  type FarewellChoice,
} from '../src/game/shopVisit';

const ids = Object.keys(NPCS) as NpcId[];

// Every line exists and only uses known tokens.
for (const l of allShopVisitLines()) {
  assert.ok(l.text.trim().length > 0, `empty line ${l.key}`);
  for (const tok of l.text.match(/\{[^}]*\}/g) ?? []) {
    assert.match(tok, /^\{(ta|Ta|ban|Ban|xung|Xung|goi|Goi|ạ|[^{}|]+\|[^{}|]+)\}$/, `${l.key}: bad token ${tok}`);
  }
}

// Only D ever lowers affection, by 1..3; everything else is 0.
for (const npcId of ids) {
  for (const points of [0, 200, 700]) {
    for (const isRomance of [false, true]) {
      for (const onPromise of [false, true]) {
        for (const c of ['A', 'B', 'C', 'D'] as FarewellChoice[]) {
          const r = resolveFarewell(c, { npcId, points, isRomance, onPromise, forgiveD: false });
          assert.ok(r.line, `${npcId} ${c} has a line`);
          if (c === 'D') {
            assert.ok(r.affectionDelta <= 0 && r.affectionDelta >= -3, `${npcId} D delta ${r.affectionDelta}`);
          } else {
            assert.equal(r.affectionDelta, 0, `${npcId} ${c} must not change affection`);
          }
        }
      }
    }
  }
  assert.equal(resolveFarewell('D', { npcId, points: 0, isRomance: false, onPromise: false, forgiveD: true }).affectionDelta, 0);
}
assert.equal(resolveFarewell('D', { npcId: 'gorm', points: 0, isRomance: false, onPromise: false, forgiveD: false }).affectionDelta, -3);
assert.equal(resolveFarewell('D', { npcId: 'rowan', points: 0, isRomance: false, onPromise: false, forgiveD: false }).affectionDelta, -2);
assert.equal(resolveFarewell('D', { npcId: 'rowan', points: 700, isRomance: false, onPromise: false, forgiveD: false }).affectionDelta, -1);
assert.equal(resolveFarewell('D', { npcId: 'ba_may', points: 0, isRomance: false, onPromise: false, forgiveD: false }).affectionDelta, 0);
// B makes a promise once; B again on the promised visit drops the order instead.
assert.equal(resolveFarewell('B', { npcId: 'rowan', points: 0, isRomance: false, onPromise: false, forgiveD: false }).promise, 'create');
const again = resolveFarewell('B', { npcId: 'rowan', points: 0, isRomance: false, onPromise: true, forgiveD: false });
assert.equal(again.promise, 'clear');
assert.equal(again.clearOrder, true);

// Lie clues: only what the customer can see, only bottles of the asked kind still owned.
const pot = (uid: string, potionId: PotionItem['potionId']) => ({ uid, potionId }) as PotionItem;
const base = {
  npcId: 'rowan' as NpcId,
  acceptedPotions: ['ruby_vitality'] as PotionItem['potionId'][],
  potions: [pot('a', 'ruby_vitality'), pot('b', 'moonlight_mana')],
  shelfPotionIds: [null, null] as (string | null)[],
  placedPotions: [] as { potionUid: string }[],
  brewedUids: [] as string[],
  inShop: true,
};
const clue = (over: Partial<typeof base>) => findLieClue({ ...base, ...over } as Parameters<typeof findLieClue>[0]);
assert.equal(clue({}), null, 'only in the bag: invisible');
assert.deepEqual(clue({ shelfPotionIds: ['a', null] }), { kind: 'counter', certain: true });
assert.deepEqual(clue({ brewedUids: ['a'] }), { kind: 'brewed', certain: true });
assert.deepEqual(clue({ placedPotions: [{ potionUid: 'a' }] }), { kind: 'room', certain: false });
assert.deepEqual(clue({ npcId: 'lao_thao', placedPotions: [{ potionUid: 'a' }] }), { kind: 'room', certain: true });
assert.equal(clue({ shelfPotionIds: ['b', null] }), null, 'other kind on the counter');
assert.equal(clue({ brewedUids: ['b'] }), null, 'brewed another kind');
assert.equal(clue({ potions: [pot('b', 'moonlight_mana')], shelfPotionIds: ['a', null], brewedUids: ['a'], placedPotions: [{ potionUid: 'a' }] }), null, 'last bottle sold: sold out is true');
assert.equal(clue({ shelfPotionIds: ['a', null], inShop: false }), null, 'outside the shop nothing shows');
assert.deepEqual(clue({ shelfPotionIds: ['a', null], placedPotions: [{ potionUid: 'a' }] }), { kind: 'counter', certain: true }, 'strongest clue wins');

// Promises: next day with the same order, moved while busy, gone after 3 days.
const sched = { visitors: ['gorm'] as NpcId[], orders: { rowan: null } as Record<NpcId, number | null>, rarePresent: [] as NpcId[] };
let r = applyPromisedVisits(sched, { rowan: { orderIdx: 2, fromDay: 5, tries: 1 } }, 6, () => true);
assert.deepEqual(r.schedule.visitors, ['gorm', 'rowan']);
assert.equal(r.schedule.orders.rowan, 2);
assert.ok(r.promises.rowan);
r = applyPromisedVisits(sched, { rowan: { orderIdx: 2, fromDay: 5, tries: 1 } }, 6, () => false);
assert.deepEqual(r.schedule.visitors, ['gorm'], 'busy: not today');
assert.ok(r.promises.rowan, 'busy: kept for a later day');
r = applyPromisedVisits(sched, { rowan: { orderIdx: 2, fromDay: 5, tries: 1 } }, 9, () => true);
assert.equal(r.promises.rowan, undefined, 'expired after 3 days');
assert.deepEqual(r.schedule.visitors, ['gorm']);
r = applyPromisedVisits(sched, { rowan: { orderIdx: 2, fromDay: 6, tries: 1 } }, 6, () => true);
assert.deepEqual(r.schedule.visitors, ['gorm'], 'made today: comes tomorrow');
assert.ok(r.promises.rowan);
r = applyPromisedVisits(sched, { illiasviel: { orderIdx: 0, fromDay: 5, tries: 1 } }, 6);
assert.ok(r.schedule.visitors.includes('illiasviel') && r.schedule.rarePresent.includes('illiasviel'), 'ultra-rare keeps a promise');

// Vials / label paper: bought face to face; customers may wait in the shop for the supply run.
for (const id of ['lao_thao', 'linh_lan', 'lyra'] as NpcId[]) assert.ok(isSupplyVendor(id), `${id} sells vials or paper`);
for (const id of Object.keys(NPCS) as NpcId[]) {
  const sells = (NPCS[id].shopGoods ?? []).some((g) => isSupplyGood(g));
  assert.equal(isSupplyVendor(id), sells, `${id}: vendor flag matches goods`);
}
assert.ok(!isSupplyVendor('rowan'), 'rowan sells no supplies');
assert.ok(isSupplyGood({ supplyRewards: { labelPaper: 3 } }));
assert.ok(isSupplyGood({ supplyRewards: { emptyVials: 2 } }));
assert.ok(!isSupplyGood({ supplyRewards: undefined }), 'herbs / decor are not supplies');
const wlog = (supplyWait: 'none' | 'told' | 'away') => ({ ...emptyVisitLog(), supplyWait });
const two = ['rowan', 'gorm'] as NpcId[];
assert.deepEqual(shopLeaveBlockers(two, {}, 'supply'), two, 'nobody told: both block');
assert.deepEqual(shopLeaveBlockers(two, { rowan: wlog('told') }, 'supply'), ['gorm'], 'one told: the other still blocks');
assert.deepEqual(shopLeaveBlockers(two, { rowan: wlog('told'), gorm: wlog('away') }, 'supply'), [], 'all agreed: supply run allowed');
assert.deepEqual(shopLeaveBlockers(two, { rowan: wlog('told'), gorm: wlog('told') }, 'other'), [], 'agreed to wait: other errands allowed too');
assert.deepEqual(shopLeaveBlockers(two, { rowan: wlog('told') }, 'other'), ['gorm'], 'not told: still blocks other errands');

// Coming back late: grumble and lose affection by personality and time waited.
assert.equal(supplyWaitedMinutes(undefined, 700), 0);
assert.equal(supplyWaitedMinutes(600, 650), 50);
assert.ok(supplyGraceMinutes('ti_na') > supplyGraceMinutes('rowan'), 'warm waits longer');
assert.ok(supplyGraceMinutes('rowan') > supplyGraceMinutes('illiasviel'), 'guarded waits less');
for (const id of ids) {
  const g = supplyGraceMinutes(id);
  assert.equal(supplyLateness(id, 0), 'ok');
  assert.equal(supplyLateness(id, g), 'ok', `${id}: on time at the grace limit`);
  assert.equal(supplyLateness(id, g + 1), 'late');
  assert.equal(supplyLateness(id, g * 2), 'late');
  assert.equal(supplyLateness(id, g * 2 + 1), 'long');
  assert.equal(supplyLatePenalty(id, 'ok'), 0, `${id}: no loss on time`);
  const late = supplyLatePenalty(id, 'late');
  const long = supplyLatePenalty(id, 'long');
  assert.ok(late >= 1 && late <= 3 && long >= late && long <= 3, `${id}: loss 1..3, longer costs more`);
  assert.notEqual(supplyBackLine(id, true, 'late'), supplyBackLine(id, true, 'ok'), `${id}: late line differs`);
}
assert.ok(supplyLatePenalty('illiasviel', 'late') > supplyLatePenalty('ti_na', 'late'), 'guarded takes it harder');
assert.deepEqual(shopLeaveBlockers(two, { rowan: wlog('none'), gorm: wlog('told') }, 'supply'), ['rowan'], 'back to none blocks again');
const here = (over: Partial<Parameters<typeof isNpcWithKeeper>[0]>) =>
  isNpcWithKeeper({ npcId: 'lao_thao', scene: 'shop', inShopWaiting: false, available: true, departedOutdoor: false, ...over });
assert.equal(here({}), false, 'keeper in shop, seller at the stall: away');
assert.equal(here({ inShopWaiting: true }), true, 'seller is a customer in the shop: here');
assert.equal(here({ scene: 'plaza' }), true, 'keeper at the plaza stall: here');
assert.equal(here({ scene: 'plaza', available: false }), false, 'stall closed at this hour');
assert.equal(here({ scene: 'plaza', departedOutdoor: true }), false, 'already said goodbye at the stall');
assert.equal(here({ scene: 'plaza', inShopWaiting: true }), false, 'seller is in the shop, not at the stall');
assert.equal(here({ scene: 'guild' }), false, 'plaza seller is not in the guild');
assert.equal(here({ scene: 'forest' }), false, 'gathering map: nobody sells there');
assert.equal(here({ npcId: 'thao_chi', scene: 'guild' }), true, 'guild NPC at the guild');
for (const id of ['rowan', 'ti_na', 'ba_may'] as NpcId[]) {
  assert.ok(supplyWaitReply(id).length > 0);
  assert.ok(supplyBackLine(id, false).length > 0 && supplyBackLine(id, true).length > 0);
}
assert.ok(allShopVisitLines().some((l) => l.key === 'mc.supplyWait'), 'story page lists the new line');
assert.equal(emptyVisitLog().supplyWait ?? 'none', 'none', 'new visit starts with no supply wait');

console.log('shop visit self-check OK');
