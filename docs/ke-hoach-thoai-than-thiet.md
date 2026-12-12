# Kế hoạch: Lời thoại NPC đổi sắc thái theo mức thân thiết và tính cách

> Trạng thái: **đã làm xong (13/12/2026)**, theo các quyết định ở mục 6. Câu thoại nằm trong `src/game/npcBondLines.ts`, kiểm tra bằng `npx tsx scripts/check-thoai-than-thiet.ts`.
> Mã xưng hô giữ như cũ: lời NPC dùng `{ta}` (NPC tự xưng), `{ban}` (gọi MC), `{gái|trai}` / `{chị|anh}` theo giới tính MC. Viết hoa chữ đầu (`{Ta}`, `{Ban}`) khi đứng đầu câu.

---

## 1. Hiện trạng (đã đọc code)

Ngoài lúc khách ghé tiệm mua thuốc (đã đổi theo mức thân ở `src/game/shopVisit.ts`), lời thoại thường ngày của NPC **giống hệt nhau từ ngày đầu đến khi thành tri kỷ**:

| Chỗ | Lấy câu từ đâu | Có đổi theo thân thiết không |
|---|---|---|
| **Lời chào** khi NPC không có đơn (sân khấu chính và cửa sổ hội thoại) | `npc.greeting` trong `src/types/game.ts` + 1 câu `workLines`, ghép ở `getContextualTimeRemark` | Không |
| **Trò chuyện**: Công việc / Chuyện làng / Mời trà | `NPC_TALK_PROFILES[id].workLines / villageLines / teaLines` (mỗi loại 2 câu) qua `getScriptedTopicReply` | Không |
| **Hỏi mẹo** | `tipLine` | Không |
| **Tạm biệt** khi không có đơn | `farewells` (2 câu mỗi NPC) | Không |

Cả 29 NPC đều có hồ sơ trò chuyện.

### Vấn đề về nhập vai

1. **Người lạ nói như bạn thân.** Lời chào hiện tại đã viết ở mức quen thân, ví dụ Rowan mở đầu "Ê {ban}, mở cửa sớm thế?" ngay từ ngày đầu MC mới gặp.
2. **Bạn thân nói như người lạ.** Lên Tin cậy hay Tri kỷ rồi, NPC vẫn kể đúng hai câu chuyện công việc như hôm đầu, không nhắc gì đến quan hệ hai người.
3. **Người đang hẹn hò** chào và tạm biệt y như mọi người.
4. **Tính cách không lộ ra qua mức thân:** người kín đáo như Tô Tâm, Gorm, Kael ấm lên chậm hơn hẳn trong cơ chế điểm (`NPC_WARMTH`), nhưng lời nói thì từ đầu đã cởi mở như người khác.

---

## 2. Mục tiêu

- Lời chào, trò chuyện và tạm biệt thường ngày **nghe khác nhau rõ ràng** ở ba mức **xa / quen / thân**, và thêm một sắc thái riêng khi **đang hẹn hò**.
- Cùng một mức, người **cởi mở / bình thường / kín đáo** nói khác nhau: người cởi mở thân sớm và nói nhiều, người kín đáo lúc xa chỉ nói vài chữ, lúc thân mới mở lòng.
- **Chỉ đổi lời nói, không đổi cách chơi:** không khoá nút, không đổi điểm thiện cảm.
- Không đụng vào luồng khách ghé tiệm, cốt truyện "Nghe kể chuyện" và cảnh tim.
- Số câu phải viết mới vừa phải (khoảng 130 câu), để bạn đọc và sửa được trên trang cốt truyện.

---

## 3. Thiết kế

### 3.1 Mức thân và tính cách: dùng lại cách chia đã có

Dùng đúng hai hàm của phần khách ghé tiệm để mọi chỗ trong game thống nhất:

- **Mức thân** `getVisitBand(điểm)`: **xa** dưới 150 (Xa lạ, Quen mặt), **quen** 150–579 (Quen biết, Thân thiện, Thân thiết), **thân** từ 580 (Tin cậy, Tri kỷ, Gắn bó).
- **Hẹn hò**: `npcRomance[id] === 'romance'`, xét trước mức thân.
- **Tính cách** `getVisitTone(id)` theo `NPC_WARMTH`:
  - **Cởi mở** (11): Ti Na, Linnea, Mộc Lan, Bà Mây, Phong Vũ, Dạ Hương, Lancel, Rowan, Linh Lan, Bram, Hữu Điền.
  - **Kín đáo** (7): Tuyết Lan, Gorm, Garen, Tô Tâm, Kael, Ayinviel, Illiasviel.
  - **Bình thường** (11): những người còn lại.

Mỗi NPC chỉ có một tính cách, nên "khác nhau theo tính cách" thể hiện qua cách viết câu riêng của từng người, cộng với các bảng câu chung chia theo tính cách ở mục 3.3 và 3.4.

### 3.2 Lời chào: 3 bản cho mỗi NPC, thêm bản hẹn hò

