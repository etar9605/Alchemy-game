/**
 * Qua đêm ngoài map (docs/ke-hoach-qua-dem-ngoai-map.md).
 *
 * Đến giờ ngủ mà MC còn ở một map thu thập hoang dã, MC tự nhủ và chọn:
 * cắm trại qua đêm tại chỗ, hoặc đi về tiệm trong đêm.
 * Ở những nơi có nhà dân (Vườn Quả, Bến Cảng, Quảng Trường, Hội) MC luôn tự đi về.
 * Cắm trại thì đêm đó roll d100: dưới 10 (1–9) mới có sự kiện đêm, có tốt có xấu.
 */

import {
  GATHERING_SCENES_META,
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  HERBS,
  HerbId,
  SceneId,
  getIngredientAcquisition,
  getIngredientMapScene,
} from '../types/game';

export type OvernightSpeaker = 'narrator' | 'self' | 'other';

export interface OvernightLine {
  speaker: OvernightSpeaker;
  /** Tên người nói khi speaker là 'other'. */
  name?: string;
  text: string;
}

/** Những nơi có nhà dân: đến giờ ngủ MC luôn tự đi về, không hỏi. */
export const AUTO_RETURN_SCENES: SceneId[] = ['orchard', 'harbor', 'plaza', 'guild'];

/** Các map hoang dã: đến giờ ngủ thì MC chọn cắm trại hay đi về. */
export const CAMP_SCENES: GatheringSceneId[] = GATHERING_SCENE_IDS.filter(
  (id) => !AUTO_RETURN_SCENES.includes(id),
);

export function canCampAt(scene: SceneId): scene is GatheringSceneId {
  return (CAMP_SCENES as SceneId[]).includes(scene);
}

const N = (text: string): OvernightLine => ({ speaker: 'narrator', text });
const S = (text: string): OvernightLine => ({ speaker: 'self', text });
const O = (name: string, text: string): OvernightLine => ({ speaker: 'other', name, text });

interface CampSceneFlavor {
  /** Cảnh map lúc nửa đêm. */
  night: string;
  /** Chỗ dựng trại. */
  campSpot: string;
  /** Quãng đường về làng. */
  trip: string;
}

const CAMP_FLAVOR: Record<string, CampSceneFlavor> = {
  forest: {
    night: 'Rừng Sương chìm vào bóng tối. Tán cổ thụ che kín trăng, chỉ còn tiếng cú rúc đâu đó rất xa.',
    campSpot: 'gốc sồi đổ phủ rêu, khuất gió',
    trip: 'con đường mòn xuyên rừng',
  },
  brook: {
    night: 'Suối Ngọc vẫn róc rách trong đêm, mặt nước lấp lánh những mảnh trăng vỡ.',
    campSpot: 'bãi cỏ bằng phẳng cạnh cầu gỗ',
    trip: 'lối đi men theo bờ suối',
  },
  meadow: {
    night: 'Gió đêm thổi rì rào qua Đồi Hoa. Những khóm hoa đã khép cánh ngủ từ lâu.',
    campSpot: 'chân đồi lộng gió, ngay dưới bầu trời đầy sao',
    trip: 'con dốc dài xuống thung lũng',
  },
  cavern: {
    night: 'Trong Hang Tinh Thể, ánh pha lê mờ dần. Ở đây chẳng còn phân biệt được ngày hay đêm.',
    campSpot: 'hốc đá khô ráo gần cửa hang',
    trip: 'lối đá quanh co ra khỏi hang',
  },
  mine: {
    night: 'Đèn lồng hầm mỏ chỉ còn leo lét. Đường ray cũ kêu lách cách mỗi khi gió lùa qua.',
    campSpot: 'cạnh lò rèn cũ, nơi đá còn giữ chút hơi ấm',
    trip: 'đường hầm tối om dẫn ra chân núi',
  },
  marsh: {
    night: 'Màn sương lam phủ kín Đầm Sương. Nấm phát sáng lập lòe như những ngọn nến nhỏ.',
    campSpot: 'gò đất cao, khô ráo giữa đầm',
    trip: 'mấy tấm ván gỗ bắc qua bùn lầy',
  },
  frost_peak: {
    night: 'Gió tuyết rít qua sườn núi. Hồ Băng phẳng lặng, lạnh đến tê cả đầu ngón tay.',
    campSpot: 'sau một tảng đá lớn chắn gió',
    trip: 'sườn núi phủ tuyết trơn trượt',
  },
};

