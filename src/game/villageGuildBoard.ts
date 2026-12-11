import { NpcId, PotionId } from '../types/game';

export type VillagePostingKind = 'potion_supply' | 'adventurer_notice';

export interface VillageGuildPosting {
  id: string;
  kind: VillagePostingKind;
  rank: 'D' | 'C' | 'B';
  title: string;
  posterNpcId: NpcId;
  locationLabel: string;
  description: string;
  /** For potion_supply commissions, the player can deliver a matching potion straight at the Guild! */
  requiredPotionId?: PotionId;
  rewardGold: number;
  rewardReputation: number;
  rewardHearts: number;
  /** For adventurer_notice postings (handled by other Guild parties) */
  assignedParty?: string;
  statusNote?: string;
}

export const VILLAGE_GUILD_POSTINGS: VillageGuildPosting[] = [
  {
    id: 'vg_ba_tung_vitality',
    kind: 'potion_supply',
    rank: 'D',
    title: 'Tiếp tế thuốc hồi sức cho tổ đốn gỗ bìa rừng',
    posterNpcId: 'ba_tung',
    locationLabel: 'Rừng Sương Mù · Trại đốn gỗ phía Bắc',
    description:
      'Mấy hôm nay sương dày kéo sớm, anh em kéo gỗ dễ xây xước và đuối sức. Cần gấp 1 lọ Thuốc Hồi Máu Hồng Ngọc gửi trước khi chiều xuống.',
    requiredPotionId: 'ruby_vitality',
    rewardGold: 48,
    rewardReputation: 5,
    rewardHearts: 1,
  },
  {
    id: 'vg_phong_vu_antidote',
    kind: 'potion_supply',
    rank: 'C',
    title: 'Thuốc giải độc dự phòng cho đội tuần tra Đầm Lầy',
    posterNpcId: 'phong_vu',
    locationLabel: 'Đầm Lầy Hoa Đêm · Lối tuần tra Đông',
    description:
      'Khí chướng đầu mùa bốc lên khá gắt, mấy bạn trinh sát trẻ hay dính gai độc. Ai pha sẵn 1 lọ Thuốc Giải Độc Rừng thì gửi qua quầy lễ tân nhé.',
    requiredPotionId: 'forest_antidote',
    rewardGold: 66,
    rewardReputation: 7,
    rewardHearts: 1,
  },
  {
    id: 'vg_linh_lan_sleep',
    kind: 'potion_supply',
    rank: 'D',
    title: 'Trà an thần giúp các cụ trong xóm ngủ sâu',
    posterNpcId: 'linh_lan',
    locationLabel: 'Quảng Trường Làng Sương',
    description:
      'Gió đêm lạnh làm mấy cụ đầu xóm trằn trọc cả tuần nay. Nhờ tiệm thuốc gửi giúp 1 lọ Trà Sương Ngủ Ngon để Hội chuyển tận tay.',
    requiredPotionId: 'slumbermist_tea',
    rewardGold: 52,
    rewardReputation: 5,
    rewardHearts: 1,
  },
  {
    id: 'vg_tuyet_lan_frost',
    kind: 'potion_supply',
    rank: 'C',
    title: 'Thuốc chịu lạnh cho chuyến hộ tống qua Đỉnh Tuyết',
    posterNpcId: 'tuyet_lan',
    locationLabel: 'Đỉnh Tuyết Bạc · Đèo Gió Bấc',
    description:
      'Sắp có đoàn thợ mỏ vượt đèo chở quặng về làng. Cần 1 lọ Dược Thủy Băng Lam để anh em giữ tỉnh táo và chống rét giữa đường.',
    requiredPotionId: 'azure_frost_draught',
    rewardGold: 78,
    rewardReputation: 8,
    rewardHearts: 1,
  },
  {
    id: 'vg_thiet_hung_mine',
    kind: 'adventurer_notice',
    rank: 'C',
    title: 'Dọn đá lở & xua dơi hang ở Hầm Mỏ Lộ Thiên',
    posterNpcId: 'thiet_hung',
    locationLabel: 'Hầm Mỏ Quặng Cũ · Tầng 2',
    description:
      'Đêm qua rung chấn nhẹ làm sập một đoạn gỗ chống và kéo đàn dơi hang ra cửa mỏ. Tuyển 2 mạo hiểm giả hạng C bảo vệ thợ gia cố xà gỗ.',
    rewardGold: 95,
    rewardReputation: 0,
    rewardHearts: 0,
    assignedParty: 'Nhóm Tuần Tra Gió Bắc (Đang thực hiện)',
    statusNote: 'Đã có mạo hiểm giả nhận · Dự kiến hoàn tất chiều nay',
  },
  {
    id: 'vg_huu_dien_boar',
    kind: 'adventurer_notice',
    rank: 'D',
    title: 'Đuổi heo rừng phá luống rau ở Vườn Quả Cũ',
    posterNpcId: 'huu_dien',
    locationLabel: 'Vườn Quả Cũ · Bờ rào phía Tây',
    description:
      'Mấy con heo rừng hay mò ra ủi gốc táo lúc chạng vạng. Chỉ cần xua sâu vào rừng và gia cố lại hàng rào tre.',
    rewardGold: 55,
    rewardReputation: 0,
    rewardHearts: 0,
    assignedParty: 'Chưa có người nhận (Đang mở tại bảng Hội)',
    statusNote: 'Hội đang ghép đội tuần tra buổi chiều',
  },
  {
    id: 'vg_lyra_night_survey',
    kind: 'adventurer_notice',
    rank: 'B',
    title: 'Hộ tống đo sao & thu mẫu khoáng ánh trăng',
    posterNpcId: 'lyra',
    locationLabel: 'Động Pha Lê & Đỉnh Tuyết',
    description:
      'Cần một mạo hiểm giả thông thạo địa hình đêm đi cùng để giữ đuốc và cảnh giới quái hang trong lúc tôi ghi chép tinh đồ.',
    rewardGold: 130,
    rewardReputation: 0,
    rewardHearts: 0,
    assignedParty: 'Nguyệt Linh & Tuyết Lan đã đăng ký hỗ trợ',
    statusNote: 'Khởi hành lúc hoàng hôn',
  },
];
