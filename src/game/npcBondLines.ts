// Everyday NPC lines that change with closeness (xa / quen / thân / hẹn hò) and personality
// (cởi mở / bình thường / kín đáo). Plan: docs/ke-hoach-thoai-than-thiet.md
// "Quen" keeps the lines already in NPCS (greeting) and NPC_TALK_PROFILES; this file holds the rest.
import type { NpcId } from '../types/game';
import { ROMANCE_NPCS, type RomanceState } from './affection';
import { getVisitBand, getVisitTone, type VisitTone } from './shopVisit';

export type BondStage = 'far' | 'known' | 'close' | 'romance';

/** Which way an NPC talks to the player today. Dating wins over the points band. */
export function getBondStage(npcId: NpcId, points: number, romance?: RomanceState): BondStage {
  if (romance === 'romance' && ROMANCE_NPCS.has(npcId)) return 'romance';
  return getVisitBand(points);
}

export const getBondTone = getVisitTone;

// ---------------------------------------------------------------------------
// Greetings: far and close for every NPC, romance for the 13 with a romance branch.
// ---------------------------------------------------------------------------
export const BOND_GREETINGS: Record<NpcId, { far: string; close: string; romance?: string }> = {
  rowan: {
    far: 'Chào {ban}, {ta} là Rowan, lính tuần cổng Bắc. Tiệm thuốc mở lại rồi à? Mùi thảo mộc thơm ra tận đường đấy.',
    close: '{Ban} đây rồi! Đi tuần cả sáng mà {ta} cứ tính đường vòng qua tiệm {ban} cho bằng được.',
    romance: 'Sáng nào chưa ghé qua đây là {ta} thấy thiếu thiếu. Hôm nay {ban} có mệt không, để {ta} phụ một tay nhé?',
  },
  gorm: {
    far: 'Ừ. Cháu là chủ tiệm mới à.',
    close: 'Cháu đấy à. Lò nguội rồi, bác ghé ngồi một lát. Ở đây yên hơn cái xưởng ồn ào của bác.',
  },
  ti_na: {
    far: '{Chị|Anh} là người mới mở tiệm hả? Em là Leif, em đi tuần khắp làng đó, có gì lạ em biết hết!',
    close: '{Chị|Anh} ơi! Em để dành viên sỏi đẹp nhất cho {chị|anh} nè, đừng nói với Linnea nha!',
  },
  linnea: {
    far: 'Dạ… em chào {chị|anh}. Em là Linnea. Tiệm {chị|anh} có nhiều lọ màu đẹp quá ạ.',
    close: '{Chị|Anh} ơi, em cắm hoa vào lọ thủy tinh cho {chị|anh} rồi nè! Hoa hôm nay là em chọn riêng cho {chị|anh} đó.',
  },
  ba_may: {
    far: 'Chào cháu. Bà là Mây, giữ cái vườn thảo mộc cuối làng. Tiệm này lâu lắm rồi mới có người thắp đèn lại.',
    close: 'Cháu {gái|trai} của bà đây rồi. Bà để phần cháu ít lá bạc hà non, sáng nay mới hái còn đẫm sương.',
  },
  lyra: {
    far: 'Chào {ban}. Tiệm thuốc này có người giữ lại rồi à, tốt quá. {Ta} là Lyra, ở thư quán chiêm tinh.',
    close: '{Ban} đến đúng lúc lắm, {ta} vừa vẽ xong một tinh đồ mới, muốn cho {ban} xem đầu tiên.',
    romance: 'Đêm qua sao sáng lắm, {ta} cứ nghĩ giá có {ban} ngồi cạnh cùng ngắm thì hay biết mấy.',
  },
  bram: {
    far: 'Chào, {ta} là Bram, mạo hiểm giả hay chui hang cổ. Tiệm mới à? Thơm thật, khác hẳn mùi đá ẩm trong hang.',
    close: 'Về làng là chân {ta} tự đi tới tiệm {ban}. Có món gì mới không, kể {ta} nghe với!',
    romance: 'Leo cả ngày trên vách đá, {ta} chỉ mong được về nhìn thấy {ban}. Thế là đủ mệt mỏi tan hết.',
  },
  aria: {
    far: 'Chào {ban}. {Ta} là Aria, gác rừng phía Đông. Tiện đường tuần tra nên ghé xem tiệm mới.',
    close: 'Chị đứng trên chòi canh nhìn thấy khói vạc tiệm em là biết em dậy rồi. Hôm nay để chị ngồi đây một lát nhé.',
    romance: 'Chị vừa xin đổi ca gác để được về sớm. Em đoán xem chị về sớm vì ai nào?',
  },
  kael: {
    far: 'Tiệm mới à. {Ta} là Kael, đi săn. Cần lông chim thì ghé sạp.',
    close: 'Em đấy à. Anh có để riêng cho em mấy chiếc lông vũ đẹp nhất, không bán cho ai đâu.',
    romance: '…Anh ghé qua thôi. Không có việc gì cả. Chỉ là muốn gặp em.',
  },
  moc_lan: {
    far: 'Dạ, em chào {ban} ạ! Em là Mộc Lan, nhà em chăn cừu trên Đồng Cỏ. {Ban} mới về làng hả?',
    close: '{Ban} ơi, con cừu đốm nhà em nhớ {ban} lắm đó, sáng nay nó cứ kêu be be về phía tiệm hoài!',
  },
  luc_dien: {
    far: 'Chào cháu. Bác là Lục Điền, trồng gừng với quế ngoài đồi. Tiệm mới cần gia vị thì cứ hỏi.',
    close: 'Cháu ơi, bác để phần mẻ quế thơm nhất vụ này cho cháu đây, người khác hỏi mua bác cũng không bán.',
  },
  lao_thao: {
    far: 'Khụ… chủ tiệm mới đấy à. Lão là Thảo Nguyên, buôn dược liệu đường xa. Cần gì thì xem xe hàng của lão.',
    close: 'Khụ khụ, cháu đây rồi. Lão đi khắp vùng mà chẳng ghé đâu thấy dễ chịu bằng tiệm của cháu.',
  },
  lancel: {
    far: 'Em… em chào {ban} ạ! Em là Lancel, kỵ sĩ tập sự gác cổng Nam. Em tiện đường ghé xem tiệm thôi ạ!',
    close: '{Ban} ơi! Hôm nay em đánh trúng tấm khiên của Đội trưởng Garen ba lần liền đó, em muốn kể {ban} nghe đầu tiên!',
  },
  garen: {
    far: 'Đội trưởng vệ binh Garen. Chú ghé xem tình hình tiệm mới. Có gì bất thường thì báo vệ binh.',
    close: 'Cháu đấy à. Hôm nay đội chú trực yên ổn, nên chú ghé ngồi nghỉ ở đây một lát.',
  },
  linh_lan: {
    far: 'Chào em! Chị là Linh Lan, làm giấy với may vá ở xưởng gần chợ. Tiệm em xinh quá, chị ghé xem chút nhé!',
    close: 'Em ơi, chị may cho em cái túi đựng thảo mộc nhỏ nè, chị thêu cả tên em lên góc nữa đó!',
    romance: 'Cả buổi ngồi thêu mà chị toàn nghĩ đến em, kim đâm vào tay mấy lần luôn. Em phải chịu trách nhiệm đó nha.',
  },
  ba_tung: {
    far: 'Chào cháu. Bác là Bá Tùng, thợ mộc. Kệ tủ trong tiệm cũ rồi, cần đóng mới thì sang xưởng bác.',
    close: 'Cháu đấy à. Bác vừa chạm cho cháu cái tay nắm cửa hình lá ngải, lắp vào tiệm là đẹp lắm.',
  },
  da_huong: {
    far: 'Chào em! Chị là Dạ Hương, hái hoa rừng. Tiệm em thơm quá, chị ghé xem có cần hoa gì không nè!',
    close: 'Em ơi, sáng nay chị hái được bông bỉ ngạn đầu mùa, chị giữ lại tặng em chứ không bán cho ai đâu!',
    romance: 'Chị hái cả giỏ hoa mà chẳng bông nào đẹp bằng lúc em cười. Ừ, chị nói thật đấy!',
  },
  huu_dien: {
    far: 'Ha ha, chào cháu! Bác là Hữu Điền, có vườn nho cuối làng. Tiệm mới mở thì nếm thử chùm nho của bác đi!',
    close: 'Cháu ơi, chùm nho ngọt nhất giàn năm nay bác cắt riêng cho cháu đây, bác gái nhà bác còn ghen đấy!',
  },
  phong_vu: {
    far: 'Chào em, anh là Phong Vũ, đi trinh sát rừng sâu. Thấy tiệm sáng đèn nên tạt vào xem.',
    close: 'Vừa ra khỏi rừng là anh ghé đây trước, còn chưa kịp về nhà. Em có khỏe không?',
    romance: 'Đi trinh sát mấy ngày, đêm nào anh cũng nhìn về phía làng mà nhớ em. Giờ thì được gặp rồi.',
  },
  tuyet_lan: {
    far: '{Ban} là chủ tiệm này à. …{Ta} chỉ ghé xem.',
    close: 'Em. …Chị đi đường xa về, ghé đây trước tiên. Đừng hỏi vì sao.',
    romance: 'Ở phương Bắc tuyết lạnh lắm, nhưng nghĩ tới em là chị thấy ấm. …Đừng nói với ai chị nói câu này.',
  },
  thao_chi: {
    far: 'Chào mừng {ban} đến Hội Mạo Hiểm Giả Làng Sương! Chị là Thảo Chi, lễ tân. {Ban} cần đăng ký ủy thác hay xem bảng nào?',
    close: 'A, em đến rồi! Chị vừa pha ấm trà trong quầy, ngồi đây nói chuyện với chị một lát rồi hẵng xem bảng ủy thác nhé.',
    romance: 'Em đến rồi à… Chị đóng dấu nhầm hai tờ ủy thác vì cứ ngóng cửa xem em tới chưa đó.',
  },
  nguyet_linh: {
    far: 'Chào {ban}. {Ta} là Nguyệt Linh, từ Rừng Bạc tới. Mùi thảo mộc ở đây làm {ta} nhớ quê nhà.',
    close: 'Em ơi, gió hôm nay mang hương thông Rừng Bạc. Chị muốn chia với em đầu tiên.',
    romance: 'Ở Rừng Bạc người ta tin rằng gió mang theo tên người thương. Hôm nay gió gọi tên em mãi đấy.',
  },
  thiet_hung: {
    far: 'Chào cháu. Chú là Thiết Hùng, cầm khiên với rìu trong Hội. Tiệm có thuốc trị thương thì chú ghé mua.',
    close: 'Khà khà, cháu đây rồi! Chú vừa đi chuyến về, ghé tiệm cháu trước rồi mới về Hội báo cáo.',
  },
  to_tam: {
    far: '…Chủ tiệm mới à. {Ta} đi ngang qua thôi.',
    close: 'Ê em. Chị đi một vòng mái nhà quanh làng rồi, chỗ nào cũng yên. Giờ ngồi đây với em chút.',
    romance: 'Chị đứng trên mái nhà đối diện nhìn em làm việc nãy giờ. …Thì sao, chị thích nhìn em mà.',
  },
  minh_khoi: {
    far: 'Chào {ban}, anh là Minh Khôi, pháp sư tập sự. Cây trượng của anh rung lên khi đi ngang tiệm, nên anh ghé xem.',
    close: 'Em ơi! Anh vừa nghĩ ra một bùa chú mới, nhưng phải đọc cho em nghe trước rồi mới dám thử.',
    romance: 'Viên hổ phách trên trượng anh cứ sáng lên mỗi khi đến gần em. Anh nghĩ nó biết anh thích em rồi.',
  },
  ayinviel: {
    far: '…Đừng để ý {ta}. {Ta} chỉ trú sương một lát.',
    close: 'Lại là {ban}. …Ừ, {ta} cố ý ghé đấy. Ở đây {ta} không phải giấu cặp sừng.',
  },
  illiasviel: {
    far: '…Nhà giả kim. {Ta} chỉ nghỉ chân.',
    close: 'Lại gặp {ban}. Con ngựa của {ta} quen đường tới đây trước cả {ta} rồi.',
  },
  ba_loc: {
    far: 'Chào cháu, bác là Bá Lộc, buôn gia vị phương xa. Tiệm mới à? Bác ghé xem có cần hàng gì không.',
    close: 'Haha, cháu ơi! Chuyến này bác đem về hũ mật quế ngon nhất xứ, để dành riêng cho cháu đấy!',
  },
  brorin: {
    far: 'Hừm. Nhà giả kim mới. {Ta} là Brorin. Có khoáng thạch tốt thì {ta} mua.',
    close: 'Hà! Cháu đây rồi. Ta đào được viên thạch anh đẹp nhất mùa, giữ lại cho cháu chứ không bán.',
  },
};