const flavorOf = (scene: GatheringSceneId): CampSceneFlavor =>
  CAMP_FLAVOR[scene] ?? {
    night: `${GATHERING_SCENES_META[scene].name} đã chìm vào màn đêm.`,
    campSpot: 'một chỗ khuất gió',
    trip: 'quãng đường về làng',
  };

/** MC tự nhủ khi buồn ngủ ở map hoang dã, trước khi chọn. */
export function getBedtimePromptLines(scene: GatheringSceneId, clockText: string): OvernightLine[] {
  const f = flavorOf(scene);
  return [
    N(`Đã ${clockText} khuya. ${f.night}`),
    N('Hai mí mắt bạn nặng trĩu. Giỏ thảo dược trên tay bỗng như nặng gấp đôi.'),
    S(`Buồn ngủ quá… Từ đây về tiệm còn cả ${f.trip}.`),
    S(`Hay là dựng tạm chỗ nghỉ ở ${f.campSpot}, sáng mai hẵng về? Hoặc cố đi về luôn trong đêm nhỉ?`),
  ];
}

export function getCampSetupLines(scene: GatheringSceneId): OvernightLine[] {
  const f = flavorOf(scene);
  return [
    N(`Bạn gom ít củi khô, nhóm một đống lửa nhỏ ở ${f.campSpot}. Ngọn lửa bập bùng đẩy lùi bóng tối xung quanh.`),
    N('Cuộn chăn được trải ra, chiếc cốc gỗ bốc khói thơm mùi trà thảo mộc.'),
    S('Ngủ ngoài trời cũng không tệ lắm. Ngắm lửa một lát rồi ngủ thôi.'),
  ];
}

export function getNightWalkHomeLines(scene: GatheringSceneId): OvernightLine[] {
  const f = flavorOf(scene);
  return [
    N(`Bạn thắp đèn lồng, kéo mũ trùm thật chặt rồi lần theo ${f.trip} về làng.`),
    S('Cố lên… sắp tới rồi. Chiếc giường ở tiệm đang đợi mình.'),
    N('Gần một canh giờ sau, cánh cửa Tiệm Thuốc kẽo kẹt mở ra. Bạn cởi mũ, gấp áo choàng rồi đổ người xuống giường, ngủ thiếp đi.'),
  ];
}

const AUTO_RETURN_LINES: Record<string, OvernightLine[]> = {
  orchard: [
    N('Đèn trong những mái nhà quanh nông trại lần lượt tắt. Chú chó nhà ai sủa vài tiếng rồi im bặt.'),
    S('Khuya rồi, về thôi. Từ vườn quả về làng chỉ một đoạn đường đất, có đèn nhà dân soi lối.'),
    N('Bạn rảo bước về tiệm, cởi mũ, gấp áo choàng rồi chui vào chăn.'),
  ],
  harbor: [
    N('Thuyền đã neo hết vào bến. Mấy ngọn đèn dầu trên những căn nhà ven biển vẫn hắt ánh vàng xuống mặt nước.'),
    S('Gió biển lạnh quá. Về tiệm ngủ thôi, đường ven biển vẫn còn sáng đèn nhà dân.'),
    N('Bạn kéo áo choàng sát người, men theo con đường lát đá về tiệm và ngủ một giấc ngon lành.'),
  ],
  plaza: [
    N('Quảng trường vắng tanh, chỉ còn tiếng nước đài phun rì rầm.'),
    S('Muộn thế này rồi cơ à. Về tiệm thôi, vài bước chân là tới.'),
    N('Bạn đẩy cửa tiệm, cởi mũ, gấp áo choàng rồi lên giường đi ngủ.'),
  ],
  guild: [
    N('Hội Mạo Hiểm Giả đã tắt bớt đèn, chỉ còn vài người ngồi nốt ly rượu cuối.'),
    S('Mình về ngủ đây, mai còn mở tiệm sớm.'),
    N('Bạn chào mọi người rồi đi bộ về tiệm, chui vào chăn khi tiếng chuông nửa đêm vừa điểm.'),
  ],
};

