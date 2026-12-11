/**
 * Late-Night Emergency Story Events (19:00 – 07:00 After-Hours Exceptions).
 * Normally, regular villagers do not visit the apothecary after 19:00.
 * However, urgent after-hours story incidents can bring an NPC knocking at the
 * shop door in the middle of the night for emergency apothecary aid.
 */

import { HerbId, NpcId, PotionId } from '../types/game';

export type NightEmergencyId =
  | 'emergency_forest_poison'
  | 'emergency_frost_chill'
  | 'emergency_child_fever'
  | 'emergency_mine_exhaustion';

export interface EmergencyDialogueLine {
  speaker: string;
  text: string;
}

export interface NightEmergencyDef {
  id: NightEmergencyId;
  npcId: NpcId;
  title: string;
  knockToast: string;
  urgencyTag: string;
  storyLines: EmergencyDialogueLine[];
  potionRequestPrompt: string;
  acceptedPotions: PotionId[];
  rewardGoldBonus: number;
  rewardReputation: number;
  rewardHearts: number;
  secondaryHeartNpcId?: NpcId;
  rewardHerbs: { herbId: HerbId; amount: number }[];
  resolvedDialogue: string;
  freeGiftDialogue: string;
  firstAidDialogue: string;
}

export const NIGHT_EMERGENCY_ORDER: NightEmergencyId[] = [
  'emergency_forest_poison',
  'emergency_child_fever',
  'emergency_frost_chill',
  'emergency_mine_exhaustion',
];

