import {
  GatheringSceneId,
  GuildQuestId,
  GuildQuestState,
  HERBS,
  HerbId,
  NPCS,
  npcTitle,
  NpcId,
  POTIONS,
  PlayerGender,
  PostedGuildContract,
  PotionId,
  PotionItem,
  RelicId,
  WildBountyId,
  formatNpcDialogue,
  getPotionDisplay,
} from '../types/game';
const rollD100 = (rng: () => number = Math.random) => Math.floor(rng() * 100) + 1;
import {
  SHOP_CLOSE_MINUTE,
  SHOP_OPEN_MINUTE,
  formatDayRelativeTime,
  toDayRelativeMinute,
} from './timeSystem';

export type QuestDifficulty = 'easy' | 'medium' | 'hard';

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

export interface GuildQuestDef {
  id: GuildQuestId;
  kind: 'relic' | 'bounty';
  difficulty: QuestDifficulty;
  difficultyLabel: string;
  recommendedPartySize: number;
  minPartySize: number;
  maxPartySize: number;
  eligibleNpcIds: NpcId[];
  relicName: string;
  relicImg: string;
  powerSummary: string;
  rewardHerbs?: { herbId: HerbId; amount: number }[];
  rewardReputation: number;
  biomes: GatheringSceneId[];
  /** For relics, strictly locked to ONE fixed biome so skipping never spawns it elsewhere. */
  fixedScene?: GatheringSceneId;
  crLabel: string;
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
  bountyQuestId: WildBountyId;
  monsterId: string;
  /** True for human troublemakers/scoundrels in populated areas (never monsters). */
  isHumanTroublemaker?: boolean;
  /** Local materials/items directly tied to the map context & story of this event. */
  relatedHerbIds?: HerbId[];
  difficulty: QuestDifficulty;
  crLabel: string;
  dangerLabel: string;
  biomes: GatheringSceneId[];
  monsterName: string;
  title: string;
  story: string;
  clueNote: string;
  suggestedNpcId: NpcId;
  detourNote: string;
}

export const RELIC_QUEST_ORDER: RelicId[] = ['hat_cauldron', 'levitation_sphere'];

export const WILD_BOUNTY_ORDER: WildBountyId[] = [
  'bounty_mist_wisp',
  'bounty_shadow_wolf',
  'bounty_stone_beetle',
  'bounty_orchard_thieves',
  'bounty_harbor_ruffians',
];

export const GUILD_QUEST_ORDER: GuildQuestId[] = [
  ...RELIC_QUEST_ORDER,
  ...WILD_BOUNTY_ORDER,
];