Lời chào là câu người chơi thấy nhiều nhất, nên viết riêng cho từng người:

- **Quen**: giữ nguyên `greeting` hiện tại (vốn đã viết ở mức quen).
- **Xa**: viết mới, lịch sự, ngắn, chưa gọi thân mật. Người kín đáo chỉ một câu cụt.
- **Thân**: viết mới, có nhắc đến MC hoặc chuyện chung giữa hai người.
- **Hẹn hò**: viết mới cho 13 NPC có tuyến tình cảm (`ROMANCE_NPCS`).

Dữ liệu mới đặt ở file riêng `src/game/npcBondLines.ts` để không làm file `game.ts` (9.300 dòng) dài thêm:

```ts
export const BOND_GREETINGS: Record<NpcId, { far: string; close: string; romance?: string }>;
```

Ở mức xa, lời chào **không ghép thêm câu kể chuyện công việc** như bây giờ (người lạ không tự kể chuyện riêng); ở mức quen và thân thì ghép như cũ.

Ví dụ (bản nháp):

| NPC (tính cách) | Xa | Quen (giữ nguyên) | Thân | Hẹn hò |
|---|---|---|---|---|
| **Rowan** (cởi mở) | Chào {ban}, {ta} là Rowan, lính gác cổng Bắc. Tiệm mới mở lại à? Mùi thảo mộc thơm thật. | Ê {ban}, mở cửa sớm thế? Sáng nay sương trên cầu mát rượi, đi dạo thích thật đấy. | {Ban} đây rồi! Đi tuần cả sáng, {ta} cứ tính đường vòng qua tiệm {ban} cho bằng được. | Sáng nào chưa ghé qua đây là {ta} thấy thiếu thiếu. Hôm nay {ban} có mệt không? |
| **Lyra** (bình thường) | Chào {ban}. Tiệm thuốc này có người giữ lại rồi à, tốt quá. | (giữ nguyên) | {Ban} đến đúng lúc, {ta} vừa vẽ xong một tinh đồ mới, muốn cho {ban} xem đầu tiên. | Đêm qua sao sáng lắm, {ta} cứ nghĩ giá có {ban} cùng ngắm. |
| **Gorm** (kín đáo) | Ừ. Cháu là chủ tiệm mới à. | Khà khà, mới sáng sớm mà mùi thảo mộc từ tiệm cháu đã thơm sang tận lò rèn của bác! | Cháu đấy à. Lò nguội rồi, bác ghé ngồi một lát. Ở đây yên hơn nhà bác. | (không có tuyến tình cảm) |
| **Ti Na** (trẻ con, cởi mở) | {Chị\|Anh} là người mới mở tiệm hả? Em là Ti Na, em đi tuần cả làng đó! | (giữ nguyên) | {Chị\|Anh} ơi! Em để dành viên sỏi đẹp nhất cho {chị\|anh} nè, đừng nói ai nha! | (không có) |

### 3.3 Trò chuyện (Công việc, Chuyện làng, Mời trà): giữ nội dung, đổi giọng

Các câu `workLines / villageLines / teaLines` mang thông tin về nhân vật và thế giới, nên **giữ nguyên nội dung**, chỉ đổi cách nói theo mức:

- **Xa**:
  - Người **kín đáo** và **bình thường** chỉ nói **câu đầu tiên** của đoạn, rồi thêm một câu kết ngắn theo tính cách. Người kín đáo nghe như "…Ừ. Sáng nay rèn ba lưỡi rìu." thay vì cả đoạn.
  - Người **cởi mở** nói cả đoạn, kèm một câu mở đầu lịch sự kiểu người mới quen.
- **Quen**: nói như hiện nay.
- **Thân**: nói cả đoạn và thêm **một câu riêng tư** ở cuối, lấy từ bảng tính cách × mức (ví dụ người kín đáo: "Chuyện này {ta} ít kể với ai."). Thêm vào đó, mỗi NPC có **1 câu chuyện công việc chỉ kể khi đã thân** (29 câu mới), xen vào lượt Công việc.
- **Hẹn hò**: như thân, nhưng câu cuối lấy từ bảng hẹn hò.

Bảng câu chung (đặt trong `npcBondLines.ts`), mỗi ô 2 câu để đỡ lặp:

```ts
export const TALK_OPENERS: Record<VisitTone, string[]>;            // chỉ dùng ở mức xa, người cởi mở
export const TALK_CLOSERS: Record<VisitTone, Record<'far' | 'close' | 'romance', string[]>>;
export const BOND_WORK_LINES: Record<NpcId, string>;                // câu chuyện chỉ kể khi thân
```

Ví dụ câu kết (bản nháp):

