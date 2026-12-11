import {
  GatheringSceneId,
  NpcId,
  PotionId,
  PotionItem,
  RelicId,
  getPotionDisplay,
} from '../types/game';

export interface BriefingClueChoice {
  id: string;
  text: string;
  isAccurate: boolean;
  npcReaction: string;
}

export interface ExpeditionStepDef {
  narration: string;
  npcDialogue: string;
  actionLabel: string;
}

export interface RelicQuestDef {
  id: RelicId;
  relicName: string;
  relicImg: string;
  powerSummary: string;
  biomes: GatheringSceneId[];
  locationLabel: string;
  monsterName: string;
  encounterTitle: string;
  encounterStory: string;
  observedClues: string[];
  briefingClues: BriefingClueChoice[];
  contractTitle: string;
  contractDescription: string;
  requiredPotions: PotionId[];
  minGenerousGold: number;
  recommendedGold: number;
  adventurerNpcId: NpcId;
  npcAcceptLine: string;
  expeditionSteps: ExpeditionStepDef[];
  completionDialogue: string;
}

export interface WildEncounterDef {
  id: string;
  biomes: GatheringSceneId[];
  monsterName: string;
  title: string;
  story: string;
  clueNote: string;
  suggestedNpcId: NpcId;
  detourNote: string;
}

export const RELIC_QUEST_ORDER: RelicId[] = ['hat_cauldron', 'levitation_sphere'];