export const NIGHT_EMERGENCY_DEFS: Record<NightEmergencyId, NightEmergencyDef> = {
  emergency_forest_poison: {
    id: 'emergency_forest_poison',
    npcId: 'phong_vu',
    title: 'Khẩn Cấp Đêm Khuya: Trinh Sát Dính Bào Tử Rừng Đêm',
    knockToast: 'Cốc! Cốc! Có tiếng gõ cửa gấp gáp ngoài tiệm thuốc lúc đêm muộn — Phong Vũ đang cần cấp cứu!',
    urgencyTag: 'Cấp Cứu Đêm Khuya · Rừng Sương',
    storyLines: [
      {
        speaker: 'Phong Vũ',
        text: 'Cốc, cốc! {Ban} ơi, còn thức không? Xin lỗi làm phiền giờ nghỉ tiệm, nhưng anh đang cần gấp thuốc giải độc!',
      },
      {
        speaker: 'Bạn (Chủ tiệm)',
        text: '{Xung} mở cửa ngay đây! {Goi} thở dốc thế kia, ngoài rừng vừa xảy ra chuyện gì vậy{ạ}?',
      },
      {
        speaker: 'Phong Vũ',
        text: 'Chiều muộn đội tuần tra bị sương bào tử tím quét trúng ở bìa Rừng Sương. Đồng đội anh đang tê cứng tay chân ngoài trạm gác — giờ này cả làng ngủ cả rồi, chỉ còn tiệm của {ban} cứu kịp thôi!',
      },
      {
        speaker: 'Phong Vũ',
        text: '{Ban} có sẵn Thuốc Giải Độc Rừng, Thuốc Hồi Sức hay Thần Dược Thanh Tẩy không? Nếu chưa có, anh đứng chờ ở cửa để {ban} nhóm vạc pha gấp giúp anh với!',
      },
    ],
    potionRequestPrompt:
      'Phong Vũ đang chờ gấp một bình thuốc giải độc hoặc hồi sức để mang ra trạm gác cứu đồng đội trong đêm!',
    acceptedPotions: ['forest_antidote', 'ruby_vitality', 'sacred_panacea', 'nacre_purifier'],
    rewardGoldBonus: 55,
    rewardReputation: 4,
    rewardHearts: 3,
    rewardHerbs: [
      { herbId: 'glowfern', amount: 2 },
      { herbId: 'night_orchid', amount: 2 },
    ],
    resolvedDialogue:
      'Cảm ơn {ban} nhiều lắm! Có bình thuốc này là đồng đội anh qua cơn nguy kịch ngay đêm nay rồi. Mai trời sáng anh ghé tạ lễ thêm, giờ {ban} đóng cửa nghỉ sớm đi nhé!',
    freeGiftDialogue:
      '{Ban} không chịu lấy tiền sao? Ngại quá, thế thì ít thảo mộc quý anh vừa tìm được ngoài rừng này {ban} nhất định phải giữ lấy làm quà cảm ơn nhé! Cứu mạng đồng đội anh lớn lắm!',
    firstAidDialogue:
      'Không sao đâu, bọc lá thảo mộc sơ cứu {ban} gói gấp thế này cũng đủ cầm chừng đến sáng rồi. Cảm ơn {ban} đã mở cửa giúp anh giữa đêm khuya nhé!',
  },

  emergency_child_fever: {
    id: 'emergency_child_fever',
    npcId: 'ba_may',
    title: 'Khẩn Cấp Đêm Khuya: Cơn Sốt Đêm Của Bé Linnea',
    knockToast: 'Cốc! Cốc! Bà Mây hớt hải gõ cửa tiệm thuốc giữa đêm — bé Linnea đang lên cơn sốt!',
    urgencyTag: 'Cấp Cứu Đêm Khuya · Làng Sương',
    storyLines: [
      {
        speaker: 'Bà Mây',
        text: 'Cháu {gái|trai} ơi, bà biết tiệm đóng cửa nghỉ rồi nhưng bà chẳng biết gõ cửa nhà ai giờ này nữa...',
      },
      {
        speaker: 'Bạn (Chủ tiệm)',
        text: '{Goi} vào nhà ngồi thở một chút đã{ạ}! Trời khuya lạnh lắm, có chuyện gì gấp thế {goi}?',
      },
      {
        speaker: 'Bà Mây',
        text: 'Chiều nay hai anh em nhà Leif với Linnea mải hái hoa ngoài đồi bị dính trận mưa sương. Đêm nay bé Linnea bỗng phát sốt nóng, trằn trọc mãi chẳng chợp mắt được.',
      },
      {
        speaker: 'Bà Mây',
        text: 'Cháu xem trong tiệm có bình Trà Sương Ngủ, Trà Cúc Thanh Nhiệt hay Sương Oải Hương dịu mát nào không, cho bà mua gấp mang về đắp trán với cho con bé uống nhé!',
      },
    ],
    potionRequestPrompt:
      'Bà Mây đang cần gấp một bình trà thảo mộc dịu mát hoặc thuốc thanh tẩy để hạ sốt cho bé Linnea trong đêm!',
    acceptedPotions: [
      'slumbermist_tea',
      'chamomile_marigold_tea',
      'lavender_calm_mist',
      'cardamom_peace_tea',
      'sacred_panacea',
    ],
    rewardGoldBonus: 48,
    rewardReputation: 4,
    rewardHearts: 3,
    secondaryHeartNpcId: 'linnea',
    rewardHerbs: [
      { herbId: 'chamomile', amount: 3 },
      { herbId: 'lavender', amount: 2 },
    ],
    resolvedDialogue:
      'Ôi quý hóa quá, đúng mùi hoa cúc dịu nhẹ con bé thích! Nhờ cháu mà đêm nay bé Linnea ngủ yên giấc rồi. Cháu cài then cửa nghỉ ngơi kẻo mệt nhé!',
    freeGiftDialogue:
      'Ôi cháu tốt bụng quá, đã thức khuya pha thuốc lại chẳng lấy đồng nào! Bà gửi cháu ít hoa cúc với oải hương vườn nhà hái hồi chiều làm quà cảm tạ, cháu nhớ giữ gìn sức khỏe nhé!',
    firstAidDialogue:
      'Bà cảm ơn cháu đã gói nhanh nắm lá mát giúp bà chườm trán cho con bé. Đêm khuya làm phiền cháu quá, bà về ngay đây!',
  },

  emergency_frost_chill: {
    id: 'emergency_frost_chill',
    npcId: 'tuyet_lan',
    title: 'Khẩn Cấp Đêm Khuya: Gió Băng Tràn Xuống Đèo Bắc',
    knockToast: 'Cốc! Cốc! Tuyết Lan gõ cửa tiệm thuốc giữa đêm khuya — đoàn lữ hành vừa gặp sương giá trên đèo!',
    urgencyTag: 'Cấp Cứu Đêm Khuya · Đèo Băng',
    storyLines: [
      {
        speaker: 'Tuyết Lan',
        text: 'Đèn vạc trong tiệm vẫn còn ấm... May quá, {ban} vẫn chưa ngủ say! Cho chị vào một lát nhé!',
      },
      {
        speaker: 'Bạn (Chủ tiệm)',
        text: 'Áo choàng của {goi} dính đầy tuyết lạnh kìa! Đêm nay trên đèo có bão tuyết sao{ạ}?',
      },
      {
        speaker: 'Tuyết Lan',
        text: 'Đúng vậy. Một đoàn thương nhân đi trễ qua chân Đỉnh Tuyết bị luồng hàn khí bất ngờ quét trúng. Chị vừa đưa họ vào quán trọ nghỉ tạm, nhưng hai người đang rét run đến mức không giữ nổi chén nước ấm.',
      },
      {
        speaker: 'Tuyết Lan',
        text: 'Giờ cần gấp thuốc làm ấm cơ thể như Thuốc Ấm Lò Sưởi, Dầu Hổ Phách Ấm, Thuốc Gừng Cay hoặc Thuốc Hồi Sức. {Ban} giúp chị một bình ngay đêm nay được không?',
      },
    ],
    potionRequestPrompt:
      'Tuyết Lan cần gấp thuốc làm ấm người hoặc hồi sức để mang sang quán trọ cứu đoàn lữ hành bị nhiễm lạnh!',
    acceptedPotions: [
      'hearthfire_tonic',
      'amber_warmth_balm',
      'wool_hearth_salve',
      'spiced_ginger_elixir',
      'ruby_vitality',
    ],
    rewardGoldBonus: 62,
    rewardReputation: 4,
    rewardHearts: 3,
    rewardHerbs: [
      { herbId: 'frost_lotus', amount: 2 },
      { herbId: 'ice_crystal', amount: 2 },
    ],
    resolvedDialogue:
      'Hơi ấm từ bình thuốc tỏa ra tận lòng bàn tay luôn rồi! Thay mặt đoàn thương nhân cảm ơn {ban} rất nhiều — chị gửi ít kỳ thảo băng tuyết cảm tạ, {ban} mau nghỉ ngơi đi nhé!',
    freeGiftDialogue:
      '{Ban} tặng không bình thuốc quý này thật sao? Tấm lòng của {ban} ấm hơn cả lò sưởi nữa! Chị không ép tiền nhưng ít kỳ thảo băng tuyết này {ban} phải nhận lấy làm quà cảm ơn đấy nhé!',
    firstAidDialogue:
      'Gói gừng khô với thảo mộc ấm {ban} đưa tạm cũng giúp họ cầm hơi qua cơn rét rồi. Cảm ơn {ban} đã thức khuya hỗ trợ chị nhé!',
  },

  emergency_mine_exhaustion: {
    id: 'emergency_mine_exhaustion',
    npcId: 'thiet_hung',
    title: 'Khẩn Cấp Đêm Khuya: Đá Sạt Ở Cửa Hang Quặng',
    knockToast: 'Cốc! Cốc! Thiết Hùng gõ cửa tiệm lúc đêm muộn — có thợ mỏ vừa bị trầy xước và choáng bụi đá!',
    urgencyTag: 'Cấp Cứu Đêm Khuya · Hang Quặng',
    storyLines: [
      {
        speaker: 'Thiết Hùng',
        text: 'Khụ... cháu ơi, chú biết quá 7 giờ tối là tiệm nghỉ rồi, nhưng ngoài cửa Hang Quặng vừa sạt một mảng đá nhỏ!',
      },
      {
        speaker: 'Bạn (Chủ tiệm)',
        text: 'Trời ơi, có ai bị thương nặng không {goi}? {Goi} cứ nói rõ tình hình để {xung} lấy thuốc ngay!',
      },
      {
        speaker: 'Thiết Hùng',
        text: 'May mà chú với mấy anh em ở Hội kịp chạy tới kéo hai bác thợ mỏ ra ngoài. Không gãy xương, nhưng ai cũng xây xước tay chân với choáng váng vì hít phải bụi đá lạnh.',
      },
      {
        speaker: 'Thiết Hùng',
        text: 'Chú chạy thẳng qua đây xin gấp bình Thuốc Hồi Sức, Thuốc Nhân Sâm, Rượu Rèn Sắt Than hay Thuốc Định Thần. Nếu thiếu, chú ngồi đợi bên bếp lửa cho cháu pha ngay!',
      },
    ],
    potionRequestPrompt:
      'Thiết Hùng đang chờ gấp một bình thuốc hồi phục thể lực hoặc định thần cho các bác thợ mỏ sau vụ sạt đá!',
    acceptedPotions: [
      'ruby_vitality',
      'mandrake_vigor',
      'iron_coal_blacksmith_draught',
      'moondust_serenity',
      'owleye_philter',
    ],
    rewardGoldBonus: 58,
    rewardReputation: 4,
    rewardHearts: 3,
    rewardHerbs: [
      { herbId: 'iron_ore', amount: 2 },
      { herbId: 'pyrite_cluster', amount: 2 },
    ],
    resolvedDialogue:
      'Khà khà, đúng là dược sư mát tay nhất Làng Sương! Có lọ thuốc này thì hai bác thợ mỏ sáng mai lại khỏe re thôi. Cháu đóng cửa nghỉ ngơi đi nhé, mai chú ghé cảm ơn tiếp!',
    freeGiftDialogue:
      'Chà, cháu hào phóng quá, cứu người chẳng màng vàng bạc! Thôi chú để lại mấy viên quặng đẹp vừa nhặt ngoài mỏ làm quà cảm tạ tấm lòng của cháu, nhớ đóng cửa ngủ sớm nhé!',
    firstAidDialogue:
      'Bọc thuốc đắp sơ cứu cháu chuẩn bị nhanh cũng dịu vết trầy lắm rồi! Chú cảm ơn cháu nhiều, giờ cháu nghỉ sớm kẻo mệt nhé!',
  },
};

export interface ActiveNightEmergency {
  id: NightEmergencyId;
  triggeredDay: number;
  triggeredTimeText: string;
  d100Roll: number;
  storyStep: number;
  storyCompleted: boolean;
}