export function getAutoReturnLines(scene: SceneId): OvernightLine[] {
  return AUTO_RETURN_LINES[scene] ?? AUTO_RETURN_LINES.plaza;
}

// ─── Sự kiện đêm khi cắm trại ──────────────────────────────────────────────

export interface CampEffect {
  /** Nhặt thêm bấy nhiêu nguyên liệu của map này. */
  gainHerbs?: number;
  /** Nguyên liệu nhặt được là loại hiếm của map (nếu có). */
  rareGain?: boolean;
  /** Mất bấy nhiêu nguyên liệu trong giỏ. */
  loseHerbs?: number;
  gold?: number;
  reputation?: number;
  /** Sáng hôm sau ngủ dậy muộn tới giờ này (phút trong ngày). */
  wakeMinute?: number;
}

export interface CampEventChoice {
  id: string;
  label: string;
  outcome: OvernightLine[];
  effect: CampEffect;
}

export interface CampEventDef {
  id: string;
  tone: 'good' | 'bad';
  title: string;
  scenes: GatheringSceneId[];
  intro: OvernightLine[];
  choices: CampEventChoice[];
  /** Hình minh họa hiện phía trên hộp thoại (nếu có). */
  art?: string;
}

export const CAMP_EVENTS: CampEventDef[] = [
  {
    id: 'fireflies',
    tone: 'good',
    title: 'Đom đóm dẫn lối',
    scenes: ['forest', 'brook', 'meadow', 'marsh'],
    intro: [
      N('Giữa đêm, bạn trở mình thức giấc. Một đàn đom đóm lững lờ bay quanh đống lửa rồi kéo nhau về phía bụi cây gần đó.'),
      S('Chúng đang dẫn mình đi đâu thế nhỉ?'),
    ],
    choices: [
      {
        id: 'follow',
        label: 'Lặng lẽ đi theo đàn đom đóm',
        outcome: [
          N('Sau bụi cây là một khoảng đất nhỏ. Đàn đom đóm đậu kín trên mấy khóm cây đang hé nở dưới trăng.'),
          S('Ra là vậy… cảm ơn các bạn nhỏ nhé.'),
        ],
        effect: { gainHerbs: 2 },
      },
      {
        id: 'stay',
        label: 'Ở lại bên đống lửa',
        outcome: [N('Bạn kéo chăn lên tận cằm, nhìn đàn đom đóm khuất dần rồi ngủ tiếp.')],
        effect: {},
      },
    ],
  },
  {
    id: 'shooting_stars',
    tone: 'good',
    title: 'Mưa sao băng',
    scenes: ['meadow', 'frost_peak', 'brook', 'forest'],
    intro: [
      N('Bầu trời đêm bỗng sáng rực. Từng vệt sao băng nối nhau rơi qua đỉnh đầu.'),
      S('Đẹp quá… Người ta bảo ước khi sao rơi thì điều ước sẽ thành thật.'),
    ],
    choices: [
      {
        id: 'wish',
        label: 'Nhắm mắt ước cho Tiệm Thuốc',
        outcome: [
          N('Bạn nhắm mắt, thì thầm điều ước. Khi mở mắt ra, một đốm sáng nhỏ vừa rơi xuống bãi cỏ gần đó.'),
          S('Ơ… là thứ này sao? Vẫn còn ấm nữa!'),
        ],
        effect: { gainHerbs: 1, rareGain: true },
      },
      {
        id: 'watch',
        label: 'Chỉ ngắm thôi',
        outcome: [N('Bạn ngồi ngắm đến khi vệt sao cuối cùng tắt hẳn, rồi ngủ một giấc thật sâu.')],
        effect: {},
      },
    ],
  },
  {
    id: 'traveler',
    tone: 'good',
    title: 'Lữ khách bên đống lửa',
    scenes: ['forest', 'brook', 'meadow', 'cavern', 'mine', 'marsh', 'frost_peak'],
    intro: [
      N('Có tiếng bước chân lạo xạo. Một ông lão đeo gùi bước ra từ bóng tối, run cầm cập vì lạnh.'),
      O('Lữ khách', 'Xin lỗi đã làm phiền… cho lão ngồi nhờ bên đống lửa một lát được không?'),
    ],
    choices: [
      {
        id: 'share',
        label: 'Mời ngồi và rót cho ông chén trà',
        outcome: [
          O('Lữ khách', 'Ấm quá… Đây, chút quà cảm ơn. Lão hái được dọc đường, chắc phù thủy dùng được.'),
          N('Sáng ra, ông lão đã lên đường từ sớm. Chuyện về người chủ tiệm thuốc tốt bụng chắc sẽ theo ông tới làng bên.'),
        ],
        effect: { gainHerbs: 2, reputation: 1 },
      },
      {
        id: 'point',
        label: 'Chỉ đường về làng cho ông',
        outcome: [
          O('Lữ khách', 'Cảm ơn, lão sẽ thử đi tiếp vậy.'),
          N('Ông lão gật đầu rồi khuất vào màn đêm. Bạn ngủ tiếp, dù trong lòng hơi áy náy.'),
        ],
        effect: {},
      },
    ],
  },
  {
    id: 'glowing_vein',
    tone: 'good',
    title: 'Mạch tinh thể phát sáng',
    scenes: ['cavern', 'mine'],
    intro: [
      N('Khi đống lửa lụi dần, vách đá sau lưng bạn bỗng ánh lên một vệt sáng xanh, như có dòng nước chảy trong lòng đá.'),
      S('Ban ngày mình đi qua đây mà không hề thấy…'),
    ],
    choices: [
      {
        id: 'dig',
        label: 'Lấy dao nhỏ cạy thử',
        outcome: [
          N('Bạn cẩn thận cạy từng chút. Lấy được mấy mảnh sáng nhất thì trời cũng gần sáng.'),
          S('Mệt nhưng đáng công! Mai chắc dậy muộn mất…'),
        ],
        effect: { gainHerbs: 2, rareGain: true, wakeMinute: 8 * 60 },
      },
      {
        id: 'watch',
        label: 'Ngắm một lúc rồi ngủ',
        outcome: [N('Ánh xanh dịu dần như ru bạn vào giấc ngủ. Sáng ra, vách đá đã trở lại xám xịt như cũ.')],
        effect: {},
      },
    ],
  },
  {
    id: 'raccoon',
    art: '/assets/sprites/monster_night_raccoon.webp',
    tone: 'bad',
    title: 'Kẻ trộm đêm',
    scenes: ['forest', 'brook', 'meadow', 'marsh'],
    intro: [
      N('Tiếng sột soạt đánh thức bạn. Một con gấu mèo đang thò cả đầu vào giỏ thảo dược!'),
      S('Này! Đó là nguyên liệu của mình!'),
    ],
    choices: [
      {
        id: 'lure',
        label: 'Ném nắm hạt dẻ ra xa để dụ nó',
        outcome: [
          N('Con gấu mèo khựng lại, đánh hơi rồi lon ton chạy theo nắm hạt. Giỏ thảo dược chỉ rơi vãi đôi chút.'),
          S('Phù, may quá.'),
        ],
        effect: { loseHerbs: 1 },
      },
      {
        id: 'grab',
        label: 'Lao tới giật lại giỏ',
        outcome: [
          N('Con gấu mèo hoảng hốt ngoạm vội một nắm rồi chạy biến vào bụi. Bạn vấp rễ cây, ngã sóng soài.'),
          S('Ui da… còn mất nhiều hơn.'),
        ],
        effect: { loseHerbs: 3 },
      },
    ],
  },
  {
    id: 'night_rain',
    tone: 'bad',
    title: 'Mưa đêm bất chợt',
    scenes: ['forest', 'brook', 'meadow', 'marsh'],
    intro: [
      N('Một tiếng sấm ì ầm. Chưa kịp ngồi dậy, những hạt mưa đầu tiên đã lộp độp rơi, đống lửa xèo xèo bốc khói.'),
      S('Thôi chết, giỏ thảo dược!'),
    ],
    choices: [
      {
        id: 'cover',
        label: 'Lấy áo choàng che giỏ thảo dược',
        outcome: [
          N('Bạn ôm giỏ vào lòng, trùm áo choàng lên. Thảo dược khô ráo, còn bạn ướt sũng, run đến gần sáng mới chợp mắt được.'),
        ],
        effect: { wakeMinute: 9 * 60 },
      },
      {
        id: 'shelter',
        label: 'Chạy vào trú dưới gốc cây',
        outcome: [N('Bạn trú khô ráo dưới tán cây. Sáng ra, mấy món trong giỏ đã ngấm nước, nát bấy.')],
        effect: { loseHerbs: 2 },
      },
    ],
  },
  {
    id: 'wolves',
    tone: 'bad',
    title: 'Tiếng sói tru',
    scenes: ['forest', 'meadow', 'frost_peak'],
    intro: [
      N('Từ xa vọng lại tiếng sói tru, mỗi lúc một gần. Trong bóng tối, vài đốm mắt vàng lấp loáng sau hàng cây.'),
      S('Bình tĩnh… sói sợ lửa mà.'),
    ],
    choices: [
      {
        id: 'fire',
        label: 'Chất thêm củi, giữ lửa thật to',
        outcome: [
          N('Bạn thức canh lửa. Bầy sói lượn quanh vài vòng rồi bỏ đi. Gần sáng bạn mới dám ngủ.'),
        ],
        effect: { wakeMinute: 8 * 60 + 30 },
      },
      {
        id: 'flee',
        label: 'Bỏ trại, lặng lẽ lùi ra xa',
        outcome: [
          N('Bạn vội vã thu đồ trong bóng tối. Lúc dừng lại kiểm tra, vài món trong giỏ đã rơi mất dọc đường.'),
          S('Lần sau phải bình tĩnh hơn mới được.'),
        ],
        effect: { loseHerbs: 2 },
      },
    ],
  },
  {
    id: 'bats',
    art: '/assets/sprites/monster_night_bats.webp',
    tone: 'bad',
    title: 'Đàn dơi đêm',
    scenes: ['cavern', 'mine'],
    intro: [
      N('Một tiếng ré chói tai. Cả đàn dơi từ sâu trong hang ùa ra, đập cánh loạn xạ quanh ánh lửa.'),
      S('Á! Ánh lửa làm chúng hoảng rồi!'),
    ],
    choices: [
      {
        id: 'dim',
        label: 'Phủ đất dập bớt lửa, nằm im',
        outcome: [
          N('Ánh lửa tối đi, đàn dơi dần bình tĩnh rồi bay ra cửa hang. Bạn nằm im đến khi mọi thứ yên ắng trở lại.'),
        ],
        effect: {},
      },
      {
        id: 'swat',
        label: 'Vung gậy xua đuổi',
        outcome: [
          N('Đàn dơi càng hoảng loạn, hất đổ cả giỏ. Mấy món lăn xuống khe đá, không cách nào nhặt lại.'),
        ],
        effect: { loseHerbs: 2 },
      },
    ],
  },
  {
    id: 'will_o_wisp',
    tone: 'bad',
    title: 'Ánh ma trơi',
    scenes: ['marsh'],
    intro: [
      N('Giữa màn sương, một đốm sáng xanh lơ lửng chập chờn ở rìa đầm, như đang vẫy gọi.'),
      S('Ánh sáng gì thế kia? Trông như đèn lồng của ai đó…'),
    ],
    choices: [
      {
        id: 'ignore',
        label: 'Kệ nó, quay vào ngủ',
        outcome: [
          N('Bạn quay lưng, kéo chăn trùm kín đầu. Về sau mới nghe người làng kể đó là ma trơi chuyên dụ người lạc vào đầm.'),
        ],
        effect: {},
      },
      {
        id: 'follow',
        label: 'Đi theo xem sao',
        outcome: [
          N('Đốm sáng cứ lùi xa mãi rồi vụt tắt. Bạn lội bùn đến đầu gối, mất cả buổi mới tìm lại được chỗ cắm trại.'),
          S('Túi tiền… thủng mất một lỗ rồi.'),
        ],
        effect: { gold: -15, wakeMinute: 8 * 60 },
      },
    ],
  },
  {
    id: 'snowstorm',
    tone: 'bad',
    title: 'Bão tuyết',
    scenes: ['frost_peak'],
    intro: [
      N('Gió đổi chiều. Tuyết quất rát mặt, đống lửa chỉ còn là một đốm cam leo lét.'),
      S('Lạnh quá… cứ thế này mình sẽ cóng mất.'),
    ],
    choices: [
      {
        id: 'dig',
        label: 'Đào hốc tuyết sau tảng đá để trú',
        outcome: [
          N('Bạn đào một hốc nhỏ, chui vào cuộn tròn trong chăn. Hốc tuyết ấm hơn bạn tưởng.'),
          S('Mẹo của dân leo núi quả là hay!'),
        ],
        effect: {},
      },
      {
        id: 'burn',
        label: 'Đốt bớt thảo dược khô giữ lửa',
        outcome: [N('Mấy bó thảo dược khô cháy rất đượm. Bạn qua được cơn bão, nhưng giỏ nhẹ hẳn đi.')],
        effect: { loseHerbs: 2 },
      },
    ],
  },
];

