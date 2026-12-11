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
  'Trò chuyện với cô chủ tiệm nãy giờ thấy nhẹ cả người! Thôi tôi xin phép về làm nốt việc kẻo muộn, hẹn mai lại ghé nhé.',
  'Ngửi mùi thảo mộc trong tiệm dễ chịu quá mà ngồi hoài lại quên giờ mất. Tôi về trước đây, chúc tiệm luôn đông khách!',
  'Hôm khác rảnh tôi lại ghé uống trà tán gẫu tiếp nhé! Chúc cô chủ tiệm một ngày thật vui vẻ.',
];

const NPC_TALK_PROFILES: Partial<Record<NpcId, NpcSmallTalkProfile>> = {
  rowan: {
    workLines: [
      'Sáng nay tôi đi tuần dọc cổng Bắc, thấy sương tan sớm hơn mọi ngày nên lũ sói xám cũng lặn mất tăm. Đường sá yên ả lắm, chỉ có gió thông thổi rì rào thôi.',
      'Giày da vừa sửa lại hôm qua nên hôm nay đi tuần nhẹ chân hẳn. À, bên bìa Rừng Sương có mấy khóm hoa xanh mới nở trông đẹp mắt lắm đấy.',
    ],
    villageLines: [
      'Nghe bác Gorm bảo lò rèn tuần này đắt hàng vì mấy đoàn thương nhân phương Bắc ghé qua. Không khí ngoài Quảng Trường nhộn nhịp hẳn lên!',
      'Đội trưởng Garen vừa nhắc lính gác kiểm tra đèn dầu cổng làng. Tối nay chắc có gió mùa về sớm nên ai cũng thu dọn hàng hóa sớm hơn thường lệ.',
    ],
    teaLines: [
      'Cảm ơn tách trà thảo mộc ấm nhé! Đứng gác ngoài gió lạnh cả buổi sáng, được ngửi mùi bạc hà với hoa cúc thế này đúng là tỉnh cả người.',
      'Cô chủ pha trà khéo tay chẳng kém gì nấu thuốc. Nếu rảnh tôi rất thích ghé ngồi nghe tiếng nước sôi trong vạc đồng ở góc tiệm.',
    ],
    tipLine:
      'Quanh bìa Rừng Sương và Bờ Suối Ngọc hay mọc thảo mộc cơ bản; còn nếu tìm tinh thể với khoáng thạch thì phải vào sâu phía hang đá mới gặp nhiều.',
    farewells: [
      'Tôi phải quay lại trạm gác cổng Bắc kẻo đổi ca muộn. Chúc tiệm thuốc hôm nay buôn may bán đắt nhé!',
      'Nói chuyện với cô chủ vui quá mà tôi sắp tới giờ tuần tra chiều rồi. Hẹn hôm khác rảnh tôi ghé thăm tiếp!',
    ],
  },
  gorm: {
    workLines: [
      'Sáng giờ bác quai búa rèn liền ba lưỡi rìu cho dân đốn củi, mồ hôi ướt đẫm cả tạp dề da. May mà trong tiệm cháu lúc nào cũng mát rượi mùi lá cây.',
      'Than đá chuyến vừa rồi Đội trưởng Garen mang về cháy đượm lắm, giữ lửa lò suốt buổi mà chẳng khói chút nào.',
    ],
    villageLines: [
      'Bác Hữu Điền mới thu hoạch mẻ nho vàng đầu vụ, ngọt sắc luôn! Chiều nay thế nào ngoài chợ cũng bày bán đầy sạp.',
      'Hai anh em Leif với Linnea trưa qua đứng ngoài cửa lò rèn xem bác thổi bễ, mắt tròn xoe dễ thương đáo để.',
    ],
    teaLines: [
      'Khà khà, ngụm trà ấm này trôi xuống cổ họng êm thật! Uống trà xong chắc bác phải tìm món thuốc ấm người như Mật Mía Quế để bồi bổ thêm.',
      'Cháu giữ căn tiệm gọn gàng mà ấm cúng quá, ngồi nghỉ chân một lát nghe hương quế gừng thôi cũng thấy khỏe gân cốt rồi.',
    ],
    tipLine:
      'Muốn kiếm quặng sắt, than đá hay đá pyrite thì cháu hỏi Đội trưởng Garen, còn rễ cây khô với vỏ sồi già thì bác Bá Tùng và khu Rừng Sương có sẵn nhiều lắm.',
    farewells: [
      'Thôi bác về nhóm lại lò rèn kẻo nguội mất mẻ thép đang tôi dở. Cháu ở tiệm nhớ giữ gìn sức khỏe nhé!',
      'Khà khà, ngồi tán gẫu với cháu thoải mái thật! Bác về xưởng đây, mai có đơn hàng gì bác lại ghé.',
    ],
  },
  ti_na: {
    workLines: [
      'Sáng nay em chạy ù qua Quảng Trường xem bác Garen tập luyện cho anh Lancel, em còn bắt chước vung gậy y hệt luôn đó chị!',
      'Em vừa đi tuần quanh bờ Suối Ngọc, nhặt được một viên sỏi tròn lấp lánh để làm bùa hộ mệnh cho chuyến thám hiểm sau!',
    ],
    villageLines: [
      'Bác Bá Tùng đang đẽo cho em một thanh kiếm gỗ thật sự, thơm mùi gỗ tuyết tùng, em mong từng ngày luôn!',
      'Em Linnea cứ đòi theo em đi tuần, mà em ấy dừng lại ngắm hoa hoài nên tụi em toàn về trễ.',
    ],
    teaLines: [
      'Trà mật ong của chị uống xong em thấy khỏe như hiệp sĩ luôn! Mấy lọ thuốc màu đỏ trên kệ trông như bình máu rồng vậy đó.',
      'Ông nội bảo người đi biển phương Bắc uống trà nóng trước khi ra khơi. Em cũng uống trà trước khi đi tuần nè!',
    ],
    tipLine:
      'Em đi tuần thấy ngoài Đồng Cỏ Mây hay mọc bồ công anh với cỏ bốn lá lắm, còn sau Vườn Quả có mấy cây táo dễ trèo nữa!',
    farewells: [
      'Em phải về phụ mẹ dọn cơm đây ạ! Chiều em đi tuần ngang tiệm sẽ ghé chào chị nha!',
      'Tạm biệt chị chủ tiệm nhé, em ra Quảng Trường chơi trốn tìm, lần này em nhất định thắng!',
    ],
  },
  linnea: {
    workLines: [
      'Sáng nay em phụ mẹ phơi thảo mộc ngoài sân, em xếp từng chùm hoa cúc thẳng hàng đẹp lắm đó chị!',
      'Em vừa ép thêm ba bông hoa chuông xanh vào sổ hoa của em, giờ sổ dày cộp rồi nè!',
    ],
    villageLines: [
      'Chiều qua cô Dạ Hương mang cả giỏ hoa thơm rực về làng, em đi theo hít hà mãi mà không muốn về.',
      'Thím Mộc Lan dạy em kết vòng hoa bằng cỏ bốn lá, em làm được hai cái rồi, một cái để dành tặng chị!',
    ],
    teaLines: [
      'Trà hoa cúc có vị mật ong ngọt dịu ngon quá chị ơi! Em thích nhất mấy lọ thuốc màu hồng tím lung linh trên kệ của chị.',
      'Chị ơi sau này lớn lên em muốn học pha trà thảo mộc thơm thơm giống chị, chị nhận em làm học trò nha!',
    ],
    tipLine:
      'Bờ Suối Ngọc nhiều hoa chuông xanh lung linh lắm chị, còn trên Đồi Hoa buổi sáng sớm hoa thơm nhất đó!',
    farewells: [
      'Em về tưới mấy chậu hoa trước cửa đây ạ! Mai em mang hoa tươi qua cắm cho tiệm chị nha!',
      'Tạm biệt chị! Em đi tìm anh Leif, chắc anh ấy lại trèo cây ở đâu rồi.',
    ],
  },
  ba_may: {
    workLines: [
      'Sáng sớm bà tưới xong luống bạc hà với cúc vạn thọ sau vườn. Sương đêm nay đọng nhiều nên lá xanh mướt cả lên cháu ạ.',
      'Chân cẳng người già dạo này đi chậm hơn trước, nhưng ngày nào không ra vườn ngửi mùi đất ẩm là bà lại thấy nhớ.',
    ],
    villageLines: [
      'Làng Sương mình mấy hôm nay bình yên lắm, từ ngày tiệm thuốc của cháu sáng đèn trở lại, bà con đau nhức hay cảm gió đều đỡ lo hẳn.',
      'Cô Linh Lan vừa mang sang khoe bà mẫu giấy nhãn mới ép cánh hoa khô, nhìn tinh tế lắm.',
    ],
    teaLines: [
      'Cháu pha ấm trà hoa nhài vừa độ lắm, không bị chát mà hậu vị ngọt thanh. Người làm thuốc phải giữ cái tâm tĩnh tại như vậy mới chuẩn vị.',
      'Ngồi nhâm nhi chén trà nóng nhìn mấy lọ thủy tinh ánh nắng lấp lánh thế này, bà lại nhớ hồi trẻ cũng từng thích sưu tầm hoa khô.',
    ],
    tipLine:
      'Cháu nhớ để ý Dự Báo Thảo Mộc hoặc hỏi thăm cô Dạ Hương và Lão Thảo Nguyên khi cần hoa quý hay dược liệu hiếm từ núi xa nhé.',
    farewells: [
      'Bà về dọn nốt giỏ thảo mộc phơi ngoài hiên kẻo sương chiều xuống ẩm mất. Cháu cứ thong thả làm việc nhé!',
      'Trò chuyện với cháu thấy lòng vui hẳn. Bà thong thả đi bộ về vườn đây, mai rảnh bà lại sang.',
    ],
  },
  lyra: {
    workLines: [
      'Đêm qua bầu trời quang đãng nên tôi đo được góc sao rất chuẩn. Mạch linh khí quanh Làng Sương tuần này dịch chuyển mạnh về phía Bờ Suối Ngọc và Đỉnh Tuyết.',
      'Tôi vừa hoàn tất bản ghi chép chu kỳ nở hoa của các loài thảo mộc hiếm. Nếu tiệm cần tra cứu giờ mọc chuẩn, cứ xem La Bàn và Bản Đồ Tinh Tú nhé.',
    ],
    villageLines: [
      'Khách lữ hành từ kinh đô kể rằng các loại dược thủy tinh chất thủ công của Làng Sương bắt đầu nổi tiếng dần rồi đấy.',
      'Thỉnh thoảng tôi vẫn trao đổi cổ phương với Lão Thảo Nguyên — ông ấy tuy ăn nói mộc mạc nhưng hiểu rất sâu về khoáng thạch cổ.',
    ],
    teaLines: [
      'Tách trà này có thoảng hương hoa oải hương đúng không? Uống vào giúp đầu óc minh mẫn hẳn sau mấy tiếng đọc tinh đồ mệt nhoài.',
      'Không gian tiệm của cô có dòng khí rất dịu, hoàn toàn khác với sự ngột ngạt của các lò luyện kim trong học viện hoàng gia.',
    ],
    tipLine:
      'Mỗi vùng đất có khung giờ sáng, chiều, tối với tỷ lệ mọc thảo mộc hiếm khác nhau. Mang theo Chuông Gió Tinh Tú sẽ giúp tăng đáng kể cơ hội gặp kỳ thảo!',
    farewells: [
      'Tôi phải quay lại thư quán kiểm tra bản đồ sao trước lúc chuyển canh. Hẹn gặp cô ở Quảng Trường hoặc lần ghé tới!',
      'Chúc những mẻ thuốc hôm nay của tiệm đều đạt chất lượng Thượng Phẩm. Tạm biệt nhé!',
    ],
  },
  bram: {
    workLines: [
      'Vừa leo xuống từ vách đá Hang Rồng xong, dây thừng móc neo sờn mất một đoạn nên chiều nay phải bện lại sợi mới.',
      'Trong khe đá sâu gió hú nghe rợn người lắm, nhưng đổi lại thỉnh thoảng nhặt được vài mảnh hổ phách với tinh thể phát sáng tuyệt đẹp.',
    ],
    villageLines: [
      'Hôm qua tôi thấy đàn hươu trắng lại kéo nhau ra bìa rừng gặm cỏ non, dấu hiệu thời tiết mấy hôm tới sẽ rất êm đấy.',
      'Anh Rowan và tôi đang hẹn cuối tuần cùng đi khảo sát lại đường mòn phía Tây xem có sạt lở gì không.',
    ],
    teaLines: [
      'Ở ngoài hang núi toàn uống nước suối lạnh, về đây được cô chủ mời cốc trà gừng mật ong đúng là sướng nhất trên đời!',
      'Mùi thảo mộc ấm trong tiệm giúp tôi đỡ nhức đầu hẳn sau mấy ngày chui hang tìm khoáng thạch.',
    ],
    tipLine:
      'Muốn kiếm tinh thể, rêu phát sáng hay hóa thạch hổ phách thì cứ nhằm Hang Tinh Thể và Đỉnh Tuyết; nhớ mang theo thuốc Tầm Nhìn Đêm cho đỡ mỏi mắt.',
    farewells: [
      'Tôi về kiểm tra lại bộ cung tên với móc neo cho chuyến đi ngày mai đây. Chào cô chủ tiệm nhé!',
      'Cảm ơn ly trà ngon, tôi ra quảng trường gặp bác Gorm mài lại mũi dao găm một chút đã!',
    ],
  },
  aria: {
    workLines: [
      'Sáng nay tôi ngồi trên chòi canh phía Đông quan sát cả thung lũng sương. Tán thông xanh rì mà gió thổi mát rượi, không có bóng quái thú nào bén mảng lại gần.',
      'Dây cung gỗ sồi hơi ẩm sương nên tôi vừa hong khô và đánh sáp lại xong rồi.',
    ],
    villageLines: [
      'Phong Vũ vừa đi trinh sát đường mòn phía Bắc về, nghe nói hoa anh đào rừng trên sườn núi năm nay nở sớm hơn mọi năm.',
      'Cô Dạ Hương hay nhờ tôi để ý hộ xem mấy bụi hoa bỉ ngạn cuối thung lũng đã hé nụ chưa.',
    ],
    teaLines: [
      'Trà thanh mát quá! Uống một ngụm mà thấy mắt sáng, tay cũng bớt mỏi sau cả buổi căng dây cung.',
      'Ngồi nhìn những lọ thuốc xanh ngọc xếp ngay ngắn trên kệ của tiệm khiến tôi thấy bình yên lạ thường.',
    ],
    tipLine:
      'Quanh khu Rừng Sương có rất nhiều hoa rừng, rễ cây và vỏ gỗ; nếu cần lông chim hay dây leo hiếm thì hỏi thêm Kael và Phong Vũ nhé.',
    farewells: [
      'Đến giờ tôi quay lại chòi canh phía Đông tuần tra tiếp rồi. Chúc cô chủ một ngày bình an!',
      'Hẹn gặp cô ở bìa rừng hoặc tại Quảng Trường Làng vào buổi chiều nhé!',
    ],
  },
  kael: {
    workLines: [
      'Sáng tinh mơ tôi đã lội sương lên sườn thông đặt bẫy lưới thu lông chim rụng rồi. Mùa này chim rừng thay lông nên lông cánh mượt và đẹp lắm.',
      'Mấy tổ kén tằm vàng trên cành sồi cao phải trèo khéo lắm mới cắt được nguyên vẹn, không làm vỡ sợi tơ.',
    ],
    villageLines: [
      'Cô Linh Lan vừa đặt tôi giữ lại vài cuộn kén tằm vàng để may viền áo lễ hội cho dân làng đấy.',
      'Dạo này rừng yên ả, đàn hươu sinh sôi khỏe mạnh nên thợ săn tụi tôi cũng nhàn hơn trước.',
    ],
    teaLines: [
      'Ở trong rừng cả ngày quen uống nước suối, lâu lâu ghé tiệm làm chén trà ấm thơm phức thế này thật sảng khoái!',
      'Mùi thuốc của tiệm lúc nào cũng có nét tự nhiên của lá thông và mật ong rừng, rất hợp gu dân đi săn.',
    ],
    tipLine:
      'Lông chim rừng, lông chim xanh, kén tằm hay trứng chim đốm thường khó nhặt trực tiếp ngoài đất; cô chủ cứ ghé sạp của tôi ở Quảng Trường chọn là có ngay!',
    farewells: [
      'Tôi về kiểm tra lại giỏ hàng ngoài Quảng Trường xem còn thiếu gì không. Chào chủ tiệm nhé!',
      'Cần lông chim hay kén tằm gì cứ hú tôi một tiếng ở Quảng Trường. Hẹn gặp lại!',
    ],
  },
  moc_lan: {
    workLines: [
      'Đàn cừu nhà em hôm nay ngoan lắm, cứ đi theo ăn cỏ ven đồi rồi nằm phơi nắng đến trưa luôn. Em tranh thủ chải được hai bó len trắng tinh rồi nè!',
      'Trên đồi gió lộng dễ chịu lắm, mấy cây hạnh nhân và cam vườn cũng bắt đầu sai quả.',
    ],
    villageLines: [
      'Bé Leif với Bé Linnea sáng nào cũng chạy ra đầu ngõ đếm cừu với em trước khi đi học, vui tai lắm chị ạ!',
      'Bác Hữu Điền bảo vụ nho tới sẽ chia cho em một ít để sấy khô thử cùng lát cam vườn.',
    ],
    teaLines: [
      'Trà thơm mùi cam khô và hoa cúc dịu quá chị ơi! Uống vào thấy ấm bụng mà đỡ mệt hẳn.',
      'Tiệm của chị trang trí nhìn cưng quá chừng, sau này em cũng muốn xin vài mẹo sấy hoa khô treo trong phòng.',
    ],
    tipLine:
      'Ngoài Đồng Cỏ Mây hay có thảo mộc ngọt và hoa đồng nội; còn len cừu, trứng chim đốm, hạnh nhân với cam khô thì em luôn có sẵn ở sạp nhé!',
    farewells: [
      'Em phải quay về lùa đàn cừu về chuồng trước khi chiều xuống kẻo trời trở lạnh. Tạm biệt chị chủ tiệm!',
      'Hôm nào rảnh em lại mang cam sấy qua mời chị ăn cùng trà nhé!',
    ],
  },
  luc_dien: {
    workLines: [
      'Nắng mấy hôm nay đẹp quá trời, gừng thái lát với vỏ quế bác phơi ngoài sân chỉ một buổi là khô giòn thơm lừng cả xóm!',
      'Bác mới rang thêm một mẻ cà phê mộc và nhặt sạch hạt tiêu rừng để dành cho mấy bài thuốc tỉnh táo của cháu đấy.',
    ],
    villageLines: [
      'Bác Hữu Điền bên nông trại kế bên vừa khoe giàn hồ lô năm nay quả nào quả nấy tròn đều đẹp mắt.',
      'Chợ Làng Sương sáng nay đông người mua gia vị nấu canh ấm lắm vì trời bắt đầu se lạnh về đêm.',
    ],
    teaLines: [
      'Trà của cháu pha dịu nhưng hậu vị đượm lắm! Có thêm lát gừng hay nhúm quế vào nữa là đúng bài giải cảm mùa gió.',
      'Ngồi nghỉ trong tiệm một lát nghe mùi thảo mộc dễ chịu hơn hẳn mùi đất phân ngoài đồng.',
    ],
    tipLine:
      'Gia vị khô như quế, gừng, tiêu hạt, cà phê rang và mè dẻ cười ở sạp nông sản của bác luôn đầy ắp. Cháu cần phối vị ấm nồng thì cứ ghé bác!',
    farewells: [
      'Bác về trở mẻ gừng phơi ngoài sân kẻo nắng gắt quá lại cháy cạnh. Chào cháu nhé!',
      'Cháu cứ thong thả pha chế, thiếu gia vị nông sản gì cứ ra Quảng Trường gọi bác!',
    ],
  },
  lao_thao: {
    workLines: [
      'Xe hàng lữ hành của lão vừa nhập thêm lô lọ thủy tinh thổi tay trong vắt và giấy nhãn mới, đặt vừa khít trên giá thuốc của tiệm đấy.',
      'Đường đèo dạo này khô ráo nên chuyến hàng lưu huỳnh và vani đen từ vùng núi nóng về tới làng rất đúng hẹn.',
    ],
    villageLines: [
      'Lão đi qua nhiều thị trấn, nhưng dân Làng Sương vẫn là hiền hòa và trọng chữ tín nhất. Thế nên năm nào lão cũng nán lại đây lâu nhất.',
      'Pháp sư Lyra hôm qua mới qua xe hàng trao đổi với lão về tính chất khúc xạ của tinh thể nguyệt quang.',
    ],
    teaLines: [
      'Hừm, nước trà vừa chín tới, giữ được trọn tinh dầu thảo mộc! Hậu bối pha trà cũng có tâm nhãn của người luyện dược rồi đấy.',
      'Uống ngụm trà ấm giúp cổ họng lão đỡ khô sau cả buổi rao hàng ngoài Quảng Trường.',
    ],
    tipLine:
      'Trước khi nấu thuốc nhớ kiểm tra kỹ số Lọ Thủy Tinh Rỗng và Giấy Dán Nhãn trong túi! Lão và cô Linh Lan ở Quảng Trường luôn có sẵn vật tư này.',
    farewells: [
      'Lão về sắp xếp lại thùng hàng trên xe kẻo khách tìm. Hậu bối giữ vững tay nghề nhé!',
      'Cáo từ nhé, có công thức cổ phương nào hay ho hôm khác lão trò chuyện tiếp!',
    ],
  },
  lancel: {
    workLines: [
      'Sáng nay em chạy mười vòng quanh Quảng Trường rồi tập múa kiếm gỗ với Đội trưởng Garen. Mỏi rã rời hai cánh tay luôn nhưng vui lắm ạ!',
      'Áo giáp tập sự hơi nặng một chút, nhưng em đang ráng rèn thể lực để tháng sau theo kịp anh Rowan đi tuần rừng.',
    ],
    villageLines: [
      'Ngoài cổng Nam hôm nay có mấy bác tiều phu chở củi thông thơm phức ngang qua, nhìn cảnh làng mình bình yên mà em thấy tự hào ghê.',
      'Bé Leif với Bé Linnea hay chạy lại cổ vũ lúc tụi em tập kiếm khiến ai cũng bật cười quên mệt.',
    ],
    teaLines: [
      'Oa, trà thơm mát quá chị ơi! Uống một hơi xong em thấy đỡ khát và tỉnh táo hẳn ra!',
      'Em rất thích ghé tiệm thuốc mỗi lúc nghỉ tập, ở đây lúc nào cũng có mùi ngọt dịu giống bánh kẹo thảo mộc vậy.',
    ],
    tipLine:
      'Mấy anh lính tuần tra bảo quanh Vách Đá với Vườn Quả hay có nhiều thảo mộc tươi; còn muốn mua quặng thì chị cứ hỏi Đội trưởng Garen nhé!',
    farewells: [
      'Chết rồi, sắp tới giờ điểm danh buổi chiều của Đội trưởng Garen! Em chạy về cổng Nam đây, chào chị chủ tiệm ạ!',
      'Em cảm ơn chị đã trò chuyện và mời trà nhé! Hẹn gặp lại chị sau ca trực!',
    ],
  },
  garen: {
    workLines: [
      'Tôi vừa cho anh em kiểm tra lại toàn bộ chướng ngại vật dọc mỏ đá phía Bắc. Khu vực an toàn, lại thu thêm được mấy kiện quặng sắt và than đá tốt.',
      'Làm vệ binh thì việc giữ nhịp kỷ luật hằng ngày là quan trọng nhất, dù hôm đó có biến cố hay trời yên biển lặng.',
    ],
    villageLines: [
      'Bà con Làng Sương dạo này buôn bán thuận lợi, ban đêm có đèn lồng treo dọc ngõ nên công tác tuần tra cũng nhàn hơn nhiều.',
      'Cậu nhóc Lancel tiến bộ rõ rệt từng ngày, chỉ cần tập thêm sức bền là sớm thành hiệp sĩ chính thức.',
    ],
    teaLines: [
      'Trà đậm vừa phải, uống xong thấy ấm ngực và tỉnh táo hẳn. Đúng thứ lính tuần tra tụi tôi cần sau ca gác sáng.',
      'Trong tiệm sạch sẽ ngăn nắp, nhìn mấy dãy lọ thuốc thẳng hàng rất có phong thái quy củ.',
    ],
    tipLine:
      'Kho khoáng thạch của đội tuần tra ở Quảng Trường lúc nào cũng sẵn quặng sắt, than đá đen và pyrite vàng để tiệm chế thuốc cường hóa.',
    farewells: [
      'Tôi quay lại doanh trại kiểm tra lịch trực đêm nay. Chúc chủ tiệm một ngày làm việc thuận lợi!',
      'Có việc gì cần vệ binh hỗ trợ quanh làng cứ báo tôi một tiếng. Tôi đi đây!',
    ],
  },
  linh_lan: {
    workLines: [
      'Sáng giờ mình ép xong hai xấp giấy nhãn mới từ vỏ cây dâu và nhuộm thêm vài cuộn chỉ tơ màu oải hương đấy. Nhìn dưới nắng ưng mắt lắm!',
      'Đơn hàng khăn choàng mùa thu của bà con gần xong hết rồi, chỉ còn viền thêm ít hoa thêu tay nữa thôi.',
    ],
    villageLines: [
      'Hôm qua cô Dạ Hương ghé xưởng tặng mình bó hoa khô đẹp ơi là đẹp để ép lên giấy làm nhãn thuốc cho tiệm bạn đấy.',
      'Bác Bá Tùng vừa đóng giúp mình cái khung cửi nhỏ mới chắc chắn lắm, quay sợi êm ru.',
    ],
    teaLines: [
      'Tách trà hoa nhẹ nhàng thế này hợp với buổi chiều ngồi khâu vá lắm luôn! Uống vào mắt mũi cũng đỡ mỏi hẳn.',
      'Tiệm của bạn bày trí tinh tế thật đấy, từng chiếc rèm với lọ hoa đều hài hòa với màu gỗ.',
    ],
    tipLine:
      'Nếu bạn sắp hết Giấy Làm Nhãn Dán để đóng lọ thuốc thì ghé tiệm thủ công của mình ở Quảng Trường nhé — giá xưởng rẻ hơn chỗ thương nhân nhiều đấy!',
    farewells: [
      'Mình phải về xưởng canh nồi nhuộm vải kẻo phai màu mất. Lúc nào rảnh lại sang uống trà nhé!',
      'Tạm biệt bạn nha, nhớ giữ gìn đôi tay khi pha thuốc đấy!',
    ],
  },
  ba_tung: {
    workLines: [
      'Sáng nay bác bào xong bốn tấm ván gỗ sồi để đóng thêm kệ tường hai tầng. Mùi mùn cưa gỗ sồi thơm ngát cả xưởng mộc luôn cháu ạ.',
      'Tay bác tuy có vết chai nhưng cầm đục vẫn chuẩn từng ly, đóng đồ cho tiệm thuốc phải chắc chắn và phẳng phiu nhất.',
    ],
    villageLines: [
      'Gần đây mấy cô cậu trẻ trong làng cũng thích sắm thêm đèn lồng gỗ và chậu cây treo cho nhà cửa ấm cúng.',
      'Lão Thảo Nguyên mới đặt bác đóng lại một chiếc rương gỗ khóa đồng để đựng thảo mộc quý trên xe hàng.',
    ],
    teaLines: [
      'Chà, ngụm trà thảo mộc ấm cổ thật! Làm mộc hít bụi gỗ nhiều, có chén trà thanh cổ thế này quý lắm.',
      'Nhìn cháu chăm chút sắp xếp từng chiếc bàn, cái kệ trong tiệm mà bác cũng thấy vui lây cho nghề thợ mộc.',
    ],
    tipLine:
      'Muốn tiệm rộng rãi đẹp hơn với tủ kính, kệ gỗ hay chuông gió thì cứ ghé Tiệm Mộc của bác ở Quảng Trường; bác còn có cả nhựa cây và rễ cổ thụ nữa.',
    farewells: [
      'Bác về xưởng sơn nốt lớp dầu bóng lên chiếc ghế gỗ đang làm dở đây. Cháu buôn bán phát đạt nhé!',
      'Thôi bác xin phép về trước, khi nào muốn đặt đóng nội thất mới cứ gọi bác Bá Tùng!',
    ],
  },
  da_huong: {
    workLines: [
      'Sáng sớm tinh mơ mình đã leo lên triền đồi sương để kịp hái những đóa hoa còn ngậm giọt sương đêm. Hoa hái đúng giờ mới giữ được mùi thơm lâu nhất!',
      'Mình vừa phơi thêm một khay cánh hoa hồng đỏ và hoa oải hương trong bóng râm để làm hương liệu.',
    ],
    villageLines: [
      'Chị Aria bảo phía thung lũng khuất nắng năm nay hoa bỉ ngạn mọc thành thảm đỏ rực luôn, nhìn từ xa đẹp như tranh vẽ.',
      'Thôn nữ Mộc Lan hay sang đổi mật ong và cam sấy lấy vài bó cúc họa mi về cắm trong phòng.',
    ],
    teaLines: [
      'Oa, hương trà hoa thanh tao quá! Bạn chọn đúng cánh hoa sấy chuẩn độ nên không bị hăng chút nào.',
      'Ngồi trong tiệm thuốc thơm nức mùi hoa cỏ thế này khiến mình cảm giác như đang giữa vườn bách thảo vậy!',
    ],
    tipLine:
      'Các loài hoa dễ tìm như cúc, oải hương có nhiều ở Đồng Cỏ và Rừng Sương; còn hoa hiếm theo giờ như Hắc Mẫu Đơn hay Liên Hoa Phỉ Thúy cứ ghé giỏ hoa của mình nhé!',
    farewells: [
      'Mình phải chạy về tưới nước giữ ẩm cho giỏ hoa ngoài Quảng Trường kẻo nắng trưa làm héo cánh mất. Tạm biệt bạn!',
      'Hôm khác mình mang thêm mẫu hoa mới qua cho tiệm xem thử nha!',
    ],
  },
  huu_dien: {
    workLines: [
      'Sáng giờ bác cùng mấy bác tá điền thu hoạch xong hai sọt nho ánh dương vàng ươm và hái đầy rổ đậu xanh mẩy hạt.',
      'Giàn hồ lô năm nay nắng đều nên vỏ khô tự nhiên vàng óng rất đẹp, gõ kêu cốc cốc chắc nịch luôn.',
    ],
    villageLines: [
      'Bác Lục Điền bên cạnh lại vừa chia cho ít gừng giống tốt để bác trồng thêm bên bờ rào cho thơm đất.',
      'Chiều nay ở Quảng Trường chắc đông khách lắm vì nhiều thương nhân ghé mua nông sản tươi.',
    ],
    teaLines: [
      'Uống cốc trà mát của cháu giữa trưa nắng đúng là tỉnh cả người! Đậm đà mà lại nhẹ bụng.',
      'Bà con nông dân tụi bác làm đồng vất vả, có cái tiệm thuốc gần nhà thế này thấy yên tâm hẳn.',
    ],
    tipLine:
      'Vườn Quả và Đồng Cỏ hay có quả mọng, mật ngọt; còn nho ánh dương, hồ lô khô với đậu rừng xanh thì sạp bác Hữu Điền lúc nào cũng đầy ắp!',
    farewells: [
      'Bác phải về chuyển mấy sọt nho lên xe kéo ra chợ kẻo trễ buổi chiều. Chào cháu nhé!',
      'Cháu cứ lo pha chế thuốc hay, nông sản tươi ngon cứ để bác lo!',
    ],
  },
  phong_vu: {
    workLines: [
      'Mình vừa đi trinh sát một vòng sâu trong khu vực Đầm Lầy Sương và Bờ Suối về. Đường mòn hơi trơn nhưng phát hiện thêm mấy bụi việt quất dại sai trĩu quả.',
      'Mình có mang về được ít dây gai rừng sâu và dây leo lam quang đang còn tươi rói trong túi da.',
    ],
    villageLines: [
      'Chị Aria vừa trao đổi với mình bản đồ đánh dấu những lối mòn mới tránh vùng sương độc cho các mạo hiểm giả trẻ.',
      'Đêm qua nghe tiếng cú mèo gù phía rìa rừng Bắc khá nhiều, chắc khu vực đó đang nhiều nguyên liệu đêm.',
    ],
    teaLines: [
      'Cảm ơn ly trà ấm nhé, ngồi đi rừng cả ngày uống một ngụm nước thảo mộc thế này thấy tỉnh táo hơn hẳn.',
      'Mùi hương trong tiệm rất tự nhiên, giống hệt mùi nhựa thông và lá xanh sau cơn mưa rừng.',
    ],
    tipLine:
      'Ở Đầm Lầy Sương, Hang Quặng, Hang Tinh Thể và Đỉnh Tuyết giấu rất nhiều nguyên liệu bậc cao; nhớ kiểm tra Bản Đồ 9 Vùng Đất và ghé túi trinh sát của mình nếu cần dây leo quý.',
    farewells: [
      'Mình quay lại chốt trinh sát xem bản đồ đường mòn chiều nay đây. Chào chủ tiệm nhé!',
      'Có tin tức gì lạ trong rừng sâu mình sẽ ghé báo ngay cho tiệm biết. Tạm biệt!',
    ],
  },
  tuyet_lan: {
    workLines: [
      'Ta mới hoàn thành chuyến khảo sát dãy núi tuyết phía Bắc trở về. Tuyết năm nay rơi muộn nên các vách băng lộ ra nhiều nhũ băng và liên hoa tinh khiết lắm.',
      'Thanh kiếm bạc vừa được bác Gorm tra dầu chống gỉ lại xong xuôi, sáng loáng như mới.',
    ],
    villageLines: [
      'Đi khắp nhiều thị trấn lớn nhỏ, ta vẫn thấy nhịp sống ở Làng Sương là dễ chịu và ấm áp tình người nhất.',
      'Pháp sư Lyra hôm qua có hỏi thăm ta về điều kiện khí hậu trên Đỉnh Tuyết để bổ sung vào sách chiêm tinh của cô ấy.',
    ],
    teaLines: [
      'Hương trà dịu và thanh khiết lắm — khác hẳn thứ trà đặc chát ở các quán trọ vùng biên ải lạnh giá.',
      'Bước vào tiệm thuốc này giống như tìm được một góc bình yên giữa những chuyến viễn chinh dài ngày.',
    ],
    tipLine:
      'Những vùng khắc nghiệt như Đỉnh Tuyết hay Hang Tinh Thể ẩn chứa cực nhiều khoáng thạch và hoa băng quý. Khi cần kỳ thảo viễn chinh, có thể tìm ta ở Quảng Trường.',
    farewells: [
      'Ta về quán trọ thu dọn hành lý cho chặng đường kế tiếp đây. Chúc tiệm thuốc ngày càng hưng thịnh!',
      'Rất vui được trò chuyện cùng cô chủ. Hẹn ngày tái ngộ khi ta trở về từ phương Bắc!',
    ],
  },
};