// ---------------------------------------------------------------------------
// Work stories told only once close (and when dating). Several per NPC.
// ---------------------------------------------------------------------------
export const BOND_WORK_LINES: Record<NpcId, string[]> = {
  rowan: [
    'Hồi mới vào đội tuần, {ta} sợ bóng tối lắm, đêm nào cũng đếm sao cho đỡ run. Giờ thì {ta} thuộc tên gần hết chòm sao trên cổng Bắc rồi.',
    'Trên cột gác cổng Bắc có một vết khắc nhỏ hình con sói. {Ta} khắc nó năm mười lăm tuổi, đêm đầu tiên được cầm giáo. Chưa ai biết là {ta} đâu.',
    'Ba {ta} cũng từng gác cổng Bắc. Mỗi lần đứng đúng chỗ ông hay đứng, {ta} lại thấy như ông vẫn ở đó trông chừng.',
  ],
  gorm: [
    'Lưỡi rìu đầu tiên bác rèn bị nứt ngay lần thử đầu. Sư phụ bác không mắng, chỉ bảo "thép biết người vội". Bác nhớ câu đó tới giờ.',
    'Cái búa bác đang dùng là của vợ bác để lại. Bà ấy cũng biết rèn đấy, tay còn khéo hơn bác.',
    'Đêm nào không ngủ được, bác nhóm lò lên ngồi nhìn lửa. Lửa không hỏi han gì, mà lại làm người ta thấy yên.',
  ],
  ti_na: [
    'Em kể {chị|anh} nghe bí mật nha: em có một cái bản đồ kho báu tự vẽ, giấu dưới gầm giường. Chỗ đánh dấu chữ X là… tiệm {chị|anh} đó!',
    'Hôm trước em lạc trong Rừng Sương một chút xíu thôi, em không khóc đâu. Em nhớ {chị|anh} bảo đi theo mùi bạc hà là về được làng.',
    'Lớn lên em muốn làm hiệp sĩ như anh Rowan, nhưng em sẽ mang theo thật nhiều thuốc của {chị|anh} để cứu người.',
  ],
  linnea: [
    'Trong sổ hoa của em có một trang để trống. Em để dành ép bông hoa đầu tiên {chị|anh} tặng em đó.',
    'Có hôm em mơ thấy mình biến thành bông hoa chuông, {chị|anh} hái em về cắm trong tiệm. Em thấy vui lắm luôn.',
    'Anh Leif hay trêu em nhút nhát, nhưng ở chỗ {chị|anh} em không thấy sợ gì hết.',
  ],
  ba_may: [
    'Hồi trẻ bà cũng mở một tiệm thuốc nhỏ ở đầu làng. Rồi chiến tranh tới, bà phải đóng cửa. Thấy cháu thắp đèn tiệm này, bà như thấy lại chính mình.',
    'Cây ngải đắng góc vườn là ông nhà bà trồng. Ông đi lâu rồi mà năm nào nó cũng lên xanh tốt, như nhắc bà đừng buồn.',
    'Bà có cuốn sổ chép tay mấy bài thuốc cổ. Khi nào bà thấy cháu sẵn sàng, bà sẽ đưa cho cháu.',
  ],
  lyra: [
    'Học viện hoàng gia từng đuổi {ta} vì dám nói các vì sao đổi chỗ. Giờ nhìn lại, {ta} mừng vì đã tới Làng Sương.',
    'Đêm {ta} sinh ra có sao chổi bay qua. Mẹ {ta} bảo đó là điềm "kẻ lang thang". Có lẽ bà nói đúng, cho đến khi {ta} dừng chân ở đây.',
    'Có một vì sao nhỏ phía Đông mà chưa sách nào ghi tên. {Ta} đã lén đặt tên cho nó rồi, nhưng chưa dám nói với ai.',
  ],
  bram: [
    'Có lần {ta} bị kẹt dưới hang suốt hai ngày vì sạt đá. Lúc đó {ta} chỉ nghĩ, nếu ra được thì việc đầu tiên là về uống trà ở tiệm {ban}.',
    'Chiếc móc neo của {ta} là quà của một người bạn đã không trở về từ Hang Rồng. {Ta} mang nó theo để cậu ấy được đi tiếp cùng {ta}.',
    '{Ta} sưu tầm hổ phách có côn trùng bên trong. Mỗi viên như một khoảnh khắc bị giữ lại mãi mãi. Có lúc {ta} ước giữ lại được vài khoảnh khắc ở đây.',
  ],
  aria: [
    'Cây cung này chị tự làm năm mười bốn tuổi, từ cành sồi bị sét đánh. Người ta bảo gỗ sét đánh là gỗ xui, nhưng nó chưa bắn trượt lần nào.',
    'Có một con cú trắng hay đậu trên chòi canh của chị mỗi tối. Chị gọi nó là Sương. Đêm nào nó không tới là chị thấy trống trải.',
    'Chị chọn gác rừng vì ở trên cao chẳng ai hỏi chị nghĩ gì. Vậy mà giờ chị lại xuống đây kể hết cho em nghe.',
  ],
  kael: [
    'Anh học săn từ ông nội. Ông dạy anh lấy đủ thì thôi, rừng cho mình bao nhiêu thì trả lại rừng bấy nhiêu.',
    'Anh không giỏi nói chuyện với người. Với thú rừng thì dễ hơn, chúng không cần mình nói gì cả.',
    'Mùa đông năm ngoái anh cứu được một con hươu non mắc bẫy. Giờ nó lớn rồi, thỉnh thoảng vẫn đứng ở bìa rừng nhìn anh.',
  ],
  moc_lan: [
    'Em đặt tên cho từng con cừu trong đàn đó. Con hay đi lạc nhất em đặt tên giống {ban}, vì nó lúc nào cũng chạy vào rừng hái gì đó!',
    'Ba em đi buôn len xa lắm, ba tháng mới về một lần. Những lúc nhớ ba, em ra đồi ngồi nhìn đường cái.',
    'Em đang tập đan một cái khăn len cho {ban}. Còn lệch mấy hàng, {ban} đừng chê nha.',
  ],
  luc_dien: [
    'Mảnh vườn gừng này bác khai hoang từ đất đá sỏi. Ba năm đầu chẳng được củ nào, ai cũng bảo bác dại. Giờ thì cả làng ăn gừng nhà bác.',
    'Con trai bác lên kinh đô học rồi, chẳng mấy khi về. Thấy cháu chăm chỉ thế này, bác lại nhớ nó.',
    'Bác có một hạt cà phê giống quý, cất trong hộp thiếc. Bác định để dành trồng vào năm nào thật đặc biệt.',
  ],
  lao_thao: [
    'Khụ… lão đi buôn bốn mươi năm, qua không biết bao nhiêu làng. Làng Sương là nơi đầu tiên lão muốn dừng lại hẳn.',
    'Ngày trước lão có một người học trò, giỏi lắm. Nó bỏ đi theo đoàn buôn khác. Lão không giận, chỉ mong nó sống tốt.',
    'Cái lọ thủy tinh xanh lão hay đeo bên hông là của mẹ lão. Trong đó đựng nắm đất quê nhà, đi đâu lão cũng mang theo.',
  ],
  lancel: [
    'Em kể {ban} nghe nè, thật ra em sợ ngựa lắm. Kỵ sĩ gì mà sợ ngựa chứ… {Ban} đừng nói với Đội trưởng nha!',
    'Nhà em nghèo, em làm kỵ sĩ để mẹ khỏi phải đi giặt thuê nữa. Tháng nào lĩnh lương em cũng gửi về hết.',
    'Em tập kiếm thêm mỗi tối sau giờ gác. Em muốn sau này đủ giỏi để bảo vệ được cả tiệm của {ban}.',
  ],
  garen: [
    'Chú mất một người lính trong trận lũ năm ấy. Từ đó, chú bắt cả đội kiểm tra đê mỗi sáng, dù ai cũng thấy phiền.',
    'Tấm khiên chú dùng có vết lõm to ở giữa. Đó là cú đỡ cứu mạng Rowan khi cậu ta còn là lính mới. Chú không cho ai gò lại.',
    'Người ta nghĩ chú nghiêm khắc. Chú chỉ không muốn phải báo tin xấu cho thêm gia đình nào nữa.',
  ],
  linh_lan: [
    'Hồi nhỏ chị bị chê vụng về, may cái áo đầu tiên lệch cả hai tay. Chị vẫn giữ nó, để nhớ mình đã đi được bao xa.',
    'Mỗi tấm nhãn thuốc chị làm cho tiệm em, chị đều giấu một bông hoa nhỏ ở góc. Em để ý thử xem!',
    'Chị mơ có ngày mở một xưởng lớn, dạy may cho các cô gái trong làng để ai cũng tự lo được cho mình.',
  ],
  ba_tung: [
    'Cây sồi già ở cuối làng là bác với bà nhà trồng hôm cưới. Bác chưa bao giờ nỡ đốn một cành nào của nó.',
    'Bác từng đóng cả một con thuyền, định đi xem biển. Rồi già lúc nào không hay. Con thuyền vẫn nằm sau xưởng đấy.',
    'Thanh kiếm gỗ bác đẽo cho thằng Leif, bác dùng gỗ tuyết tùng tốt nhất. Đừng kể với nó, kẻo nó kiêu.',
  ],
  da_huong: [
    'Chị hái hoa từ năm lên bảy, theo mẹ lên triền đồi. Mẹ dạy chị cúi đầu cảm ơn từng bụi hoa trước khi hái.',
    'Hoa bỉ ngạn người ta sợ vì gắn với chuyện chia ly. Chị lại thích nó, vì nó nở rực nhất khi chẳng còn lá nào.',
    'Có một thung lũng hoa chỉ mình chị biết đường vào. Ngày nào đó chị sẽ dẫn em tới, hứa đấy.',
  ],
  huu_dien: [
    'Giàn nho đầu tiên của bác chết sạch vì sương giá. Bác ngồi khóc giữa vườn như con nít. Rồi năm sau trồng lại, lần này bác che kỹ.',
    'Rượu nho bác ủ năm nào cũng để riêng một bình chôn dưới gốc nho già. Bác định khui vào ngày nào làng có tin vui lớn.',
    'Bác gái nhà bác hay cằn nhằn, nhưng tối nào cũng để phần bác bát canh nóng. Bốn mươi năm rồi không sai ngày nào.',
  ],
  phong_vu: [
    'Có một con đường mòn trong Rừng Sương anh chưa bao giờ ghi lên bản đồ. Đó là đường anh đi những lúc muốn ở một mình.',
    'Anh từng bị lạc trong sương ba ngày. Thứ giữ anh tỉnh táo là nghĩ tới mùi khói bếp ở làng. Giờ thì anh nghĩ tới mùi tiệm em.',
    'Anh học trinh sát vì muốn biết mọi lối đi, để không bao giờ phải đứng nhìn ai đó lạc đường mà không cứu được.',
  ],
  tuyet_lan: [
    'Chị rời phương Bắc vì một lời thề với thầy. Thầy mất rồi, nhưng chị vẫn giữ lời thề đó.',
    'Thanh kiếm bạc này từng gãy một lần. Bác Gorm rèn lại cho chị, không lấy tiền. Từ đó chị tin người làng này.',
    'Ở quê chị, người ta không nói "nhớ". Họ chỉ để một ngọn đèn ở cửa sổ. …Chị đang tập nói thẳng ra.',
  ],
  thao_chi: [
    'Chị từng là mạo hiểm giả đấy. Bị thương ở chân một lần rồi thôi, chuyển sang ngồi quầy. Lúc đầu buồn lắm, giờ thì quen rồi.',
    'Mỗi tờ ủy thác treo lên, chị đều thầm cầu cho người nhận được bình an trở về. Chưa ai biết chị làm thế đâu.',
    'Trong ngăn kéo quầy chị có một cuốn sổ ghi tên mọi mạo hiểm giả đã qua Hội. Tên em cũng có trong đó, ở trang đầu luôn.',
  ],
  nguyet_linh: [
    'Người Elf sống lâu lắm. Chị đã thấy bạn bè loài người già đi rồi rời bỏ chị. Vì vậy chị từng tự dặn không thân với ai nữa.',
    'Ở Rừng Bạc, chị có một cây bạch dương mang tên mình. Chị chưa về thăm nó gần một trăm năm rồi.',
    'Mũi tên đầu tiên chị bắn là để cứu một đứa trẻ loài người. Có lẽ từ ngày đó chị đã định sẵn sẽ đi về phía làng người.',
  ],
  thiet_hung: [
    'Tấm khiên này đã đỡ cho ba đồng đội. Chú không giỏi gì khác, chỉ giỏi đứng chắn phía trước thôi.',
    'Chú có đứa con gái ở làng bên, đã lâu không gặp. Mỗi lần đi qua, chú chỉ dám đứng xa nhìn.',
    'Ai cũng nghĩ chú không biết sợ. Chú sợ chứ, nhưng chú sợ người khác bị thương hơn.',
  ],
  to_tam: [
    'Chị không phải sinh ra làm thích khách. Chị học cách trốn vì từ nhỏ đã phải trốn. Giờ chị dùng nó để bảo vệ người khác.',
    'Cặp song kiếm này có tên đấy. Một cây tên Lặng, một cây tên Thở. Chị chưa kể với ai cái tên ấy.',
    'Đêm nào chị cũng đi một vòng trên mái nhà quanh làng. Không phải nhiệm vụ đâu, chị chỉ muốn chắc là mọi người ngủ yên.',
  ],
  minh_khoi: [
    'Anh trượt kỳ thi pháp sư ba lần rồi. Lần nào cũng run tay ở bùa chú cuối. Em đừng nói với chị Lyra nha.',
    'Viên hổ phách trên trượng là anh tự tìm trong Hang Tinh Thể, đi một mình, lúc mới mười hai tuổi. Mẹ anh mắng suốt một tháng.',
    'Anh muốn làm pháp sư để chữa bệnh, không phải để đánh nhau. Hơi giống em làm thuốc đấy, nghĩ vậy anh thấy vui.',
  ],
  ayinviel: [
    'Ở làng cũ, người ta ném đá vào {ta} vì cặp sừng. {Ta} học cách đi trong bóng tối từ dạo đó.',
    'Chiếc đèn lồng này là của một bà lão từng cho {ta} trú mưa. Bà không sợ {ta}. Bà là người đầu tiên như thế, {ban} là người thứ hai.',
    '{Ta} đang tìm nơi mình sinh ra. Mỗi mạch ma lực {ta} lần theo, {ta} đều mong nó dẫn về đó.',
  ],
  illiasviel: [
    'Quân đoàn của {ta} không còn nữa. {Ta} là người cuối cùng mang huy hiệu ấy. Vì vậy {ta} không nói tên nó.',
    '{Ta} từng thề không dừng lại ở đâu quá một đêm. Làng này khiến {ta} phá lời thề đó nhiều lần rồi.',
    'Con ngựa của {ta} tên là Bình Minh. Nó là thứ duy nhất {ta} còn giữ được từ chiến trường.',
  ],
  ba_loc: [
    'Bác đi buôn từ năm mười hai tuổi, ngồi trên nóc xe hàng của cha. Cả đời bác chưa ngủ ở đâu quá một tuần, trừ làng này.',
    'Có một gia vị bác tìm cả đời chưa thấy: hạt tiêu trắng mọc trên núi lửa. Cha bác kể về nó trước khi mất.',
    'Bác hay cười to, vì đi đường xa mà không cười thì buồn lắm cháu ạ.',
  ],
  brorin: [
    'Quê ta ở dưới lòng núi, nơi không bao giờ thấy mặt trời. Lần đầu lên mặt đất, ta khóc vì chói mắt. Đừng kể với ai.',
    'Ta rời quê vì hầm mỏ sập, mất cả đội đào. Ta vẽ bản đồ cho bọn trẻ trong Hội để chuyện đó không lặp lại.',
    'Cái đèn lồng này chưa tắt từ ngày ta rời quê. Ta thề sẽ để nó cháy cho tới khi tìm được nơi mới để gọi là nhà.',
  ],
};

