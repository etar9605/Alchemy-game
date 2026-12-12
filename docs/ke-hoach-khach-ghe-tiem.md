# Kế hoạch: Khách ghé tiệm giao tiếp tự nhiên hơn

> Trạng thái: **đã làm đủ 11 bước (13/12/2026)**, test: `npx tsx scripts/check-shop-visit.ts`. 4 câu hỏi ở mục 8 đã được chốt (ngày 13/12/2026) và áp vào toàn bộ kế hoạch. Các câu thoại là bản nháp, bạn sửa thoải mái.
> Mã xưng hô giữ theo game: trong lời NPC dùng `{ta}` (NPC tự xưng), `{ban}` (gọi nhân vật chính); trong lời MC dùng `{xung}` (MC tự xưng), `{goi}` (gọi NPC), `{ạ}`. Viết hoa chữ đầu (`{Ta}`, `{Ban}`…) khi đứng đầu câu.

---

## 1. Hiện trạng (đã đọc code)

### Khi khách có đơn thuốc đứng ở quầy, người chơi thấy các nút:

| Nút | Làm gì hiện nay | Khách nói gì | Đơn thuốc | Thiện cảm |
|---|---|---|---|---|
| **Bán Thuốc** | Mở cửa sổ hội thoại, tab Đơn thuốc; bán **bất kỳ** lọ nào trong túi | `thankYouText` của đơn, kể cả khi bán sai loại | Xoá đơn | Đúng loại: +~3; sai loại: 0 |
| **Nhờ Thu Thập** | Mở tab nhờ thu thập | Lời nhờ / từ chối theo uy tín | Giữ nguyên | +~2 khi nhờ |
| **Nhờ Giúp** (nếu có ma vật) | Nhờ trực tiếp | Lời thương lượng | Giữ nguyên | — |
| **Trò Chuyện** | Mở 4 lựa chọn: *Để {xung} ra vạc pha ngay*, *Hôm nay công việc thế nào*, *Tiệm bán hết thuốc rồi*, *Đang thiếu nguyên liệu* | Pha ngay → khách đứng chờ, mở vạc. Hết thuốc / thiếu nguyên liệu → khách thông cảm và **rời tiệm** | Giữ nguyên (khách đã về) | 0 |
| **Nghe Kể Chuyện** | Kể chương truyện; khách **ở lại** vì còn chờ mua | "Kể xong rồi, {ta} còn chờ mua thuốc…" | Giữ nguyên | +1 hoặc +2 (nút ghi đúng số) |
| **Tạm biệt** | Gọi chung `farewell`: câu tạm biệt **vui vẻ** lấy từ hồ sơ trò chuyện, khách rời tiệm sau 2,2 giây | Ví dụ Rowan: "Anh phải quay lại trạm gác… Chúc tiệm hôm nay buôn may bán đắt nhé!" | Vẫn còn trong dữ liệu nhưng **không giao được nữa** trong ngày (khách đã về thì Danh sách dân làng ẩn nút "Giao Thuốc") | 0 |
| **Đổi người** | Chuyển sang khách khác, khách này vẫn đứng chờ | — | Giữ | — |

Trong cửa sổ hội thoại (tab Đơn thuốc) còn hai nút từ chối *hết thuốc* / *thiếu nguyên liệu*, khách rời tiệm. Lần trò chuyện đầu trong cửa sổ cộng 1 thiện cảm.

Sau khi bán xong, khách **biến mất ngay** (`handleSellPotionToNpc` đánh dấu đã về), không có lúc cảm ơn hay tiễn.

### Vấn đề về nhập vai

1. **Tạm biệt khi chưa phục vụ:** khách vừa nói "{ta} cần thuốc…", chủ tiệm bấm Tạm biệt thì khách vẫn vui vẻ "chúc tiệm buôn may bán đắt" rồi đi. Không ai phản ứng việc bị bỏ qua, và đơn coi như mất trong ngày.
2. **Câu tạm biệt giống hệt nhau**, dù khách vừa đứng 1 giây hay đã ngồi trò chuyện, nghe chuyện, mua thuốc.
3. **"Tiệm bán hết thuốc"** vẫn chọn được dù trong túi đang có đúng loại: chủ tiệm nói dối mà khách không biết, trò chơi cũng không ghi nhận.
4. **Bán sai loại thuốc** khách vẫn đọc lời cảm ơn như mua đúng.
5. **Bán xong khách biến mất ngay**, mất khoảnh khắc cảm ơn và tiễn khách.
6. **Trò chuyện mãi không mua** khách cũng không nhắc gì đến lọ thuốc mình cần.
7. **"Để {xung} ra vạc pha ngay"** mở vạc, nhưng khi quay lại khách không nhận ra là đã chờ, không phân biệt pha xong hay bỏ dở.