const EXTRA_NPC_STORIES: Partial<Record<NpcId, NpcStoryLine[][]>> = {
  rowan: [
    [
      {
        speaker: 'Hiệp Sĩ Rowan',
        text: 'Hồi mới nhận nhiệm vụ giữ cổng Bắc, có một đêm tuyết rơi dày đến mức không thấy nổi đường mòn về làng.',
      },
      {
        speaker: 'Bạn (Chủ tiệm thuốc)',
        text: 'Rồi anh làm sao tìm được đường quay lại Quảng Trường?',
      },
      {
        speaker: 'Hiệp Sĩ Rowan',
        text: 'Tôi nhìn thấy ánh đèn lồng vàng hắt ra từ khung cửa sổ tiệm thuốc cũ, rồi cứ thế men theo mùi quế ấm mà bước về. Có lẽ từ dạo đó tôi luôn coi tiệm thuốc như ngọn hải đăng của Làng Sương.',
      },
    ],
    [
      {
        speaker: 'Hiệp Sĩ Rowan',
        text: 'Mấy hôm trước lúc đi tuần qua Hang Đá Ngủ Quên, tôi gặp một đàn đom đóm xanh bay thành vòng tròn quanh tảng thạch anh lớn.',
      },
      {
        speaker: 'Hiệp Sĩ Rowan',
        text: 'Người già trong làng bảo nơi nào tinh thể tụ linh thì đất đá cũng dịu lại. Nếu cô chủ tiệm cần khoáng thạch hiếm, nhớ mang đèn sáng khi vào sâu nhé!',
      },
    ],
  ],
  gorm: [
    [
      {
        speaker: 'Bác Thợ Rèn Gorm',
        text: 'Cái búa rèn nặng nhất trong xưởng bác đã theo bác từ năm hai mươi tuổi, đầu búa mòn vẹt đi gần nửa tấc rồi đấy.',
      },
      {
        speaker: 'Bạn (Chủ tiệm thuốc)',
        text: 'Chắc nó đã rèn ra hàng trăm món đồ cho dân Làng Sương rồi bác nhỉ!',
      },
      {
        speaker: 'Bác Thợ Rèn Gorm',
        text: 'Từ lưỡi liềm hái thảo mộc cho bà Mây, cái vạc đồng đầu tiên của tiệm cháu, đến thanh kiếm của Rowan đều qua tay chiếc búa ấy cả. Già rồi nhưng nghe tiếng đe keng keng vẫn vui như thuở nào!',
      },
    ],
    [
      {
        speaker: 'Bác Thợ Rèn Gorm',
        text: 'Có dạo bác thử nung một mảnh đá hổ phách nhặt từ Đỉnh Tuyết xem có tách được kim loại không, ai dè nó tỏa ra mùi nhựa thông thơm ngào ngạt cả buổi chiều!',
      },
    ],
  ],
  ti_na: [
    [
      {
        speaker: 'Bé Leif',
        text: 'Chị ơi, hôm qua em với em Linnea theo thím Mộc Lan ra đồng cỏ, em canh cho em ấy làm vương miện hoa để không con ong nào lại gần!',
      },
      {
        speaker: 'Bé Leif',
        text: 'Tụi em để dành một chiếc đẹp nhất mang tặng chị treo trước quầy thuốc cho may mắn. Em là người cầm về đó nha!',
      },
      {
        speaker: 'Bạn (Chủ tiệm thuốc)',
        text: 'Cảm ơn hai anh em nhiều lắm, chị nhất định sẽ đặt chiếc vòng hoa ở chỗ sáng nhất trong tiệm!',
      },
    ],
  ],
  linnea: [
    [
      {
        speaker: 'Bé Linnea',
        text: 'Chị ơi, ông nội em kể ở quê ông mùa đông dài lắm, người ta ép hoa mùa hè vào sổ để ngắm cho đỡ nhớ nắng.',
      },
      {
        speaker: 'Bé Linnea',
        text: 'Nên em cũng làm một cuốn. Trang đầu tiên em để trống, dành cho bông linnea khi nào em tìm được!',
      },
      {
        speaker: 'Bạn (Chủ tiệm thuốc)',
        text: 'Lần tới đi hái thuốc, chị sẽ để ý tìm giúp em một bông nhé.',
      },
    ],
  ],
  ba_may: [
    [
      {
        speaker: 'Bà Mây',
        text: 'Hồi Làng Sương mới dựng chưa có nhiều đường đá như bây giờ, bà với ông Thợ Rèn Gorm hồi ấy còn nhỏ xíu hay rủ nhau ra Suối Ngọc vớt cánh hoa trôi.',
      },
      {
        speaker: 'Bà Mây',
        text: 'Giờ nhìn lớp trẻ như cháu mở lại tiệm thuốc sáng đèn giữa làng, bà thấy bao nhiêu kỷ niệm ấm áp cứ như vừa mới hôm qua.',
      },
    ],
    [
      {
        speaker: 'Bà Mây',
        text: 'Cháu biết không, cây bạc hà sương sau vườn bà trồng hễ gặp đêm trăng tròn là đầu lá lại ánh lên lớp phấn trắng mỏng, hãm trà thơm gấp đôi ngày thường đấy!',
      },
    ],
  ],
  lyra: [
    [
      {
        speaker: 'Pháp Sư Lyra',
        text: 'Ở Tháp Chiêm Tinh Hoàng Gia, người ta thường dùng kính thiên văn bằng đồng thau khổng lồ để đo vị trí tinh tú.',
      },
      {
        speaker: 'Bạn (Chủ tiệm thuốc)',
        text: 'Vậy tại sao chị lại chọn chuyển về Làng Sương bình dị này?',
      },
      {
        speaker: 'Pháp Sư Lyra',
        text: 'Vì ở đây bầu trời đêm không bị khói lò luyện kim che khuất, lại có những người làm thuốc bằng cả tấm lòng như cô. Dưới ánh trăng trong này, từng giọt sương trên lá cũng kể một câu chuyện về các vì sao.',
      },
    ],
  ],
  bram: [
    [
      {
        speaker: 'Thợ Săn Bram',
        text: 'Lần sâu nhất tôi từng leo vào Hang Tinh Thể là mùa đông ba năm trước. Vách hang đóng băng lấp lánh như gương phản chiếu cả trăm ngọn đuốc.',
      },
      {
        speaker: 'Thợ Săn Bram',
        text: 'Hôm đó may nhờ mang theo bình thuốc giữ nhiệt của Làng Sương mà tôi không bị cóng tay lúc quay ra. Thứ thuốc nhỏ bé mà cứu nguy giữa rừng sâu thật sự!',
      },
    ],
  ],
  aria: [
    [
      {
        speaker: 'Cung Thủ Aria',
        text: 'Từ đỉnh chòi canh phía Đông nhìn xuống lúc bình minh, cả Làng Sương giống như một con thuyền gỗ nhỏ trôi giữa biển mây trắng.',
      },
      {
        speaker: 'Cung Thủ Aria',
        text: 'Mỗi lần thấy cột khói trắng mỏng bay lên từ ống khói tiệm thuốc nhà cô, tụi tôi trên chòi canh đều biết ngày mới của làng đã bắt đầu bình yên rồi.',
      },
    ],
  ],
  kael: [
    [
      {
        speaker: 'Thợ Săn Kael',
        text: 'Trên ngọn thông cao nhất phía Tây Rừng Sương có một gia đình chim ưng lông xanh đã làm tổ suốt năm mùa thu rồi.',
      },
      {
        speaker: 'Thợ Săn Kael',
        text: 'Tôi chỉ nhặt những chiếc lông rơi quanh gốc cây lúc chúng thay cánh chứ chẳng bao giờ quấy rầy tổ cả — giữ chữ tín với rừng thì rừng mới hào phóng với mình.',
      },
    ],
  ],
  moc_lan: [
    [
      {
        speaker: 'Thôn Nữ Mộc Lan',
        text: 'Chị biết không, con cừu đầu đàn nhà em hễ nghe tiếng chuông gió gỗ trong tiệm chị là tự động đứng yên gặm cỏ, không chạy lung tung nữa luôn!',
      },
      {
        speaker: 'Bạn (Chủ tiệm thuốc)',
        text: 'Chắc nó cũng thích mùi thảo mộc dịu dịu thoảng ra ngoài sân đấy!',
      },
    ],
  ],
  luc_dien: [
    [
      {
        speaker: 'Bác Nông Dân Lục Điền',
        text: 'Hồi xưa bác thử trồng quế ở góc ruộng nhiều sương mà cây cứ còi cọc mãi, sau dời sang triền đồi đón nắng sớm thì lớn nhanh như thổi.',
      },
      {
        speaker: 'Bác Nông Dân Lục Điền',
        text: 'Làm nông cũng giống như cháu phối thuốc vậy — đặt đúng vị, đúng chỗ thì mọi thứ đều phát huy hết tinh túy!',
      },
    ],
  ],
  lao_thao: [
    [
      {
        speaker: 'Thương Nhân Thảo Nguyên',
        text: 'Suốt bốn mươi năm đánh xe ngựa qua hàng chục thung lũng, thứ quý nhất lão từng mang về không phải vàng bạc, mà là cuốn sổ tay ghi công thức cổ của người vùng biển.',
      },
      {
        speaker: 'Thương Nhân Thảo Nguyên',
        text: 'Thấy hậu bối biết trân trọng từng lọ thủy tinh, từng tờ giấy nhãn thủ công thế này, lão tin Làng Sương sắp trở thành điểm hẹn của giới giả kim rồi.',
      },
    ],
  ],
  lancel: [
    [
      {
        speaker: 'Hiệp Sĩ Tập Sự Lancel',
        text: 'Hôm đầu tiên đeo thanh kiếm gỗ đi tuần thử, em hồi hộp đến mức đi nhầm luôn vào đường mòn ra Đầm Lầy Sương!',
      },
      {
        speaker: 'Hiệp Sĩ Tập Sự Lancel',
        text: 'May mà gặp anh Phong Vũ đang đi trinh sát dẫn em quay lại Quảng Trường, lại còn chỉ cho em cách phân biệt rêu phát sáng với nấm độc nữa chứ!',
      },
    ],
  ],
  garen: [
    [
      {
        speaker: 'Đội Trưởng Garen',
        text: 'Mười lăm năm trước khi tôi mới nhận chức đội trưởng tuần tra, cửa tiệm thuốc này là nơi đầu tiên mở cửa suốt đêm để nấu thuốc giải cảm cho cả đội gác sau trận bão tuyết.',
      },
      {
        speaker: 'Đội Trưởng Garen',
        text: 'Nên đối với đội vệ binh chúng tôi, bảo vệ bình yên cho Làng Sương và tiệm thuốc nhỏ này luôn là trách nhiệm hàng đầu.',
      },
    ],
  ],
  linh_lan: [
    [
      {
        speaker: 'Thợ Thủ Công Linh Lan',
        text: 'Mỗi tờ giấy nhãn mình giao cho tiệm bạn đều được ép thêm một chút xơ lanh và cánh hoa cúc dại nghiền mịn cho bền mùi hương.',
      },
      {
        speaker: 'Thợ Thủ Công Linh Lan',
        text: 'Nhìn mấy lọ thuốc dán nhãn chỉn chu xếp trên kệ gỗ trong tiệm bạn, mình thấy tự hào thay cho cả xưởng giấy nhỏ của mình luôn!',
      },
    ],
  ],
  ba_tung: [
    [
      {
        speaker: 'Thợ Mộc Bá Tùng',
        text: 'Cây gỗ sồi dùng để đóng chiếc quầy pha chế trong tiệm cháu là từ thân cây đổ tự nhiên sau cơn giông năm xưa ngoài Rừng Sương đấy.',
      },
      {
        speaker: 'Thợ Mộc Bá Tùng',
        text: 'Gỗ già thớ mịn lắm, càng lau chùi với tinh dầu thảo mộc thì mặt bàn lại càng lên màu nâu mật ong óng ả.',
      },
    ],
  ],
  da_huong: [
    [
      {
        speaker: 'Cô Bán Hoa Dạ Hương',
        text: 'Hồi nhỏ mình cứ thắc mắc tại sao hoa dại ngoài Đồi Hoa Nắng Sớm lại nở rực rỡ nhất sau những đêm nhiều sương.',
      },
      {
        speaker: 'Cô Bán Hoa Dạ Hương',
        text: 'Sau này trồng hoa mới hiểu, chính màn sương mát giữ ẩm cho rễ cây suốt đêm để sáng ra cánh hoa bung nở căng tràn hương sắc.',
      },
    ],
  ],
  huu_dien: [
    [
      {
        speaker: 'Bác Hữu Điền',
        text: 'Chùm nho ánh dương đầu mùa bao giờ bác cũng treo thử một buồng trước mái hiên, hễ lũ chim sẻ ghé rỉa thử mà không chê là biết năm đó nho ngọt xuất sắc!',
      },
    ],
  ],
  phong_vu: [
    [
      {
        speaker: 'Trinh Sát Phong Vũ',
        text: 'Có lần mình đi lạc vào một khu trũng toàn đom đóm xanh giữa Đầm Lầy Sương. Cả mặt nước phản chiếu ánh sáng dịu chẳng khác nào bầu trời sao lộn ngược.',
      },
      {
        speaker: 'Trinh Sát Phong Vũ',
        text: 'Chính nơi đó mọc rất nhiều dây leo lam quang và rêu phát sáng — chỉ những ai bước đi nhẹ nhàng không làm đục mặt nước mới hái được nguyên vẹn.',
      },
    ],
  ],
  tuyet_lan: [
    [
      {
        speaker: 'Nữ Kiếm Sĩ Tuyết Lan',
        text: 'Trên sườn Đỉnh Tuyết ở độ cao mây phủ quanh năm, gió thổi sắc như dao nhưng lại nuôi dưỡng loài Liên Hoa Băng Giá kiên cường bậc nhất.',
      },
      {
        speaker: 'Nữ Kiếm Sĩ Tuyết Lan',
        text: 'Ta từng gặp một bậc hiền triết kể rằng chỉ những người giữ được trái tim ấm áp mới nấu được trọn vẹn tinh chất của đóa sen băng ấy.',
      },
    ],
  ],
};

