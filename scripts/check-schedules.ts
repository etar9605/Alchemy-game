import assert from 'node:assert/strict';
import { NPCS, NpcId } from '../src/types/game';
import { getNpcScheduleStatus } from '../src/game/npcSchedules';
import { buildDirectRequestDeal, canNpcLeadQuest } from '../src/game/guildDirectRequest';

const at = (id: NpcId, hh: number, mm = 0) => getNpcScheduleStatus(id, hh * 60 + mm).available;
for (const kid of ['ti_na', 'linnea', 'moc_lan'] as NpcId[]) {
  assert(at(kid, 10), `${kid} out at 10:00`);
  assert(!at(kid, 22), `${kid} asleep at 22:00`);
  assert(!at(kid, 2), `${kid} asleep at 02:00`);
}
assert(!at('lancel', 23), 'Lancel no night patrol');
assert(!at('ayinviel', 3), 'Ayinviel sleeps');
assert(at('rowan', 23) && at('rowan', 1), 'Rowan night watch crosses midnight');
assert(!at('rowan', 16), 'Rowan sleeps off night shift');
assert(at('to_tam', 3), 'To Tam scouts at 03:00');
assert(!at('to_tam', 9), 'To Tam asleep in the morning');
assert(!at('ba_may', 13), 'Ba May naps');
assert(at('ba_may', 7), 'Ba May up early');
assert(getNpcScheduleStatus('ti_na', 22 * 60, { inShopWaiting: true }).available, 'shop visitor stays');
for (const id of Object.keys(NPCS) as NpcId[]) {
  const st = getNpcScheduleStatus(id, 3 * 60);
  if (!st.available) assert(st.reasonText.length > 0, `${id} has a reason`);
}
assert(canNpcLeadQuest('nguyet_linh', 'hat_cauldron'));
const deal = buildDirectRequestDeal('hat_cauldron', 'nguyet_linh', 0, 'female');
const friend = buildDirectRequestDeal('hat_cauldron', 'nguyet_linh', 500, 'female');
assert(deal.party[0] === 'nguyet_linh' && friend.gold < deal.gold && !/\{/.test(deal.replyLine));
console.log('schedule self-check OK');
