import {
  NpcDef,
  NpcId,
  NpcStoryLine,
  POTIONS,
  PlayerGender,
  SceneId,
  TimePhase,
  formatNpcDialogue,
} from '../types/game';
import type { RomanceState } from './affection';
import {
  BOND_GREETINGS,
  BOND_WORK_LINES,
  FAREWELL_CLOSE_TAIL,
  FAREWELL_FAR,
  ROMANCE_FAREWELLS,
  TALK_CLOSERS,
  TALK_DEFLECT_FAR,
  TALK_OPENER_FAR,
  TALK_SOCIAL_FAR,
  TEA_FAR,
  firstSentence,
  getBondStage,
  getBondTone,
  type BondStage,
} from './npcBondLines';

/** How close the player is to this NPC; without it lines read as "quen" (the original wording). */
export interface BondInfo {
  points: number;
  romance?: RomanceState;
}

const stageOf = (npc: NpcDef, bond?: BondInfo): BondStage =>
  bond ? getBondStage(npc.id, bond.points, bond.romance) : 'known';

export type ConversationTopic =
  | 'smalltalk_work'
  | 'smalltalk_village'
  | 'smalltalk_tea'
  | 'smalltalk_lore'
  | 'ask_tip'
  | 'farewell';

interface NpcSmallTalkProfile {
  workLines: string[];
  villageLines: string[];
  teaLines: string[];
  tipLine: string;
  farewells: string[];
}

const DEFAULT_FAREWELLS = [
  'Trò chuyện với {ban} nãy giờ thấy nhẹ cả người! Thôi {ta} xin phép về làm nốt việc kẻo muộn, hẹn mai lại ghé nhé.',
  'Ngồi trò chuyện dễ chịu quá mà nói hoài lại quên giờ mất. {Ta} về trước đây, chúc tiệm {ban} luôn đông khách!',
]