// ---------------------------------------------------------------------------
// Romance farewells (only the 13 NPCs with a romance branch).
// ---------------------------------------------------------------------------
export const ROMANCE_FAREWELLS: Partial<Record<NpcId, string>> = {
  rowan: '{Ta} phải về ca gác rồi. Tối nay {ta} đi tuần ngang qua đây, nhớ để đèn cho {ta} nhìn thấy nhé.',
  lyra: '{Ta} về thư quán đây. Tối nay ngước lên trời nhé, {ta} sẽ chỉ cho {ban} ngôi sao {ta} đặt tên theo {ban}.',
  bram: '{Ta} đi chuẩn bị dây thừng đây. Chuyến này {ta} hứa về sớm, vì có người đang chờ.',
  aria: 'Chị về chòi canh đây. Em nhìn lên đồi thông thì sẽ thấy chị đang nhìn xuống đó.',
  kael: 'Anh về đây. …Mai anh lại tới. Không cần lý do.',
  linh_lan: 'Chị về xưởng đây, nhưng mà để quên tim ở đây mất rồi. Em giữ cẩn thận giùm chị nha!',
  da_huong: 'Chị đi hái hoa đây. Bông đẹp nhất hôm nay vẫn là của em, như mọi ngày.',
  phong_vu: 'Anh lại phải vào rừng rồi. Em đừng lo, anh biết đường về, vì đường về luôn có em.',
  tuyet_lan: '…Chị đi. Để đèn ở cửa sổ nhé. Chị sẽ nhìn thấy.',
  thao_chi: 'Chị về quầy đây. Có ủy thác nào khó thì để chị xếp cho người khác, em ở yên trong làng với chị nhé.',
  nguyet_linh: 'Chị về rừng một lát thôi. Với người Elf thì một ngày ngắn lắm, nhưng xa em thì dài thật đấy.',
  to_tam: 'Chị đi tuần mái nhà đây. Em không thấy chị đâu cũng đừng lo, chị luôn ở gần thôi.',
  minh_khoi: 'Anh về học bùa tiếp đây. Hôm nay anh mà đọc đúng bùa thì là nhờ em đấy.',
};