export const CAMP_EVENT_CHANCE_BELOW = 10; // d100 < 10 (1–9)

/** Một đêm cắm trại: roll d100 và chọn sự kiện (nếu có), kèm giờ xảy ra. */
export function rollCampNight(
  scene: GatheringSceneId,
  bedtimeDayMinute: number,
  rng: () => number = Math.random,
): { d100: number; eventId: string | null; atDayMinute: number } {
  const d100 = Math.floor(rng() * 100) + 1;
  const pool = CAMP_EVENTS.filter((e) => e.scenes.includes(scene));
  const latest = 5 * 60 + 30 + 24 * 60; // 05:30 sáng hôm sau
  const earliest = Math.min(bedtimeDayMinute + 60, latest - 30);
  const atDayMinute = Math.round(earliest + rng() * (latest - earliest));
  if (d100 >= CAMP_EVENT_CHANCE_BELOW || pool.length === 0) {
    return { d100, eventId: null, atDayMinute };
  }
  const ev = pool[Math.floor(rng() * pool.length) % pool.length];
  return { d100, eventId: ev.id, atDayMinute };
}

export function getCampEvent(id: string | null | undefined): CampEventDef | null {
  return CAMP_EVENTS.find((e) => e.id === id) ?? null;
}

const scenePool = (scene: GatheringSceneId): HerbId[] =>
  (Object.keys(HERBS) as HerbId[]).filter(
    (id) => getIngredientAcquisition(id).dropWeight > 0 && getIngredientMapScene(id) === scene,
  );