export const NPC_TALK_PROFILES: Partial<Record<NpcId, NpcSmallTalkProfile>> = {
  rowan: {
    workLines: [
      'Sáng nay anh đi tuần dọc cổng Bắc, sương tan sớm hơn mọi ngày nên lũ sói xám cũng lặn mất tăm. Đường sá yên ả lắm, chỉ có gió thông thổi rì rào thôi.',
      'Giày da vừa sửa lại hôm qua nên hôm nay anh đi tuần nhẹ chân hẳn. À, bên bìa Rừng Sương có mấy khóm hoa xanh mới nở trông đẹp mắt lắm đấy.',
    ],
    villageLines: [
      'Nghe bác Gorm bảo lò rèn tuần này đắt hàng vì mấy đoàn thương nhân phương Bắc ghé qua. Ngoài Quảng Trường nhộn nhịp hẳn lên!',
      'Đội trưởng Garen vừa nhắc lính gác kiểm tra đèn dầu cổng làng. Tối nay chắc gió mùa về sớm nên ai cũng dọn hàng sớm hơn thường lệ.',
    ],
    teaLines: [
      'Cảm ơn {ban} tách trà thảo mộc ấm nhé! Đứng gác ngoài gió lạnh cả buổi sáng, được ngửi mùi bạc hà với hoa cúc thế này đúng là tỉnh cả người.',
      '{Ban} pha trà khéo tay chẳng kém gì nấu thuốc. Lúc nào rảnh anh lại muốn ghé ngồi nghe tiếng nước sôi trong vạc đồng ở góc tiệm.',
    ],
    tipLine: 'Quanh bìa Rừng Sương và Bờ Suối Ngọc hay mọc thảo mộc cơ bản. Còn muốn tìm tinh thể với khoáng thạch thì {ban} phải vào sâu phía hang đá mới gặp nhiều.',
    farewells: [
      'Anh phải quay lại trạm gác cổng Bắc kẻo đổi ca muộn. Chúc tiệm hôm nay buôn may bán đắt nhé!',
      'Nói chuyện với {ban} vui quá mà sắp tới giờ tuần tra chiều rồi. Hẹn hôm khác anh ghé tiếp!',
    ],
  },
  gorm: {
    workLines: [
      'Sáng giờ bác quai búa rèn liền ba lưỡi rìu cho dân đốn củi, mồ hôi ướt đẫm cả tạp dề da. Ngửi thoảng mùi lá cây từ tiệm cháu sang mà thấy dịu hẳn.',
      'Than đá chuyến vừa rồi Đội trưởng Garen mang về cháy đượm lắm, giữ lửa lò suốt buổi mà chẳng khói chút nào.',
    ],
    villageLines: [
      'Lão Hữu Điền mới thu hoạch mẻ nho vàng đầu vụ, ngọt sắc luôn! Chiều nay thế nào ngoài chợ cũng bày đầy sạp.',
      'Hai anh em Leif với Linnea trưa qua đứng ngoài cửa lò rèn xem bác thổi bễ, mắt tròn xoe dễ thương đáo để.',
    ],
    teaLines: [
      'Khà khà, ngụm trà ấm này trôi xuống cổ êm thật! Uống xong chắc bác phải xin thêm món thuốc ấm người như Mật Mía Quế để bồi bổ.',
      'Cháu giữ căn tiệm gọn gàng mà ấm cúng quá, ngồi nghỉ chân một lát nghe hương quế gừng thôi cũng thấy khỏe gân cốt rồi.',
    ],
    tipLine: 'Muốn kiếm quặng sắt, than đá hay đá pyrite thì cháu hỏi Đội trưởng Garen. Còn rễ cây khô với vỏ sồi già thì lão Bá Tùng và khu Rừng Sương có sẵn nhiều lắm.',
    farewells: [
      'Thôi bác về nhóm lại lò kẻo nguội mất mẻ thép đang tôi dở. Cháu ở tiệm nhớ giữ gìn sức khỏe nhé!',
      'Khà khà, ngồi tán gẫu với cháu thoải mái thật! Bác về xưởng đây, mai có việc gì bác lại ghé.',
    ],
  },
  ti_na: {
    workLines: [
      'Sáng nay em chạy ù qua Quảng Trường xem chú Garen tập cho anh Lancel, em còn bắt chước vung gậy y hệt luôn đó {ban}!',
      'Em vừa đi tuần quanh bờ Suối Ngọc, nhặt được một viên sỏi tròn lấp lánh để làm bùa hộ mệnh cho chuyến thám hiểm sau!',
    ],
    villageLines: [
      'Bác Bá Tùng đang đẽo cho em một thanh kiếm gỗ thật sự, thơm mùi gỗ tuyết tùng, em mong từng ngày luôn!',
      'Em Linnea cứ đòi theo em đi tuần, mà em ấy dừng lại ngắm hoa hoài nên tụi em toàn về trễ.',
    ],
    teaLines: [
      'Trà mật ong của {ban} uống xong em thấy khỏe như hiệp sĩ luôn! Mấy lọ thuốc màu đỏ trên kệ trông như bình máu rồng vậy đó.',
      'Ông nội bảo người đi biển phương Bắc uống trà nóng trước khi ra khơi. Em cũng uống trà trước khi đi tuần nè!',
    ],
    tipLine: 'Em đi tuần thấy ngoài Đồng Cỏ Mây hay mọc bồ công anh với cỏ bốn lá lắm, còn sau Vườn Quả có mấy cây táo dễ trèo nữa đó {ban}!',
    farewells: [
      'Em phải về phụ mẹ dọn cơm đây ạ! Lát đi tuần ngang tiệm em lại ghé thăm {ban} nha!',
      'Tạm biệt {ban} nhé, em ra Quảng Trường chơi trốn tìm, lần này em nhất định thắng!',
    ],
  },
  linnea: {
    workLines: [
      'Sáng nay em phụ mẹ phơi thảo mộc ngoài sân, em xếp từng chùm hoa cúc thẳng hàng đẹp lắm đó {ban}!',
      'Em vừa ép thêm ba bông hoa chuông xanh vào sổ hoa của em, giờ sổ dày cộp rồi nè!',
    ],
    villageLines: [
      'Chiều qua chị Dạ Hương mang cả giỏ hoa thơm rực về làng, em đi theo hít hà mãi mà không muốn về.',
      'Chị Mộc Lan dạy em kết vòng hoa bằng cỏ bốn lá, em làm được hai cái rồi, một cái để dành tặng {ban}!',
    ],
    teaLines: [
      'Trà hoa cúc có vị mật ong ngọt dịu ngon quá {ban} ơi! Em thích nhất mấy lọ thuốc màu hồng tím lung linh trên kệ của {ban}.',
      '{Ban} ơi, sau này lớn lên em muốn học pha trà thơm thơm giống {ban}. {Ban} nhận em làm học trò nha!',
    ],
    tipLine: 'Bờ Suối Ngọc nhiều hoa chuông xanh lung linh lắm {ban}, còn trên Đồi Hoa buổi sáng sớm hoa thơm nhất đó!',
    farewells: [
      'Em về tưới mấy chậu hoa trước cửa đây ạ! Mai em mang hoa tươi qua cắm cho tiệm {ban} nha!',
      'Tạm biệt {ban}! Em đi tìm anh Leif đây, chắc anh ấy lại trèo cây ở đâu rồi.',
    ],
  },
  ba_may: {
    workLines: [
      'Sáng sớm bà tưới xong luống bạc hà với cúc vạn thọ sau vườn. Sương đêm nay đọng nhiều nên lá xanh mướt cả lên cháu ạ.',
      'Chân cẳng người già dạo này đi chậm hơn trước, nhưng ngày nào không ra vườn ngửi mùi đất ẩm là bà lại thấy nhớ.',
    ],
    villageLines: [
      'Làng Sương mấy hôm nay bình yên lắm. Từ ngày tiệm của cháu sáng đèn trở lại, bà con đau nhức hay cảm gió đều đỡ lo hẳn.',
      'Con bé Linh Lan vừa mang sang khoe bà mẫu giấy nhãn mới ép cánh hoa khô, nhìn tinh tế lắm.',
    ],
    teaLines: [
      'Cháu pha ấm trà hoa nhài vừa độ lắm, không bị chát mà hậu vị ngọt thanh. Người làm thuốc phải giữ cái tâm tĩnh tại như vậy mới chuẩn vị.',
      'Ngồi nhâm nhi chén trà nóng nhìn mấy lọ thủy tinh lấp lánh ánh nắng thế này, bà lại nhớ hồi trẻ cũng từng mê sưu tầm hoa khô.',
    ],
    tipLine: 'Cháu nhớ để ý Dự Báo Thảo Mộc, hoặc hỏi thăm con bé Dạ Hương và lão Thảo Nguyên khi cần hoa quý hay dược liệu hiếm từ núi xa nhé.',
    farewells: [
      'Bà về dọn nốt giỏ thảo mộc phơi ngoài hiên kẻo sương chiều xuống ẩm mất. Cháu cứ thong thả làm việc nhé!',
      'Trò chuyện với cháu thấy lòng vui hẳn. Bà thong thả đi bộ về vườn đây, mai rảnh bà lại sang.',
    ],
  },
  lyra: {
    workLines: [
      'Đêm qua trời quang nên chị đo được góc sao rất chuẩn. Mạch linh khí quanh Làng Sương tuần này dịch mạnh về phía Bờ Suối Ngọc và Đỉnh Tuyết.',
      'Chị vừa ghi xong chu kỳ nở hoa của các loài thảo mộc hiếm. Nếu cần tra giờ mọc chuẩn, em cứ xem La Bàn và Bản Đồ Tinh Tú nhé.',
    ],
    villageLines: [
      'Khách lữ hành từ kinh đô kể rằng thuốc thủ công của Làng Sương bắt đầu nổi tiếng dần rồi đấy.',
      'Thỉnh thoảng chị vẫn trao đổi cổ phương với ông Thảo Nguyên. Ông ấy ăn nói mộc mạc nhưng hiểu rất sâu về khoáng thạch cổ.',
    ],
    teaLines: [
      'Tách trà này có thoảng hương oải hương đúng không? Uống vào đầu óc minh mẫn hẳn sau mấy tiếng đọc tinh đồ.',
      'Không gian tiệm em có dòng khí rất dịu, khác hẳn sự ngột ngạt của các lò luyện kim trong học viện hoàng gia.',
    ],
    tipLine: 'Mỗi vùng đất có khung giờ sáng, chiều, tối với tỷ lệ mọc thảo mộc hiếm khác nhau. Em mang theo Chuông Gió Tinh Tú sẽ tăng đáng kể cơ hội gặp kỳ thảo!',
    farewells: [
      'Chị phải quay lại thư quán kiểm tra bản đồ sao trước lúc chuyển canh. Hẹn gặp em ở Quảng Trường nhé!',
      'Chúc những mẻ thuốc hôm nay của em đều đạt Thượng Phẩm. Chị đi đây, tạm biệt nhé!',
    ],
  },
  bram: {
    workLines: [
      'Vừa leo xuống từ vách đá Hang Rồng xong, dây thừng móc neo sờn mất một đoạn nên chiều nay anh phải bện lại sợi mới.',
      'Trong khe đá sâu gió hú nghe rợn người lắm, nhưng đổi lại thỉnh thoảng anh nhặt được vài mảnh hổ phách với tinh thể phát sáng tuyệt đẹp.',
    ],
    villageLines: [
      'Hôm qua anh thấy đàn hươu trắng lại kéo nhau ra bìa rừng gặm cỏ non, dấu hiệu mấy hôm tới trời sẽ rất êm đấy.',
      'Anh với Rowan hẹn cuối tuần cùng đi khảo sát lại đường mòn phía Tây xem có sạt lở gì không.',
    ],
    teaLines: [
      'Ở ngoài hang núi toàn uống nước suối lạnh, về đây được em mời cốc trà gừng mật ong đúng là sướng nhất trên đời!',
      'Mùi thảo mộc ấm trong tiệm giúp anh đỡ nhức đầu hẳn sau mấy ngày chui hang tìm khoáng thạch.',
    ],
    tipLine: 'Muốn kiếm tinh thể, rêu phát sáng hay hóa thạch hổ phách thì cứ nhằm Hang Tinh Thể và Đỉnh Tuyết. Nhớ mang theo thuốc Tầm Nhìn Đêm cho đỡ mỏi mắt nhé em.',
    farewells: [
      'Anh về kiểm tra lại móc neo với dây thừng cho chuyến đi ngày mai đây. Chào em nhé!',
      'Cảm ơn em ly trà ngon, anh ra Quảng Trường nhờ bác Gorm mài lại mũi dao găm một chút đã!',
    ],
  },
  aria: {
    workLines: [
      'Sáng nay chị ngồi trên chòi canh phía Đông quan sát cả thung lũng sương. Tán thông xanh rì, gió thổi mát rượi, không có bóng quái thú nào bén mảng lại gần.',
      'Dây cung gỗ sồi hơi ẩm sương nên chị vừa hong khô và đánh sáp lại xong.',
    ],
    villageLines: [
      'Phong Vũ vừa đi trinh sát đường mòn phía Bắc về, nghe nói hoa anh đào rừng trên sườn núi năm nay nở sớm hơn mọi năm.',
      'Dạ Hương hay nhờ chị để ý hộ xem mấy bụi hoa bỉ ngạn cuối thung lũng đã hé nụ chưa.',
    ],
    teaLines: [
      'Trà thanh mát quá! Uống một ngụm mà thấy mắt sáng, tay cũng bớt mỏi sau cả buổi căng dây cung.',
      'Ngồi nhìn những lọ thuốc xanh ngọc xếp ngay ngắn trên kệ của em, chị thấy bình yên lạ thường.',
    ],
    tipLine: 'Quanh Rừng Sương có rất nhiều hoa rừng, rễ cây và vỏ gỗ. Nếu cần lông chim hay dây leo hiếm thì em hỏi thêm Kael và Phong Vũ nhé.',
    farewells: [
      'Đến giờ chị quay lại chòi canh phía Đông rồi. Chúc em một ngày bình an!',
      'Hẹn gặp em ở bìa rừng hoặc ngoài Quảng Trường vào buổi chiều nhé!',
    ],
  },
  kael: {
    workLines: [
      'Sáng tinh mơ anh đã lội sương lên sườn thông đặt lưới thu lông chim rụng rồi. Mùa này chim rừng thay lông nên lông cánh mượt và đẹp lắm.',
      'Mấy tổ kén tằm vàng trên cành sồi cao phải trèo khéo lắm mới cắt được nguyên vẹn, không làm đứt sợi tơ.',
    ],
    villageLines: [
      'Linh Lan vừa nhờ anh giữ lại vài cuộn kén tằm vàng để may viền áo lễ hội cho dân làng đấy.',
      'Dạo này rừng yên ả, đàn hươu sinh sôi khỏe mạnh nên dân đi săn tụi anh cũng nhàn hơn trước.',
    ],
    teaLines: [
      'Cả ngày trong rừng quen uống nước suối, lâu lâu ghé tiệm em làm chén trà ấm thơm phức thế này thật sảng khoái!',
      'Thuốc của em lúc nào cũng có nét tự nhiên của lá thông và mật ong rừng, rất hợp gu dân đi săn.',
    ],
    tipLine: 'Lông chim rừng, lông chim xanh, kén tằm hay trứng chim đốm khó nhặt trực tiếp ngoài đất lắm. Em cứ ghé sạp của anh ở Quảng Trường chọn là có ngay!',
    farewells: [
      'Anh quay lại sắp xếp mấy món hàng trên sạp kẻo khách hỏi. Chào em nhé!',
      'Cần lông chim hay kén tằm gì cứ gọi anh một tiếng ở Quảng Trường. Hẹn gặp lại!',
    ],
  },
  moc_lan: {
    workLines: [
      'Đàn cừu nhà em hôm nay ngoan lắm, cứ đi theo ăn cỏ ven đồi rồi nằm phơi nắng đến trưa luôn. Em tranh thủ chải được hai bó len trắng tinh rồi nè!',
      'Trên đồi gió lộng dễ chịu lắm {ban}, mấy cây hạnh nhân và cam vườn cũng bắt đầu sai quả.',
    ],
    villageLines: [
      'Leif với Linnea sáng nào cũng chạy ra đầu ngõ đếm cừu với em, vui tai lắm {ban} ạ!',
      'Bác Hữu Điền bảo vụ nho tới sẽ chia cho em một ít để sấy khô thử cùng lát cam vườn.',
    ],
    teaLines: [
      'Trà thơm mùi cam khô và hoa cúc dịu quá {ban} ơi! Uống vào thấy ấm bụng mà đỡ mệt hẳn.',
      'Tiệm của {ban} trang trí nhìn cưng quá chừng, sau này em muốn xin vài mẹo sấy hoa khô treo trong phòng.',
    ],
    tipLine: 'Ngoài Đồng Cỏ Mây hay có thảo mộc ngọt và hoa đồng nội. Còn len cừu, trứng chim đốm, hạnh nhân với cam khô thì em luôn có sẵn ở sạp nhé {ban}!',
    farewells: [
      'Em phải về lùa đàn cừu vào chuồng trước khi chiều xuống kẻo trời trở lạnh. Tạm biệt {ban}!',
      'Hôm nào rảnh em lại mang cam sấy qua mời {ban} ăn cùng trà nhé!',
    ],
  },
  luc_dien: {
    workLines: [
      'Nắng mấy hôm nay đẹp quá trời, gừng thái lát với vỏ quế bác phơi ngoài sân chỉ một buổi là khô giòn thơm lừng cả xóm!',
      'Bác mới rang thêm một mẻ cà phê mộc và nhặt sạch hạt tiêu rừng để dành cho mấy bài thuốc tỉnh táo của cháu đấy.',
    ],
    villageLines: [
      'Lão Hữu Điền bên nông trại kế bên vừa khoe giàn hồ lô năm nay quả nào quả nấy tròn đều đẹp mắt.',
      'Chợ Làng Sương sáng nay đông người mua gia vị nấu canh ấm lắm, vì trời bắt đầu se lạnh về đêm.',
    ],
    teaLines: [
      'Trà của cháu pha dịu nhưng hậu vị đượm lắm! Thêm lát gừng hay nhúm quế vào nữa là đúng bài giải cảm mùa gió.',
      'Ngồi nghỉ trong tiệm một lát, nghe mùi thảo mộc dễ chịu hơn hẳn mùi đất phân ngoài đồng.',
    ],
    tipLine: 'Gia vị khô như quế, gừng, tiêu hạt, cà phê rang và hạt dẻ cười ở sạp nông sản của bác lúc nào cũng đầy ắp. Cháu cần phối vị ấm nồng thì cứ ghé bác!',
    farewells: [
      'Bác về trở mẻ gừng phơi ngoài sân kẻo nắng gắt quá lại cháy cạnh. Chào cháu nhé!',
      'Cháu cứ thong thả pha chế, thiếu gia vị gì cứ ra Quảng Trường gọi bác!',
    ],
  },
  lao_thao: {
    workLines: [
      'Xe hàng của lão vừa nhập thêm lô lọ thủy tinh thổi tay trong vắt và giấy nhãn mới, đặt vừa khít trên giá thuốc của tiệm cháu đấy.',
      'Đường đèo dạo này khô ráo nên chuyến hàng lưu huỳnh và vani đen từ vùng núi nóng về tới làng rất đúng hẹn.',
    ],
    villageLines: [
      'Lão đi qua nhiều thị trấn, nhưng dân Làng Sương vẫn hiền hòa và trọng chữ tín nhất. Thế nên năm nào lão cũng nán lại đây lâu nhất.',
      'Cô Lyra hôm qua mới qua xe hàng trao đổi với lão về tính chất khúc xạ của tinh thể nguyệt quang.',
    ],
    teaLines: [
      'Hừm, nước trà vừa chín tới, giữ được trọn tinh dầu thảo mộc! Cháu pha trà cũng có tâm nhãn của người luyện dược rồi đấy.',
      'Uống ngụm trà ấm, cổ họng lão đỡ khô hẳn sau cả buổi rao hàng ngoài Quảng Trường.',
    ],
    tipLine: 'Trước khi nấu thuốc nhớ kiểm tra kỹ số Lọ Thủy Tinh Rỗng và Giấy Dán Nhãn trong túi nhé cháu! Lão và con bé Linh Lan ở Quảng Trường lúc nào cũng có sẵn vật tư này.',
    farewells: [
      'Lão về sắp xếp lại thùng hàng trên xe kẻo khách tìm. Cháu giữ vững tay nghề nhé!',
      'Lão đi đây, có cổ phương nào hay hôm khác lão kể tiếp!',
    ],
  },
  lancel: {
    workLines: [
      'Sáng nay em chạy mười vòng quanh Quảng Trường rồi tập múa kiếm gỗ với Đội trưởng Garen. Mỏi rã rời hai cánh tay luôn nhưng vui lắm ạ!',
      'Áo giáp tập sự hơi nặng một chút, nhưng em đang ráng rèn thể lực để tháng sau theo kịp anh Rowan đi tuần rừng.',
    ],
    villageLines: [
      'Ngoài cổng Nam hôm nay có mấy bác tiều phu chở củi thông thơm phức ngang qua. Nhìn làng mình bình yên mà em thấy tự hào ghê.',
      'Leif với Linnea hay chạy lại cổ vũ lúc tụi em tập kiếm, ai cũng bật cười quên mệt.',
    ],
    teaLines: [
      'Oa, trà thơm mát quá {ban} ơi! Uống một hơi xong em thấy đỡ khát và tỉnh táo hẳn ra!',
      'Em rất thích ghé tiệm mỗi lúc nghỉ tập, ở đây lúc nào cũng có mùi ngọt dịu như bánh kẹo thảo mộc vậy.',
    ],
    tipLine: 'Mấy anh lính tuần tra bảo quanh Vách Đá với Vườn Quả hay có nhiều thảo mộc tươi. Còn muốn mua quặng thì {ban} cứ hỏi Đội trưởng Garen nhé!',
    farewells: [
      'Chết rồi, sắp tới giờ điểm danh của Đội trưởng Garen! Em chạy về cổng Nam đây, tạm biệt {ban} ạ!',
      'Em cảm ơn {ban} đã mời trà nhé! Hẹn gặp lại {ban} sau ca trực!',
    ],
  },
  garen: {
    workLines: [
      'Chú vừa cho anh em kiểm tra lại toàn bộ chướng ngại vật dọc mỏ đá phía Bắc. Khu vực an toàn, lại thu thêm được mấy kiện quặng sắt và than đá tốt.',
      'Làm vệ binh thì giữ nhịp kỷ luật hằng ngày là quan trọng nhất, dù hôm đó có biến cố hay trời yên biển lặng.',
    ],
    villageLines: [
      'Bà con Làng Sương dạo này buôn bán thuận lợi, ban đêm có đèn lồng treo dọc ngõ nên tuần tra cũng nhàn hơn nhiều.',
      'Thằng nhóc Lancel tiến bộ rõ rệt từng ngày, chỉ cần tập thêm sức bền là sớm thành kỵ sĩ chính thức.',
    ],
    teaLines: [
      'Trà đậm vừa phải, uống xong thấy ấm ngực và tỉnh táo hẳn. Đúng thứ lính tuần tra cần sau ca gác sáng.',
      'Trong tiệm sạch sẽ ngăn nắp, mấy dãy lọ thuốc thẳng hàng rất có phong thái quy củ. Chú thích đấy.',
    ],
    tipLine: 'Kho khoáng thạch của đội tuần tra ở Quảng Trường lúc nào cũng sẵn quặng sắt, than đá đen và pyrite vàng để cháu chế thuốc cường hóa.',
    farewells: [
      'Chú quay lại doanh trại kiểm tra lịch trực đêm nay. Chúc cháu một ngày làm việc thuận lợi!',
      'Có việc gì cần vệ binh hỗ trợ quanh làng cứ báo chú một tiếng. Chú đi đây!',
    ],
  },
  linh_lan: {
    workLines: [
      'Sáng giờ chị ép xong hai xấp giấy nhãn mới từ vỏ cây dâu, nhuộm thêm vài cuộn chỉ tơ màu oải hương nữa. Nhìn dưới nắng ưng mắt lắm!',
      'Đơn hàng khăn choàng mùa thu của bà con gần xong hết rồi, chỉ còn viền thêm ít hoa thêu tay nữa thôi.',
    ],
    villageLines: [
      'Hôm qua Dạ Hương ghé xưởng tặng chị bó hoa khô đẹp ơi là đẹp để ép lên giấy làm nhãn thuốc cho tiệm em đấy.',
      'Bác Bá Tùng vừa đóng giúp chị cái khung cửi nhỏ mới, chắc chắn lắm, quay sợi êm ru.',
    ],
    teaLines: [
      'Tách trà hoa nhẹ nhàng thế này hợp với buổi chiều ngồi khâu vá lắm! Uống vào mắt cũng đỡ mỏi hẳn.',
      'Tiệm của em bày trí tinh tế thật đấy, từng chiếc rèm với lọ hoa đều hài hòa với màu gỗ.',
    ],
    tipLine: 'Nếu em sắp hết Giấy Làm Nhãn Dán để đóng lọ thuốc thì ghé xưởng của chị ở Quảng Trường nhé, giá xưởng rẻ hơn chỗ thương nhân nhiều đấy!',
    farewells: [
      'Chị phải về xưởng canh nồi nhuộm vải kẻo phai màu mất. Lúc nào rảnh chị lại sang uống trà nhé!',
      'Tạm biệt em nha, nhớ giữ gìn đôi tay khi pha thuốc đấy!',
    ],
  },
  ba_tung: {
    workLines: [
      'Sáng nay bác bào xong bốn tấm ván gỗ sồi để đóng thêm kệ tường hai tầng. Mùi mùn cưa gỗ sồi thơm ngát cả xưởng luôn cháu ạ.',
      'Tay bác tuy có vết chai nhưng cầm đục vẫn chuẩn từng ly. Đóng đồ cho tiệm thuốc thì phải chắc chắn và phẳng phiu nhất.',
    ],
    villageLines: [
      'Gần đây mấy đứa trẻ trong làng cũng thích sắm thêm đèn lồng gỗ và chậu cây treo cho nhà cửa ấm cúng.',
      'Lão Thảo Nguyên mới đặt bác đóng lại một chiếc rương gỗ khóa đồng để đựng thảo mộc quý trên xe hàng.',
    ],
    teaLines: [
      'Chà, ngụm trà thảo mộc ấm cổ thật! Làm mộc hít bụi gỗ nhiều, có chén trà thanh cổ thế này quý lắm.',
      'Nhìn cháu chăm chút sắp xếp từng chiếc bàn, cái kệ trong tiệm mà bác cũng thấy vui lây cho nghề thợ mộc.',
    ],
    tipLine: 'Muốn tiệm rộng rãi đẹp hơn với tủ kính, kệ gỗ hay chuông gió thì cứ ghé Tiệm Mộc của bác ở Quảng Trường. Bác còn có cả nhựa cây và rễ cổ thụ nữa.',
    farewells: [
      'Bác về xưởng sơn nốt lớp dầu bóng lên chiếc ghế gỗ đang làm dở đây. Cháu buôn bán phát đạt nhé!',
      'Thôi bác xin phép về trước, khi nào muốn đóng nội thất mới cứ gọi bác!',
    ],
  },
  da_huong: {
    workLines: [
      'Sáng sớm tinh mơ chị đã leo lên triền đồi sương để kịp hái những đóa hoa còn ngậm giọt sương đêm. Hoa hái đúng giờ mới giữ được mùi thơm lâu nhất!',
      'Chị vừa phơi thêm một khay cánh hồng đỏ và hoa oải hương trong bóng râm để làm hương liệu.',
    ],
    villageLines: [
      'Aria bảo phía thung lũng khuất nắng năm nay hoa bỉ ngạn mọc thành thảm đỏ rực luôn, nhìn từ xa đẹp như tranh vẽ.',
      'Mộc Lan hay sang đổi mật ong với cam sấy lấy vài bó cúc họa mi về cắm trong phòng.',
    ],
    teaLines: [
      'Oa, hương trà hoa thanh tao quá! Em chọn đúng cánh hoa sấy chuẩn độ nên không bị hăng chút nào.',
      'Ngồi trong tiệm thơm nức mùi hoa cỏ thế này, chị cảm giác như đang giữa vườn bách thảo vậy!',
    ],
    tipLine: 'Hoa dễ tìm như cúc, oải hương có nhiều ở Đồng Cỏ và Rừng Sương. Còn hoa hiếm theo giờ như Hắc Mẫu Đơn hay Liên Hoa Phỉ Thúy thì em cứ ghé giỏ hoa của chị nhé!',
    farewells: [
      'Chị phải đi tưới nước giữ ẩm cho mấy giỏ hoa kẻo héo cánh mất. Tạm biệt em!',
      'Hôm khác chị mang thêm mẫu hoa mới qua cho tiệm em xem thử nha!',
    ],
  },
  huu_dien: {
    workLines: [
      'Sáng giờ bác cùng mấy bác tá điền thu hoạch xong hai sọt nho ánh dương vàng ươm và hái đầy rổ đậu xanh mẩy hạt.',
      'Giàn hồ lô năm nay nắng đều nên vỏ khô tự nhiên vàng óng rất đẹp, gõ kêu cốc cốc chắc nịch luôn.',
    ],
    villageLines: [
      'Lão Lục Điền bên cạnh lại vừa chia cho bác ít gừng giống tốt để trồng thêm bên bờ rào cho thơm đất.',
      'Chiều nay ở Quảng Trường chắc đông khách lắm vì nhiều thương nhân ghé mua nông sản tươi.',
    ],
    teaLines: [
      'Uống cốc trà mát của cháu giữa trưa nắng đúng là tỉnh cả người! Đậm đà mà lại nhẹ bụng.',
      'Bà con nông dân tụi bác làm đồng vất vả, có cái tiệm thuốc gần nhà thế này thấy yên tâm hẳn.',
    ],
    tipLine: 'Vườn Quả và Đồng Cỏ hay có quả mọng, mật ngọt. Còn nho ánh dương, hồ lô khô với đậu rừng xanh thì sạp bác lúc nào cũng đầy ắp!',
    farewells: [
      'Bác phải về chuyển mấy sọt nho lên xe kéo ra chợ kẻo trễ buổi chiều. Chào cháu nhé!',
      'Cháu cứ lo pha chế thuốc hay, nông sản tươi ngon cứ để bác lo!',
    ],
  },
  phong_vu: {
    workLines: [
      'Anh vừa đi trinh sát một vòng sâu trong Đầm Lầy Sương và Bờ Suối về. Đường mòn hơi trơn nhưng phát hiện thêm mấy bụi việt quất dại sai trĩu quả.',
      'Anh có mang về ít dây gai rừng sâu và dây leo lam quang còn tươi rói trong túi da.',
    ],
    villageLines: [
      'Aria vừa đưa anh tấm bản đồ đánh dấu những lối mòn mới tránh vùng sương độc cho các mạo hiểm giả trẻ.',
      'Đêm qua nghe tiếng cú mèo gù phía rìa rừng Bắc khá nhiều, chắc khu đó đang nhiều nguyên liệu đêm.',
    ],
    teaLines: [
      'Cảm ơn em ly trà ấm nhé. Đi rừng cả ngày, uống một ngụm nước thảo mộc thế này thấy tỉnh táo hơn hẳn.',
      'Mùi hương trong tiệm em rất tự nhiên, giống hệt mùi nhựa thông và lá xanh sau cơn mưa rừng.',
    ],
    tipLine: 'Ở Đầm Lầy Sương, Hang Quặng, Hang Tinh Thể và Đỉnh Tuyết giấu rất nhiều nguyên liệu bậc cao. Em nhớ xem Bản Đồ 9 Vùng Đất, cần dây leo quý thì ghé túi trinh sát của anh nhé.',
    farewells: [
      'Anh quay lại chốt trinh sát xem bản đồ đường mòn chiều nay đây. Chào em nhé!',
      'Có tin gì lạ trong rừng sâu anh sẽ ghé báo em ngay. Tạm biệt!',
    ],
  },
  tuyet_lan: {
    workLines: [
      'Chị mới hoàn thành chuyến khảo sát dãy núi tuyết phía Bắc trở về. Tuyết năm nay rơi muộn nên vách băng lộ ra nhiều nhũ băng và liên hoa tinh khiết lắm.',
      'Thanh kiếm bạc của chị vừa được bác Gorm tra dầu chống gỉ xong xuôi, sáng loáng như mới.',
    ],
    villageLines: [
      'Đi khắp nhiều thị trấn lớn nhỏ, chị vẫn thấy nhịp sống ở Làng Sương dễ chịu và ấm áp tình người nhất.',
      'Lyra hôm qua có hỏi chị về khí hậu trên Đỉnh Tuyết để bổ sung vào sách chiêm tinh của cô ấy.',
    ],
    teaLines: [
      'Hương trà dịu và thanh khiết lắm, khác hẳn thứ trà đặc chát ở các quán trọ vùng biên ải lạnh giá.',
      'Bước vào tiệm em giống như tìm được một góc bình yên giữa những chuyến viễn chinh dài ngày.',
    ],
    tipLine: 'Những vùng khắc nghiệt như Đỉnh Tuyết hay Hang Tinh Thể ẩn chứa rất nhiều khoáng thạch và hoa băng quý. Khi cần kỳ thảo viễn chinh, em cứ tìm chị ở Quảng Trường.',
    farewells: [
      'Chị về quán trọ thu dọn hành lý cho chặng đường kế tiếp đây. Chúc tiệm em ngày càng hưng thịnh!',
      'Nói chuyện với em lúc nào cũng thấy ấm lòng. Chị đi chuẩn bị hành trang đây, hẹn dịp chị từ phương Bắc về lại ghé nhé!',
    ],
  },
  thao_chi: {
    workLines: [
      'Sáng nay chị đã phân loại lại toàn bộ bảng ủy thác theo độ khó để mạo hiểm giả chọn đội hình phù hợp trước khi lên đường.',
      'Mực đỏ dùng đóng dấu xác nhận ủy thác vừa hết nên chị phải mượn tạm cô Linh Lan chút bột cánh hoa ép tạo sắc son cho triện Hội.',
    ],
    villageLines: [
      'Từ ngày Hội Mạo Hiểm Giả mở lại quầy tiếp nhận, khách vãng lai qua Làng Sương ghé tiệm thuốc của {ban} hỏi mua thuốc đi đường cũng tăng hẳn lên!',
      'Chú Thiết Hùng vừa nhận chỉ dẫn đường núi cho hai cậu lính trẻ ở cổng làng, nghe đâu chú ấy rèn kỷ luật nghiêm chẳng kém Đội trưởng Garen.',
    ],
    teaLines: [
      'Ôi chà, ngụm trà hoa cúc ấm dịu đúng lúc đang mỏi mắt đọc sổ sách quá {ban} ơi! Vị ngọt thanh rất dễ chịu.',
      'Chị ước gì quầy lễ tân cũng đặt được một ấm trà thảo mộc thơm như thế này để mời anh em mạo hiểm giả mỗi khi ký nhận nhiệm vụ.',
    ],
    tipLine: 'Khi treo ủy thác ở Hội, {ban} nhớ xem kỹ cấp độ khó và số mạo hiểm giả được đề xuất: việc khó mà đủ người chia vai trò cùng đi thì khả năng thu hồi thành công sẽ cao hơn nhiều!',
    farewells: [
      'Chị quay lại bàn sổ trực quầy lễ tân kẻo có mạo hiểm giả vào nhận ủy thác mới. Lúc nào rảnh ghé Hội nhé {ban}!',
      'Cảm ơn {ban} nhiều lắm! Có tin mới về tờ ủy thác nào chị sẽ ghi ngay vào sổ để {ban} tiện hỏi thăm.',
    ],
  },
  nguyet_linh: {
    workLines: [
      'Sáng nay chị ngồi trên cành sồi cao lắng nghe gió từ Rừng Sương. Không có bước chân thú dữ lạ gần lối hái thuốc đâu.',
      'Chị vừa vót thêm một ống tên gỗ bạch dương nhẹ tay, mũi tên cân bằng hẳn khi bắn ngược gió.',
    ],
    villageLines: [
      'Cô bé Linnea hôm qua mang tặng chị một chiếc vòng cỏ bốn lá tự đan, khéo tay đáng yêu lắm.',
      'Chị hay trao đổi đường mòn rừng sâu với Phong Vũ — hai chị em đều thích những khoảng rừng tĩnh lặng lúc sương tan.',
    ],
    teaLines: [
      'Trà của {ban} thanh khiết như giọt sương đầu lá ở Rừng Bạc quê chị vậy. Uống vào thấy tai mắt nhẹ bẫng.',
      'Hương bạc hà và hoa cỏ tự nhiên trong tiệm khiến người xa quê như chị cảm thấy rất yên lòng.',
    ],
    tipLine: 'Vùng Rừng Sương và Suối Ngọc mọc rất nhiều thảo mộc xanh buổi sáng; nếu cần vượt màn sương độc, {ban} nhớ chuẩn bị thuốc giải độc trước khi lập tổ đội nhé.',
    farewells: [
      'Chị quay về sảnh Hội lau lại cung tên chờ ủy thác mới. Hẹn gặp lại {ban}!',
      'Chúc {ban} thu thập được thật nhiều kỳ thảo tươi tốt. Chị đi tuần rìa rừng đây!',
    ],
  },
  thiet_hung: {
    workLines: [
      'Sáng giờ chú thử khiêng mấy kiện quặng giúp bác Gorm rồi lại về Hội lau rìu mài khiên cho sáng bóng.',
      'Mấy chốt khóa dây da trên giáp vai hơi lỏng, chú vừa tự đóng lại hai chiếc đinh tán đồng mới toanh.',
    ],
    villageLines: [
      'Thằng nhóc Lancel sáng nào cũng chạy qua cửa Hội nhìn cây rìu của chú trầm trồ. Chú hẹn cuối tuần chỉ cho nó mấy thế đỡ khiên căn bản.',
      'Ngoài quán trọ bữa nay nấu món hầm thơm phức, làm mấy lão già tụi chú ngồi tán gẫu quên cả giờ.',
    ],
    teaLines: [
      'Khà khà, uống ngụm trà đậm ấm của cháu xong chú thấy vai lưng đỡ mỏi hẳn sau cả buổi vác khiên!',
      'Tiệm cháu nấu nước mát mà giữ được vị ấm của rễ cây, hợp với dân đánh đấm đường dài tụi chú lắm.',
    ],
    tipLine: 'Trong Hang Quặng Cổ và Hang Tinh Thể đá cứng lại lắm bọ giáp, cháu đi hái khoáng thì nhớ để ý lối vòng, còn treo ủy thác khó thì cứ gọi đủ 2-3 người tụi chú gánh cho!',
    farewells: [
      'Thôi chú quay lại sảnh Hội kiểm tra bảng ủy thác của cô Thảo Chi đây. Chào cháu nhé!',
      'Chú về ngồi bên bếp lửa Hội Mạo Hiểm đây, khi nào có kèo khó cứ hú chú một tiếng!',
    ],
  },
  to_tam: {
    workLines: [
      'Sáng nay chị chạy một vòng kiểm tra các lối tắt quanh Đầm Lầy Sương. Dây gai mọc hơi rậm nhưng đường mòn vẫn thông thoáng.',
      'Chị vừa bôi một lớp dầu chống ẩm lên bao da của cặp song kiếm để rút ra luôn mượt tay.',
    ],
    villageLines: [
      'Linh Lan vừa sửa giúp chị đường viền chiếc khăn choàng xanh lam, đường kim mũi chỉ khéo không chê vào đâu được.',
      'Trong Hội dạo này đông vui hẳn nhờ Thảo Chi sắp xếp lịch trực, ai cũng biết giờ nào có ủy thác mới.',
    ],
    teaLines: [
      'Trà thơm dịu mà tỉnh táo thật! Đi đêm về sáng mà có một tách thế này là hết ý.',
      'Chị thích nhất mấy bình thuốc nhỏ gọn có thể giắt vào thắt lưng — vừa tiện mở nhanh lúc cần vừa đẹp mắt nữa.',
    ],
    tipLine: 'Đầm Lầy Sương Đêm hay có dây leo lạ và nấm huỳnh quang vào chiều tối. Nếu gặp quái cản đường mà chỉ có một mình, cứ khéo léo đi đường vòng về báo Hội là an toàn nhất!',
    farewells: [
      'Chị đi kiểm tra lại túi dụng cụ trinh sát ở sảnh Hội đây. Tạm biệt {ban} nhé!',
      'Hẹn gặp {ban} ở Hội Mạo Hiểm Giả khi có chuyến thám hiểm mới nha!',
    ],
  },
  minh_khoi: {
    workLines: [
      'Sáng nay viên hổ phách trên quyền trượng của anh bỗng phát sáng nhè nhẹ hướng về phía Hang Tinh Thể — chắc mạch ma lực đang dâng cao đấy!',
      'Anh vừa chép lại hai cuộn sơ đồ dòng khí trọng lực sau cuộc trò chuyện với chị Lyra ngoài Quảng Trường.',
    ],
    villageLines: [
      'Mấy em nhỏ như Leif với Linnea thích xem anh làm tia lửa nhỏ xíu trên đầu trượng lắm, cứ vỗ tay suốt thôi.',
      'Bác Bá Tùng đang nhận tiện giúp anh một đế gỗ nhỏ để đặt cuộn giấy phép thuật cho khỏi lăn trên bàn ở Hội.',
    ],
    teaLines: [
      'Cảm ơn {ban} tách trà ấm! Uống một ngụm mà đầu óc đang rối vì mấy ký tự rune cổ bỗng thông suốt hẳn ra.',
      'Khí hương trong tiệm thuốc của {ban} rất hợp để dưỡng thần. Anh chỉ muốn ngồi góc phòng đọc sách suốt buổi chiều luôn ấy.',
    ],
    tipLine: 'Những nơi có dị thường như Đỉnh Tuyết hay Khe Nứt Tinh Tú cần cả thuốc giữ tỉnh táo lẫn đội hình có người che chắn và người đọc trận pháp đấy!',
    farewells: [
      'Anh về sảnh Hội cất lại cuộn ghi chép và kiểm tra bảng ủy thác đây. Chào {ban} nhé!',
      'Chúc {ban} pha được thật nhiều lọ thuốc Thượng Phẩm! Có việc cần đến phép thuật cứ ghé Hội gọi anh!',
    ],
  },
  ayinviel: {
    workLines: [
      'Đêm qua {ta} ngồi trên mỏm đá nhìn dòng tinh tú dịch chuyển phía trên thung lũng. Màn sương quanh đây dày đặc đến lạ — cứ như có ai cố tình giấu nơi này vậy.',
      'Viên tinh thể trong chiếc đèn lồng nhỏ của {ta} vừa đổi sang ánh tím nhạt gần Hang Tinh Thể. Chắc sắp có một mạch ma lực nhỏ trỗi dậy.',
    ],
    villageLines: [
      'Dân làng ở đây ít hỏi han chuyện quá khứ người lạ, điều đó khiến {ta} thấy dễ thở hơn mấy thành phố ồn ào nhiều.',
      'Cô Lyra ngoài Quảng Trường có cặp mắt nhìn sao khá sắc sảo… dù {ta} vẫn giữ khoảng cách để khỏi gây phiền phức cho cô ấy.',
    ],
    teaLines: [
      '…Ấm bất ngờ đấy. {Ban} bỏ thêm chút bạc hà và hoa đêm đúng không? Uống vào đầu óc dịu hẳn tiếng ồn của luồng ma lực.',
      'Hiếm có ai mời {ta} một tách trà nóng mà không nhìn cặp sừng trên đầu với ánh mắt dè chừng. Cảm ơn {ban}.',
    ],
    tipLine: 'Trong Hang Tinh Thể và Đầm Lầy Sương vào buổi tối hay lộ ra bột tinh vân và thảo mộc ánh trăng. Nhưng đừng đi quá sâu khi đèn lồng sắp tắt.',
    farewells: [
      'Màn sương sắp chuyển canh rồi, {ta} không nên nán lại một chỗ quá lâu. Bảo trọng nhé, {ban}.',
      'Khi nào sương đêm gọi tên, biết đâu chúng ta lại tình cờ gặp lại. Tạm biệt.',
    ],
  },
  illiasviel: {
    workLines: [
      '{Ta} vừa tra lại lớp dầu chống gỉ cho bao kiếm và chỉnh dây đeo giáp vai trước khi tiếp tục hành trình qua rặng núi.',
      'Ngựa của {ta} vừa được buộc nghỉ dưới bóng thông ngoài bìa làng; không khí ở đây yên bình đến mức suýt khiến người ta quên mất tiếng chiến trường.',
    ],
    villageLines: [
      'Đội trưởng Garen và chú Thiết Hùng trong Hội đều là những chiến binh dày dạn. Nhìn họ giữ nếp sinh hoạt ở đây làm {ta} thấy yên tâm.',
      'Cô bé Linnea lúc nãy còn chạy tới buộc một cành hoa nhỏ vào yên ngựa của {ta}… thật là một đứa trẻ can đảm và hiền lành.',
    ],
    teaLines: [
      'Cảm ơn {ban}. Sau những ngày dài chỉ uống nước tuyết tan bên lửa trại, một chén trà thảo mộc ấm thế này thật sự quý giá.',
      'Tiệm thuốc của {ban} có sự tĩnh lặng rất lạ — ngồi ở đây một lát giống như được đặt thanh kiếm xuống khỏi vai vậy.',
    ],
    tipLine: 'Trên Đỉnh Tuyết Sương và trong Hang Quặng Cổ nhiều gió lạnh và đá nhọn, nhưng cũng là nơi sinh trưởng những dược liệu hồi phục mạnh nhất.',
    farewells: [
      '{Ta} phải tiếp tục lên đường trước khi dấu vết trên đèo bị tuyết xóa mất. Chúc tiệm thuốc của {ban} luôn bình yên.',
      'Cảm ơn chén trà ấm và lòng tốt của {ban}. Hữu duyên thiên lý sẽ còn gặp lại.',
    ],
  },
  ba_loc: {
    workLines: [
      'Sáng giờ bác mới khui thêm hai bao tải hạt điều rang và bó ớt đỏ khô chở từ cao nguyên nắng gió về, mùi thơm dậy cả một góc Quảng Trường!',
      'Bánh xe gỗ bên phải hơi kêu cọt kẹt sau chặng đèo đá hôm qua, lát bác nhờ bác Bá Tùng tra thêm chút nhựa thông cho trơn tru.',
    ],
    villageLines: [
      'Làng Sương nhìn nhỏ nhắn thế thôi chứ đồ thủ công với thuốc chữa bệnh ở đây chất lượng lắm! Đoàn khách buôn nào ngang qua cũng hỏi thăm.',
      'Bác mới chia cho bác Lục Điền ít hạt mắc-ca giống mới xem có trồng hợp khí hậu vườn nắng bên này không.',
    ],
    teaLines: [
      'Khà khà, trà cháu pha có vị hậu ngọt êm ru! Thêm một nhúm đinh hương hay gừng khô nữa là uống suốt cả chặng đường gió rét chẳng ngán!',
      'Đi khắp nơi uống đủ thứ trà gia vị đậm đặc, về đây uống tách trà thanh tao của cháu mới thấy lòng nhẹ tênh!',
    ],
    tipLine: 'Ớt đỏ, đinh hương, nhục đậu khấu, vani đen hay các loại hạt béo phương Nam thì rừng quanh đây không mọc đâu, cháu cứ ghé xe hàng của bác ở Quảng Trường mà lựa!',
    farewells: [
      'Thôi bác quay lại trông xe hàng kẻo bà con ra Quảng Trường hỏi mua gia vị! Lúc nào thiếu đồ lạ cứ ới bác nhé!',
      'Bác đi kiểm lại sổ hàng chuyến kế tiếp đây. Cháu buôn may bán đắt nha haha!',
    ],
  },
  brorin: {
    workLines: [
      'Sáng nay chú vừa đánh dấu thêm ba ngách thông hơi mới trong Hang Quặng Cổ vào tấm bản đồ da dê, tránh chỗ đá bở cho đám trẻ trong Hội đỡ sập hầm.',
      'Cái đèn lồng đồng này theo chú xuống tận tầng đá sâu nhất quê nhà, đổ thêm ít dầu thông là soi rõ từng thớ thạch anh luôn!',
    ],
    villageLines: [
      'Thằng nhóc Lancel hồi sáng đòi cầm thử chiếc cuốc chim của chú, mới nhấc lên đã xuýt xoa nặng quá trời haha!',
      'Bác Gorm rèn thép chuẩn mực lắm, vừa hàn lại cho chú móc treo đèn bên hông ba lô chắc nịch.',
    ],
    teaLines: [
      'Khà! Ngụm trà nóng trôi xuống bụng làm tan hết cái lạnh ẩm trong xương khớp sau mấy tiếng chui hang đá!',
      'Chú ít khi khen đồ uống ngọt, nhưng trà thảo mộc nhà cháu có mùi đất rừng rất thật, uống vào tỉnh táo mà không gắt!',
    ],
    tipLine: 'Khoáng thạch, quặng sắt, hổ phách với hóa thạch cổ toàn giấu mình ở tầng đá sâu trong Hang Quặng và Hang Tinh Thể. Nhớ mang đèn sáng và thuốc ấm người trước khi xuống!',
    farewells: [
      'Thôi chú vác ba lô về sảnh Hội xem bảng ủy thác với cô Thảo Chi đây. Cháu giữ lửa vạc cho đều nhé!',
      'Khi nào có chuyến khảo sát hang đá nào hóc búa, cứ gọi chú một tiếng là xong ngay!',
    ],
  },
};