| | Xa | Thân | Hẹn hò |
|---|---|---|---|
| **Cởi mở** | Mà {ta} nói nhiều quá, {ban} mới đến chắc còn bận. | Kể với {ban} là {ta} thấy vui cả ngày. | Lúc nào kể chuyện, {ta} cũng muốn {ban} là người nghe đầu tiên. |
| **Bình thường** | Vậy thôi. | Chắc chỉ {ban} mới chịu nghe {ta} kể mấy chuyện này. | Có {ban} nghe, chuyện nhỏ cũng thành chuyện vui. |
| **Kín đáo** | (không nói thêm) | Chuyện này {ta} ít kể với ai. | …Đừng cười {ta}. Chỉ với {ban} {ta} mới nói thế này. |

Riêng **Mời trà** ở mức xa, người kín đáo nhận trà bằng một câu cảm ơn ngắn thay vì kể món yêu thích; từ mức quen mới nói "{Ta} thích nhất là …" như bây giờ.

Trẻ con (Ti Na, Linnea) và người già (Bà Mây, Bà Lộc, lão Thảo…) có thể ghi đè câu kết cho hợp tuổi, giống cách `OVERRIDES` trong `shopVisit.ts`.

### 3.4 Tạm biệt khi không có đơn

- **Xa**: câu chung ngắn theo tính cách (bảng `FAREWELL_FAR`, mỗi tính cách 2 câu), ví dụ cởi mở: "Thôi {ta} không làm phiền {ban} nữa, chào nhé!", kín đáo: "{Ta} đi."
- **Quen**: giữ `farewells` hiện tại của từng NPC.
- **Thân**: câu `farewells` của NPC + một câu ngắn từ bảng thân theo tính cách, ví dụ kín đáo: "Mai {ta} lại ghé."
- **Hẹn hò**: viết riêng 1 câu cho mỗi NPC trong 13 người có tuyến tình cảm.

Lời tạm biệt khi khách đang có đơn vẫn đi theo luồng khách ghé tiệm, không đổi.

### 3.5 Hỏi mẹo

Giữ nguyên `tipLine` (là thông tin chơi game, không nên giấu ở mức xa).

---

## 4. Thay đổi code

1. **`src/game/npcBondLines.ts`** (mới): các bảng ở mục 3, cùng hàm `getBondStage(npcId, points, romance)` trả về `'far' | 'known' | 'close' | 'romance'`.
2. **`src/game/npcDialogueHelper.ts`**: `getContextualTimeRemark` và `getScriptedTopicReply` nhận thêm `points` và `romance` (tuỳ chọn; thiếu thì coi như mức quen để không vỡ chỗ gọi cũ), rồi chọn câu theo mục 3.2–3.4. Hàm cắt câu đầu tiên tách theo `. ! ? …`.
3. **`src/components/VisualNovelStage.tsx`** và **`src/components/DialogueShopModal.tsx`**: truyền `npcHearts[npc.id]` và `npcRomance[npc.id]` vào các lời gọi trên (khoảng 8 chỗ).
4. **`scripts/check-thoai-than-thiet.ts`** (mới): kiểm tra 29 NPC đều có lời chào xa và thân, 13 NPC tình cảm có lời chào và tạm biệt hẹn hò, đủ 29 câu chuyện khi thân, mọi bảng đủ ô; mỗi tổ hợp tính cách × mức cho ra câu khác nhau; không còn mã `{…}` lạ sau khi `formatNpcDialogue`.
5. **`scripts/build-cot-truyen.ts`**: thêm các câu mới vào trang cốt truyện, gom theo từng NPC, có nhãn mức (Xa / Thân / Hẹn hò) để bạn sửa.

Kiểm tra trước khi xong: `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`, các `scripts/check-*.ts` hiện có và script mới đều qua.

---

## 5. Thứ tự làm

1. Viết `npcBondLines.ts` với bảng chung (mục 3.3, 3.4) và hàm chọn mức.
2. Viết 29 lời chào xa, 29 lời chào thân, 13 lời chào hẹn hò.
3. Viết 29 câu chuyện khi thân và 13 câu tạm biệt hẹn hò.
4. Nối vào `npcDialogueHelper.ts` và hai component.
5. Script kiểm tra, cập nhật trang cốt truyện.
6. Chạy kiểm tra, commit lên nhánh riêng `thoai-than-thiet` trên GitHub để bạn kéo về máy chơi thử.

---

## 6. Quyết định đã chốt

1. **Ngưỡng ba mức**: giữ như cũ, dùng đúng ngưỡng của khách ghé tiệm (xa dưới 150, thân từ 580).
2. **Lời chào**: viết riêng cho từng NPC: 29 câu lúc xa, 29 câu lúc thân, 13 câu lúc hẹn hò. Mức quen giữ câu cũ.
3. **Trò chuyện ở mức xa**: người nồng hậu vẫn kể cả đoạn. Người bình thường lỡ miệng nói câu đầu rồi chuyển chủ đề ngay. Người kín đáo hầu như không kể chuyện mình, chỉ nói vài câu xã giao.
4. **Câu chuyện chỉ kể khi thân**: có, thêm nhiều nhất có thể: mỗi NPC 3 chuyện (87 câu), chỉ nghe được ở mức thân và hẹn hò. Thêm 13 câu tạm biệt riêng khi hẹn hò.
