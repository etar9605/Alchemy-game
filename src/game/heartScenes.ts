import type { NpcId, NpcStoryLine } from '../types/game';

/**
 * BẢN NHÁP: các cảnh mở theo thiện cảm. Sửa thoại thoải mái ở đây.
 * Thẻ xưng hô dùng như thoại thường: {ta} {ban} {xung} {goi} {ạ}, {nữ|nam}.
 * Dòng của người chơi có speaker 'Bạn'.
 *
 * bond:     mở ở mốc Thân thiết (mọi NPC).
 * soul:     mở ở mốc Tri kỷ. Với NPC có nhánh lãng mạn, đây là cảnh tỏ lòng:
 *           dòng cuối nên là câu hỏi để người chơi chọn.
 * confessAccept / confessFriend: câu NPC đáp sau khi người chơi chọn
 *           "Tỏ lòng" hoặc "Giữ tình bạn".
 * romance:  mở ở mốc Gắn bó, chỉ khi đang hẹn hò với NPC đó.
 */
export interface HeartSceneSet {
  bond: NpcStoryLine[];
  soul: NpcStoryLine[];
  confessAccept?: string;
  confessFriend?: string;
  romance?: NpcStoryLine[];
}

export const HEART_SCENES: Record<NpcId, HeartSceneSet> = {
  // ───────────── NPC có nhánh lãng mạn ─────────────
  rowan: {
    bond: [
      { speaker: 'Rowan', text: 'Ca trực đêm qua lạnh lắm. Lúc đứng trên tường thành, anh nhìn thấy đèn tiệm {ban} còn sáng đến tận khuya.' },
      { speaker: 'Rowan', text: 'Kỳ lạ thật, nhìn ánh đèn ấy anh thấy yên tâm hơn. Như thể làng này có thêm một người cùng thức canh với mình.' },
      { speaker: 'Bạn', text: 'Vậy lần sau trực đêm, {goi} ghé qua, {xung} để sẵn một ấm trà nóng.' },
    ],
    soul: [
      { speaker: 'Rowan', text: 'Anh từng nghĩ hiệp sĩ thì chỉ cần thanh kiếm và lời thề. Nhưng từ khi quen {ban}, mỗi lần đi tuần về anh lại muốn ghé tiệm trước tiên.' },
      { speaker: 'Rowan', text: 'Anh không giỏi ăn nói. Anh chỉ muốn hỏi thật lòng: {ban} có muốn để anh ở bên cạnh, không chỉ như một người khách quen?' },
    ],
    confessAccept: 'Thật sao? Vậy… từ nay anh sẽ canh cổng Bắc chăm hơn nữa, vì giờ anh có thêm một người để bảo vệ.',
    confessFriend: 'Anh hiểu rồi. Đừng lo, anh vẫn là người bạn đứng gác cho tiệm {ban}, như mọi ngày.',
    romance: [
      { speaker: 'Rowan', text: 'Hôm nay anh xin đổi ca. Anh muốn dẫn {ban} lên tháp canh lúc hoàng hôn, nơi nhìn thấy cả Rừng Sương lẫn mái tiệm của mình.' },
      { speaker: 'Bạn', text: 'Từ trên này, làng nhỏ xíu như món đồ chơi vậy.' },
      { speaker: 'Rowan', text: 'Ừ. Nhưng chỗ quan trọng nhất với anh thì luôn dễ tìm: chỉ cần nhìn xem đèn tiệm {ban} đã sáng chưa.' },
    ],
  },
  lyra: {
    bond: [
      { speaker: 'Lyra', text: 'Chị có kể {ban} nghe vì sao chị rời học viện hoàng gia chưa? Họ muốn chị đọc sao để đoán ngày ra trận cho nhà vua.' },
      { speaker: 'Lyra', text: 'Chị lại chỉ muốn đọc sao để biết khi nào hoa nở, khi nào nên gieo hạt. Thế là chị gói sổ chiêm tinh rồi đi.' },
      { speaker: 'Bạn', text: 'Làng Sương may mắn vì chị đã chọn như vậy.' },
    ],
    soul: [
      { speaker: 'Lyra', text: 'Tối qua chị lập lá số cho chính mình. Lần đầu tiên, có một ngôi sao lạ đứng cạnh sao bản mệnh của chị.' },
      { speaker: 'Lyra', text: 'Chị đã dò ba lần rồi. Hướng của nó chỉ thẳng về tiệm thuốc này.' },
      { speaker: 'Lyra', text: 'Nên chị muốn hỏi chính người trong lá số: {ban} có muốn cùng chị xem sao, không phải để đoán vận, mà chỉ để ngắm thôi không?' },
    ],
    confessAccept: 'Vậy là sao trời nói đúng. Chị sẽ ghi ngày hôm nay vào trang đẹp nhất của cuốn sổ.',
    confessFriend: 'Có lẽ chị đọc nhầm hướng sao rồi. Không sao, một người bạn cùng ngắm trời cũng là điều quý.',
    romance: [
      { speaker: 'Lyra', text: 'Đêm nay có mưa sao băng. Chị trải sẵn tấm chăn trên đồi rồi, chỉ thiếu mỗi {ban} thôi.' },
      { speaker: 'Bạn', text: 'Chị có ước gì khi sao rơi không?' },
      { speaker: 'Lyra', text: 'Chị không cần ước nữa. Điều chị muốn đang ngồi ngay cạnh, lại còn mang theo ấm trà nữa.' },
    ],
  },
  bram: {
    bond: [
      { speaker: 'Bram', text: 'Sợi dây móc neo này là của người anh em cũ của anh. Cậu ấy ngã ở vách Hang Cổ, còn anh thì không kịp kéo lên.' },
      { speaker: 'Bram', text: 'Từ đó anh luôn kiểm tra dây hai lần. Và luôn mua thuốc ở tiệm {ban}, vì anh không muốn mất thêm ai nữa.' },
      { speaker: 'Bạn', text: 'Vậy {xung} sẽ luôn pha thuốc thật tốt, để {goi} lần nào cũng về được.' },
    ],
    soul: [
      { speaker: 'Bram', text: 'Đứng giữa hang sâu, lúc đèn sắp tắt, anh nghĩ tới đúng một điều: phải sống để về uống trà ở tiệm {ban}.' },
      { speaker: 'Bram', text: 'Anh không quen nói mấy chuyện này. Nhưng {ban} có muốn trở thành lý do để anh luôn trở về không?' },
    ],
    confessAccept: 'Ha… tim anh đập còn mạnh hơn lúc treo mình trên vách đá. Từ giờ anh nhất định trở về.',
    confessFriend: 'Được rồi, anh hiểu. Dù sao anh vẫn sẽ trở về, vì tiệm của bạn anh ở đây mà.',
    romance: [
      { speaker: 'Bram', text: 'Anh tìm được một hang nhỏ có mạch tinh thể phát sáng như bầu trời sao. Anh chưa dẫn ai tới đó cả.' },
      { speaker: 'Bạn', text: 'Đẹp quá… như đứng giữa một chòm sao vậy.' },
      { speaker: 'Bram', text: 'Từ nay nó là hang của hai đứa mình. Anh sẽ vẽ nó vào bản đồ, ghi tên {ban} bên cạnh.' },
    ],
  },
  aria: {
    bond: [
      { speaker: 'Aria', text: 'Bầy hươu trắng năm nay sinh được ba con non. Chị đặt tên cho chúng, đừng cười chị nhé.' },
      { speaker: 'Aria', text: 'Một con tên là Sương, một con tên là Mây, và con nhỏ nhất chị gọi theo tên tiệm thuốc của {ban}.' },
      { speaker: 'Bạn', text: 'Vậy {xung} phải ghé chòi canh thăm "đồng nghiệp" nhỏ ấy mới được.' },
    ],
    soul: [
      { speaker: 'Aria', text: 'Chị quen ở một mình trên chòi gỗ. Gió, cây và bầy hươu là đủ rồi, chị từng nghĩ thế.' },
      { speaker: 'Aria', text: 'Nhưng dạo này mỗi lần bắn tên tín hiệu lúc chiều, chị lại mong có ai đó dưới làng ngước lên nhìn.' },
      { speaker: 'Aria', text: 'Người đó… có thể là {ban} không?' },
    ],
    confessAccept: 'Vậy chiều nào chị cũng sẽ bắn một mũi tên lửa lên trời. Đó là lời chào riêng chị dành cho {ban}.',
    confessFriend: 'Chị hiểu. Chòi canh vẫn luôn mở cửa cho người bạn của chị.',
    romance: [
      { speaker: 'Aria', text: 'Lên đây, chị giữ thang cho. Từ chòi canh lúc bình minh, sương phủ cả khu rừng như một biển sữa.' },
      { speaker: 'Bạn', text: 'Chị ngắm cảnh này mỗi sáng sao? Thật ghen tị.' },
      { speaker: 'Aria', text: 'Từ hôm nay thì không phải ghen tị nữa. Chòi canh này có chỗ cho hai người mà.' },
    ],
  },
  kael: {
    bond: [
      { speaker: 'Kael', text: 'Thợ săn giỏi không phải người bắn nhiều nhất, mà là người biết khi nào nên hạ cung xuống.' },
      { speaker: 'Kael', text: 'Cha anh dạy thế. Ông mất vì cố đuổi một con gấu bị thương vào mùa tuyết. Anh mất nhiều năm mới tha thứ được cho khu rừng.' },
      { speaker: 'Bạn', text: 'Vậy mà giờ {goi} lại là người bảo vệ nó cẩn thận nhất.' },
    ],
    soul: [
      { speaker: 'Kael', text: 'Anh đọc dấu chân thú rất giỏi. Nhưng đọc lòng mình thì anh chịu.' },
      { speaker: 'Kael', text: 'Chỉ biết là mỗi lần săn được thứ gì quý, việc đầu tiên anh nghĩ tới là mang đến cho {ban}.' },
      { speaker: 'Kael', text: 'Nếu {ban} cho phép, anh muốn từ nay được mang về cho {ban} nhiều hơn là chiến lợi phẩm.' },
    ],
    confessAccept: 'Ừ. Vậy anh sẽ dạy {ban} đọc dấu chân, để lỡ anh lạc thì {ban} cũng tìm được anh.',
    confessFriend: 'Anh hiểu. Rừng dạy anh không đuổi theo thứ không thuộc về mình. Mình vẫn là bạn nhé.',
    romance: [
      { speaker: 'Kael', text: 'Anh dựng sẵn lều bên suối Ngọc. Tối nay không săn gì cả, chỉ nướng hạt dẻ và nghe đom đóm.' },
      { speaker: 'Bạn', text: 'Nghe đom đóm? Đom đóm đâu có kêu.' },
      { speaker: 'Kael', text: 'Có chứ. Chỉ là phải ngồi đủ yên, cạnh đúng người, mới nghe được.' },
    ],
  },
  linh_lan: {
    bond: [
      { speaker: 'Linh Lan', text: 'Chiếc áo choàng đầu tiên chị may là cho mẹ. Đường chỉ xiêu vẹo lắm, nhưng mẹ mặc nó suốt mười mùa đông.' },
      { speaker: 'Linh Lan', text: 'Giờ chị may cho cả làng, nhưng chưa chiếc nào chị thương bằng chiếc ấy.' },
      { speaker: 'Bạn', text: 'Có lẽ vì chiếc áo ấy được may bằng cả tấm lòng.' },
    ],
    soul: [
      { speaker: 'Linh Lan', text: 'Chị vừa thêu xong một chiếc khăn. Hoa văn là cái vạc nhỏ và mấy nhành thảo dược, giống hệt quầy tiệm {ban}.' },
      { speaker: 'Linh Lan', text: 'Chị thêu nó suốt mấy đêm liền mà chẳng hiểu vì sao. Đến mũi cuối cùng thì chị mới hiểu.' },
      { speaker: 'Linh Lan', text: 'Chị thích {ban}. {Ban} có muốn nhận chiếc khăn này, cùng với chị không?' },
    ],
    confessAccept: 'Vậy chị sẽ thêu tên hai đứa vào góc khăn. Nhỏ thôi, chỉ hai đứa mình biết.',
    confessFriend: 'Không sao đâu. Khăn vẫn là của {ban}, quà của một người bạn mà.',
    romance: [
      { speaker: 'Linh Lan', text: 'Chị may cho {ban} một chiếc áo khoác mới, đo theo trí nhớ thôi. Mặc thử xem nào.' },
      { speaker: 'Bạn', text: 'Vừa như in. Sao chị nhớ được hay vậy?' },
      { speaker: 'Linh Lan', text: 'Vì chị nhìn {ban} nhiều hơn {ban} tưởng đấy.' },
    ],
  },
  da_huong: {
    bond: [
      { speaker: 'Dạ Hương', text: 'Tên chị là tên một loài hoa chỉ thơm về đêm. Hồi nhỏ chị ghét lắm, vì ban ngày chẳng ai để ý tới nó.' },
      { speaker: 'Dạ Hương', text: 'Lớn lên chị mới hiểu, có những người chỉ cần một người bạn chịu ở lại đến tối là đủ.' },
      { speaker: 'Bạn', text: 'Vậy tối nào tiệm {xung} cũng mở cửa cho chị.' },
    ],
    soul: [
      { speaker: 'Dạ Hương', text: 'Chị đã hái hoa cho tiệm {ban} bao nhiêu mùa rồi nhỉ. Hôm nay chị mang đến một bó không phải để bán.' },
      { speaker: 'Dạ Hương', text: 'Trong ngôn ngữ hoa, bó này có nghĩa là "người ấy làm tim tôi nở vào ban đêm".' },
      { speaker: 'Dạ Hương', text: '{Ban} có muốn nhận nó không?' },
    ],
    confessAccept: 'Vậy chị sẽ trồng một luống dạ hương ngay sau tiệm, để tối nào {ban} cũng nhớ tới chị.',
    confessFriend: 'Ừ, chị hiểu. Bó hoa vẫn tặng {ban}, cứ coi như lời cảm ơn của một người bạn.',
    romance: [
      { speaker: 'Dạ Hương', text: 'Đi với chị ra vườn lúc nửa đêm nhé. Luống dạ hương mình trồng hôm trước nở cả rồi.' },
      { speaker: 'Bạn', text: 'Thơm quá… cả khu vườn như đang thở.' },
      { speaker: 'Dạ Hương', text: 'Giờ thì chị không còn ghét tên mình nữa. Có người chịu ở lại cùng chị đến tối rồi mà.' },
    ],
  },
  phong_vu: {
    bond: [
      { speaker: 'Phong Vũ', text: 'Trinh sát không được phép để lại dấu vết. Anh quen sống như vậy, đến đâu cũng như một cơn gió.' },
      { speaker: 'Phong Vũ', text: 'Nhưng ở Làng Sương, anh lỡ để lại một dấu rồi: cái ghế ở góc tiệm {ban}, anh ngồi quen đến mòn cả tay vịn.' },
      { speaker: 'Bạn', text: 'Thì cứ để nó ở đó. Ghế ấy là của {goi}.' },
    ],
    soul: [
      { speaker: 'Phong Vũ', text: 'Anh vừa từ chối một chuyến trinh sát dài ở phương Nam. Lần đầu tiên anh không muốn đi xa.' },
      { speaker: 'Phong Vũ', text: 'Anh nghĩ mãi mới hiểu lý do. Là vì {ban}.' },
      { speaker: 'Phong Vũ', text: 'Nếu anh ở lại, {ban} có muốn làm nơi để cơn gió này dừng chân không?' },
    ],
    confessAccept: 'Vậy anh sẽ ở lại. Cơn gió nào rồi cũng cần một nơi để về.',
    confessFriend: 'Ừ, anh hiểu. Cái ghế ở góc tiệm thì anh vẫn xin giữ nhé.',
    romance: [
      { speaker: 'Phong Vũ', text: 'Anh dẫn {ban} đi một con đường mòn chưa có trên bản đồ nào. Chỉ anh biết thôi.' },
      { speaker: 'Bạn', text: 'Cuối đường là gì vậy?' },
      { speaker: 'Phong Vũ', text: 'Một thung lũng đầy hoa gió. Anh tìm thấy nó lâu rồi, chỉ là chưa có ai để dẫn tới.' },
    ],
  },
  tuyet_lan: {
    bond: [
      { speaker: 'Tuyết Lan', text: 'Bà kiếm sĩ già đánh bại chị bằng cành cây khô năm ấy, sau này thành sư phụ của chị.' },
      { speaker: 'Tuyết Lan', text: 'Bà dạy chị: kiếm mạnh nhất là kiếm biết lúc nào nên tra vào vỏ. Chị mất mười năm mới hiểu câu đó.' },
      { speaker: 'Bạn', text: 'Vậy giờ chị đã tra kiếm vào vỏ chưa?' },
      { speaker: 'Tuyết Lan', text: 'Ở Làng Sương thì có. Ở đây chị không cần phải chiến đấu với ai.' },
    ],
    soul: [
      { speaker: 'Tuyết Lan', text: 'Cả đời chị chỉ học cách đỡ đòn. Chưa ai dạy chị phải làm gì khi tim mình mở ra.' },
      { speaker: 'Tuyết Lan', text: 'Nên chị sẽ nói thẳng như kiếm sĩ: chị thương {ban}. {Ban} có chấp nhận lời này không?' },
    ],
    confessAccept: 'Tốt. Vậy từ nay thanh kiếm của chị có thêm một lý do để giữ cho sắc.',
    confessFriend: 'Chị hiểu. Một nhát chém trượt thì tra kiếm vào vỏ, chị vẫn là bạn của {ban}.',
    romance: [
      { speaker: 'Tuyết Lan', text: 'Chị muốn dạy {ban} một thế kiếm. Không phải để đánh nhau, mà là thế múa sư phụ chị dạy vào ngày bà hạnh phúc nhất.' },
      { speaker: 'Bạn', text: 'Bà ấy hạnh phúc vì điều gì vậy?' },
      { speaker: 'Tuyết Lan', text: 'Bà không nói. Nhưng giờ thì chị nghĩ là chị đoán được rồi.' },
    ],
  },
  thao_chi: {
    bond: [
      { speaker: 'Thảo Chi', text: 'Ai cũng nghĩ chị chỉ ngồi quầy ghi sổ. Thật ra hồi trẻ chị cũng từng là mạo hiểm giả đấy.' },
      { speaker: 'Thảo Chi', text: 'Một chuyến đi hỏng khiến cả đội tan rã. Chị ở lại dựng lại Hội, để không ai phải đi một mình nữa.' },
      { speaker: 'Bạn', text: 'Thảo nào chị lo cho từng người như người nhà.' },
    ],
    soul: [
      { speaker: 'Thảo Chi', text: 'Sổ ủy thác của chị có một trang riêng, không ghi nhiệm vụ nào cả. Chỉ ghi những ngày {ban} ghé Hội.' },
      { speaker: 'Thảo Chi', text: 'Chị giấu nó kỹ lắm, vậy mà hôm nay lại muốn cho {ban} xem.' },
      { speaker: 'Thảo Chi', text: '{Ban} có muốn trang ấy thôi là bí mật của riêng chị không?' },
    ],
    confessAccept: 'Vậy chị sẽ đổi tên trang ấy. Không còn là "ngày ghé Hội" nữa, mà là "ngày của hai đứa".',
    confessFriend: 'Chị hiểu rồi. Trang sổ ấy chị vẫn giữ, coi như kỷ niệm với một người bạn quý.',
    romance: [
      { speaker: 'Thảo Chi', text: 'Hôm nay Hội nghỉ. Chị treo bảng "Đóng cửa vì việc riêng" lần đầu tiên sau bảy năm.' },
      { speaker: 'Bạn', text: 'Việc riêng gì quan trọng vậy chị?' },
      { speaker: 'Thảo Chi', text: 'Đi dạo chợ phiên với {ban}. Với chị, việc này còn quan trọng hơn mọi ủy thác.' },
    ],
  },
  nguyet_linh: {
    bond: [
      { speaker: 'Nguyệt Linh', text: 'Người Elf sống rất lâu. Lâu đến mức chị từng sợ phải kết thân với người khác, vì biết trước ngày chia tay.' },
      { speaker: 'Nguyệt Linh', text: 'Nhưng Rừng Bạc dạy chị: một mùa hoa ngắn ngủi vẫn đáng để ngắm trọn.' },
      { speaker: 'Bạn', text: 'Vậy {xung} xin làm một mùa hoa thật đẹp trong đời chị.' },
    ],
    soul: [
      { speaker: 'Nguyệt Linh', text: 'Theo tục lệ quê chị, người Elf chỉ tặng một chiếc lá bạc cho người mình muốn nhớ suốt cuộc đời dài.' },
      { speaker: 'Nguyệt Linh', text: 'Chị đã giữ chiếc lá này hơn trăm năm. Hôm nay chị muốn trao nó cho {ban}.' },
      { speaker: 'Nguyệt Linh', text: '{Ban} có nhận không?' },
    ],
    confessAccept: 'Cảm ơn {ban}. Dù cuộc đời chị dài bao lâu, chị cũng sẽ nhớ ngày hôm nay.',
    confessFriend: 'Không sao. Chiếc lá bạc cũng có thể trao cho người bạn mình quý nhất.',
    romance: [
      { speaker: 'Nguyệt Linh', text: 'Đêm trăng tròn, cây cổ thụ ở Rừng Bạc sẽ phát sáng. Chị muốn dẫn {ban} tới đó.' },
      { speaker: 'Bạn', text: 'Cây đang… hát sao?' },
      { speaker: 'Nguyệt Linh', text: 'Nó đang ghi nhớ bước chân của {ban}. Từ nay khu rừng của chị cũng biết tên {ban} rồi.' },
    ],
  },
  to_tam: {
    bond: [
      { speaker: 'Tố Tâm', text: 'Hồi đưa thư đêm, chị học được một điều: người ta viết thật lòng nhất trong những bức thư không định gửi.' },
      { speaker: 'Tố Tâm', text: 'Chị cũng có một bức như thế, cất trong bao kiếm suốt mấy năm nay.' },
      { speaker: 'Bạn', text: 'Gửi cho ai vậy chị?' },
      { speaker: 'Tố Tâm', text: 'Bí mật. Có khi một ngày chị sẽ kể {ban} nghe.' },
    ],
    soul: [
      { speaker: 'Tố Tâm', text: 'Còn nhớ bức thư trong bao kiếm không? Chị viết lại rồi. Người nhận bây giờ là {ban}.' },
      { speaker: 'Tố Tâm', text: 'Chị là thích khách, quen hành động hơn nói. Nên đọc đi, rồi trả lời chị một câu thôi.' },
      { speaker: 'Tố Tâm', text: '{Ban} có muốn ở bên chị không?' },
    ],
    confessAccept: 'Vậy bức thư này cuối cùng cũng được gửi đi. Chị giữ lời hồi âm của {ban} cẩn thận hơn cả đôi kiếm.',
    confessFriend: 'Ừ. Không phải bức thư nào cũng cần hồi âm. Chị vẫn vui vì đã gửi được nó.',
    romance: [
      { speaker: 'Tố Tâm', text: 'Leo lên mái nhà với chị đi. Đây là chỗ chị hay ngồi canh đêm, không ai biết cả.' },
      { speaker: 'Bạn', text: 'Từ đây nhìn thấy cả đường đi thư ngày xưa của chị à?' },
      { speaker: 'Tố Tâm', text: 'Ừ. Ngày xưa chị chạy trên những con đường đó một mình. Giờ thì chị chỉ muốn ngồi yên ở đây, cạnh {ban}.' },
    ],
  },
  minh_khoi: {
    bond: [
      { speaker: 'Minh Khôi', text: 'Thầy ở học viện bảo anh mãi là pháp sư tập sự, vì anh hay bỏ giờ học để ra đồng xem cây cỏ hút ma lực.' },
      { speaker: 'Minh Khôi', text: 'Nhưng chính ở tiệm {ban}, anh học được nhiều hơn cả ba năm trong học viện.' },
      { speaker: 'Bạn', text: 'Vậy {goi} phải đóng học phí cho {xung} mới được.' },
      { speaker: 'Minh Khôi', text: 'Bằng hổ phách được không? Anh có cả túi.' },
    ],
    soul: [
      { speaker: 'Minh Khôi', text: 'Cây trượng hổ phách của anh hay rung khi gần nguồn ma lực mạnh. Dạo này nó rung mỗi khi {ban} lại gần.' },
      { speaker: 'Minh Khôi', text: 'Anh đã kiểm tra rồi, không phải do thảo dược. Là do tim anh đập nhanh quá thôi.' },
      { speaker: 'Minh Khôi', text: '{Ban} có muốn thử xem nó rung mạnh tới đâu nếu mình đi cùng nhau không?' },
    ],
    confessAccept: 'Thật hả? Anh phải ghi lại hiện tượng này… à không, anh chỉ muốn nhớ nó thôi.',
    confessFriend: 'Ừ, anh hiểu. Coi như cây trượng đo nhầm vậy. Mình vẫn cùng nghiên cứu thảo dược nhé.',
    romance: [
      { speaker: 'Minh Khôi', text: 'Anh vừa luyện được một viên hổ phách giữ được ánh sáng. Bên trong là một cánh hoa từ tiệm {ban}.' },
      { speaker: 'Bạn', text: 'Đẹp quá. Sáng lung linh như đom đóm.' },
      { speaker: 'Minh Khôi', text: 'Nó sẽ sáng mãi như vậy. Anh muốn tặng {ban} thứ gì đó không bao giờ phai.' },
    ],
  },
  illiasviel: {
    bond: [
      { speaker: 'Illiasviel', text: 'Người ta gọi {ta} là Nữ Hiệp Sĩ Vô Danh. Không phải vì {ta} không có tên, mà vì {ta} đã bỏ nó lại.' },
      { speaker: 'Illiasviel', text: 'Cái tên ấy gắn với một lời thề {ta} không giữ được. Ở Làng Sương, lần đầu tiên {ta} thấy mình có thể bắt đầu lại.' },
      { speaker: 'Bạn', text: 'Nếu {goi} muốn, {xung} sẽ gọi {goi} bằng bất cứ tên nào {goi} chọn.' },
    ],
    soul: [
      { speaker: 'Illiasviel', text: 'Hôm nay {ta} muốn nói cho {ban} cái tên thật của mình. Từ ngày rời phương Bắc, chưa ai được nghe nó.' },
      { speaker: 'Illiasviel', text: 'Một hiệp sĩ chỉ trao tên thật cho người mình tin như chiến hữu. {Ta} đã khắc nhành thảo dược của tiệm {ban} lên khiên rồi.' },
      { speaker: 'Illiasviel', text: 'Từ nay, nơi nào tiệm này cần, thanh kiếm của {ta} sẽ có mặt. Đó là lời thề mới, và lần này {ta} sẽ giữ trọn.' },
    ],
  },

  // ───────────── Chỉ tình bạn (trẻ nhỏ, thiếu niên, người lớn tuổi) ─────────────
  gorm: {
    bond: [
      { speaker: 'Gorm', text: 'Thanh kiếm đầu tiên bác rèn bị gãy ngay lần thử. Thầy bác bắt bác giữ mảnh vỡ ấy suốt đời.' },
      { speaker: 'Gorm', text: 'Để nhớ rằng thép tốt không đến từ lửa to, mà từ kiên nhẫn. Cháu pha thuốc chắc cũng hiểu điều đó.' },
    ],
    soul: [
      { speaker: 'Gorm', text: 'Bác không có con cái. Lò rèn này rồi cũng sẽ nguội khi bác già.' },
      { speaker: 'Gorm', text: 'Nên bác rèn cho cháu con dao hái thuốc này. Lưỡi bằng thép tốt nhất bác còn giữ. Cầm lấy, coi như bác gửi cháu một phần lò rèn.' },
    ],
  },
  ti_na: {
    bond: [
      { speaker: 'Leif', text: '{Ban} ơi, em vẽ được bản đồ kho báu thật rồi! Theo lời ông nội kể, nó ở ngay dưới gốc cây sồi già sau làng.' },
      { speaker: 'Leif', text: 'Nếu tìm thấy, em chia {ban} một nửa. Vì {ban} là người duy nhất không cười khi em kể chuyện kho báu.' },
    ],
    soul: [
      { speaker: 'Leif', text: 'Em đào được rồi! Không có vàng đâu, chỉ có cái la bàn cũ của ông nội thôi.' },
      { speaker: 'Leif', text: 'Nhưng em thấy nó quý hơn vàng. Em muốn {ban} giữ hộ em, vì {ban} là người bạn em tin nhất.' },
    ],
  },
  linnea: {
    bond: [
      { speaker: 'Linnea', text: '{Ban} ơi, em ép được bông hoa chuông đẹp nhất mùa này. Em dán nó vào trang có tên {ban} trong sổ.' },
      { speaker: 'Linnea', text: 'Trang của {ban} là trang nhiều hoa nhất đấy. Vì {ban} hay cho em kẹo thảo mộc.' },
    ],
    soul: [
      { speaker: 'Linnea', text: 'Em làm cho {ban} một vòng hoa. Mẹ em bảo vòng hoa là để tặng người mình thương nhất trong nhà.' },
      { speaker: 'Linnea', text: '{Ban} không phải người nhà em, nhưng em coi {ban} như {chị|anh} ruột vậy.' },
    ],
  },
  ba_may: {
    bond: [
      { speaker: 'Mây', text: 'Hồi bà bằng tuổi cháu, bà cũng mở một tiệm thuốc nhỏ. Rồi chiến tranh tới, bà phải đóng cửa.' },
      { speaker: 'Mây', text: 'Nhìn tiệm cháu sáng đèn mỗi tối, bà thấy như giấc mơ cũ của mình được sống lại.' },
    ],
    soul: [
      { speaker: 'Mây', text: 'Đây là cuốn sổ công thức bà chép tay từ hồi trẻ. Bà chưa cho ai xem.' },
      { speaker: 'Mây', text: 'Bà già rồi, mắt cũng kém. Cháu giữ lấy nó, và pha thay bà những lọ thuốc bà chưa kịp pha nhé.' },
    ],
  },
  moc_lan: {
    bond: [
      { speaker: 'Mộc Lan', text: 'Con cừu nhỏ nhất đàn em bị lạc hôm qua. Em tìm mãi, cuối cùng nó lại nằm ngủ trước cửa tiệm {ban}!' },
      { speaker: 'Mộc Lan', text: 'Chắc nó cũng thích mùi thảo mộc như em. Em đặt tên nó là "Khách Quen" luôn.' },
    ],
    soul: [
      { speaker: 'Mộc Lan', text: 'Em đan cho {ban} một đôi găng bằng lông cừu nhà em. Đan mất cả tháng đó.' },
      { speaker: 'Mộc Lan', text: 'Mùa đông {ban} hái thuốc ngoài đồng thì đeo vào nhé, cho ấm tay.' },
    ],
  },
  luc_dien: {
    bond: [
      { speaker: 'Lục Điền', text: 'Mấy năm trước mất mùa, cả ruộng gừng của bác thối rễ. Bác định bỏ nghề.' },
      { speaker: 'Lục Điền', text: 'May mà còn đất, còn người. Giờ có tiệm cháu mua gừng, bác càng thấy mình làm đúng khi ở lại.' },
    ],
    soul: [
      { speaker: 'Lục Điền', text: 'Bác dành riêng cho cháu một luống gừng ở góc ruộng. Cắm sẵn cái biển gỗ có tên tiệm cháu rồi.' },
      { speaker: 'Lục Điền', text: 'Luống đó bác không bán cho ai. Cháu cần lúc nào thì cứ ra mà lấy.' },
    ],
  },
  lao_thao: {
    bond: [
      { speaker: 'Thảo Nguyên', text: 'Lão đi buôn dược liệu bốn mươi năm, gặp đủ loại giả kim sư. Phần lớn chỉ coi thảo dược là hàng hóa.' },
      { speaker: 'Thảo Nguyên', text: 'Cháu thì khác. Cháu cầm cọng cỏ như cầm một sinh mạng. Lão quý điều ấy.' },
    ],
    soul: [
      { speaker: 'Thảo Nguyên', text: 'Đây là tấm bản đồ ghi mọi nơi lão từng tìm thấy dược liệu quý. Bốn mươi năm mới vẽ xong.' },
      { speaker: 'Thảo Nguyên', text: 'Lão không có học trò. Cháu giữ lấy, coi như lão truyền nghề vậy.' },
    ],
  },
  lancel: {
    bond: [
      { speaker: 'Lancel', text: 'Hôm qua em thua trận tập lần thứ mười. Đội trưởng Garen bảo em cầm kiếm như cầm chổi.' },
      { speaker: 'Lancel', text: 'Nhưng {ban} biết không, lần nào thua em cũng ghé tiệm {ban} uống trà xong là lại muốn tập tiếp.' },
    ],
    soul: [
      { speaker: 'Lancel', text: 'Em thắng rồi {ban} ơi! Lần đầu tiên em thắng đội trưởng một hiệp!' },
      { speaker: 'Lancel', text: 'Người đầu tiên em muốn kể là {ban}. Khi nào được phong kỵ sĩ, em sẽ xin bảo vệ con đường dẫn tới tiệm {ban}.' },
    ],
  },
  garen: {
    bond: [
      { speaker: 'Garen', text: 'Làm đội trưởng thì phải nghiêm. Nhưng tối về, chú hay ngồi khâu lại áo cho lính mới.' },
      { speaker: 'Garen', text: 'Đừng kể với tụi nó nhé. Chú mất uy mất.' },
    ],
    soul: [
      { speaker: 'Garen', text: 'Chú đã ghi tên cháu vào sổ danh dự của đội vệ binh. Người ngoài đội hiếm khi được ghi.' },
      { speaker: 'Garen', text: 'Bao nhiêu đêm cháu pha thuốc cho lính của chú, chú biết hết. Làng Sương nợ cháu một lời cảm ơn.' },
    ],
  },
  ba_tung: {
    bond: [
      { speaker: 'Bá Tùng', text: 'Mỗi món đồ gỗ bác làm đều có một dấu khắc nhỏ ở mặt dưới. Là chữ của vợ bác, bà ấy mất đã lâu.' },
      { speaker: 'Bá Tùng', text: 'Kệ thuốc trong tiệm cháu cũng có dấu ấy. Bà ấy mà còn, chắc cũng thích tiệm cháu lắm.' },
    ],
    soul: [
      { speaker: 'Bá Tùng', text: 'Bác vừa chạm xong tấm biển gỗ mới cho tiệm cháu. Gỗ sồi trăm năm, bác để dành mãi.' },
      { speaker: 'Bá Tùng', text: 'Bác không lấy tiền. Treo nó lên là bác vui rồi.' },
    ],
  },
  huu_dien: {
    bond: [
      { speaker: 'Hữu Điền', text: 'Gốc nho già nhất vườn bác do ông cố trồng. Năm nào nó cũng ra quả, dù hạn dù lũ.' },
      { speaker: 'Hữu Điền', text: 'Bác mong tiệm cháu cũng như gốc nho ấy, bám rễ ở Làng Sương thật lâu.' },
    ],
    soul: [
      { speaker: 'Hữu Điền', text: 'Bác chiết một nhánh từ gốc nho già, trồng ngay sau tiệm cháu rồi.' },
      { speaker: 'Hữu Điền', text: 'Vài năm nữa nó ra quả, cháu nhớ để phần bác một chùm nhé.' },
    ],
  },
  thiet_hung: {
    bond: [
      { speaker: 'Thiết Hùng', text: 'Hai mươi mùa đông trên đèo Tuyết, chú mất nhiều đồng đội hơn số ngón tay. Chú từng nghĩ mình không còn biết cười.' },
      { speaker: 'Thiết Hùng', text: 'Vậy mà ở Làng Sương, chú lại hay cười. Chắc do trà của cháu.' },
    ],
    soul: [
      { speaker: 'Thiết Hùng', text: 'Chiếc khiên này đỡ cho chú bao nhiêu trận. Chú muốn treo nó trong tiệm cháu.' },
      { speaker: 'Thiết Hùng', text: 'Để ai có ý xấu bước vào đều biết: tiệm này có người của Hội Mạo Hiểm che chở.' },
    ],
  },
  ayinviel: {
    bond: [
      { speaker: 'Ayinviel', text: 'Ở thành lớn, người ta thấy sừng của {ta} là tránh đường. Ở đây, {ban} là người đầu tiên hỏi {ta} có lạnh không.' },
      { speaker: 'Ayinviel', text: 'Câu hỏi nhỏ thôi. Nhưng {ta} nhớ mãi.' },
    ],
    soul: [
      { speaker: 'Ayinviel', text: '{Ta} chưa từng có bạn. Không biết làm bạn thì phải làm gì.' },
      { speaker: 'Ayinviel', text: 'Nhưng nếu {ban} cho phép, {ta} muốn ngồi ở góc tiệm mỗi tối, phụ {ban} đếm lọ thuốc. Vậy được không?' },
    ],
  },
  ba_loc: {
    bond: [
      { speaker: 'Bá Lộc', text: 'Bảy vương quốc, trăm khu chợ, bác gặp đủ hạng người. Nhưng người buôn bán thật thà như cháu thì hiếm lắm.' },
      { speaker: 'Bá Lộc', text: 'Làm ăn lâu năm, bác chỉ tin vào một thứ: chữ tín. Cháu có cái đó.' },
    ],
    soul: [
      { speaker: 'Bá Lộc', text: 'Bác vừa ghi tên tiệm cháu vào sổ đối tác ở cả bảy vương quốc. Đi đâu bác cũng sẽ kể về Làng Sương.' },
      { speaker: 'Bá Lộc', text: 'Lần sau bác về, bác mang cho cháu hạt giống quý từ phương xa. Coi như quà của bạn làm ăn lâu năm.' },
    ],
  },
  brorin: {
    bond: [
      { speaker: 'Brorin', text: 'Gia tộc Thiết Căn đuổi {ta} đi vì {ta} không chịu tranh vàng. Bao năm {ta} không dám nhắc tên quê.' },
      { speaker: 'Brorin', text: 'Ở đây chẳng ai hỏi {ta} giàu hay nghèo. Chỉ hỏi hôm nay đi hang có mệt không. Thế là đủ.' },
    ],
    soul: [
      { speaker: 'Brorin', text: 'Đây là viên ngọc lửa đầu tiên {ta} tự đào được, hồi còn nhỏ hơn cả cái ba lô.' },
      { speaker: 'Brorin', text: 'Người Lùn chỉ tặng viên ngọc đầu đời cho người họ coi là gia đình. Cầm lấy, cháu.' },
    ],
  },
};