export function getNpcAllStories(npc: NpcDef): NpcStoryLine[][] {
  return npc.stories;
}

function pickBySeed<T>(arr: T[], seed: number): T {
  return arr[((seed % arr.length) + arr.length) % arr.length];
}

export function getContextualTimeRemark(
  npc: NpcDef,
  timePhase: TimePhase,
  scene: SceneId,
  day: number,
  playerGender: PlayerGender,
  bond?: BondInfo,
): string {
  const stage = stageOf(npc, bond);
  if (stage !== 'known') {
    const set = BOND_GREETINGS[npc.id];
    // A stranger only greets; once close the NPC also shares a bit of their day (bond stories included).
    if (stage === 'far') return formatNpcDialogue(set.far, playerGender, npc.id);
    const greet = stage === 'romance' && set.romance ? set.romance : set.close;
    const pool = [...(NPC_TALK_PROFILES[npc.id]?.workLines || []), ...BOND_WORK_LINES[npc.id]];
    return formatNpcDialogue(`${greet} ${pickBySeed(pool, day)}`, playerGender, npc.id);
  }
  const phaseNote =
    timePhase === 'MORNING'
      ? 'Sáng sớm không khí trong lành thật, trời còn vương chút sương mát.'
      : timePhase === 'AFTERNOON'
        ? 'Buổi trưa chiều nắng dịu trải nhẹ qua mái ngói trong làng rất dễ chịu.'
        : timePhase === 'DUSK'
          ? 'Hoàng hôn buông xuống khiến mái ngói trong làng nhuộm vàng dịu mắt hẳn.'
          : 'Đêm xuống yên tĩnh hẳn đi, ánh đèn từ tiệm thuốc trông ấm áp lắm.';
  const sceneNote =
    scene === 'plaza'
      ? 'Ngoài Quảng Trường hôm nay mọi người qua lại rôm rả ghê.'
      : scene === 'guild'
        ? 'Trong sảnh Hội Mạo Hiểm Giả lúc nào cũng ấm áp tiếng củi nổ và mùi giấy ủy thác mới.'
        : 'Bước vào tiệm lúc nào cũng nghe thoang thoảng mùi thảo mộc dễ chịu.';

  const profile = NPC_TALK_PROFILES[npc.id];
  const extraWork = profile ? pickBySeed(profile.workLines, day) : '';
  const combined = extraWork
    ? `${npc.greeting} ${extraWork}`
    : `${npc.greeting} ${phaseNote} ${sceneNote}`;
  return formatNpcDialogue(combined, playerGender, npc.id);
}