---

## 2. Mục tiêu

- Mỗi nút bấm trong lúc khách ghé đều có **câu đáp hợp hoàn cảnh**: khách nhớ chuyện gì đã xảy ra trong lần ghé này.
- Tạm biệt khi chưa phục vụ phải **là một lựa chọn có ý nghĩa**: chủ tiệm nói lý do (thật lòng hoặc không), khách phản ứng theo **tính cách** và **mức thân thiết**.
- Hệ quả **nhỏ và hợp lý**: không phạt nặng, thiện cảm chỉ dao động vài điểm (thống nhất với giới hạn ≤ 9 điểm/lần đã làm).
- Không thêm màn hình mới; dùng lại khung hội thoại và các hàng nút đang có.

---

## 3. Thiết kế

### 3.1 "Nhật ký lần ghé" của mỗi khách (không lưu vào save)

Mỗi lần khách ghé tiệm, game ghi lại trong bộ nhớ (reset mỗi ngày, mất khi tải lại trang, chấp nhận được):

```ts
interface ShopVisitLog {
  turns: number;          // số lần trò chuyện / hỏi han
  heardStory: boolean;    // đã nghe kể chuyện
  waitingBrew: boolean;   // MC hứa ra vạc pha
  sold: 'none' | 'match' | 'wrong';
  liedOutOfStock: boolean;// nói hết thuốc dù trong túi có
  nudged: boolean;        // khách đã nhắc lại lọ thuốc
  brewedUids: string[];   // lọ pha trong lúc khách chờ (manh mối 2, mục 3.9)
  caughtLie: boolean;     // khách đã nhận ra lời "hết thuốc"
}
```

Đặt trong `App.tsx` (`shopVisitLogs: Partial<Record<NpcId, ShopVisitLog>>`, xoá khi sang ngày) để cả khung hội thoại chính lẫn cửa sổ hội thoại cùng đọc/ghi.

### 3.2 Giọng của khách: tính cách × thân thiết

Dùng lại `NPC_WARMTH` trong `game/affection.ts`:

- **Cởi mở** (warmth ≥ 1.1): Leif, Linnea, Mộc Lan, Bà Mây, Phong Vũ, Dạ Hương, Lancel, Rowan, Linh Lan, Bram, Hữu Điền
- **Bình thường** (0.9–1.0): còn lại
- **Kín đáo** (≤ 0.8): Tuyết Lan, Gorm, Garen, Tố Tâm, Kael, Ayinviel, Illiasviel

Mức thân thiết (theo `AFFECTION_STAGES`):

- **Xa** (< 150 điểm: Xa lạ, Quen mặt)
- **Quen** (150–579: Quen biết → Thân thiết)
- **Thân** (≥ 580: Tin cậy trở lên), riêng **người yêu** (`npcRomance = 'romance'`) có câu riêng.

Câu thoại chọn theo `[giọng][mức thân]`, cho phép **ghi đè riêng từng NPC** (`NPC_VISIT_LINES`) cho những nhân vật có cá tính đặc biệt (trẻ con, Illiasviel, Bà Mây…).

### 3.3 Nút "Tạm biệt" khi khách còn đang chờ mua

Thay vì đi ngay, bấm **Tạm biệt** mở hàng lựa chọn (dùng lại chế độ `reply` đang có), mỗi lựa chọn là **lời của MC**:

| Lựa chọn của MC | Hiện khi | Khách phản ứng | Đơn thuốc | Thiện cảm |
|---|---|---|---|---|
| A. "Xin lỗi {goi}, hôm nay tiệm chưa có loại thuốc đó{ạ}." | Trong túi **không** có lọ đúng loại | Thông cảm (câu theo giọng) | Còn giao muộn được trong ngày (mục 3.8) | 0 |
| A'. Cùng câu đó | Trong túi **có** lọ đúng loại | Khách chỉ nhận ra khi **thật sự thấy hoặc nghe** được (lọ trên quầy, vừa pha trước mặt…), không tung xúc xắc. Chi tiết mục 3.9 | Giữ | 0 |
| B. "Mẻ này {xung} chưa đủ nguyên liệu, mai {goi} ghé lại nhé{ạ}?" | Luôn có | Hẹn mai quay lại (nếu có lọ đúng loại đang bày thì áp mục 3.9 như A') | **Hôm sau khách quay lại với cùng đơn** (mục 3.10) | 0 |
| C. "Hôm nay {xung} hơi bận, {goi} thông cảm ghé lại sau nhé{ạ}." | Luôn có | Hơi hụt hẫng, theo giọng | Giữ | 0 |
| D. Chỉ chào, không giải thích | Luôn có | Ngơ ngác / tự ái, theo giọng & mức thân | Giữ | −2 (kín đáo −3), Thân −1, người yêu −1 kèm câu riêng |
| ← Quay lại | Luôn có | Không gì | — | — |

**Chỉ lựa chọn D làm giảm thiện cảm** (quyết định 1). A, A', B, C đều 0 điểm; hệ quả của chúng nằm ở lời thoại và ở việc đơn còn hay mất.

Khách thông cảm thì có lúc **rời tiệm sau 2,2 giây** như hiện nay (nút "Đang rời tiệm..." để đi ngay vẫn giữ).

Hai nút từ chối trong cửa sổ hội thoại (tab Đơn thuốc) đổi sang dùng **cùng bộ lựa chọn A/B** và cùng câu đáp, để hai nơi không lệch nhau. Nút "Tiệm bán hết thuốc" trong danh sách Trò Chuyện **bỏ đi** (đã nằm trong Tạm biệt), tránh trùng.

### 3.4 Nút "Tạm biệt" trong các tình huống khác

| Tình huống | Khách nói | Thiện cảm |
|---|---|---|
| Đã mua đúng thuốc | Lời tạm biệt **vui** (câu farewell hiện có của NPC) | 0 (đã cộng khi bán) |
| Đã mua nhưng sai loại | "Thôi {ta} dùng tạm vậy…" rồi chào | 0 |
| Không có đơn, đã trò chuyện / nghe chuyện | Farewell hiện có | 0 |
| Không có đơn, **chưa nói câu nào** | Câu nhẹ "Ơ, {ta} mới ghé chào thôi mà…" rồi đi | 0 |

### 3.5 Bán thuốc

- **Đúng loại:** giữ `thankYouText`. Sau đó khách **chưa biến mất ngay**: ở lại một nhịp, hàng nút rút gọn còn **Trò Chuyện / Nghe Kể Chuyện / Tiễn khách**. Tiễn khách → câu farewell vui. Không bấm gì thì tự rời sau ~8 giây (để không kẹt khách).
- **Sai loại:** câu riêng theo giọng, ví dụ "Không đúng loại {ta} cần, nhưng thôi {ta} cầm về dùng tạm." Thưởng giữ như hiện nay (không cộng thiện cảm).

### 3.6 Trò chuyện khi khách đang chờ mua: "độ kiên nhẫn"

- Mỗi câu hỏi han +1 `turns`.
- **Sau lượt thứ 3** (mọi khách như nhau, quyết định 4), khách **nhắc lại** lọ thuốc một lần (`nudged`): "À mà {ban} ơi, lọ thuốc lúc nãy {ta} hỏi ấy…".
- Vẫn chỉ trò chuyện tiếp thì sau lượt 5 (cởi mở: 6, kín đáo: 4) khách lịch sự xin về; đơn còn giao muộn được trong ngày, thiện cảm 0 (không phạt việc trò chuyện).
- Nghe kể chuyện **không** tính vào kiên nhẫn (giữ như hiện nay: kể xong khách vẫn chờ mua).

### 3.7 "Để {xung} ra vạc pha ngay"

- Ghi `waitingBrew = true`, khách đứng chờ (như nay).
- Quay lại từ vạc:
  - Có lọ đúng loại → khách: "Xong rồi à? Nhanh thật đấy!" và nút **Bán Thuốc** được làm nổi bật.
  - Chưa có → khách: "Chưa được à? Không sao, {ta} chờ thêm chút." Lần thứ hai thì khách hẹn hôm khác (như lựa chọn B).
- Hết giờ mở cửa (19:00) mà vẫn chờ: khách chào về, đơn giữ đến hết ngày.

### 3.8 Các nút khác khi khách đang chờ mua

- **Nhờ Thu Thập:** thêm câu dẫn trước khi mở tab: "Được thôi, nhưng lọ thuốc của {ta} thì {ban} tính sao?". Không chặn.
- **Đổi người:** khách đang chờ vẫn chờ; nếu đã có `waitingBrew` thì giữ trạng thái.
- **Giao thuốc muộn từ Danh sách dân làng** (khách đã về): *hiện game ẩn nút "Giao Thuốc" khi khách đã về.* Đề xuất mở lại nút này cho khách về **mà chưa mua** (lựa chọn A, B, C, hết kiên nhẫn), không mở cho khách đã mua. Khi giao: câu riêng "Ơ, {ban} mang tới tận nơi cho {ta} à? Cảm ơn nhiều nhé!" và thiện cảm +1 cơ bản (nhân tính cách). Nếu trước đó MC chọn D, câu đổi thành làm lành.

### 3.9 Khách nhận ra lời "hết thuốc" (A' và B khi có thuốc)

Nguyên tắc: **khách chỉ biết những gì họ thấy hoặc nghe được trong tiệm.** Không tung xúc xắc. Người chơi nhìn cảnh là đoán được khách có nhận ra hay không.

**Chỉ là nói dối khi MC thật sự còn thuốc.** Mọi manh mối chỉ tính những lọ đúng loại **vẫn còn trong `save.potions`** tại lúc MC bấm A/B. Đã bán lọ cuối (cho NPC khác hay khách qua đường) thì "hết thuốc" là thật: khách tin, không có manh mối nào, dù khách có thấy cảnh bán. Vì thế cũng **không** dùng chuyện "nghe người khác vừa mua" làm manh mối.

**Manh mối** (lấy manh mối mạnh nhất đang có):

| # | Manh mối | Kiểm tra trong game | Khách chắc tới đâu |
|---|---|---|---|
| 1 | Lọ đúng loại **bày trên quầy**, ngay trước mặt khách | `save.shelfPotionIds` có lọ thuộc `acceptedPotions` của đơn, lọ vẫn còn trong `save.potions` | Chắc chắn |
| 2 | **Vừa pha trước mặt khách**: trong lần ghé này MC chọn "Để {xung} ra vạc pha ngay", quay lại đã có lọ **đúng loại khách đang yêu cầu** | `ShopVisitLog.brewedUids` có lọ thuộc `acceptedPotions` của đơn, lọ vẫn còn trong `save.potions`. Pha loại khác (ví dụ cho khách khác) thì **không** tính | Chắc chắn (nghe vạc sôi, ngửi mùi) |
| 3 | Lọ đúng loại **đứng trên bàn/kệ trong phòng chính** (tự đặt sau khi pha, có hiện trên cảnh khi khách đứng quầy) | `save.placedPotions` có lọ thuộc `acceptedPotions` của đơn, lọ vẫn còn trong `save.potions` | Ngờ ngợ; **NPC rành thuốc** thì chắc chắn |
| — | Chỉ có trong túi | — | Không thể biết: khách tin, không có gì xảy ra |

NPC rành thuốc (nhìn màu lọ là biết loại): đề xuất Thảo Nguyên, Thảo Chi, Lyra, Tố Tâm, Nguyệt Linh. Danh sách để trong `shopVisit.ts`, bạn chỉnh tuỳ ý.

**Báo trước cho người chơi:** khi có manh mối 1 hoặc 3, lúc khách bước vào có một dòng dẫn truyện, ví dụ *"(Rowan liếc nhìn mấy lọ thuốc trên quầy.)"*. Người chơi để ý là biết nói dối sẽ bị lộ.

**Diễn biến:**

- **Chắc chắn:** khách nói ra điều họ thấy. MC chọn:
  - *Sửa lời:* "À… {xung} nhầm mất, đúng là còn đây{ạ}!" → bán như bình thường (thưởng như bán đúng loại).
  - *Giữ lời:* "Lọ đó {xung} đã hứa để dành cho người khác rồi{ạ}." → khách chấp nhận, rời tiệm; đơn còn giao muộn được.
- **Ngờ ngợ:** khách hỏi lại. MC chọn:
  - *Sửa lời:* "À đúng rồi, là nó đấy{ạ}!" → bán.
  - *Chối:* "Lọ đó khác loại{ạ}, {goi} nhìn nhầm rồi." → khách tin, rời tiệm.
- **Thiện cảm: 0 trong mọi trường hợp** (quyết định 1). Hệ quả chỉ là lời thoại. Nhật ký lần ghé ghi `caughtLie`, để nếu hôm đó MC giao muộn, khách có câu trêu nhẹ (mục 4.10).

### 3.10 Hẹn hôm sau (sau lựa chọn B)

- Chọn B thì lưu vào save (phải sống qua ngày và qua tải lại trang): `save.promisedOrders[npcId] = { orderIdx, fromDay, tries }`.
- Hôm sau, khi lập lịch ngày (`generateDailySchedule`), khách này **chắc chắn ghé tiệm** với **đúng đơn cũ**, thêm vào ngoài số khách ngẫu nhiên. Câu mở đầu nhắc lời hẹn.
- Hôm sau khách bận theo lịch (`npcSchedules`) thì dời sang ngày gần nhất khách rảnh trong giờ mở cửa; quá 3 ngày thì lời hẹn tự hết, không phạt.
- Phục vụ được → xoá lời hẹn, thưởng như bán bình thường, câu "đúng hẹn".
- Lại chọn B lần nữa → khách thôi không hẹn nữa ("{Ta} tìm cách khác vậy"), xoá đơn, thiện cảm 0.
- Các lựa chọn khác (A, C, D, hết kiên nhẫn) **không** tạo lời hẹn.

---

## 4. Câu thoại nháp

### 4.1 Lời của MC (nút chọn)

- A: `Xin lỗi {goi}, hôm nay tiệm chưa có loại thuốc đó{ạ}.`
- B: `Mẻ này {xung} chưa đủ nguyên liệu, mai {goi} ghé lại nhé{ạ}?`
- C: `Hôm nay {xung} hơi bận, {goi} thông cảm ghé lại sau nhé{ạ}.`
- D: `{Xung} chào {goi}{ạ}.` *(chỉ chào, không giải thích)*
- Tiễn khách sau khi bán: `Cảm ơn {goi} đã ghé, {goi} đi cẩn thận nhé{ạ}!`

### 4.2 Khách đáp A (hết thuốc, thật)

| Giọng | Xa | Quen | Thân |
|---|---|---|---|
| Cởi mở | Ồ, tiếc thật! Không sao đâu, hôm khác {ta} lại ghé. | Hết rồi à? Thôi, {ta} chờ được mà, có hàng nhớ để dành cho {ta} một lọ nhé! | Vậy để mai {ta} quay lại. {Ban} đừng lo, {ta} không giận đâu. |
| Bình thường | Vậy à. Thôi để hôm khác vậy. | Tiếc nhỉ. Khi nào có hàng {ban} nhắn {ta} một tiếng nhé. | Không sao, {ta} hiểu mà. Mai {ta} ghé lại. |
| Kín đáo | …Ừ. Hôm khác. | Hết thì thôi. {Ta} sẽ quay lại. | Được. {Ta} tin tiệm {ban} sẽ có sớm. |

Khách nhận ra lời "hết thuốc": xem mục 4.10.

### 4.3 Khách đáp B (thiếu nguyên liệu)

- Cởi mở: `Ra là thiếu nguyên liệu! Vậy mai {ta} ghé lại, {ban} hái được gì hay nhớ kể {ta} nghe nhé.`
- Bình thường: `Hiểu rồi. Mai {ta} quay lại.`
- Kín đáo: `Được. Mai.`

Hôm sau quay lại (mục 3.10):
- Mở đầu, cởi mở: `Như đã hẹn, hôm nay {ta} ghé lấy thuốc đây! {Ban} kịp pha chưa?`
- Mở đầu, bình thường: `Hôm qua {ban} hẹn hôm nay. {Ta} đến rồi đây.`
- Mở đầu, kín đáo: `Đúng hẹn.`
- Mua được: `Đúng hẹn thật! {Ban} giữ lời ghê.` / kín đáo: `Tốt. {Ban} giữ lời.`
- Lại thiếu, cởi mở: `Lại thiếu nữa à? Thôi không sao, {ta} tìm cách khác vậy. {Ban} đừng áy náy nhé.`
- Lại thiếu, kín đáo: `Vậy {ta} tìm chỗ khác.`

### 4.4 Khách đáp C (bận)

| Giọng | Xa | Quen | Thân |
|---|---|---|---|
| Cởi mở | À… vâng, vậy {ta} không làm phiền nữa. | Bận thế à? Thôi {ban} làm đi, {ta} về trước. | Đừng làm việc quá sức đấy nhé. Mai {ta} ghé. |
| Bình thường | Vậy {ta} về. | Ừ, thôi để lúc khác. | {Ban} nghỉ tay chút đi. {Ta} về đây. |
| Kín đáo | Hiểu. | …Lần sau {ta} sẽ đến sớm hơn. | Đừng để mình kiệt sức. |

### 4.5 Khách đáp D (chỉ chào, bỏ qua)

| Giọng | Xa | Quen | Thân |
|---|---|---|---|
| Cởi mở | Ơ… {ta} còn chưa kịp mua gì mà… Thôi, chào {ban}. | Ơ kìa, {ban} quên {ta} đang chờ mua thuốc à? …Thôi được, {ta} về vậy. | {Ban} hôm nay sao thế? Có chuyện gì thì kể {ta} nghe, đừng giữ trong lòng. |
| Bình thường | …Vậy {ta} đi đây. | Tiệm hôm nay không bán cho {ta} à? Lạ thật. | Hôm nay {ban} có vẻ mệt. {Ta} về, mai ghé lại. |
| Kín đáo | (gật đầu, quay đi) | Hừm. {Ta} hiểu rồi. | …{Ta} sẽ không hỏi. Nhưng lần sau, nói một câu cũng được. |

Người yêu: `{Ban} đuổi {ta} về thật đấy à? …Thôi được, tối nay {ta} ghé lại xem {ban} có ổn không.`

### 4.6 Bán sai loại

- Cởi mở: `Không đúng loại {ta} cần lắm, nhưng thôi {ta} cầm về dùng tạm. Cảm ơn {ban}!`
- Bình thường: `Không phải loại {ta} hỏi… nhưng thôi, được rồi.`
- Kín đáo: `Không đúng. Nhưng {ta} lấy.`

### 4.7 Hết kiên nhẫn / nhắc lại

- Nhắc lại: `À mà {ban} ơi, lọ thuốc lúc nãy {ta} hỏi ấy, tiệm có không?`
- Hết kiên nhẫn (cởi mở): `Ối, nói chuyện vui quá mà quên mất giờ! {Ta} phải đi rồi, lọ thuốc để hôm khác nhé.`
- Hết kiên nhẫn (kín đáo): `{Ta} còn việc. Thuốc để sau.`

### 4.8 Chờ pha thuốc

- Quay lại, có thuốc: `Xong rồi à? Nhanh thật đấy!`
- Quay lại, chưa có: `Chưa được à? Không sao, {ta} chờ thêm chút.`
- Lần hai vẫn chưa: `Thôi, chắc mẻ này khó. Mai {ta} ghé lại nhé.`

### 4.9 Ghi đè riêng (ví dụ)

- **Leif / Linnea** (trẻ con), D: `Ơ… chị/anh không bán cho em à? …Em về hỏi mẹ vậy.` *(dùng `{nữ|nam}` cho chị/anh)*
- **Bà Mây**, D: `Cháu bận thì thôi, bà về. Nhớ ăn uống đầy đủ đấy nhé.` *(Bà Mây luôn hiền, không trừ thiện cảm)*
- **Tố Tâm**, D: `Hửm. Lần sau đừng để ta đứng đợi vô ích.`

### 4.10 Khách nhận ra lời "hết thuốc" (mục 3.9)

Dòng báo trước lúc khách vào (dẫn truyện): `({NPC} liếc nhìn mấy lọ thuốc trên quầy.)` / `({NPC} ngắm mấy lọ thuốc trên kệ.)`

**Khách nói ra, theo manh mối:**

| Manh mối | Cởi mở | Bình thường | Kín đáo |
|---|---|---|---|
| 1. Trên quầy | Ơ, nhưng lọ trên quầy kia chẳng phải đúng loại {ta} cần sao? | Hết rồi à? Thế lọ đang bày trên quầy kia là gì vậy? | Lọ trên quầy. Ngay trước mặt {ta}. |
| 2. Vừa pha đúng loại khách cần | Ơ, {ta} vừa nghe vạc sôi ùng ục, thơm cả gian tiệm mà? Không phải mẻ đó sao? | Lạ nhỉ, {ban} vừa pha xong, mùi còn chưa tan. | Mùi thuốc mới pha còn đây. {Ta} không ngửi nhầm. |
| 3. Trong phòng (ngờ ngợ) | Thế cái lọ trên kệ đằng kia… không phải loại đó à? Hay {ta} nhìn nhầm nhỉ? | Lọ trên bàn đằng kia trông giống lắm. Không phải sao? | Lọ ở góc kia. Giống. |
| 3. Trong phòng, NPC rành thuốc | Màu ấy, mùi ấy, {ta} không nhầm được đâu. Lọ trên kệ kia đúng là loại {ta} cần mà! | (như cởi mở) | Màu lọ đó. {Ta} biết loại đó. |

**Khách đáp lại lựa chọn của MC:**

| Lựa chọn MC | Cởi mở | Bình thường | Kín đáo |
|---|---|---|---|
| Sửa lời | Hì, {ta} biết ngay mà! Cảm ơn {ban} nhé. | Vậy thì tốt quá. | Ừ. |
| Giữ lời "để dành cho người khác" | À, ra vậy. Thế thì {ta} không giành đâu, hôm khác nhé! | Vậy à. Thôi được. | Hiểu rồi. |
| Giữ lời, khách **Thân** | Lần sau cứ nói thẳng với {ta} là được, {ta} không giận đâu. | (như cởi mở) | Lần sau nói thẳng. {Ta} không giận. |
| Chối (khi ngờ ngợ) | Ơ thế à, chắc mắt {ta} kém rồi. Hì! | Vậy à, chắc {ta} nhìn nhầm. | …Vậy à. |

Giao muộn trong ngày khi `caughtLie`: `Hửm, lọ "để dành cho người khác" đây à? Thôi, {ta} nhận. Cảm ơn {ban}.`

**Ghi đè riêng:**
- **Illiasviel**, chắc chắn: `Lọ thuốc ấy đang ở trên quầy. {Ta} không trách. Nhưng hiệp sĩ ghét bị dối.`
- **Tố Tâm**, chắc chắn: `Hửm. {Ban} nói dối kém lắm đấy.`
- **Leif / Linnea**, chắc chắn: `Ơ, lọ trên quầy kia mà {chị|anh}! Em thấy rõ luôn!`
- **Bà Mây**, giữ lời: `Ừ, để dành cho người cần hơn là phải. Bà không sao.`

---

## 5. File sẽ sửa

| File | Thay đổi |
|---|---|
| `src/game/shopVisit.ts` *(mới)* | Kiểu `ShopVisitLog`; hàm chọn giọng (`getVisitTone`, `getVisitBand`); bảng câu thoại mục 4 + ghi đè theo NPC; hàm `resolveFarewell(choice, ctx)` trả về `{ line, affectionDelta, leaves }`; kiên nhẫn; `findLieClue(order, save, visitLog)` trả về manh mối mạnh nhất (mục 3.9); danh sách NPC rành thuốc. |
| `src/game/affection.ts` | Thêm `affectionLoss(npcId, base)` (1…3, không xuống dưới 0). **Chỉ lựa chọn D dùng.** |
| `src/types/game.ts` | Thêm `promisedOrders` vào save (mặc định `{}`, save cũ thiếu trường thì coi như rỗng). |
| `src/components/NpcDirectoryPanel.tsx` | Hiện lại "Giao Thuốc" cho khách đã về mà chưa mua (phân biệt "đã mua" với "đã về"). |
| `src/App.tsx` | State `shopVisitLogs` (reset khi sang ngày; ghi `brewedUids` khi pha lúc khách chờ); `generateDailySchedule` đưa khách có lời hẹn vào lịch với đơn cũ; `handleSellPotionToNpc` không xoá khách ngay mà để VN tiễn (hoặc đánh dấu `sold`); handler trừ thiện cảm; câu "giao muộn" khi bán cho khách đã về. |
| `src/components/VisualNovelStage.tsx` | Nút Tạm biệt mở hàng lựa chọn A/B/C/D khi còn đơn; nhịp tiễn khách sau bán; kiên nhẫn & nhắc lại; nhận biết quay lại từ vạc; bỏ "Tiệm bán hết thuốc" khỏi danh sách Trò Chuyện. |
| `src/components/DialogueShopModal.tsx` | Nút từ chối dùng chung `resolveFarewell`; câu bán sai loại; ghi `turns` vào nhật ký. |
| `scripts/check-shop-visit.ts` *(mới)* | Kiểm tra: mọi tổ hợp giọng × mức thân đều có câu; **chỉ D cho thiện cảm âm** (−1…−3), mọi lựa chọn khác 0; `findLieClue` trả về đúng manh mối cho từng trường hợp, không bao giờ báo khi thuốc chỉ nằm trong túi, và không báo khi lọ đúng loại cuối cùng đã bán (lọ không còn trong `save.potions`), và không báo manh mối 2 khi lọ vừa pha khác loại với đơn; lời hẹn hết hạn sau 3 ngày và không tạo lần hai sau B thứ hai. |
| `scripts/build-cot-truyen.ts` | Thêm nhóm "Khách ghé tiệm" để các câu mới xuất hiện trên trang cốt truyện cho bạn sửa. |

---

## 6. Trường hợp đặc biệt

- **Sự cố ban đêm:** không áp dụng (đã có luồng riêng).
- **Nhân vật đang ngủ / tiệm đóng cửa:** khách không ở quầy, không có nút Tạm biệt.
- **19:00 đóng cửa khi còn khách chờ:** khách tự chào về bằng câu "tiệm đóng cửa rồi, mai {ta} ghé", không trừ thiện cảm.
- **Nhiều khách cùng lúc:** nhật ký theo từng NPC; Đổi người không xoá nhật ký.
- **Khách vừa kể chuyện xong** (đã có đặc lệ ở lại chờ mua): Tạm biệt lúc này vẫn dùng bảng A–D.
- **Người yêu có thiện cảm thấp sau khi bị trừ:** không đổi trạng thái hẹn hò, chỉ giảm điểm.
- **Tải lại trang giữa chừng:** nhật ký mất, khách quay về trạng thái mới vào (chấp nhận được).
- **Nút "Đang rời tiệm..."** (đi ngay) vẫn giữ, không trừ thêm.
- **Ngày 1** (luôn có ít nhất 1 khách mua): không phạt D lần đầu tiên trong ngày 1, để người chơi mới không bị trừ khi đang làm quen.
- **Lời hẹn rơi vào ngày khách bận:** dời sang ngày gần nhất khách rảnh trong giờ mở cửa (theo `npcSchedules`); quá 3 ngày thì bỏ.
- **Khách cực hiếm hẹn quay lại:** vẫn quay lại (họ đã hứa), coi như một lần xuất hiện có lý do.
- **Lời hẹn khi số khách trong ngày đã đầy:** khách có hẹn được thêm vào, không đẩy khách khác ra.
- **Đổi lọ trên quầy/kệ giữa chừng:** manh mối tính tại lúc MC bấm A/B, không tính trước đó.
- **Vừa pha trong lúc khách chờ nhưng khác loại** (ví dụ pha cho khách khác): không phải manh mối; khách nghe vạc sôi nhưng không có lý do nghĩ đó là thuốc của mình. Nếu cùng lúc có lọ đúng loại trên quầy/kệ thì vẫn dùng manh mối đó.
- **Bán lọ cuối rồi báo hết:** là sự thật, không phải nói dối; khách tin, kể cả khi vừa chứng kiến cảnh bán.
- **Lọ trên quầy/kệ hoặc lọ vừa pha nhưng đã bán:** chỗ trống không còn là manh mối; `findLieClue` chỉ xét lọ còn trong `save.potions`.
- **Lọ trên quầy là loại khác đơn** (kể cả cùng nhóm): không phải manh mối; chỉ tính lọ thuộc `acceptedPotions` của đơn.
- **Khách đã lộ chuyện rồi MC chọn D:** vẫn trừ như D bình thường (D là lựa chọn duy nhất có trừ).

---

## 7. Thứ tự làm

1. `shopVisit.ts` + bảng câu thoại + `findLieClue` + self-check. *(Không đụng giao diện, kiểm tra được ngay.)*
2. Nút **Tạm biệt** có lựa chọn A/B/C/D trong khung hội thoại chính; chỉ D trừ thiện cảm. Bỏ "Tiệm bán hết thuốc" khỏi Trò Chuyện.
3. Cửa sổ hội thoại dùng chung lựa chọn từ chối.
4. **Khách nhận ra lời "hết thuốc"** với manh mối 1 (quầy) và 3 (trong phòng), kèm dòng báo trước. *(Dữ liệu đã có sẵn trong save.)*
5. **Chờ pha thuốc** nhận biết khi quay lại, ghi `brewedUids` → bật manh mối 2 (chỉ khi lọ vừa pha đúng loại đơn).
6. **Hẹn hôm sau** sau B: trường `promisedOrders` trong save + lịch ngày hôm sau. *(Bước duy nhất đổi dữ liệu save; kiểm tra kỹ save cũ.)*
7. **Bán thuốc:** câu sai loại + nhịp tiễn khách sau khi bán.
8. **Kiên nhẫn & nhắc lại** sau lượt 3.
9. Câu **giao muộn** từ Danh sách dân làng (kể cả câu trêu khi `caughtLie`).
10. Đưa câu mới vào trang cốt truyện (`..\cot-truyen.html`).
11. Thử trên trình duyệt từng tình huống ở mục 3 (sao lưu save trước, khôi phục sau), có cả qua ngày cho lời hẹn.

Mỗi bước tự chạy được, có thể dừng ở bất kỳ bước nào mà game vẫn ổn.

---

## 8. Quyết định đã chốt

1. **Thiện cảm:** chỉ lựa chọn D (chào mà không giải thích) làm giảm thiện cảm. A, A', B, C đều 0.
2. **Hẹn hôm sau:** có. Sau lựa chọn B, hôm sau khách quay lại với cùng đơn (mục 3.10).
3. **Khách nhận ra lời "hết thuốc":** giữ, nhưng chỉ khi khách thật sự thấy hoặc nghe được trong tiệm, không tung xúc xắc (mục 3.9, câu thoại mục 4.10).
4. **Kiên nhẫn:** sau 3 lượt trò chuyện khách nhắc lại lọ thuốc.