export interface CampEffectResult {
  herbDelta: Partial<Record<HerbId, number>>;
  gold: number;
  reputation: number;
  wakeMinute?: number;
  /** Tóm tắt ngắn hiện dưới lời dẫn, ví dụ "+1 Bạc hà sương · -10 Vàng". */
  summary: string;
}

/** Tính kết quả của một lựa chọn: nguyên liệu nhặt được / mất đi, vàng, uy tín, giờ dậy. */
export function resolveCampEffect(
  effect: CampEffect,
  scene: GatheringSceneId,
  herbs: Partial<Record<HerbId, number>>,
  gold: number,
  rng: () => number = Math.random,
): CampEffectResult {
  const herbDelta: Partial<Record<HerbId, number>> = {};
  const parts: string[] = [];

  if (effect.gainHerbs) {
    const pool = scenePool(scene);
    const rare = pool.filter((id) => getIngredientAcquisition(id).tier === 'rare');
    const pickFrom = effect.rareGain && rare.length > 0 ? rare : pool;
    const weights = pickFrom.map((id) => (effect.rareGain ? 1 : getIngredientAcquisition(id).dropWeight));
    const total = weights.reduce((s, w) => s + w, 0);
    for (let i = 0; i < effect.gainHerbs && pickFrom.length > 0; i++) {
      let r = rng() * total;
      let idx = 0;
      while (idx < pickFrom.length - 1 && r >= weights[idx]) {
        r -= weights[idx];
        idx++;
      }
      const id = pickFrom[idx];
      herbDelta[id] = (herbDelta[id] ?? 0) + 1;
    }
  }

  let lostCount = 0;
  if (effect.loseHerbs) {
    // Món của chính map này (vừa hái hôm nay) bị mất trước, rồi mới tới món khác trong giỏ.
    const own = new Set(scenePool(scene));
    const stock = { ...herbs };
    for (let i = 0; i < effect.loseHerbs; i++) {
      const have = (Object.keys(stock) as HerbId[]).filter((id) => (stock[id] ?? 0) > 0);
      if (have.length === 0) break;
      const ownHave = have.filter((id) => own.has(id));
      const list = ownHave.length > 0 ? ownHave : have;
      const id = list[Math.floor(rng() * list.length) % list.length];
      stock[id] = (stock[id] ?? 0) - 1;
      herbDelta[id] = (herbDelta[id] ?? 0) - 1;
      lostCount++;
    }
  }

  for (const id of Object.keys(herbDelta) as HerbId[]) {
    const d = herbDelta[id] ?? 0;
    if (d !== 0) parts.push(`${d > 0 ? '+' : ''}${d} ${HERBS[id].name}`);
  }
  if (effect.loseHerbs && lostCount === 0) parts.push('Giỏ đang trống nên không mất gì');

  const goldDelta = effect.gold ? Math.max(effect.gold, -gold) : 0;
  if (goldDelta !== 0) parts.push(`${goldDelta > 0 ? '+' : ''}${goldDelta} Vàng`);
  const rep = effect.reputation ?? 0;
  if (rep !== 0) parts.push(`${rep > 0 ? '+' : ''}${rep} Uy tín`);
  if (effect.wakeMinute) {
    const h = Math.floor(effect.wakeMinute / 60);
    const m = effect.wakeMinute % 60;
    parts.push(`Sáng mai dậy lúc ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }

  return {
    herbDelta,
    gold: goldDelta,
    reputation: rep,
    wakeMinute: effect.wakeMinute,
    summary: parts.length > 0 ? parts.join(' · ') : 'Không mất gì, cũng không được gì',
  };
}

/** Sáng hôm sau, thức dậy ở chỗ cắm trại. */
export function getCampMorningLines(
  scene: GatheringSceneId,
  opts: { hadEvent: boolean; wakeMinute?: number },
): OvernightLine[] {
  const late = Boolean(opts.wakeMinute && opts.wakeMinute > 7 * 60);
  const lines: OvernightLine[] = [];
  if (late) {
    lines.push(N('Nắng đã lên cao khi bạn mở mắt. Đống lửa tàn từ lâu, chỉ còn lại một nhúm tro nguội.'));
    lines.push(S('Chết, ngủ quên mất rồi! Khách chắc đang đợi ở tiệm.'));
  } else {
    lines.push(N('Tiếng chim hót đánh thức bạn. Đống lửa đã tàn, chỉ còn một làn khói mỏng bay lên.'));
    if (!opts.hadEvent) lines.push(N('Một đêm yên bình trôi qua.'));
    lines.push(S('Ngủ ngon thật. Thu dọn rồi về mở tiệm thôi!'));
  }
  lines.push(
    N(`Bạn cuộn chăn, dập kỹ than hồng. ${GATHERING_SCENES_META[scene].shortLabel} sáng sớm vẫn còn đọng sương.`),
  );
  return lines;
}

/** Mọi câu thoại, cho trang cốt truyện. */
export function allOvernightLines(): { title: string; lines: OvernightLine[] }[] {
  const groups: { title: string; lines: OvernightLine[] }[] = [];
  for (const scene of CAMP_SCENES) {
    const name = GATHERING_SCENES_META[scene].shortLabel;
    groups.push({ title: `Đến giờ ngủ ở ${name}`, lines: getBedtimePromptLines(scene, '23:30') });
    groups.push({ title: `Cắm trại ở ${name}`, lines: getCampSetupLines(scene) });
    groups.push({ title: `Đi về trong đêm từ ${name}`, lines: getNightWalkHomeLines(scene) });
  }
  for (const scene of AUTO_RETURN_SCENES) {
    groups.push({ title: `Tự đi về (${scene})`, lines: getAutoReturnLines(scene) });
  }
  for (const ev of CAMP_EVENTS) {
    groups.push({ title: `Sự kiện đêm: ${ev.title}`, lines: ev.intro });
    for (const c of ev.choices) {
      groups.push({ title: `${ev.title} → ${c.label}`, lines: c.outcome });
    }
  }
  return groups;
}