export function getNpcAllStories(npc: NpcDef): NpcStoryLine[][] {
  const extra = EXTRA_NPC_STORIES[npc.id] || [];
  return [...npc.stories, ...extra];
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
): string {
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
      : 'Bước vào tiệm lúc nào cũng nghe thoang thoảng mùi thảo mộc dễ chịu.';

  const profile = NPC_TALK_PROFILES[npc.id];
  const extraWork = profile ? pickBySeed(profile.workLines, day) : '';
  const combined = extraWork
    ? `${npc.greeting} ${extraWork}`
    : `${npc.greeting} ${phaseNote} ${sceneNote}`;
  return formatNpcDialogue(combined, playerGender);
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
  },
): string {
  const profile = NPC_TALK_PROFILES[npc.id];
  const seed = opts.day + opts.scene.length + topic.length + (opts.variantOffset || 0);

  let raw = '';
  if (topic === 'smalltalk_work') {
    raw =
      profile?.workLines && profile.workLines.length > 0
        ? pickBySeed(profile.workLines, seed)
        : `Dạo này công việc ${npc.role.toLowerCase()} của tôi ở Làng Sương cũng bận rộn nhưng vui lắm. Mỗi ngày được gặp bà con thân quen qua lại là thấy có thêm động lực rồi.`;
  } else if (topic === 'smalltalk_village') {
    raw =
      profile?.villageLines && profile.villageLines.length > 0
        ? pickBySeed(profile.villageLines, seed)
        : `Nghe mọi người ngoài Quảng Trường kể hôm nay có nhiều mẻ thảo mộc tươi mọc ở quanh Suối Ngọc và Rừng Sương lắm đấy!`;
  } else if (topic === 'smalltalk_tea') {
    const favName =
      npc.favoritePotions.length > 0 && POTIONS[npc.favoritePotions[0]]
        ? POTIONS[npc.favoritePotions[0]].name
        : 'trà thảo mộc';
    raw =
      profile?.teaLines && profile.teaLines.length > 0
        ? `${pickBySeed(profile.teaLines, seed)} À, nếu có dịp thử ${favName} thì tôi thích vị đó lắm!`
        : `Tách trà ấm này thơm quá! Tôi đặc biệt thích hương vị dịu của ${favName}, uống vào là thấy thư thái cả buổi.`;
  } else if (topic === 'smalltalk_lore') {
    const stories = getNpcAllStories(npc);
    const chosen = pickBySeed(stories, seed);
    raw = chosen
      .filter((line) => line.speaker !== 'Bạn (Phù thủy ẩn danh)' && line.speaker !== 'Bạn (Chủ tiệm thuốc)')
      .map((line) => line.text)
      .join(' ');
  } else if (topic === 'ask_tip') {
    raw =
      profile?.tipLine ||
      (opts.hasVendorShop
        ? `Nếu tiệm thiếu nguyên liệu đặc biệt, cứ ra Quảng Trường Làng ghé sạp của tôi nhé! Còn thảo mộc thường thì Rừng Sương và Suối Ngọc mọc nhiều lắm.`
        : `Quanh Rừng Sương nhiều hoa rừng, rễ cây và quả mọng; Suối Ngọc thì nhiều hoa thủy sinh và khoáng thạch; còn vùng Hang Đá hay Đỉnh Tuyết giấu nhiều nguyên liệu hiếm lắm.`);
  } else {
    const farewellPool = profile?.farewells?.length ? profile.farewells : DEFAULT_FAREWELLS;
    raw = pickBySeed(farewellPool, seed);
  }

  return formatNpcDialogue(raw, opts.playerGender);
}