export const RELIC_QUEST_DEFS: Record<RelicId, RelicQuestDef> = {
  hat_cauldron: {
    id: 'hat_cauldron',
    relicName: 'Vạc Đội Mũ Rừng Sương',
    relicImg: '/assets/sprites/decor_hat_cauldron.webp',
    powerSummary:
      'Đặt trong tiệm sẽ ban phúc cho Vạc Giả Kim: tăng mạnh tỉ lệ ra thuốc phẩm chất cao và có 25% cơ hội giữ lại 1 nguyên liệu vừa nấu.',
    biomes: ['forest', 'marsh', 'cavern', 'brook'],
    locationLabel: 'Hốc Cây Sồi Phủ Độc · Rừng Sương Sâu',
    monsterName: 'Tinh Linh Bùn Độc & Rễ Tầm Xuân Gai',
    encounterTitle: 'Phát Hiện Chiếc Vạc Đội Mũ Bị Ma Vật Canh Giữ!',
    encounterStory:
      'Đi sâu qua tán lá rậm, bạn chợt thấy một chiếc vạc đồng cổ đội chiếc mũ phù thủy mọc đầy dây leo xanh. Quấn chặt quanh thân vạc là đám rễ tầm xuân đầy gai nhọn cùng một Tinh Linh Bùn Độc đang phả làn khói tím đặc quánh!',
    observedClues: [
      'Chiếc vạc nằm trong hốc sồi cổ, bị rễ tầm xuân có gai quấn chặt xung quanh.',
      'Tinh Linh Bùn Độc liên tục phả màn khói bào tử màu tím gây tê buốt nếu áp sát.',
      'Đám rễ chỉ héo mềm khi nhỏ thuốc giải độc hoặc sinh lực trực tiếp lên gốc rễ.',
    ],
    briefingClues: [
      {
        id: 'hat_clue_1',
        text: 'Vạc bị rễ tầm xuân gai quấn chặt trong hốc sồi cổ, bên cạnh có Tinh Linh Bùn Độc.',
        isAccurate: true,
        npcReaction:
          'Ghi nhận! Vậy {ta} sẽ mang dao rừng cắt rễ từ sườn gió xuôi để tránh bụi gai.',
      },
      {
        id: 'hat_clue_2',
        text: 'Xung quanh tỏa khói bào tử tím rất độc, cần dùng thuốc giải độc hoặc hồi sức để áp sát.',
        isAccurate: true,
        npcReaction:
          'Rất may {ban} đã gửi đúng bình thuốc trong tờ ủy thác, thứ này sẽ hóa giải ngay màn khói tím đó!',
      },
      {
        id: 'hat_clue_3',
        text: 'Lớp rễ sẽ héo rũ nếu tưới thuốc thanh tẩy đúng vào gốc cây trước khi nhấc vạc lên.',
        isAccurate: true,
        npcReaction:
          'Chi tiết đắt giá đấy! Thay vì chém bừa làm trầy cổ vật, mình sẽ dội thuốc thẳng vào gốc rễ.',
      },
      {
        id: 'hat_clue_wrong',
        text: 'Con quái vật ngủ say cả ngày nên chỉ cần bước lại gần nhấc vạc mang về là xong.',
        isAccurate: false,
        npcReaction:
          'Khoan đã... theo dấu vết bào tử quanh đây thì Tinh Linh Bùn Độc không hề ngủ đâu! {Ban} nhớ kỹ lại xem.',
      },
    ],
    contractTitle: 'Ủy Thác: Giải Cứu Vạc Đội Mũ Rừng Sương',
    contractDescription:
      'Cần mạo hiểm giả thông thuộc địa hình rừng sâu cùng áp sát Hốc Sồi Cổ, vượt qua màn bào tử tím của Tinh Linh Bùn Độc để thu hồi cổ vật Vạc Đội Mũ.',
    requiredPotions: ['forest_antidote', 'ruby_vitality', 'sacred_panacea', 'nacre_purifier'],
    minGenerousGold: 90,
    recommendedGold: 120,
    adventurerNpcId: 'phong_vu',
    npcAcceptLine:
      'Bảng ủy thác này viết rất rõ ràng, thù lao lại hậu hĩnh và đúng loại thuốc chống độc {ta} đang cần cho tuyến rừng sâu. {Ban} kể lại mọi chi tiết đã quan sát được đi, xong rồi mình cùng lên đường!',
    expeditionSteps: [
      {
        narration:
          'Phong Vũ dẫn lối men theo triền gió ngược tiến vào Hốc Cây Sồi Cổ. Đúng như lời bạn mô tả, làn khói bào tử tím đang cuộn quanh chiếc vạc cổ.',
        npcDialogue:
          'Đúng y như {ban} kể! Đưa {ta} lọ thuốc trong gói ủy thác nào, {ta} sẽ phủ một lớp sương giải độc lên mũi tên rồi bắn mở đường.',
        actionLabel: 'Trao thuốc & mở đường xuyên khói tím',
      },
      {
        narration:
          'Mũi tên thấm dược lực rạch tan màn khói tím. Tinh Linh Bùn Độc gầm khẽ rồi lùi vào bóng tối, nhưng đám rễ tầm xuân gai vẫn siết chặt quanh quai vạc.',
        npcDialogue:
          'Con tinh linh lùi rồi! Giờ mình rưới phần thuốc còn lại vào gốc rễ như kế hoạch — nhẹ tay thôi kẻo làm móp chiếc mũ rêu trên vạc.',
        actionLabel: 'Rưới thuốc làm héo rễ gai cổ thụ',
      },
      {
        narration:
          'Những sợi rễ tầm xuân từ từ buông lơi. Chiếc Vạc Đội Mũ khẽ rung nhẹ, tỏa ra mùi thảo mộc ấm áp rồi ngoan ngoãn nằm gọn vào tay bạn.',
        npcDialogue:
          'Xong xuôi! Cổ vật này có linh khí giả kim rất mạnh, đặt trong tiệm chắc chắn sẽ giúp từng mẻ thuốc của {ban} thăng hoa vượt bậc đấy.',
        actionLabel: 'Nhận Vạc Đội Mũ & trở về tiệm',
      },
    ],
    completionDialogue:
      'Cảm ơn {ban} vì chuyến đi ăn ý và phần thù lao xứng đáng! Vạc Đội Mũ đã được đưa về tiệm an toàn rồi nhé.',
  },

  levitation_sphere: {
    id: 'levitation_sphere',
    relicName: 'Hỗn Thiên Nghi Trọng Lực',
    relicImg: '/assets/sprites/decor_levitation_sphere.webp',
    powerSummary:
      'Đặt trong tiệm sẽ mở khóa phép "Bay lơ lửng" khi Sắp Xếp Tiệm: cho phép mọi đồ trang trí và bình thuốc lơ lửng nhẹ nhàng giữa không trung!',
    biomes: ['frost_peak', 'mine', 'cavern', 'meadow', 'orchard', 'harbor'],
    locationLabel: 'Khe Nứt Trọng Lực · Sườn Đá Tinh Tú',
    monsterName: 'Hộ Vệ Đá Treo & Sương Mù Đảo Chiều',
    encounterTitle: 'Phát Hiện Quả Cầu Hỗn Thiên Nghi Lơ Lửng Giữa Không Trung!',
    encounterStory:
      'Phía rìa khu vực bất ngờ mở ra một khe nứt tỏa ánh sao lạnh. Ở chính giữa, một Hỗn Thiên Nghi bằng đồng thau đang tự quay lơ lửng trên không! Xung quanh nó là những mảnh đá trôi nổi cùng một Hộ Vệ Đá Treo tỏa sương mù khiến mắt hoa lên và bước chân mất phương hướng.',
    observedClues: [
      'Hỗn Thiên Nghi lơ lửng giữa khe nứt, kéo theo đá sỏi xung quanh mất trọng lực.',
      'Lớp sương sao quanh khe nứt làm người lại gần bị lóa mắt và đảo lộn phương hướng.',
      'Lõi pha lê nứt sau lưng Hộ Vệ Đá chỉ lộ ra vài nhịp mỗi khi các vòng đồng xoay thẳng hàng.',
    ],
    briefingClues: [
      {
        id: 'sphere_clue_1',
        text: 'Khe nứt làm mất trọng lực khiến đá trôi nổi xung quanh Hỗn Thiên Nghi.',
        isAccurate: true,
        npcReaction:
          'Hiểu rồi, {ta} sẽ ghìm mũi kiếm vào vách đá làm điểm tựa để không bị hất bay.',
      },
      {
        id: 'sphere_clue_2',
        text: 'Sương mù tinh tú quanh đó gây lóa mắt và mất phương hướng nếu không có thuốc nhìn đêm hoặc định thần.',
        isAccurate: true,
        npcReaction:
          'Chuẩn xác! Nhờ bình thuốc {ban} chuẩn bị sẵn mà {ta} có thể nhìn xuyên màn sương mù đó.',
      },
      {
        id: 'sphere_clue_3',
        text: 'Phải canh đúng lúc các vòng đồng của quả cầu xoay thẳng hàng mới đánh trúng lõi pha lê sau lưng Hộ Vệ.',
        isAccurate: true,
        npcReaction:
          'Thông tin cực kỳ quan trọng! Nếu không biết nhịp xoay đó thì có chém cả ngày cũng trượt.',
      },
      {
        id: 'sphere_clue_wrong',
        text: 'Quả cầu nằm im trên bệ đá và không có ma vật nào bảo vệ xung quanh.',
        isAccurate: false,
        npcReaction:
          'Ồ, không đúng đâu — luồng khí trọng lực mạnh thế kia chắc chắn có cổ linh hoặc hộ vệ canh giữ. {Ban} nhớ kỹ lại xem!',
      },
    ],
    contractTitle: 'Ủy Thác: Thu Hồi Hỗn Thiên Nghi Trọng Lực',
    contractDescription:
      'Xâm nhập khe nứt không trọng lực, giữ tỉnh táo xuyên qua màn sương sao và đánh trúng điểm yếu của Hộ Vệ Đá Treo để mang Hỗn Thiên Nghi trở về.',
    requiredPotions: [
      'owleye_philter',
      'moondust_serenity',
      'starlight_elixir',
      'glacier_clarity_draft',
    ],
    minGenerousGold: 120,
    recommendedGold: 150,
    adventurerNpcId: 'tuyet_lan',
    npcAcceptLine:
      'Nhiệm vụ về Hỗn Thiên Nghi này đúng sở trường viễn chinh của {ta}. Thù lao rất xứng đáng kèm đúng bình thuốc xuyên sương mù! {Ban} hãy kể rõ những gì đã thấy ở khe nứt rồi hai chị em mình cùng xuất phát.',
    expeditionSteps: [
      {
        narration:
          'Càng gần Khe Nứt Trọng Lực, những viên sỏi dưới chân càng khẽ nhấc mình lên không trung. Màn sương sao trắng xóa che khuất toàn bộ lối đi.',
        npcDialogue:
          'Khí trường mạnh thật! Nào, uống một ngụm thuốc {ban} mang theo để giữ mắt sáng và đầu óc minh mẫn trước khi bước vào vòng sương.',
        actionLabel: 'Dùng thuốc xuyên sương & tiến vào khe nứt',
      },
      {
        narration:
          'Nhờ dược lực, bóng dáng Hộ Vệ Đá Treo hiện rõ giữa màn sương. Các vòng đồng của Hỗn Thiên Nghi bắt đầu xoay chậm dần rồi khớp thành một đường thẳng rực sáng!',
        npcDialogue:
          'Chính là khoảnh khắc này! {Ban} giữ vững nhịp ánh sáng để {ta} lao tới đánh thẳng vào lõi pha lê phía sau lưng nó!',
        actionLabel: 'Phối hợp đánh trúng lõi pha lê của Hộ Vệ',
      },
      {
        narration:
          'Lõi pha lê vỡ tan thành bụi sao dịu nhẹ. Hộ Vệ Đá hóa thành sỏi thường, còn Hỗn Thiên Nghi hạ xuống lòng bàn tay bạn mà vẫn khẽ tỏa trường lực nâng bổng dịu dàng.',
        npcDialogue:
          'Tuyệt vời! Mang báu vật này đặt trong tiệm thuốc, từ nay {ban} có thể cho bất kỳ món đồ hay bình thuốc nào bay lơ lửng trang trí tùy thích rồi.',
        actionLabel: 'Thu hồi Hỗn Thiên Nghi & về tiệm',
      },
    ],
    completionDialogue:
      'Một chuyến hợp tác hoàn hảo! Hẹn gặp lại {ban} ở tiệm thuốc để {ta} xem những món đồ bay lơ lửng đẹp mắt nhé.',
  },
};