// ---------------------------------------------------------------------------
// Shared lines by personality.
// ---------------------------------------------------------------------------

/** Far, open-hearted NPCs: a polite lead-in before they chat on. */
export const TALK_OPENER_FAR: string[] = [
  'À, {ban} hỏi thì {ta} kể nhé.',
  '{Ta} mới quen {ban} mà đã kể lể rồi, {ban} đừng cười nhé.',
];

/** Far, ordinary NPCs: they let one sentence slip, then change the subject. */
export const TALK_DEFLECT_FAR: string[] = [
  '…À mà thôi, chuyện của {ta} có gì đâu. Tiệm {ban} hôm nay đông khách không?',
  '…Thôi, kể chuyện đó làm gì. Dạo này trời đẹp nhỉ?',
];

/** Far, guarded NPCs: they keep to polite small talk and say nothing about themselves. */
export const TALK_SOCIAL_FAR: string[] = [
  'Hôm nay trời quang.',
  'Làng này yên ổn.',
  'Tiệm sạch sẽ. Tốt.',
  'Sương sáng nay dày.',
];

/** Close / dating: a line added after a close-only story. */
export const TALK_CLOSERS: Record<VisitTone, Record<'close' | 'romance', string[]>> = {
  warm: {
    close: ['Kể với {ban} là {ta} thấy vui cả ngày.', 'Chuyện gì {ta} cũng muốn kể cho {ban} nghe trước tiên.'],
    romance: ['Lúc nào kể chuyện, {ta} cũng muốn {ban} là người nghe đầu tiên.', 'Có {ban} ngồi nghe, chuyện gì cũng thành chuyện vui.'],
  },
  neutral: {
    close: ['Chắc chỉ {ban} mới chịu nghe {ta} kể mấy chuyện này.', 'Với {ban} thì {ta} nói được nhiều hơn một chút.'],
    romance: ['Có {ban} nghe, chuyện nhỏ cũng thành chuyện vui.', '{Ta} kể nhiều thế này là vì {ban} đấy.'],
  },
  reserved: {
    close: ['Chuyện này {ta} ít kể với ai.', '…{Ta} không hay nói nhiều thế đâu.'],
    romance: ['…Đừng cười {ta}. Chỉ với {ban}, {ta} mới nói thế này.', 'Chỉ có {ban} được nghe thôi.'],
  },
};

