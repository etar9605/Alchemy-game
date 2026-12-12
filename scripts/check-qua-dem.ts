// Kiểm tra phần qua đêm ngoài map. Run: npx tsx scripts/check-qua-dem.ts
import { HERBS, HerbId, getIngredientMapScene } from '../src/types/game';
import {
  AUTO_RETURN_SCENES,
  CAMP_EVENTS,
  CAMP_SCENES,
  canCampAt,
  resolveCampEffect,
  rollCampNight,
} from '../src/game/overnight';

let fail = 0;
const ok = (cond: boolean, msg: string) => {
  if (!cond) {
    fail++;
    console.log('LỖI:', msg);
  }
};

ok(!canCampAt('orchard') && !canCampAt('harbor') && !canCampAt('plaza') && !canCampAt('guild'), 'nơi có nhà dân không được cắm trại');
ok(CAMP_SCENES.length === 7, `7 map hoang dã cắm trại được (có ${CAMP_SCENES.length})`);
for (const scene of CAMP_SCENES) {
  const evs = CAMP_EVENTS.filter((e) => e.scenes.includes(scene));
  ok(evs.some((e) => e.tone === 'good'), `${scene} có sự kiện tốt`);
  ok(evs.some((e) => e.tone === 'bad'), `${scene} có sự kiện xấu`);
}
for (const e of CAMP_EVENTS) {
  ok(e.choices.length >= 2, `${e.id} có ít nhất 2 lựa chọn`);
  ok(e.scenes.every((s) => !AUTO_RETURN_SCENES.includes(s)), `${e.id} không xảy ra ở nơi có nhà dân`);
}

// d100: chỉ 1–9 mới có sự kiện
const seq = (vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};
ok(rollCampNight('forest', 1410, seq([0.08, 0.5, 0.3])).eventId !== null, 'd100 = 9 có sự kiện');
ok(rollCampNight('forest', 1410, seq([0.09, 0.5, 0.3])).eventId === null, 'd100 = 10 không có sự kiện');
let events = 0;
for (let i = 0; i < 20000; i++) {
  const r = rollCampNight('marsh', 1440);
  if (r.eventId) events++;
  ok(r.d100 >= 1 && r.d100 <= 100, 'd100 trong 1–100');
  ok(r.atDayMinute >= 1440 + 60 && r.atDayMinute <= 1770, `giờ sự kiện ${r.atDayMinute} nằm giữa đêm`);
}
ok(Math.abs(events / 20000 - 0.09) < 0.01, `tỉ lệ sự kiện ~9% (đo được ${(events / 200).toFixed(1)}%)`);

// Kết quả lựa chọn
const gain = resolveCampEffect({ gainHerbs: 2 }, 'cavern', {}, 50);
const gained = Object.entries(gain.herbDelta) as [HerbId, number][];
ok(gained.reduce((s, [, d]) => s + d, 0) === 2, 'nhặt được đúng 2 món');
ok(gained.every(([id]) => getIngredientMapScene(id) === 'cavern'), 'món nhặt được thuộc map đang cắm trại');
const lose = resolveCampEffect({ loseHerbs: 3 }, 'forest', { moonbloom: 1 } as Partial<Record<HerbId, number>>, 50);
ok(Object.values(lose.herbDelta).reduce((s, d) => s + (d ?? 0), 0) === -1, 'không mất quá số đang có');
const empty = resolveCampEffect({ loseHerbs: 2 }, 'forest', {}, 50);
ok(empty.summary.includes('trống'), 'giỏ trống thì báo không mất gì');
const poor = resolveCampEffect({ gold: -15 }, 'marsh', {}, 4);
ok(poor.gold === -4, 'không trừ vàng xuống dưới 0');
ok(HERBS !== undefined, 'đọc được dữ liệu');

console.log(fail === 0 ? 'Qua đêm ngoài map: mọi kiểm tra đều đạt.' : `${fail} kiểm tra lỗi.`);
process.exit(fail === 0 ? 0 : 1);