export const WILD_ENCOUNTERS: WildEncounterDef[] = [
  {
    id: 'wild_shadow_wolf',
    biomes: ['forest', 'marsh', 'meadow'],
    monsterName: 'Sói Bóng Đêm Lảng Vảng',
    title: 'Chạm Trán Ma Vật Trên Đường Hái Thuốc!',
    story:
      'Một con Sói Bóng Đêm mắt phát sáng lục vừa nhảy từ bụi rậm ra chặn ngay lối mòn phía trước. Nó gầm gừ cảnh giác như đang bảo vệ lãnh thổ kiếm ăn quanh đây.',
    clueNote: 'Nếu không có vũ khí bên mình, bạn có thể đi đường vòng an toàn hoặc quay về làng nhờ Kael / Hội Mạo Hiểm Giả hỗ trợ.',
    suggestedNpcId: 'kael',
    detourNote: 'Bạn khéo léo lùi bước men theo triền cỏ rậm đi đường vòng, tránh được Sói Bóng Đêm an toàn.',
  },
  {
    id: 'wild_stone_beetle',
    biomes: ['mine', 'cavern', 'frost_peak'],
    monsterName: 'Bọ Giáp Đá Khổng Lồ',
    title: 'Ma Vật Chắn Lối Hang Đá!',
    story:
      'Tiếng lạo xạo vang lên từ vách đá — một con Bọ Giáp Đá to bằng chiếc bàn gỗ đang chắn ngang lối hẹp, hai chiếc càng sắc lẹm va vào nhau tóe lửa.',
    clueNote: 'Bạn có thể quay gót đi vòng sang khe suối khác, hoặc về làng tìm Đội trưởng Garen hay ghé Hội Mạo Hiểm Giả.',
    suggestedNpcId: 'garen',
    detourNote: 'Bạn rẽ sang lối hẹp bên sườn đá, giữ im lặng vòng qua chỗ Bọ Giáp Đá bình yên vô sự.',
  },
  {
    id: 'wild_mist_wisp',
    biomes: ['brook', 'orchard', 'harbor'],
    monsterName: 'Đom Đóm Ma Trơi Tinh Nghịch',
    title: 'Bầy Ma Trơi Quấy Nhiễu Lối Đi!',
    story:
      'Một cụm Ma Trơi ánh lam bất ngờ vây quanh lối đi ven nước, nhấp nháy ánh sáng lạnh hòng dụ người qua đường đi lạc vào bụi gai.',
    clueNote: 'Đi đường vòng sẽ mất thêm chút bước chân, hoặc bạn có thể về Làng Sương tìm mạo hiểm giả giúp sức.',
    suggestedNpcId: 'lancel',
    detourNote: 'Bạn che đèn bước men theo bờ đá sáng, tránh khỏi vòng vây Ma Trơi an toàn.',
  },
];