/** Tea when still a stranger: ordinary and guarded NPCs just thank you. */
export const TEA_FAR: Record<VisitTone, string[]> = {
  warm: [],
  neutral: ['Cảm ơn {ban}, trà ngon lắm.', 'Trà thơm thật. Cảm ơn {ban} nhé.'],
  reserved: ['…Cảm ơn.', 'Ừ. Trà được.'],
};

/** Farewell while still a stranger. */
export const FAREWELL_FAR: Record<VisitTone, string[]> = {
  warm: ['Thôi {ta} không làm phiền {ban} nữa, chào nhé!', 'Gặp {ban} vui ghê, hôm khác {ta} lại ghé!'],
  neutral: ['{Ta} đi đây. Chào {ban}.', 'Vậy {ta} về. Hôm khác gặp lại.'],
  reserved: ['{Ta} đi.', '…Chào.'],
};

/** Farewell once close: added after the NPC's own farewell. */
export const FAREWELL_CLOSE_TAIL: Record<VisitTone, string[]> = {
  warm: ['Nhớ giữ sức đấy, {ta} lo cho {ban} lắm.', 'Có gì cần thì gọi {ta} một tiếng nha!'],
  neutral: ['Đừng làm việc quá khuya đấy.', 'Giữ sức khỏe nhé.'],
  reserved: ['…Giữ gìn.', 'Đừng thức khuya.'],
};