export const GUILD_QUEST_DEFS: Record<GuildQuestId, GuildQuestDef> = {
  hat_cauldron: {
    id: 'hat_cauldron',
    kind: 'relic',
    difficulty: 'medium',
    difficultyLabel: 'Trung Bình · (★★☆)',
    recommendedPartySize: 2,
    minPartySize: 1,
    maxPartySize: 2,
    eligibleNpcIds: ['phong_vu', 'nguyet_linh', 'to_tam', 'thiet_hung'],
    relicName: 'Vạc Đội Mũ Rừng Sương',
    relicImg: '/assets/sprites/decor_hat_cauldron.webp',
    powerSummary:
      'Đặt trong tiệm sẽ ban phúc cho Vạc Giả Kim: tăng mạnh tỉ lệ ra thuốc phẩm chất cao và có 25% cơ hội giữ lại 1 nguyên liệu vừa nấu.',
    rewardReputation: 5,
    biomes: ['forest'],
    fixedScene: 'forest',
    crLabel: 'CR 2',
    locationLabel: 'Hốc Cây Sồi Phủ Độc · Rừng Sương Mù',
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
          'Chi tiết đắt giá đấy! Thay vì chém bừa làm trầy cổ vật, cả đội sẽ dội thuốc thẳng vào gốc rễ.',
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
      'Lễ tân Thảo Chi đánh giá đây là sự kiện Trung Bình: nên đi tổ đội 2 mạo hiểm giả (1 người bắn tỉa/dẫn hướng xuyên tán cây + 1 người cắt rễ gai) để vượt màn bào tử tím an toàn.',
    requiredPotions: ['forest_antidote', 'ruby_vitality', 'sacred_panacea', 'nacre_purifier'],
    minGenerousGold: 90,
    recommendedGold: 130,
    adventurerNpcId: 'nguyet_linh',
    npcAcceptLine:
      'Bảng ủy thác từ quầy lễ tân viết rất rõ ràng, thù lao lại hậu hĩnh và đúng loại thuốc chống độc tụi {ta} đang cần cho tuyến rừng sâu. {Ban} kể lại mọi chi tiết đã quan sát được đi, xong rồi mình cùng lên đường!',
    expeditionSteps: [
      {
        narration:
          'Tổ đội men theo triền gió ngược tiến vào Hốc Cây Sồi Cổ. Đúng như lời bạn mô tả, làn khói bào tử tím đang cuộn quanh chiếc vạc cổ.',
        npcDialogue:
          'Đúng y như {ban} kể! Đưa {ta} lọ thuốc trong gói ủy thác nào, {ta} sẽ phủ một lớp sương giải độc lên mũi tên rồi bắn mở đường.',
        actionLabel: 'Trao thuốc & mở đường xuyên khói tím',
      },
      {
        narration:
          'Mũi tên thấm dược lực rạch tan màn khói tím. Tinh Linh Bùn Độc gầm khẽ rồi lùi vào bóng tối, còn đồng đội áp sát gốc rễ tầm xuân gai.',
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
    kind: 'relic',
    difficulty: 'hard',
    difficultyLabel: 'Khó · Nguy Hiểm Cao (★★★)',
    recommendedPartySize: 3,
    minPartySize: 2,
    maxPartySize: 3,
    eligibleNpcIds: ['minh_khoi', 'thiet_hung', 'tuyet_lan', 'to_tam', 'nguyet_linh'],
    relicName: 'Hỗn Thiên Nghi Trọng Lực',
    relicImg: '/assets/sprites/decor_levitation_sphere.webp',
    powerSummary:
      'Đặt trong tiệm sẽ mở khóa phép "Bay lơ lửng" khi Sắp Xếp Tiệm: cho phép mọi đồ trang trí và bình thuốc lơ lửng nhẹ nhàng giữa không trung!',
    rewardReputation: 5,
    biomes: ['frost_peak'],
    fixedScene: 'frost_peak',
    crLabel: 'CR 4',
    locationLabel: 'Khe Nứt Trọng Lực · Đỉnh Tuyết & Hồ Băng',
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
          'Hiểu rồi! Đội sẽ chia người giăng dây neo vào vách đá làm điểm tựa để không bị hất bay.',
      },
      {
        id: 'sphere_clue_2',
        text: 'Sương mù tinh tú quanh đó gây lóa mắt và mất phương hướng nếu không có thuốc nhìn đêm hoặc định thần.',
        isAccurate: true,
        npcReaction:
          'Chuẩn xác! Nhờ bình thuốc {ban} chuẩn bị sẵn mà cả đội có thể nhìn xuyên màn sương mù đó.',
      },
      {
        id: 'sphere_clue_3',
        text: 'Phải canh đúng lúc các vòng đồng của quả cầu xoay thẳng hàng mới đánh trúng lõi pha lê sau lưng Hộ Vệ.',
        isAccurate: true,
        npcReaction:
          'Thông tin cực kỳ quan trọng! Nếu không biết nhịp xoay đó thì có đánh cả ngày cũng trượt.',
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
      'Độ khó Cao (Khuyên dùng tổ đội 3 người): Cần tiên phong khiên đỡ đá bay, pháp sư định vị nhịp xoay và thích khách/kiếm sĩ đánh trúng lõi pha lê sau lưng Hộ Vệ.',
    requiredPotions: [
      'owleye_philter',
      'moondust_serenity',
      'starlight_elixir',
      'glacier_clarity_draft',
    ],
    minGenerousGold: 130,
    recommendedGold: 180,
    adventurerNpcId: 'minh_khoi',
    npcAcceptLine:
      'Ủy thác hạng Khó về Hỗn Thiên Nghi này đúng chuyên môn của tụi {ta}! Thù lao rất xứng đáng kèm đúng bình thuốc xuyên sương mù. {Ban} hãy kể rõ những gì đã thấy ở khe nứt rồi cả đội cùng xuất phát!',
    expeditionSteps: [
      {
        narration:
          'Càng gần Khe Nứt Trọng Lực, những viên sỏi dưới chân càng khẽ nhấc mình lên không trung. Tổ đội chia đội hình: tiên phong giữ dây neo, còn lại uống thuốc xuyên sương.',
        npcDialogue:
          'Khí trường mạnh thật! Nào, chia nhau một ngụm thuốc {ban} mang theo để giữ mắt sáng và đầu óc minh mẫn trước khi bước vào vòng sương.',
        actionLabel: 'Dùng thuốc xuyên sương & ổn định đội hình',
      },
      {
        narration:
          'Nhờ dược lực và ánh trượng hổ phách soi nhịp, bóng dáng Hộ Vệ Đá Treo hiện rõ. Các vòng đồng của Hỗn Thiên Nghi xoay chậm dần rồi khớp thành một đường thẳng rực sáng!',
        npcDialogue:
          'Chính là khoảnh khắc này! Tiên phong ghìm khiên giữ chân nó để đồng đội vòng ra sau đánh thẳng vào lõi pha lê!',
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
      'Một chuyến hợp tác ăn ý tuyệt đối! Hẹn gặp lại {ban} ở tiệm thuốc để ngắm những món đồ bay lơ lửng đẹp mắt nhé.',
  },

  bounty_mist_wisp: {
    id: 'bounty_mist_wisp',
    kind: 'bounty',
    difficulty: 'easy',
    difficultyLabel: 'Dễ · (★☆☆)',
    recommendedPartySize: 1,
    minPartySize: 1,
    maxPartySize: 2,
    eligibleNpcIds: ['nguyet_linh', 'minh_khoi', 'to_tam'],
    relicName: 'Xua Đuổi Bầy Ma Trơi Ven Nước',
    relicImg: '/assets/sprites/herb_moonbloom.webp',
    powerSummary:
      'Dọn sạch bầy Ma Trơi quấy nhiễu lối hái thuốc ven nước. Nhận ngay nguyên liệu hiếm ven suối & danh tiếng tại Hội!',
    rewardHerbs: [
      { herbId: 'moonbloom', amount: 3 },
      { herbId: 'clover', amount: 2 },
      { herbId: 'moondust', amount: 2 },
    ],
    rewardReputation: 2,
    biomes: ['brook', 'marsh'],
    crLabel: 'CR 1/2',
    locationLabel: 'Khúc Ngoặt Vắng · Suối Ngọc & Đầm Sương',
    monsterName: 'Bầy Đom Đóm Ma Trơi Tinh Nghịch',
    encounterTitle: 'Bầy Ma Trơi Quấy Nhiễu Lối Đi!',
    encounterStory:
      'Một cụm Ma Trơi ánh lam bất ngờ vây quanh lối đi ven nước, nhấp nháy ánh sáng lạnh hòng dụ người qua đường đi lạc vào bụi gai.',
    observedClues: [
      'Đom Đóm Ma Trơi sợ ánh sáng dịu của thuốc soi đêm hoặc gió thoảng hương thảo mộc.',
      'Chúng tụ tập đông nhất quanh các khóm hoa phát sáng ở bờ đá ẩm.',
    ],
    briefingClues: [
      {
        id: 'wisp_clue_1',
        text: 'Lũ Ma Trơi tụ lại quanh bờ đá ẩm ven nước và lóa sáng khi có người lại gần.',
        isAccurate: true,
        npcReaction: 'Dễ xử lý thôi! Chỉ cần đứng ở mép đá khô là tránh được bẫy sương.',
      },
      {
        id: 'wisp_clue_2',
        text: 'Dùng thuốc Tầm Nhìn Đêm hoặc Sương Tĩnh Tâm giúp nhìn xuyên ánh sáng giả để giải tán cả bầy.',
        isAccurate: true,
        npcReaction: 'Đúng chuẩn luôn! Bình thuốc {ban} đính kèm sẽ dập tắt hào quang dụ đường của chúng.',
      },
      {
        id: 'wisp_clue_wrong',
        text: 'Phải dùng rìu nặng chém thật mạnh vào mặt nước mới đuổi được Ma Trơi.',
        isAccurate: false,
        npcReaction: 'Ơ kìa, Ma Trơi là tinh linh sương mù, chém xuống nước chỉ ướt áo thôi! {Ban} nhớ kỹ lại xem.',
      },
    ],
    contractTitle: 'Ủy Thác: Dọn Đường Bầy Đom Đóm Ma Trơi',
    contractDescription:
      'Nhiệm vụ Dễ (Đề xuất 1 mạo hiểm giả): Lối đi ven nước bị bầy Ma Trơi trêu chọc người hái thuốc. Chỉ cần 1 mạo hiểm giả mang thuốc soi sáng hoặc gió nhẹ là đủ xua tan.',
    requiredPotions: ['owleye_philter', 'lantern_berry_glow', 'moondust_serenity', 'skyfeather_breeze'],
    minGenerousGold: 45,
    recommendedGold: 65,
    adventurerNpcId: 'to_tam',
    npcAcceptLine:
      'Nhiệm vụ nhẹ nhàng nhưng thù lao sòng phẳng thế này để {ta} xử lý giúp cho! {Ban} kể lại vị trí đám Ma Trơi rồi mình xuất phát ngay.',
    expeditionSteps: [
      {
        narration:
          'Ánh sáng lam ma quái lập lòe giữa màn sương ven bờ nước đúng như bạn chỉ dẫn.',
        npcDialogue:
          'Thấy bầy đèn ma kia rồi! Mở nắp bình thuốc trong túi ủy thác để hất luồng hương thanh tẩy theo gió nào.',
        actionLabel: 'Tỏa dược lực phá ánh sáng giả',
      },
      {
        narration:
          'Bầy Ma Trơi tan tác như tàn tro dịu, để lộ một khóm Hoa Ánh Trăng và Cỏ Bốn Lá mọc tươi tốt ven bờ.',
        npcDialogue:
          'Lối đi thông thoáng rồi nhé! Mấy nhành hoa quý lộ ra sau màn sương này gửi lại cho tiệm thuốc của {ban} cả đấy.',
        actionLabel: 'Thu lượm chiến lợi phẩm & về Hội',
      },
    ],
    completionDialogue:
      'Xong gọn nhẹ! Có dịp lại giao thêm việc qua lễ tân Thảo Chi cho tụi {ta} nhé.',
  },

  bounty_shadow_wolf: {
    id: 'bounty_shadow_wolf',
    kind: 'bounty',
    difficulty: 'medium',
    difficultyLabel: 'Trung Bình · (★★☆)',
    recommendedPartySize: 2,
    minPartySize: 1,
    maxPartySize: 2,
    eligibleNpcIds: ['to_tam', 'nguyet_linh', 'thiet_hung', 'phong_vu'],
    relicName: 'Đẩy Lùi Sói Bóng Đêm',
    relicImg: '/assets/sprites/herb_mandrake.webp',
    powerSummary:
      'Đuổi bầy Sói Bóng Đêm ra khỏi lối mòn Rừng Sương & Đồi Hoa. Thu về Rễ Nhân Sâm, Dây Leo Lam Quang & Lông Chim Rừng.',
    rewardHerbs: [
      { herbId: 'mandrake', amount: 3 },
      { herbId: 'glow_vine', amount: 2 },
      { herbId: 'bird_feather', amount: 2 },
    ],
    rewardReputation: 3,
    biomes: ['forest', 'marsh'],
    crLabel: 'CR 1',
    locationLabel: 'Lối Mòn Hoang Vắng · Rừng Sương & Đầm Lầy',
    monsterName: 'Sói Bóng Đêm Lảng Vảng',
    encounterTitle: 'Chạm Trán Sói Bóng Đêm Trên Đường Hái Thuốc!',
    encounterStory:
      'Một con Sói Bóng Đêm mắt phát sáng lục vừa nhảy từ bụi rậm ra chặn ngay lối mòn phía trước. Nó gầm gừ cảnh giác như đang bảo vệ lãnh thổ kiếm ăn quanh đây.',
    observedClues: [
      'Sói Bóng Đêm di chuyển rất nhanh trong bụi rậm và nhạy với mùi máu hoặc tiếng động lớn.',
      'Nếu phối hợp gọng kìm hai người — một đánh lạc hướng, một tiếp cận thầm lặng — sẽ ép nó bỏ chạy ngay.',
    ],
    briefingClues: [
      {
        id: 'wolf_clue_1',
        text: 'Con sói thường nấp sau bụi tầm xuân dày và lao ra bất ngờ khi nghe tiếng bước chân.',
        isAccurate: true,
        npcReaction: 'Biết điểm ẩn nấp của nó rồi thì cung thủ hoặc trinh sát sẽ chặn đầu từ sườn đồi.',
      },
      {
        id: 'wolf_clue_2',
        text: 'Cần mang theo thuốc tăng tốc độ, ẩn thân hoặc hồi máu để giữ an toàn khi áp sát.',
        isAccurate: true,
        npcReaction: 'Rất chu đáo! Bình thuốc này giúp nhịp di chuyển của đội nhanh hơn cả phản xạ của sói.',
      },
      {
        id: 'wolf_clue_wrong',
        text: 'Con sói rất hiền và thích ăn mật ong rừng nếu đưa tay lại gần.',
        isAccurate: false,
        npcReaction: 'Đừng đùa chứ! Sói Bóng Đêm hung hãn lắm, đưa tay lại gần là gặp nguy ngay.',
      },
    ],
    contractTitle: 'Ủy Thác: Đẩy Lùi Sói Bóng Đêm Lảng Vảng',
    contractDescription:
      'Độ khó Trung Bình (Đề xuất 2 mạo hiểm giả): Con sói rất tinh ranh và nhanh nhẹn; Thảo Chi đề xuất cử 2 người phối hợp khép góc để đuổi nó vào rừng sâu an toàn.',
    requiredPotions: ['ruby_vitality', 'hunter_feather_wind', 'shadow_whisker_stealth', 'lionheart_potion'],
    minGenerousGold: 70,
    recommendedGold: 95,
    adventurerNpcId: 'to_tam',
    npcAcceptLine:
      'Kèo đuổi Sói Bóng Đêm này tụi {ta} nhận ngay! Có người bọc sườn cùng phối hợp với đúng loại thuốc {ban} chuẩn bị là quá yên tâm.',
    expeditionSteps: [
      {
        narration:
          'Từ trên triền gió, tổ đội phát hiện bóng Sói Bóng Đêm đang rình rập quanh gốc sồi rậm.',
        npcDialogue:
          'Phát hiện dấu chân sói rồi! Uống một ngụm thuốc để giữ bước chân nhẹ êm rồi mình áp sát theo thế gọng kìm.',
        actionLabel: 'Khép vòng vây đánh lạc hướng sói',
      },
      {
        narration:
          'Bị kẹp giữa mũi tên cảnh cáo và song kiếm vây sườn, con Sói Bóng Đêm cụp đuôi phóng thẳng vào rừng sâu, trả lại lối mòn bình yên.',
        npcDialogue:
          'Nó chạy mất dạng rồi! Dưới hang bụi vừa rồi lộ ra mấy củ Nhân Sâm Rừng và dây leo lam quang nguyên vẹn luôn này.',
        actionLabel: 'Thu chiến lợi phẩm & trở về',
      },
    ],
    completionDialogue:
      'Đường mòn rừng giờ an toàn rồi! Cảm ơn {ban} đã tin tưởng Hội Mạo Hiểm Giả nhé.',
  },

  bounty_stone_beetle: {
    id: 'bounty_stone_beetle',
    kind: 'bounty',
    difficulty: 'medium',
    difficultyLabel: 'Trung Bình · (★★☆)',
    recommendedPartySize: 2,
    minPartySize: 2,
    maxPartySize: 3,
    eligibleNpcIds: ['thiet_hung', 'minh_khoi', 'to_tam', 'bram'],
    relicName: 'Phá Vây Bọ Giáp Đá Khổng Lồ',
    relicImg: '/assets/sprites/crys_amethyst_geode.webp',
    powerSummary:
      'Đánh bật Bọ Giáp Đá khỏi hành lang mỏ cổ. Nhận ngay Mảnh Ngọc Lục Bảo, Cụm Pyrite Vàng & Thạch Anh Tím!',
    rewardHerbs: [
      { herbId: 'emerald_shard', amount: 2 },
      { herbId: 'pyrite_cluster', amount: 2 },
      { herbId: 'amethyst_geode', amount: 2 },
    ],
    rewardReputation: 3,
    biomes: ['mine', 'cavern', 'frost_peak'],
    crLabel: 'CR 2',
    locationLabel: 'Hành Lang Hang Quặng & Vách Đá Lạnh',
    monsterName: 'Bọ Giáp Đá Khổng Lồ',
    encounterTitle: 'Ma Vật Chắn Lối Hang Đá!',
    encounterStory:
      'Tiếng lạo xạo vang lên từ vách đá — một con Bọ Giáp Đá to bằng chiếc bàn gỗ đang chắn ngang lối hẹp, hai chiếc càng sắc lẹm va vào nhau tóe lửa.',
    observedClues: [
      'Lớp vỏ lưng của Bọ Giáp Đá cứng như sắt nguội, nhưng phần khớp bụng dưới rất yếu.',
      'Không gian hang hẹp cần người cầm khiên đứng chặn càng trước khi đồng đội đánh vào khe giáp.',
    ],
    briefingClues: [
      {
        id: 'beetle_clue_1',
        text: 'Con bọ chắn ngang khe đá hẹp, hai chiếc càng trước kẹp rất khỏe và bắn tia lửa.',
        isAccurate: true,
        npcReaction: 'May quá! Khiên sồi và thuốc tăng lực sẽ giúp đội đứng vững trước cú húc của nó.',
      },
      {
        id: 'beetle_clue_2',
        text: 'Lớp mai trên cứng nhưng phần bụng dưới mềm, phải có người ghìm mặt trước để người khác tấn công sườn.',
        isAccurate: true,
        npcReaction: 'Chiến thuật chuẩn không cần chỉnh! Cứ làm đúng bài đó là bọ lớn mấy cũng chịu thua.',
      },
      {
        id: 'beetle_clue_wrong',
        text: 'Lớp mai của nó làm bằng rêu mềm nên chỉ cần chạm nhẹ là vỡ tan.',
        isAccurate: false,
        npcReaction: 'Khà khà, không có chuyện mai bọ đá lại mềm như rêu đâu! {Ban} nhớ lại kỹ xem.',
      },
    ],
    contractTitle: 'Ủy Thác: Dọn Lối Bọ Giáp Đá Hang Sâu',
    contractDescription:
      'Độ khó Trung Bình (Khuyên dùng 2–3 mạo hiểm giả): Trong hang đá chật hẹp cần 1 tiên phong khiên đỡ càng bọ và đồng đội đánh điểm yếu dưới bụng.',
    requiredPotions: ['iron_coal_blacksmith_draught', 'hearthfire_tonic', 'amber_warmth_balm', 'mandrake_vigor'],
    minGenerousGold: 85,
    recommendedGold: 115,
    adventurerNpcId: 'thiet_hung',
    npcAcceptLine:
      'Khà khà, gặp đúng món bọ giáp cứng sở trường của {ta} rồi! Có tổ đội hợp sức kèm bình thuốc tăng lực này thì nó không cản nổi nửa bước.',
    expeditionSteps: [
      {
        narration:
          'Tiếng càng đá va nhau vang dội khắp vách hang. Tiên phong nâng khiên sồi bước lên chặn đòn đầu tiên.',
        npcDialogue:
          'Uống xong lọ thuốc ấm người này thấy gân cốt khỏe hẳn! Giờ giữ vững mặt trước để anh em tìm khe giáp dưới bụng nó!',
        actionLabel: 'Chặn đòn càng bọ & phá thế cân bằng',
      },
      {
        narration:
          'Bị hất ngửa giữa khe đá, Bọ Giáp Đá vội bò lùi vào mạch hầm bỏ hoang, để lại phía sau những cụm tinh thể lấp lánh gắn trên vách.',
        npcDialogue:
          'Xong việc! Mấy mảnh ngọc lục bảo với thạch anh vừa lộ sau vách đá này đều là phần của {ban} đấy.',
        actionLabel: 'Thu khoáng thạch quý & quay về Hội',
      },
    ],
    completionDialogue:
      'Hang đá thông thoáng rồi nhé! Lúc nào cần đi kèo nặng ký cứ ghé Hội gọi {ta}!',
  },

  bounty_orchard_thieves: {
    id: 'bounty_orchard_thieves',
    kind: 'bounty',
    difficulty: 'easy',
    difficultyLabel: 'Dễ · (★☆☆)',
    recommendedPartySize: 1,
    minPartySize: 1,
    maxPartySize: 2,
    eligibleNpcIds: ['bram', 'thiet_hung', 'to_tam', 'phong_vu'],
    relicName: 'Dẹp Đám Kẻ Xấu Phá Vườn & Đồi Hoa',
    relicImg: '/assets/sprites/herb_golden_apple.webp',
    powerSummary:
      'Đuổi đám người xấu trộm Táo Vàng, Lựu Đỏ và giẫm phá hoa quý khỏi vườn quả & đồi nắng. Nhà vườn gửi biếu trái chín & tổ ong rừng cảm ơn!',
    rewardHerbs: [
      { herbId: 'golden_apple', amount: 3 },
      { herbId: 'pomegranate', amount: 2 },
      { herbId: 'honeycomb', amount: 2 },
    ],
    rewardReputation: 2,
    biomes: ['orchard', 'meadow'],
    crLabel: 'CR 1/2',
    locationLabel: 'Hàng Rào Vườn Quả & Triền Đồi Hoa Nắng',
    monsterName: 'Đám Kẻ Xấu Trộm Quả & Phá Vườn',
    encounterTitle: 'Kẻ Xấu Lẻn Vào Vườn Quả Gây Sự!',
    encounterStory:
      'Mấy gã lang thang cầm bao tải đang trèo rào vặt trộm Táo Vàng, Lựu Đỏ và lớn tiếng quát tháo xua đuổi người hái thảo mộc gần hàng rào.',
    observedClues: [
      'Đám người xấu tụ tập gần góc vườn táo chín và lối mòn đồi hoa lúc vắng người trông coi.',
      'Chúng chỉ bắt nạt người đi một mình; thấy hộ vệ hoặc tuần tra Hội Mạo Hiểm tới là lập tức bỏ chạy.',
    ],
    briefingClues: [
      {
        id: 'orchard_clue_1',
        text: 'Mấy gã trộm quả tụ tập ngay lối sau vườn táo vàng, mang gậy gỗ dọa người qua đường.',
        isAccurate: true,
        npcReaction: 'Rõ rồi! Chỉ cần {ta} ra mặt chặn lối rào là chúng hết đường chuồn.',
      },
      {
        id: 'orchard_clue_2',
        text: 'Mang theo thuốc hồi sức hoặc tăng tốc giúp tuần tra giữ vững nhịp và giữ nguyên vẹn giỏ trái chín.',
        isAccurate: true,
        npcReaction: 'Chu đáo quá! Có bình thuốc này đi tuần vòng quanh vườn lẫn đồi hoa khỏe re.',
      },
      {
        id: 'orchard_clue_wrong',
        text: 'Trong vườn quả có con rồng đá khổng lồ đang phun lửa đốt cây táo.',
        isAccurate: false,
        npcReaction: 'Ủa khoan, vườn quả sát làng làm gì có ma vật hay rồng đá đâu! {Ban} nhớ kỹ lại xem nào.',
      },
    ],
    contractTitle: 'Ủy Thác: Dẹp Đám Kẻ Xấu Trộm Quả & Phá Hoa',
    contractDescription:
      'Nhiệm vụ Dễ (Đề xuất 1 mạo hiểm giả): Khu vực gần làng không có ma vật, chỉ có vài tên xấu tính lẻn vào vặt trộm Táo Vàng, Lựu Đỏ và gây sự với người đi hái thuốc. Cần 1 người giữ trật tự đuổi chúng đi.',
    requiredPotions: ['ruby_vitality', 'hunter_feather_wind', 'lionheart_potion', 'amber_warmth_balm'],
    minGenerousGold: 40,
    recommendedGold: 60,
    adventurerNpcId: 'bram',
    npcAcceptLine:
      'Vườn quả với đồi hoa sát làng mà để mấy kẻ xấu vào quậy phá sao được! Để {ta} ghé tuần một vòng đuổi sạch chúng đi ngay.',
    expeditionSteps: [
      {
        narration:
          'Vừa thấy bóng hộ vệ Hội Mạo Hiểm bước tới hàng rào vườn táo, đám kẻ xấu đã giật mình đánh rơi bao tải trái cây.',
        npcDialogue:
          'Này, định trộm Táo Vàng với Lựu Đỏ của bà con đi đâu thế? Trả giỏ lại rồi cút khỏi vùng này ngay!',
        actionLabel: 'Chặn lối & buộc đám kẻ xấu trả lại giỏ quả',
      },
      {
        narration:
          'Đám gây sự cuống cuồng bỏ chạy khỏi vườn. Các bác nông dân vui mừng ra cảm ơn, biếu tặng những trái Táo Vàng, Lựu Đỏ và tổ ong tươi ngon nhất.',
        npcDialogue:
          'Xong xuôi êm đẹp! Bác chủ vườn gửi biếu mấy trái táo, lựu với tổ ong thơm lừng này để cảm ơn tiệm thuốc của {ban} đấy.',
        actionLabel: 'Nhận quà cảm ơn của nhà vườn & trở về',
      },
    ],
    completionDialogue:
      'Vườn quả với đồi hoa yên bình lại rồi nhé! Khi nào thấy ai gây sự quanh làng cứ báo Hội ngay.',
  },

  bounty_harbor_ruffians: {
    id: 'bounty_harbor_ruffians',
    kind: 'bounty',
    difficulty: 'easy',
    difficultyLabel: 'Dễ · (★☆☆)',
    recommendedPartySize: 1,
    minPartySize: 1,
    maxPartySize: 2,
    eligibleNpcIds: ['thiet_hung', 'bram', 'to_tam', 'phong_vu'],
    relicName: 'Giữ Trật Tự Bến Cảng & Bãi Đá Biển',
    relicImg: '/assets/sprites/crys_red_coral.webp',
    powerSummary:
      'Dẹp nhóm côn đồ lấn bến đòi tiền mãi lộ tại Bến Cảng. Ngư dân cảm tạ bằng San Hô Đỏ, Vỏ Ngọc Trai & Muối Biển!',
    rewardHerbs: [
      { herbId: 'red_coral', amount: 2 },
      { herbId: 'pearl_shell', amount: 2 },
      { herbId: 'sea_salt', amount: 3 },
    ],
    rewardReputation: 2,
    biomes: ['harbor'],
    crLabel: 'CR 1',
    locationLabel: 'Cầu Gỗ & Ghềnh Đá · Bến Cảng Làng Sương',
    monsterName: 'Nhóm Côn Đồ Lấn Bến Cảng',
    encounterTitle: 'Nhóm Côn Đồ Gây Sự Chặn Đường Bến Cảng!',
    encounterStory:
      'Mấy tên du thủ du thực từ tàu vãng lai đang đứng chắn lối xuống ghềnh đá Bến Cảng, quát nạt đòi thu phí vô lý với ai muốn nhặt San Hô Đỏ, Vỏ Ngọc Trai và Muối Biển.',
    observedClues: [
      'Nhóm gây sự tụ tập ngay đầu cầu gỗ dẫn xuống ghềnh đá nước nông khi thủy triều rút.',
      'Chúng sợ nhất mấy anh chiến binh lực lưỡng của Hội ra giữ trật tự bến cảng.',
    ],
    briefingClues: [
      {
        id: 'harbor_clue_1',
        text: 'Mấy tên côn đồ chắn ngay lối xuống ghềnh đá nước nông để tranh nhặt san hô và đòi tiền người qua lại.',
        isAccurate: true,
        npcReaction: 'Khà khà, đúng kiểu bọn bắt nạt người hiền! Để {ta} ra nói chuyện phải quấy với chúng.',
      },
      {
        id: 'harbor_clue_2',
        text: 'Chuẩn bị sẵn bình thuốc tăng lực hoặc giữ ấm giúp tuần tra ngoài gió biển vững vàng hơn.',
        isAccurate: true,
        npcReaction: 'Gió cảng chiều nay khá mạnh, có bình thuốc {ban} chuẩn bị là ấm người ngay!',
      },
      {
        id: 'harbor_clue_wrong',
        text: 'Ngoài bến cảng có quái vật đá khổng lồ chui từ cầu gỗ lên đánh thuyền.',
        isAccurate: false,
        npcReaction: 'Bến cảng đông ngư dân qua lại làm sao có ma vật được! Chỉ có bọn côn đồ gây sự thôi chứ.',
      },
    ],
    contractTitle: 'Ủy Thác: Dẹp Nhóm Côn Đồ Gây Sự Bến Cảng',
    contractDescription:
      'Nhiệm vụ Dễ (Đề xuất 1–2 mạo hiểm giả): Bến Cảng là nơi đông người, không có ma vật, nhưng đang có đám du côn vãng lai gây sự chặn lối nhặt San Hô Đỏ và Muối Biển. Cần người của Hội ra lập lại trật tự.',
    requiredPotions: ['lionheart_potion', 'iron_coal_blacksmith_draught', 'ruby_vitality', 'amber_warmth_balm'],
    minGenerousGold: 50,
    recommendedGold: 75,
    adventurerNpcId: 'thiet_hung',
    npcAcceptLine:
      'Bến cảng yên bình mà có bọn côn đồ dám chặn đường đòi tiền bà con hả? Để {ta} ra chỉnh đốn lại trật tự một chuyến!',
    expeditionSteps: [
      {
        narration:
          'Tiếng bước chân nặng nề vang trên cầu gỗ Bến Cảng. Đám côn đồ đang lớn tiếng quát tháo liền khựng lại khi thấy bóng người của Hội Mạo Hiểm.',
        npcDialogue:
          'Nghe nói mấy người định thu phí bãi đá của dân làng hả? Gọn gàng thu đồ lên tàu rời bến trước khi {ta} mất kiên nhẫn!',
        actionLabel: 'Áp đảo tinh thần & đuổi đám côn đồ rời bến',
      },
      {
        narration:
          'Nhóm gây sự vội vã cuốn gói rời khỏi cầu cảng. Mấy bác ngư dân vỗ tay cảm ơn, tặng lại San Hô Đỏ, Vỏ Ngọc Trai và Muối Biển tinh sạch vừa thu được khi triều xuống.',
        npcDialogue:
          'Cầu cảng thoáng đãng lại rồi! Phần San Hô Đỏ, Vỏ Ngọc Trai với Muối Biển ngư dân gửi biếu này mang về cho tiệm của {ban} pha thuốc nhé.',
        actionLabel: 'Nhận quà từ ngư dân & quay về Hội',
      },
    ],
    completionDialogue:
      'Bến cảng yên ổn rồi nhé! Cần ai ra mặt dẹp mấy vụ gây sự cứ ghé Hội nhắn {ta}.',
  },
};

export const RELIC_QUEST_DEFS: Record<RelicId, GuildQuestDef> = {
  hat_cauldron: GUILD_QUEST_DEFS.hat_cauldron,
  levitation_sphere: GUILD_QUEST_DEFS.levitation_sphere,
};

export const WILD_ENCOUNTERS: WildEncounterDef[] = [
  // === POPULATED AREAS (NO MONSTERS — Human troublemakers fitting map & items) ===
  {
    id: 'event_orchard_thieves',
    bountyQuestId: 'bounty_orchard_thieves',
    monsterId: 'orchard_thief_band',
    isHumanTroublemaker: true,
    relatedHerbIds: ['golden_apple', 'pomegranate', 'honeycomb'],
    difficulty: 'easy',
    crLabel: 'Gây Rối',
    dangerLabel: 'Người Xấu Gây Sự',
    biomes: ['orchard'],
    monsterName: 'Đám Kẻ Xấu Trộm Quả Trong Vườn',
    title: 'Kẻ Xấu Lẻn Vào Vườn Quả Trộm Táo & Gây Sự!',
    story:
      'Dưới tán cây Táo Vàng và Lựu Đỏ, hai gã lạ mặt đang vơ vét trái chín vào bao tải. Thấy bạn đi tới hái nguyên liệu, chúng cầm gậy gỗ quát tháo lớn tiếng đòi bạn tránh chỗ để chúng hái nốt.',
    clueNote:
      'Vườn cây gần làng không có ma vật, nhưng đôi co một mình với đám côn đồ rất phiền phức. Bạn có thể tránh sang luống cây khác hoặc về Hội nhờ người ra giữ trật tự.',
    suggestedNpcId: 'bram',
    detourNote:
      'Bạn lặng lẽ tránh sang hàng cây phía bên kia vườn, để mặc đám trộm quả rồi ghi nhớ báo lại cho Hội sau.',
  },
  {
    id: 'event_meadow_poachers',
    bountyQuestId: 'bounty_orchard_thieves',
    monsterId: 'orchard_thief_band',
    isHumanTroublemaker: true,
    relatedHerbIds: ['sunflower', 'lavender', 'wild_honey'],
    difficulty: 'easy',
    crLabel: 'Gây Rối',
    dangerLabel: 'Kẻ Phá Hoa Gây Sự',
    biomes: ['meadow'],
    monsterName: 'Nhóm Hái Trộm Phá Khóm Hoa Quý',
    title: 'Kẻ Xấu Giẫm Nát Đồi Hoa Tranh Cướp Mật & Hoa Quý!',
    story:
      'Trên triền Đồi Hoa ngập nắng, một nhóm người thô lỗ đang giật trụi cả cụm Oải Hương, Hoa Hướng Dương và chọc tổ mật ong rừng bừa bãi. Khi bạn lên tiếng nhắc nhở, chúng tỏ thái độ hung hăng xua đuổi.',
    clueNote:
      'Đồi Hoa sát làng vốn yên bình không có ma vật, chỉ gặp phải kẻ xấu vô ý thức. Bạn có thể tránh sang triền đồi khác hoặc báo Hội Mạo Hiểm ra nhắc nhở chúng.',
    suggestedNpcId: 'bram',
    detourNote:
      'Bạn tránh sang triền cỏ khuất gió bên cạnh để hái hoa tiếp, tránh va chạm vô ích với nhóm người thô lỗ đó.',
  },
  {
    id: 'event_harbor_ruffians',
    bountyQuestId: 'bounty_harbor_ruffians',
    monsterId: 'harbor_ruffian_crew',
    isHumanTroublemaker: true,
    relatedHerbIds: ['red_coral', 'pearl_shell', 'sea_salt'],
    difficulty: 'easy',
    crLabel: 'Gây Sự',
    dangerLabel: 'Côn Đồ Bến Cảng',
    biomes: ['harbor'],
    monsterName: 'Nhóm Côn Đồ Lấn Bến & Tranh Hàng',
    title: 'Nhóm Du Côn Chặn Lối Xuống Ghềnh Đá Bến Cảng!',
    story:
      'Ngay đầu cầu gỗ dẫn xuống ghềnh đá khi triều rút, mấy gã du côn vãng lai đang đứng khoanh tay gây sự, đòi thu tiền vô lý bất cứ ai muốn xuống bãi nhặt San Hô Đỏ, Vỏ Ngọc Trai và Muối Biển.',
    clueNote:
      'Bến Cảng đông thuyền bè nên không có ma vật, chỉ có đám người xấu lợi dụng lúc vắng lính tuần để bắt nạt. Hãy đi vòng sang bãi cát khác hoặc về Hội nhờ Thiết Hùng ra mặt.',
    suggestedNpcId: 'thiet_hung',
    detourNote:
      'Bạn không đôi co mà vòng sang dải cát cuối vịnh để tiếp tục nhặt vỏ ốc và muối biển an toàn.',
  },

  // === DESERTED / WILD AREAS ONLY (Monsters strictly matching biome, situation & items) ===
  // EASY (CR 1/2) — Secluded misty brook & eerie swamp
  {
    id: 'wild_mist_wisp',
    bountyQuestId: 'bounty_mist_wisp',
    monsterId: 'mist_wisp_swarm',
    relatedHerbIds: ['moonbloom', 'clover', 'dewmint'],
    difficulty: 'easy',
    crLabel: 'CR 1/2',
    dangerLabel: 'Nguy Hiểm Thấp · Tinh Linh Hoang Dã',
    biomes: ['brook', 'marsh'],
    monsterName: 'Bầy Đom Đóm Ma Trơi Ven Bờ Vắng',
    title: 'Bầy Ma Trơi Quấy Nhiễu Khúc Nước Vắng!',
    story:
      'Tại khúc nước ẩm vắng bóng người, một cụm Ma Trơi ánh lam bất ngờ lơ lửng quanh khóm Hoa Ánh Trăng và Bạc Hà Sương, lập lòe thứ ánh sáng lạnh lẽo hòng dụ bạn bước hụt xuống vũng bùn sâu.',
    clueNote:
      'Bạn có thể vòng qua tảng đá khô để tránh ánh sáng giả, hoặc về Hội Mạo Hiểm Giả treo ủy thác xua tan bầy Ma Trơi để thu Hoa Ánh Trăng.',
    suggestedNpcId: 'nguyet_linh',
    detourNote:
      'Bạn che ánh đèn bước men theo bờ đá khô, tránh khỏi vòng ánh sáng dụ đường của bầy Ma Trơi an toàn.',
  },

  // MEDIUM (CR 1–2) — Deep deserted forest & foggy swamp
  {
    id: 'wild_shadow_wolf',
    bountyQuestId: 'bounty_shadow_wolf',
    monsterId: 'shadow_wolf',
    relatedHerbIds: ['mandrake', 'glow_vine', 'ghost_shroom'],
    difficulty: 'medium',
    crLabel: 'CR 1',
    dangerLabel: 'Nguy Hiểm Trung Bình · Dã Thú Hoang',
    biomes: ['forest', 'marsh'],
    monsterName: 'Sói Bóng Đêm Lảng Vảng',
    title: 'Chạm Trán Sói Bóng Đêm Ở Lối Mòn Vắng!',
    story:
      'Sâu trong khu vực vắng người, một con Sói Bóng Đêm mắt sáng lục bất chợt bước ra từ bụi Dây Leo Lam Quang ngay cạnh mấy gốc Nhân Sâm Rừng. Nó gầm gừ giữ lãnh thổ, chặn đứng lối hái thuốc phía trước.',
    clueNote:
      'Một dược sư không mang vũ khí khó đối đầu với sói hoang. Hãy lùi bước đi đường vòng hoặc về Hội gặp Thảo Chi treo ủy thác đẩy lùi nó.',
    suggestedNpcId: 'to_tam',
    detourNote:
      'Bạn giữ bình tĩnh lùi nhẹ theo chiều gió ngược, vòng qua tán cây rậm để tránh Sói Bóng Đêm an toàn.',
  },

  // MEDIUM (CR 2) — Abandoned deep mine, crystal cavern & remote icy peak
  {
    id: 'wild_stone_beetle',
    bountyQuestId: 'bounty_stone_beetle',
    monsterId: 'giant_stone_beetle',
    relatedHerbIds: ['pyrite_cluster', 'amethyst_geode', 'emerald_shard'],
    difficulty: 'medium',
    crLabel: 'CR 2',
    dangerLabel: 'Nguy Hiểm Trung Bình · Ma Vật Hang Sâu',
    biomes: ['mine', 'cavern', 'frost_peak'],
    monsterName: 'Bọ Giáp Đá Khổng Lồ',
    title: 'Bọ Giáp Đá Chắn Ngang Mạch Khoáng Hoang Vắng!',
    story:
      'Trong hành lang đá vắng lặng, tiếng lạo xạo vang dội — một con Bọ Giáp Đá to bằng chiếc bàn gỗ đang cuộn mình ngay trước mạch Thạch Anh Tím và Pyrite Vàng, hai chiếc càng sắt kẹp vào nhau tóe tia lửa.',
    clueNote:
      'Vách đá chật hẹp rất bất lợi nếu đi một mình. Bạn nên vòng sang lối khác hoặc về Hội chiêu mộ tổ đội phá vây lấy mạch khoáng quý.',
    suggestedNpcId: 'thiet_hung',
    detourNote:
      'Bạn nhẹ bước rẽ sang khe đá hẹp bên cạnh, tránh xa tầm càng của Bọ Giáp Đá bình yên vô sự.',
  },

  // HIGH DANGER (CR 3) — Deep deserted forest & foggy swamp
  {
    id: 'wild_alpha_shadow_wolf',
    bountyQuestId: 'bounty_shadow_wolf',
    monsterId: 'alpha_shadow_wolf',
    relatedHerbIds: ['shadow_whisker', 'midnight_petal', 'mandrake'],
    difficulty: 'hard',
    crLabel: 'CR 3',
    dangerLabel: 'Nguy Hiểm Cao · Phục Kích Rừng Sâu',
    biomes: ['forest', 'marsh'],
    monsterName: 'Sói Đầu Đàn Rừng Sâu (Hung Hãn)',
    title: 'Báo Động! Sói Đầu Đàn Phục Kích Ở Vùng Hoang Sâu!',
    story:
      'Không gian vắng lặng bỗng lạnh ngắt. Một con Sói Đầu Đàn khổng lồ với bờm đen phủ sương đêm bước chậm khỏi bóng cây quanh khóm Cánh Hoa Nửa Đêm, tiếng gầm trầm làm cành lá xung quanh rung bần bật!',
    clueNote:
      'Xúc xắc d100 rơi vào vùng nguy hiểm cao ở nơi hoang vắng! Tuyệt đối không nên đơn độc lại gần — hãy lùi bước đi vòng hoặc về Hội lập tổ đội mạnh.',
    suggestedNpcId: 'nguyet_linh',
    detourNote:
      'Bạn nín thở rút êm theo chiều gió ngược, thoát khỏi tầm săn của Sói Đầu Đàn trong gang tấc.',
  },

  // HIGH DANGER (CR 4) — Deep deserted mine, crystal cavern & remote frost peak
  {
    id: 'wild_ancient_crystal_golem',
    bountyQuestId: 'bounty_stone_beetle',
    monsterId: 'ancient_crystal_golem',
    relatedHerbIds: ['emerald_shard', 'ice_crystal', 'moon_diamond'],
    difficulty: 'hard',
    crLabel: 'CR 4',
    dangerLabel: 'Nguy Hiểm Rất Cao · Cổ Vật Bạo Loạn',
    biomes: ['mine', 'cavern', 'frost_peak'],
    monsterName: 'Cự Giáp Tinh Thể Cổ Đại',
    title: 'Nguy Hiểm Cực Độ! Cự Giáp Tinh Thể Thức Giấc!',
    story:
      'Nơi khe đá hoang vắng sâu tít bên trong, mặt đất rung chuyển dữ dội khi những khối thạch anh và tinh thể băng tự lắp ghép thành một Cự Giáp Tinh Thể cao quá đầu người, đôi nắm đấm pha lê phát sáng chói lòa chắn kín lối đi!',
    clueNote:
      'Xúc xắc d100 quá thấp nên chạm trán ma vật cấp cao (CR 4) ở vùng sâu! Khẩn trương rẽ đường vòng hoặc về Hội lập tổ đội chiến binh & pháp sư.',
    suggestedNpcId: 'thiet_hung',
    detourNote:
      'Bạn nhanh chân luồn qua khe đá hẹp trước khi Cự Giáp Tinh Thể kịp vung tay, bình an trở lại lối cũ.',
  },
];

// Illustrations of each guardian, monster and troublemaker (shown in the encounter popups).
const MONSTER_ART = (name: string) => `/assets/sprites/monster_${name}.webp`;

export const GUILD_QUEST_MONSTER_ART: Record<GuildQuestId, string> = {
  hat_cauldron: MONSTER_ART('mud_spirit'),
  levitation_sphere: MONSTER_ART('floating_stone_guardian'),
  bounty_mist_wisp: MONSTER_ART('mist_wisps'),
  bounty_shadow_wolf: MONSTER_ART('shadow_wolf'),
  bounty_stone_beetle: MONSTER_ART('stone_beetle'),
  bounty_orchard_thieves: MONSTER_ART('orchard_thieves'),
  bounty_harbor_ruffians: MONSTER_ART('harbor_ruffians'),
};

export const WILD_ENCOUNTER_MONSTER_ART: Record<string, string> = {
  event_orchard_thieves: MONSTER_ART('orchard_thieves'),
  event_meadow_poachers: MONSTER_ART('meadow_poachers'),
  event_harbor_ruffians: MONSTER_ART('harbor_ruffians'),
  wild_mist_wisp: MONSTER_ART('mist_wisps'),
  wild_shadow_wolf: MONSTER_ART('shadow_wolf'),
  wild_stone_beetle: MONSTER_ART('stone_beetle'),
  wild_alpha_shadow_wolf: MONSTER_ART('alpha_wolf'),
  wild_ancient_crystal_golem: MONSTER_ART('crystal_golem'),
};

export type D100EncounterRollResult =
  | { kind: 'relic'; questId: RelicId; scene: GatheringSceneId; d100Roll: number }
  | { kind: 'wild'; event: WildEncounterDef; scene: GatheringSceneId; d100Roll: number }
  | { kind: 'none'; d100Roll: number };

/**
 * D&D d100 Contextual Outdoor Encounter Table (rolled AT MOST ONCE per map per day):
 * - 80–100: Relic Discovery ONLY if `targetScene` has an undiscovered fixed relic (forest / frost_peak).
 *           On all other maps (or once found) -> 0 events (peaceful!).
 * - 50–79 : Peaceful exploration -> 0 events on this map today!
 * - 31–49 : Easy / Low-danger contextual event strictly belonging to `targetScene`.
 * - 15–30 : Medium-danger contextual event strictly belonging to `targetScene`.
 * - 1–14  : High-danger contextual event strictly belonging to `targetScene`.
 *
 * CRITICAL CONTEXT RULE:
 * - Monsters NEVER spawn in populated areas (orchard, harbor, meadow).
 * - Populated areas only ever roll fitting human troublemaker events (or 0 events).
 * - Never falls back to an event from another biome!
 */
export function rollD100OutdoorEncounter(params: {
  targetScene: GatheringSceneId;
  guildQuests: Partial<Record<GuildQuestId, GuildQuestState>>;
  unlockedRelics: RelicId[];
  rng?: () => number;
}): D100EncounterRollResult {
  const rng = params.rng ?? Math.random;
  const d100Roll = rollD100(rng);

  // 80–100: Relic Treasure Roll (strictly locked to the relic's single fixedScene)
  if (d100Roll >= 80) {
    const fixedRelic = RELIC_QUEST_ORDER.find((qId) => {
      if (params.unlockedRelics.includes(qId)) return false;
      const st = params.guildQuests[qId]?.stage || 'undiscovered';
      if (st !== 'undiscovered') return false;
      const def = RELIC_QUEST_DEFS[qId];
      return def.fixedScene === params.targetScene;
    });
    if (fixedRelic) {
      return {
        kind: 'relic',
        questId: fixedRelic,
        scene: params.targetScene,
        d100Roll,
      };
    }
    // High roll (80–100) on a map without an undiscovered relic -> calm & peaceful (0 events)!
    return { kind: 'none', d100Roll };
  }

  // 50–79: Calm exploration -> 0 events on this map today!
  if (d100Roll >= 50) {
    return { kind: 'none', d100Roll };
  }

  // Strictly restrict to contextual events that actually belong to `targetScene`
  const biomeEvents = WILD_ENCOUNTERS.filter((w) => w.biomes.includes(params.targetScene));
  if (biomeEvents.length === 0) {
    return { kind: 'none', d100Roll };
  }

  // Lower rolls -> higher difficulty & danger (within the events that fit this biome!)
  const targetTier: QuestDifficulty =
    d100Roll <= 14 ? 'hard' : d100Roll <= 30 ? 'medium' : 'easy';

  const tierMatches = biomeEvents.filter((w) => w.difficulty === targetTier);
  const pool =
    tierMatches.length > 0
      ? tierMatches
      : targetTier === 'hard'
        ? biomeEvents.filter((w) => w.difficulty === 'medium')
        : [];
  const finalPool = pool.length > 0 ? pool : biomeEvents;
  const picked = finalPool[Math.floor(rng() * finalPool.length)];

  return {
    kind: 'wild',
    event: picked,
    scene: params.targetScene,
    d100Roll,
  };
}

export interface ContractAppealEvaluation {
  isGoldEnough: boolean;
  isPotionValid: boolean;
  usedGoldSubstitute: boolean;
  isAttractive: boolean;
  willAcceptSoon: boolean;
  minGoldRequired: number;
  recommendedGoldForParty: number;
  postingFeeGold: number;
  substituteGold: number;
  appealLabel: string;
  npcComment: string;
}

export function getGuildPostingFee(difficulty: QuestDifficulty): number {
  if (difficulty === 'easy') return 6;
  if (difficulty === 'medium') return 10;
  return 14;
}

export function getPotionGoldSubstitute(questId: GuildQuestId): number {
  const def = GUILD_QUEST_DEFS[questId];
  const prices = def.requiredPotions
    .map((pId) => POTIONS[pId]?.basePrice || 24)
    .filter((n) => n > 0);
  if (prices.length === 0) return 25;
  const avg = prices.reduce((sum, v) => sum + v, 0) / prices.length;
  return Math.max(20, Math.round((avg * 1.1) / 5) * 5);
}

export function computeContractAcceptSchedule(params: {
  questId: GuildQuestId;
  goldBounty: number;
  partySize: number;
  currentDay: number;
  currentMinute: number;
  rng?: () => number;
}): { acceptDay: number; acceptMinute: number; etaLabel: string } {
  const { questId, goldBounty, partySize, currentDay, currentMinute, rng = Math.random } = params;
  const { recommendedGold } = getPartyGoldTargets(questId, partySize);
  const m = ((Math.floor(currentMinute) % 1440) + 1440) % 1440;
  const isGenerous = goldBounty >= recommendedGold;

  // Higher bounty attracts adventurers within ~110–170 game mins; standard bounty takes ~280–620 mins (up to ~1.5 days)
  const delayMins = isGenerous
    ? 110 + Math.floor(rng() * 60)
    : 280 + Math.floor(rng() * 340);

  let dayOffset = 0;
  let targetMinute = m;

  // If posted late at night or pre-dawn, teams start reviewing from 07:30 morning
  if (m < SHOP_OPEN_MINUTE) {
    targetMinute = SHOP_OPEN_MINUTE + 30 + Math.min(240, Math.round(delayMins * 0.6));
  } else if (m >= SHOP_CLOSE_MINUTE) {
    dayOffset = 1;
    targetMinute = SHOP_OPEN_MINUTE + 35 + Math.min(320, Math.round(delayMins * 0.65));
  } else {
    targetMinute = m + delayMins;
    while (targetMinute >= SHOP_CLOSE_MINUTE - 20) {
      dayOffset += 1;
      const spillover = targetMinute - (SHOP_CLOSE_MINUTE - 20);
      targetMinute = SHOP_OPEN_MINUTE + 30 + Math.min(540, spillover);
    }
  }

  targetMinute = Math.max(SHOP_OPEN_MINUTE + 15, Math.min(SHOP_CLOSE_MINUTE - 15, Math.round(targetMinute / 5) * 5));
  const acceptDay = currentDay + dayOffset;
  const etaLabel =
    dayOffset === 0
      ? `Hôm nay ~${formatDayRelativeTime(targetMinute)}`
      : `Ngày ${acceptDay} ~${formatDayRelativeTime(targetMinute)}`;

  return { acceptDay, acceptMinute: targetMinute, etaLabel };
}

export function isContractAcceptedBySchedule(
  contract: { acceptDay?: number; acceptMinute?: number; postedDay: number; goldBounty: number; requestedPartySize?: number },
  questId: GuildQuestId,
  currentDay: number,
  currentMinute: number,
): boolean {
  if (typeof contract.acceptDay === 'number' && typeof contract.acceptMinute === 'number') {
    if (currentDay > contract.acceptDay) return true;
    if (currentDay < contract.acceptDay) return false;
    return toDayRelativeMinute(currentMinute) >= toDayRelativeMinute(contract.acceptMinute);
  }
  // Legacy saves without explicit acceptDay/acceptMinute: keep gentle check
  const { recommendedGold } = getPartyGoldTargets(questId, contract.requestedPartySize || 1);
  return currentDay > contract.postedDay || contract.goldBounty >= recommendedGold;
}

export function getPartyGoldTargets(
  questId: GuildQuestId,
  partySize?: number,
): { minGold: number; recommendedGold: number } {
  const def = GUILD_QUEST_DEFS[questId];
  const size = Math.max(
    def.minPartySize,
    Math.min(def.maxPartySize, partySize ?? def.recommendedPartySize),
  );
  // Extra companions split travel provisions: +15G min / +20G rec per extra slot beyond 1
  const extraMembers = Math.max(0, size - def.minPartySize);
  return {
    minGold: def.minGenerousGold + extraMembers * 15,
    recommendedGold: def.recommendedGold + extraMembers * 20,
  };
}

export function evaluateContractAppeal(
  questId: GuildQuestId,
  goldBounty: number,
  selectedPotion: PotionItem | null,
  partySize?: number,
  useGoldSubstitute = false,
): ContractAppealEvaluation {
  const def = GUILD_QUEST_DEFS[questId];
  const targetPartySize = partySize ?? def.recommendedPartySize;
  const { minGold, recommendedGold } = getPartyGoldTargets(questId, targetPartySize);
  const postingFeeGold = getGuildPostingFee(def.difficulty);
  const substituteGold = useGoldSubstitute ? getPotionGoldSubstitute(questId) : 0;
  const isGoldEnough = goldBounty >= minGold;
  const hasRealValidPotion = Boolean(
    selectedPotion && def.requiredPotions.includes(selectedPotion.potionId),
  );
  const isPotionValid = hasRealValidPotion || useGoldSubstitute;
  const isAttractive = isGoldEnough && isPotionValid;
  const willAcceptSoon = isAttractive && goldBounty >= recommendedGold;

  if (!selectedPotion && !useGoldSubstitute) {
    return {
      isGoldEnough,
      isPotionValid: false,
      usedGoldSubstitute: false,
      isAttractive: false,
      willAcceptSoon: false,
      minGoldRequired: minGold,
      recommendedGoldForParty: recommendedGold,
      postingFeeGold,
      substituteGold,
      appealLabel: 'Thiếu bình thuốc chỉ định',
      npcComment:
        'Tờ giao nhiệm vụ cần đính kèm 1 bình thuốc phù hợp — hoặc bạn có thể chọn trả thêm Vàng bù thuốc tại kho Hội.',
    };
  }
  if (!isPotionValid) {
    const pName = selectedPotion ? getPotionDisplay(selectedPotion).name : '';
    return {
      isGoldEnough,
      isPotionValid: false,
      usedGoldSubstitute: false,
      isAttractive: false,
      willAcceptSoon: false,
      minGoldRequired: minGold,
      recommendedGoldForParty: recommendedGold,
      postingFeeGold,
      substituteGold,
      appealLabel: 'Thuốc chưa đúng yêu cầu',
      npcComment: `${pName} không phù hợp với đặc tính của ma vật trong bản ủy thác này (hoặc chọn Dùng Vàng bù thuốc).`,
    };
  }
  if (!isGoldEnough) {
    return {
      isGoldEnough: false,
      isPotionValid: true,
      usedGoldSubstitute: useGoldSubstitute,
      isAttractive: false,
      willAcceptSoon: false,
      minGoldRequired: minGold,
      recommendedGoldForParty: recommendedGold,
      postingFeeGold,
      substituteGold,
      appealLabel: `Thù lao còn thấp (Cần tối thiểu ${minGold} Vàng cho ${targetPartySize} người)`,
      npcComment: `Với độ khó ${def.difficultyLabel} và tổ đội ${targetPartySize} người, thù lao ${goldBounty} Vàng chưa đủ hấp dẫn để lễ tân Thảo Chi niêm yết.`,
    };
  }
  if (willAcceptSoon) {
    return {
      isGoldEnough: true,
      isPotionValid: true,
      usedGoldSubstitute: useGoldSubstitute,
      isAttractive: true,
      willAcceptSoon: true,
      minGoldRequired: minGold,
      recommendedGoldForParty: recommendedGold,
      postingFeeGold,
      substituteGold,
      appealLabel: 'Hậu hĩnh — Đội sẽ sớm ghé ký nhận (~2–3 giờ trong game)',
      npcComment: `Mức thưởng hậu hĩnh cho ${targetPartySize} mạo hiểm giả${useGoldSubstitute ? ` (kèm +${substituteGold}g bù thuốc tại kho Hội)` : ''} + phí niêm yết ${postingFeeGold}g. Thảo Chi sẽ dán lên bảng, đội thích hợp sẽ tới gặp bạn báo tin khi nhận!`,
    };
  }
  return {
    isGoldEnough: true,
    isPotionValid: true,
    usedGoldSubstitute: useGoldSubstitute,
    isAttractive: true,
    willAcceptSoon: false,
    minGoldRequired: minGold,
    recommendedGoldForParty: recommendedGold,
    postingFeeGold,
    substituteGold,
    appealLabel: 'Đủ điều kiện niêm yết — Chờ đội xem xét (vài giờ – 1 ngày)',
    npcComment: `Thảo Chi sẽ đóng dấu niêm yết lên bảng Hội (phí dán bảng ${postingFeeGold}g${useGoldSubstitute ? `, +${substituteGold}g bù thuốc` : ''}). Khi có người ký nhận, họ sẽ trực tiếp tới gặp bạn bàn manh mối.`,
  };
}

export function buildAdventurerArrivalDialogue(
  questId: GuildQuestId,
  contract: PostedGuildContract,
  gender: PlayerGender,
): string {
  const def = GUILD_QUEST_DEFS[questId];
  const partyIds: NpcId[] =
    contract.acceptedNpcIds && contract.acceptedNpcIds.length > 0
      ? contract.acceptedNpcIds
      : [contract.acceptedNpcId || def.adventurerNpcId];
  const leadId = partyIds[0] || def.adventurerNpcId;
  const sayLead = (t: string) => formatNpcDialogue(t, gender, leadId);
  const partyText =
    partyIds.length > 1
      ? `{ta} cùng ${formatPartyNames(partyIds.slice(1))}`
      : '{ta}';

  return sayLead(
    `Chào {ban}! ${partyText} vừa đọc kỹ tờ ủy thác "${def.relicName}" (${contract.goldBounty} Vàng + ${contract.potionName}) trên bảng Hội của Thảo Chi nên ký nhận và ghé gặp {ban} ngay đây. Tụi {ta} sẵn sàng nghe {ban} phổ biến manh mối rồi cùng lên đường nhé!`,
  );
}

/** titled: show honorifics for older NPCs ("Bác Gorm & Leif"), used in notices. */
export function formatPartyNames(npcIds: NpcId[], titled = false): string {
  const names = npcIds
    .filter((id) => NPCS[id])
    .map((id, i) => (titled ? npcTitle(id, i === 0) : NPCS[id].name));
  if (names.length === 0) return 'Mạo hiểm giả';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`;
}

export function getQuestRewardSummaryText(def: GuildQuestDef): string {
  if (def.kind === 'relic') return def.powerSummary;
  const herbStr = (def.rewardHerbs || [])
    .map((r) => `+${r.amount} ${HERBS[r.herbId]?.name || r.herbId}`)
    .join(' · ');
  return herbStr || def.powerSummary;
}