export interface ContractAppealEvaluation {
  isGoldEnough: boolean;
  isPotionValid: boolean;
  isAttractive: boolean;
  appealLabel: string;
  npcComment: string;
}

export function evaluateContractAppeal(
  questId: RelicId,
  goldBounty: number,
  selectedPotion: PotionItem | null,
): ContractAppealEvaluation {
  const def = RELIC_QUEST_DEFS[questId];
  const isGoldEnough = goldBounty >= def.minGenerousGold;
  const isPotionValid = Boolean(
    selectedPotion && def.requiredPotions.includes(selectedPotion.potionId),
  );
  const isAttractive = isGoldEnough && isPotionValid;

  if (!selectedPotion) {
    return {
      isGoldEnough,
      isPotionValid: false,
      isAttractive: false,
      appealLabel: 'Thiếu bình thuốc chỉ định',
      npcComment: 'Tờ giao nhiệm vụ ghi rõ cần đính kèm 1 bình thuốc phù hợp mới đủ an toàn xuất phát.',
    };
  }
  if (!isPotionValid) {
    const pName = getPotionDisplay(selectedPotion).name;
    return {
      isGoldEnough,
      isPotionValid: false,
      isAttractive: false,
      appealLabel: 'Thuốc chưa đúng yêu cầu',
      npcComment: `${pName} không phù hợp với đặc tính của ma vật trong bản ủy thác này.`,
    };
  }
  if (!isGoldEnough) {
    return {
      isGoldEnough: false,
      isPotionValid: true,
      isAttractive: false,
      appealLabel: `Thù lao còn thấp (Cần tối thiểu ${def.minGenerousGold} Vàng)`,
      npcComment: `Chuyến đi có ma vật nguy hiểm, thù lao ${goldBounty} Vàng chưa đủ hấp dẫn để mạo hiểm giả nhận kèo.`,
    };
  }
  const extraGenerous = goldBounty >= def.recommendedGold;
  return {
    isGoldEnough: true,
    isPotionValid: true,
    isAttractive: true,
    appealLabel: extraGenerous
      ? 'Rất hậu hĩnh — Mạo hiểm giả tranh nhau nhận!'
      : 'Đủ hấp dẫn — Mạo hiểm giả sẵn sàng nhận!',
    npcComment: extraGenerous
      ? 'Thù lao hậu hĩnh kèm thuốc chuẩn bài thế này chắc chắn sẽ có người nhận ngay lập tức!'
      : 'Điều kiện hợp lý và đủ an toàn, mạo hiểm giả ở Hội sẵn sàng nhận ủy thác.',
  };
}
