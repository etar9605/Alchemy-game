// Kiểm tra chỗ đặt ghế áo mũ cạnh giường lúc ngủ. Run: npx tsx scripts/check-ghe-ao-mu.ts
import { NIGHT_STOOL_ASPECT, NIGHT_STOOL_BASE_HEIGHT_PX, pickNightStoolSpot, type FloorRect } from '../src/game/nightClothesStool';

let fail = 0;
const ok = (cond: boolean, msg: string) => {
  if (!cond) {
    fail++;
    console.log('LỖI:', msg);
  }
};

const stageW = 1680;
const stageH = 720;
const floorLineY = 0.62 * stageH;
const stoolH = NIGHT_STOOL_BASE_HEIGHT_PX;
const stoolW = stoolH * NIGHT_STOOL_ASPECT;
const band = (r: FloorRect): FloorRect => ({ ...r, top: r.top + 0.16 * (r.bottom - r.top) });
const overlaps = (a: FloorRect, b: FloorRect) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
const stoolBand = (s: { cx: number; bottom: number }): FloorRect => ({
  left: s.cx - stoolW / 2,
  right: s.cx + stoolW / 2,
  top: s.bottom - 0.22 * stoolH,
  bottom: s.bottom,
});

// 1. Giường giữa phòng trống: ghế đứng sát bên phải giường.
const bed: FloorRect = { left: 700, right: 1020, top: 380, bottom: 650 };
const s1 = pickNightStoolSpot({ bed, obstacles: [band(bed)], stoolW, stoolH, stageW, stageH, floorLineY });
ok(!!s1 && !s1.leftOfBed && s1.cx - stoolW / 2 >= bed.right && s1.cx - stoolW / 2 - bed.right < 40, 'phòng trống: ghế sát bên phải giường');

// 2. Bên phải có tủ: ghế sang bên trái.
const cabinet: FloorRect = { left: 1030, right: 1250, top: 520, bottom: 660 };
const s2 = pickNightStoolSpot({ bed, obstacles: [band(bed), cabinet], stoolW, stoolH, stageW, stageH, floorLineY });
ok(!!s2 && s2.leftOfBed && !overlaps(stoolBand(s2), cabinet), 'bên phải có tủ: ghế sang trái, không chồng lên tủ');

// 3. Giường sát tường phải: ghế không ra ngoài phòng.
const bedRight: FloorRect = { left: 1380, right: 1676, top: 380, bottom: 650 };
const s3 = pickNightStoolSpot({ bed: bedRight, obstacles: [band(bedRight)], stoolW, stoolH, stageW, stageH, floorLineY });
ok(!!s3 && s3.cx - stoolW / 2 >= 4 && s3.cx + stoolW / 2 <= stageW - 4, 'giường sát tường: ghế vẫn trong phòng');

// 4. Kín hết hai bên và phía trước: không đặt ghế.
const full: FloorRect[] = [band(bed), { left: 0, right: 690, top: 400, bottom: 720 }, { left: 1030, right: 1680, top: 400, bottom: 720 }, { left: 0, right: 1680, top: 652, bottom: 720 }];
ok(pickNightStoolSpot({ bed, obstacles: full, stoolW, stoolH, stageW, stageH, floorLineY }) === null, 'kín chỗ: không đặt ghế');

// 5. Chân ghế luôn đứng trên sàn và không đè lên đồ nào.
for (const s of [s1, s2, s3]) if (s) ok(s.bottom - 0.22 * stoolH >= floorLineY && s.bottom <= stageH, 'chân ghế trên sàn');

console.log(fail ? `${fail} lỗi` : 'Ghế áo mũ: mọi kiểm tra đều qua');
process.exit(fail ? 1 : 0);