/** First sentence of a line (for NPCs who let one sentence slip). */
export function firstSentence(text: string): string {
  const m = text.match(/^(.+?[.!?…])(\s|$)/);
  return m ? m[1] : text;
}

/** Every shared line, keyed for the story page and the self-check. */
export function allSharedBondLines(): { key: string; text: string }[] {
  const out: { key: string; text: string }[] = [];
  const list = (key: string, arr: string[]) => arr.forEach((text, i) => out.push({ key: `${key}.${i}`, text }));
  const byTone = (key: string, t: Record<VisitTone, string[]>) =>
    (Object.keys(t) as VisitTone[]).forEach((tone) => list(`${key}.${tone}`, t[tone]));
  list('openerFar', TALK_OPENER_FAR);
  list('deflectFar', TALK_DEFLECT_FAR);
  list('socialFar', TALK_SOCIAL_FAR);
  (Object.keys(TALK_CLOSERS) as VisitTone[]).forEach((tone) => {
    list(`closer.${tone}.close`, TALK_CLOSERS[tone].close);
    list(`closer.${tone}.romance`, TALK_CLOSERS[tone].romance);
  });
  byTone('teaFar', TEA_FAR);
  byTone('farewellFar', FAREWELL_FAR);
  byTone('farewellCloseTail', FAREWELL_CLOSE_TAIL);
  return out;
}