export function getScriptedTopicReply(
  npc: NpcDef,
  topic: ConversationTopic,
  opts: {
    day: number;
    playerGender: PlayerGender;
    hasVendorShop: boolean;
    scene: SceneId;
    variantOffset?: number;
    bond?: BondInfo;
  },
): string {
  const profile = NPC_TALK_PROFILES[npc.id];
  const seed = opts.day + opts.scene.length + topic.length + (opts.variantOffset || 0);
  const stage = stageOf(npc, opts.bond);
  const tone = getBondTone(npc.id);
  const isClose = stage === 'close' || stage === 'romance';
  const closer = () => pickBySeed(TALK_CLOSERS[tone][stage === 'romance' ? 'romance' : 'close'], seed);

  let raw = '';
  if (topic === 'smalltalk_work') {
    const bondLines = isClose ? BOND_WORK_LINES[npc.id] : [];
    const pool = [...(profile?.workLines || []), ...bondLines];
    const line =
      pool.length > 0
        ? pickBySeed(pool, seed)
        : `Dạo này công việc của {ta} ở Làng Sương cũng bận rộn nhưng vui lắm. Mỗi ngày được gặp bà con thân quen qua lại là thấy có thêm động lực rồi.`;
    if (stage === 'far') {
      // Open hearts chat anyway; ordinary folk let one sentence slip then change the subject;
      // guarded folk keep to small talk and say nothing about themselves.
      raw =
        tone === 'warm'
          ? `${pickBySeed(TALK_OPENER_FAR, seed)} ${line}`
          : tone === 'neutral'
            ? `${firstSentence(line)} ${pickBySeed(TALK_DEFLECT_FAR, seed)}`
            : pickBySeed(TALK_SOCIAL_FAR, seed);
    } else {
      // Only a story they keep for friends gets the "I don't tell many people" line.
      raw = bondLines.includes(line) ? `${line} ${closer()}` : line;
    }
  } else if (topic === 'smalltalk_village') {
    raw =
      profile?.villageLines && profile.villageLines.length > 0
        ? pickBySeed(profile.villageLines, seed)
        : `Nghe mọi người ngoài Quảng Trường kể hôm nay có nhiều mẻ thảo mộc tươi mọc ở quanh Suối Ngọc và Rừng Sương lắm đấy!`;
    if (stage === 'far' && tone === 'reserved') raw = firstSentence(raw);
  } else if (topic === 'smalltalk_tea') {
    const favName =
      npc.favoritePotions.length > 0 && POTIONS[npc.favoritePotions[0]]
        ? POTIONS[npc.favoritePotions[0]].name
        : 'trà thảo mộc';
    if (stage === 'far' && tone !== 'warm') {
      raw = pickBySeed(TEA_FAR[tone], seed);
    } else {
      raw =
        profile?.teaLines && profile.teaLines.length > 0
          ? `${pickBySeed(profile.teaLines, seed)} À, {ta} thích nhất là ${favName} đấy!`
          : `Tách trà ấm này thơm quá! {Ta} đặc biệt thích hương vị dịu của ${favName}, uống vào là thấy thư thái cả buổi.`;
    }
  } else if (topic === 'smalltalk_lore') {
    const stories = getNpcAllStories(npc);
    const chosen = pickBySeed(stories, seed);
    raw = chosen
      .filter((line) => !line.speaker.startsWith('Bạn'))
      .map((line) => line.text)
      .join(' ');
  } else if (topic === 'ask_tip') {
    raw =
      profile?.tipLine ||
      (opts.hasVendorShop
        ? `Nếu tiệm thiếu nguyên liệu đặc biệt, {ban} cứ ra Quảng Trường Làng ghé sạp của {ta} nhé! Còn thảo mộc thường thì Rừng Sương và Suối Ngọc mọc nhiều lắm.`
        : `Quanh Rừng Sương nhiều hoa rừng, rễ cây và quả mọng; Suối Ngọc thì nhiều hoa thủy sinh và khoáng thạch; còn vùng Hang Đá hay Đỉnh Tuyết giấu nhiều nguyên liệu hiếm lắm.`);
  } else {
    const farewellPool = profile?.farewells?.length ? profile.farewells : DEFAULT_FAREWELLS;
    if (stage === 'far') raw = pickBySeed(FAREWELL_FAR[tone], seed);
    else if (stage === 'romance' && ROMANCE_FAREWELLS[npc.id]) raw = ROMANCE_FAREWELLS[npc.id]!;
    else if (isClose) raw = `${pickBySeed(farewellPool, seed)} ${pickBySeed(FAREWELL_CLOSE_TAIL[tone], seed)}`;
    else raw = pickBySeed(farewellPool, seed);
  }

  return formatNpcDialogue(raw, opts.playerGender, npc.id);
}
