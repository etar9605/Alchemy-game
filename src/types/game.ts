export type PlayerGender = 'female' | 'male';

export type SceneId = 'shop' | 'forest' | 'brook' | 'plaza';

export type IngredientCategory = 'herb' | 'reagent' | 'curio' | 'arcane';

export type HerbId =
  | 'dewmint'
  | 'crimson_cap'
  | 'moonbloom'
  | 'emberberry'
  | 'crystal_moss'
  | 'wild_honey'
  | 'bluebell'
  | 'sunflower'
  | 'night_orchid'
  | 'clover'
  | 'silverleaf'
  | 'mandrake'
  | 'glowfern'
  | 'briar'
  | 'golden_apple'
  | 'frostberry'
  | 'chestnut'
  | 'pomegranate'
  | 'moondust'
  | 'sun_pollen'
  | 'herb_powder'
  | 'star_ash'
  | 'ice_crystal'
  | 'cinnamon_bark'
  | 'pearl_shell'
  | 'sweet_root'
  | 'cedar_chips'
  | 'dried_petals'
  | 'golden_salt'
  | 'amber_resin'
  | 'cardamom_seed'
  | 'ember_coal'
  | 'silver_scale'
  | 'white_ash'
  | 'ruby_dust'
  | 'lavender'
  | 'emerald_shard'
  | 'obsidian_dust'
  | 'honeycomb'
  | 'sky_feather'
  | 'star_anise'
  | 'ghost_shroom'
  | 'copper_curls'
  | 'night_berry'
  | 'moon_eggshell'
  | 'sea_salt'
  | 'sage_root'
  | 'crimson_rose'
  | 'citrine_chunk'
  | 'rose_salt'
  | 'ladybug_shell'
  | 'glow_grub'
  | 'morpho_wing'
  | 'shadow_leg'
  | 'fossil_amber'
  | 'amber_fern'
  | 'stag_horn'
  | 'silk_larva'
  | 'jade_carapace'
  | 'amethyst_stinger'
  | 'dew_wing'
  | 'prism_flakes'
  | 'mantis_claw'
  | 'bronze_cicada'
  | 'frost_fang'
  | 'rhino_shell'
  | 'astral_root'
  | 'frost_fern'
  | 'crimson_kelp'
  | 'serpent_vine'
  | 'nebula_powder'
  | 'cinder_ash'
  | 'prism_soot'
  | 'glow_spores'
  | 'midnight_petal'
  | 'glacial_lotus'
  | 'fairy_orchid'
  | 'moon_succulent'
  | 'emerald_scarab'
  | 'prism_wing'
  | 'copper_beetle'
  | 'golden_cocoon'
  | 'cicada_green_wing'
  | 'magenta_grub'
  | 'copper_carapace'
  | 'sun_tendril'
  | 'ember_caterpillar'
  | 'shadow_whisker'
  | 'frost_leg'
  | 'ruby_isopod'
  | 'hollow_comb'
  | 'azure_weevil'
  | 'silver_plume'
  | 'iron_pincer'
  | 'emerald_droplet'
  | 'fuzzy_pod'
  | 'amber_nymph'
  | 'violet_stardust'
  | 'lantern_berry'
  | 'maple_wing'
  | 'crimson_thistle'
  | 'speckled_bean'
  | 'cinnamon_quill'
  | 'thorn_crown'
  | 'moon_garlic'
  | 'honey_cane'
  | 'coral_moss'
  | 'dried_sage'
  | 'teal_seaweed'
  | 'shadow_ivy'
  | 'opal_quartz'
  | 'chamomile'
  | 'marigold'
  | 'lotus_pod';

export type VialShapeId = 'round' | 'teardrop' | 'star' | 'gourd';

export type PotionId =
  | 'ruby_vitality'
  | 'moonlight_mana'
  | 'hearthfire_tonic'
  | 'forest_antidote'
  | 'slumbermist_tea'
  | 'lionheart_potion'
  | 'owleye_philter'
  | 'sacred_panacea'
  | 'azure_frost_draught'
  | 'sunburst_nectar'
  | 'clover_fortune_brew'
  | 'starlight_elixir'
  | 'mandrake_vigor'
  | 'scarlet_vital_wine'
  | 'moondust_serenity'
  | 'amber_warmth_balm'
  | 'glacier_clarity_draft'
  | 'nacre_purifier'
  | 'astral_nebula_philter'
  | 'crimson_petal_cordial'
  | 'emberheart_forge_tonic'
  | 'cardamom_peace_tea'
  | 'ancient_root_infusion'
  | 'silverfin_mist_elixir'
  | 'ruby_elixir_dust'
  | 'lavender_calm_mist'
  | 'emerald_warden_draught'
  | 'star_anise_winter_brew'
  | 'skyfeather_breeze'
  | 'ghost_shroom_veil'
  | 'morpho_dream_tonic'
  | 'amber_fossil_vigor'
  | 'glow_grub_beacon'
  | 'astral_mandrake_essence'
  | 'glacial_lotus_serum'
  | 'midnight_prism_elixir'
  | 'serpent_kelp_vitality'
  | 'golden_cocoon_blessing'
  | 'lantern_berry_glow'
  | 'chamomile_marigold_tea'
  | 'opal_lotus_elixir'
  | 'violet_stardust_draught'
  | 'emerald_droplet_balm'
  | 'azure_weevil_swiftness'
  | 'teal_kelp_breath'
  | 'garlic_thorn_ward'
  | 'honey_cane_vigor'
  | 'magenta_grub_luminescence'
  | 'breeze_speckle_tonic'
  | 'cinnamon_honey_cordial'
  | 'sage_coral_mist'
  | 'iron_carapace_fortifier'
  | 'ember_caterpillar_heat'
  | 'shadow_whisker_stealth'
  | 'hollow_comb_nectar'
  | 'fuzzy_pod_slumber'
  | 'amber_nymph_renewal'
  | 'pomegranate_ruby_elixir'
  | 'chestnut_cedar_balm'
  | 'briar_thorn_shield'
  | 'silver_plume_zephyr'
  | 'moon_garlic_immunity'
  | 'frost_leg_glacier_mint'
  | 'crimson_thistle_vital'
  | 'shadow_ivy_night_brew'
  | 'lotus_pod_opal_tea'
  | 'cicada_prism_melody'
  | 'sun_tendril_marigold_gold'
  | 'mistwood_quad_hearth'
  | 'brookside_crystal_quartet'
  | 'moonlit_garden_quartet'
  | 'forest_warden_armor'
  | 'frost_wind_sprint'
  | 'crimson_heart_feast'
  | 'golden_orchard_nectar'
  | 'deep_cave_mineral_brew'
  | 'twilight_wing_symphony'
  | 'ancient_herb_pentad'
  | 'winter_spice_caravan'
  | 'kelp_coral_marine_draught'
  | 'luminescent_night_lantern'
  | 'witch_robe_ward_brew'
  | 'sixfold_blossom_perfume'
  | 'sixfold_amber_forge'
  | 'sixfold_frost_sanctuary'
  | 'sixfold_shadow_assassin'
  | 'sixfold_scholar_clarity'
  | 'sixfold_harvest_blessing'
  | 'seven_stars_mana_surge'
  | 'seven_forest_spirits_tea'
  | 'eight_winds_messenger_oil'
  | 'eight_jewels_alchemist_stone'
  | 'eight_brook_lotus_ceremony'
  | 'eight_knight_bastion_tonic'
  | 'nine_embers_dragon_hearth'
  | 'nine_moon_fairy_garland'
  | 'ten_roots_earth_vitality'
  | 'ten_spores_whispering_mist'
  | 'ten_insect_chitin_sovereign'
  | 'ten_spices_feast_cordial'
  | 'twelve_seasons_mistwood_panacea'
  | 'twelve_astral_constellation_draught'
  | 'twelve_crimson_phoenix_elixir'
  | 'twelve_sapphire_ocean_heart'
  | 'fourteen_grand_apothecary_symphony'
  | 'fourteen_ancient_witch_grimoire'
  | 'sixteen_supreme_mistwood_immortal'
  | 'sixteen_celestial_prism_genesis'
  | 'mystery_brew';

export type NpcId =
  | 'rowan'
  | 'gorm'
  | 'ti_na'
  | 'ba_may'
  | 'lyra'
  | 'bram'
  | 'aria';

export type UpgradeId =
  | 'extra_shelf'
  | 'copper_cauldron'
  | 'star_vials'
  | 'forest_lanterns'
  | 'herb_satchel'
  | 'mortar_pestle'
  | 'brass_scale'
  | 'harvest_sickle'
  | 'alchemy_hourglass'
  | 'enchanted_broom';

export type TimePhase = 'MORNING' | 'AFTERNOON' | 'DUSK' | 'NIGHT';

export interface HerbDef {
  id: HerbId;
  name: string;
  subtitle: string;
  category: IngredientCategory;
  iconImg: string;
  color: string;
  accentColor: string;
  zone: string;
  description: string;
}

export interface VialDef {
  id: VialShapeId;
  name: string;
  bonusMultiplier: number;
  description: string;
  unlockedByDefault: boolean;
}

export interface PotionDef {
  id: PotionId;
  name: string;
  ingredients: HerbId[];
  liquidColor: string;
  liquidHighlight: string;
  basePrice: number;
  effectTag: string;
  description: string;
}

export interface PotionItem {
  uid: string;
  potionId: PotionId;
  vial: VialShapeId;
  quality: 'standard' | 'masterwork';
  sellPrice: number;
  customName?: string;
  customColor?: string;
  customHighlight?: string;
  customEffect?: string;
  ingredientCount?: number;
}

export interface NpcStoryLine {
  speaker: string;
  text: string;
}

export interface NpcOrder {
  requestText: string;
  acceptedPotions: PotionId[];
  rewardBonus: number;
  thankYouText: string;
}

export interface NpcDef {
  id: NpcId;
  name: string;
  role: string;
  spriteKey: string;
  portraitImg: string;
  portraitImgSecondary?: string;
  emblemImg: string;
  emblemName: string;
  favoritePotions: PotionId[];
  greeting: string;
  stories: NpcStoryLine[][];
  orders: NpcOrder[];
  homePos: { x: number; z: number };
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  cost: number;
  iconImg: string;
  description: string;
  effectLabel: string;
}

export interface ShopDecorDef {
  id: string;
  name: string;
  img: string;
  category: 'furniture' | 'decor' | 'gear' | 'tool';
  defaultSizePx: number;
}

export interface PlacedShopItem {
  uid: string;
  decorId: string;
  xPercent: number;
  yPercent: number;
  scale: number;
  flipped?: boolean;
}

export interface SaveData {
  gender: PlayerGender;
  day: number;
  gold: number;
  reputation: number;
  herbs: Record<HerbId, number>;
  potions: PotionItem[];
  shelfPotionIds: (string | null)[];
  discoveredPotions: PotionId[];
  npcHearts: Record<NpcId, number>;
  npcStoryIndex: Record<NpcId, number>;
  upgrades: UpgradeId[];
  shopDecor: PlacedShopItem[];
  totalSold: number;
  totalBrewed: number;
}

export const HERBS: Record<HerbId, HerbDef> = {
  dewmint: {
    id: 'dewmint',
    name: 'Lá Bạc Hà Sương',
    subtitle: 'Thanh mát & hồi phục',
    category: 'herb',
    iconImg: '/assets/sprites/herb_dewmint.png',
    color: '#34d399',
    accentColor: '#a7f3d0',
    zone: 'Bờ suối Rừng Sương',
    description: 'Mọc ven dòng suối trong vắt, từng giọt sương sớm đọng trên lá giúp dịu cơn đau tức thì.',
  },
  crimson_cap: {
    id: 'crimson_cap',
    name: 'Nấm Đỏ Đốm',
    subtitle: 'Sinh lực dồi dào',
    category: 'herb',
    iconImg: '/assets/sprites/herb_crimson_cap.png',
    color: '#ef4444',
    accentColor: '#fecaca',
    zone: 'Gốc sồi cổ thụ',
    description: 'Loài nấm nhỏ mũ đỏ chấm kem mọc dưới tán cây cổ thụ, chứa nhựa sống ấm áp.',
  },
  moonbloom: {
    id: 'moonbloom',
    name: 'Hoa Ánh Trăng',
    subtitle: 'Ma lực & tĩnh tâm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_moonbloom.png',
    color: '#818cf8',
    accentColor: '#e0e7ff',
    zone: 'Bãi đá cổ phía Tây',
    description: 'Cánh hoa phát sáng dìu dịu như ánh trăng non, là linh hồn của các loại thuốc ma thuật.',
  },
  emberberry: {
    id: 'emberberry',
    name: 'Quả Mọng Lửa',
    subtitle: 'Ấm áp & can đảm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_emberberry.png',
    color: '#f97316',
    accentColor: '#fed7aa',
    zone: 'Bụi cây nắng ấm',
    description: 'Trái mọng đỏ cam ấm như than hồng nhỏ, giúp xua tan giá lạnh và tiếp thêm dũng khí.',
  },
  crystal_moss: {
    id: 'crystal_moss',
    name: 'Rêu Tinh Thể',
    subtitle: 'Thanh tẩy & sáng suốt',
    category: 'herb',
    iconImg: '/assets/sprites/herb_crystal_moss.png',
    color: '#2dd4bf',
    accentColor: '#ccfbf1',
    zone: 'Đá rêu gần suối',
    description: 'Sợi rêu óng ánh sắc ngọc lam, có khả năng lọc sạch độc tố và làm trong trẻo tâm trí.',
  },
  wild_honey: {
    id: 'wild_honey',
    name: 'Mật Ong Rừng',
    subtitle: 'Ngọt dịu & kết tinh',
    category: 'herb',
    iconImg: '/assets/sprites/herb_wild_honey.png',
    color: '#f59e0b',
    accentColor: '#fef3c7',
    zone: 'Tổ ong rìa rừng',
    description: 'Mật vàng sánh thơm hương hoa dại, giúp hòa quyện mọi thảo dược khó tính nhất.',
  },
  bluebell: {
    id: 'bluebell',
    name: 'Hoa Chuông Xanh',
    subtitle: 'Mát lành & thanh âm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_bluebell.png',
    color: '#60a5fa',
    accentColor: '#dbeafe',
    zone: 'Thảm cỏ rìa suối',
    description: 'Những bông hoa chuông xanh biếc rung rinh trong gió sớm, mang vị mát của sương đêm.',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Hướng Dương Nắng',
    subtitle: 'Rạng rỡ & hồi sức',
    category: 'herb',
    iconImg: '/assets/sprites/herb_sunflower.png',
    color: '#facc15',
    accentColor: '#fef9c3',
    zone: 'Trảng cỏ đón nắng',
    description: 'Cánh hoa vàng rực gom trọn ánh nắng ban mai, tiếp thêm sinh khí ấm áp cho người mệt mỏi.',
  },
  night_orchid: {
    id: 'night_orchid',
    name: 'Lan Đêm Tinh Tú',
    subtitle: 'Huyền bí & sâu lắng',
    category: 'herb',
    iconImg: '/assets/sprites/herb_night_orchid.png',
    color: '#7c3aed',
    accentColor: '#ede9fe',
    zone: 'Bóng râm rừng sâu',
    description: 'Đóa lan tím thẫm lấm tấm bụi sao, nở rộ dưới tán liễu cổ thụ.',
  },
  clover: {
    id: 'clover',
    name: 'Cỏ Bốn Lá',
    subtitle: 'May mắn & bình an',
    category: 'herb',
    iconImg: '/assets/sprites/herb_clover.png',
    color: '#22c55e',
    accentColor: '#dcfce7',
    zone: 'Bờ cỏ xanh gần cầu',
    description: 'Nhánh cỏ bốn lá quý hiếm mang lại vận may cho những chuyến viễn chinh xa xôi.',
  },
  silverleaf: {
    id: 'silverleaf',
    name: 'Lá Bạc Sương',
    subtitle: 'Tĩnh lặng & bảo hộ',
    category: 'herb',
    iconImg: '/assets/sprites/herb_silverleaf.png',
    color: '#94a3b8',
    accentColor: '#e2e8f0',
    zone: 'Bụi cây sương phủ',
    description: 'Phiến lá ánh bạc lấp lánh như phủ lớp phấn trăng, làm dịu tâm trí và hạ sốt nhanh.',
  },
  mandrake: {
    id: 'mandrake',
    name: 'Rễ Nhân Sâm Rừng',
    subtitle: 'Bồi bổ nguyên khí',
    category: 'herb',
    iconImg: '/assets/sprites/herb_mandrake.png',
    color: '#d97706',
    accentColor: '#fde68a',
    zone: 'Đất ẩm dưới gốc sồi',
    description: 'Củ rễ cổ thụ quý hiếm chứa nguồn nhựa sống dồi dào giúp phục hồi thể lực nhanh chóng.',
  },
  glowfern: {
    id: 'glowfern',
    name: 'Dương Xỉ Phát Sáng',
    subtitle: 'Soi sáng & thanh lọc',
    category: 'herb',
    iconImg: '/assets/sprites/herb_glowfern.png',
    color: '#84cc16',
    accentColor: '#ecfccb',
    zone: 'Khe đá ẩm ướt',
    description: 'Ngọn dương xỉ non tỏa ánh sáng xanh dịu trong đêm, thường dùng chế thuốc nhìn xuyên bóng tối.',
  },
  briar: {
    id: 'briar',
    name: 'Cành Tầm Xuân Gai',
    subtitle: 'Kiên cường & hộ thân',
    category: 'herb',
    iconImg: '/assets/sprites/herb_briar.png',
    color: '#a16207',
    accentColor: '#fef3c7',
    zone: 'Rìa rừng phía Tây',
    description: 'Nhánh tầm xuân trắng có gai cứng cáp, mang sức mạnh bền bỉ chống lại gió sương.',
  },
  golden_apple: {
    id: 'golden_apple',
    name: 'Táo Vàng Rừng Thiêng',
    subtitle: 'Ngọt thanh & trường thọ',
    category: 'herb',
    iconImg: '/assets/sprites/herb_golden_apple.png',
    color: '#eab308',
    accentColor: '#fef08a',
    zone: 'Cây táo cổ thụ',
    description: 'Trái táo vàng óng ánh mật ngọt, chỉ cần ngửi hương cũng thấy tinh thần phấn chấn.',
  },
  frostberry: {
    id: 'frostberry',
    name: 'Quả Mọng Băng Giá',
    subtitle: 'Mát lạnh & giữ tỉnh táo',
    category: 'herb',
    iconImg: '/assets/sprites/herb_frostberry.png',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Bụi cây gió bắc',
    description: 'Chùm quả xanh lam mát lạnh như tuyết đầu mùa, giúp hạ nhiệt và xua tan buồn ngủ.',
  },
  chestnut: {
    id: 'chestnut',
    name: 'Hạt Dẻ Rừng Gai',
    subtitle: 'Bùi béo & vững chãi',
    category: 'herb',
    iconImg: '/assets/sprites/herb_chestnut.png',
    color: '#92400e',
    accentColor: '#fed7aa',
    zone: 'Dưới tán cây dẻ',
    description: 'Hạt dẻ nâu bóng giấu trong lớp vỏ gai, cung cấp năng lượng bền bỉ cho thợ săn đường dài.',
  },
  pomegranate: {
    id: 'pomegranate',
    name: 'Lựu Đỏ Ngọc Bích',
    subtitle: 'Tái tạo & hồng hào',
    category: 'herb',
    iconImg: '/assets/sprites/herb_pomegranate.png',
    color: '#be123c',
    accentColor: '#fecdd3',
    zone: 'Vườn hoang phía Nam',
    description: 'Từng hạt lựu đỏ thẫm căng mọng như hồng ngọc, cực kỳ quý trong các bài thuốc hồi máu.',
  },
  moondust: {
    id: 'moondust',
    name: 'Bột Muối Ánh Trăng',
    subtitle: 'Khoáng chất tĩnh tâm',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_moondust.png',
    color: '#94a3b8',
    accentColor: '#e2e8f0',
    zone: 'Bờ đá Suối Ngọc',
    description: 'Túi muối khoáng lấp lánh ánh bạc nhặt nơi bãi đá sương đêm, giúp ổn định ma lực khi pha chế.',
  },
  sun_pollen: {
    id: 'sun_pollen',
    name: 'Phấn Hoa Nắng Vàng',
    subtitle: 'Nhụy hoa ấm áp',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_sun_pollen.png',
    color: '#f59e0b',
    accentColor: '#fef3c7',
    zone: 'Trảng cỏ Rừng Sương',
    description: 'Lớp phấn hoa cam vàng óng ả gói trên giấy da, tỏa hương thơm nồng nàn của buổi trưa hè.',
  },
  herb_powder: {
    id: 'herb_powder',
    name: 'Bột Thảo Mộc Xay',
    subtitle: 'Tinh chất cô đặc',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_herb_powder.png',
    color: '#65a30d',
    accentColor: '#ecfccb',
    zone: 'Rừng Sương Mù',
    description: 'Lá rừng cổ thụ phơi râm và giã mịn thành bột xanh rêu, tăng độ đậm đặc cho mọi bài thuốc.',
  },
  star_ash: {
    id: 'star_ash',
    name: 'Bột Tinh Tú Lam Tím',
    subtitle: 'Ánh sao huyền bí',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_star_ash.png',
    color: '#6366f1',
    accentColor: '#e0e7ff',
    zone: 'Khe đá ánh trăng',
    description: 'Thứ bột óng ánh sắc thiên hà lam tím, bay lơ lửng những đốm sáng nhỏ khi khuấy vào vạc.',
  },
  ice_crystal: {
    id: 'ice_crystal',
    name: 'Tinh Thể Băng Ngọc',
    subtitle: 'Khoáng thạch thanh mát',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_ice_crystal.png',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Hốc đá Suối Ngọc',
    description: 'Những mảnh thạch anh xanh lam mát lạnh như giọt sương đông cứng, giúp giải nhiệt tức thì.',
  },
  cinnamon_bark: {
    id: 'cinnamon_bark',
    name: 'Vỏ Quế Rừng Cuộn',
    subtitle: 'Thơm cay & ấm bụng',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_cinnamon_bark.png',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Thân cây sồi già',
    description: 'Từng dải vỏ quế nâu cuộn xoăn tự nhiên, mang hương cay ấm áp lan tỏa khắp căn tiệm.',
  },
  pearl_shell: {
    id: 'pearl_shell',
    name: 'Vỏ Xà Cừ Suối Ngọc',
    subtitle: 'Thanh tẩy & sáng trong',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_pearl_shell.png',
    color: '#f472b6',
    accentColor: '#fce7f3',
    zone: 'Bờ cát Suối Ngọc',
    description: 'Mảnh vỏ trai óng ánh sắc cầu vồng nhặt dưới làn nước trong, cực tốt để lọc sạch độc tố.',
  },
  sweet_root: {
    id: 'sweet_root',
    name: 'Lát Rễ Bạch Mộc',
    subtitle: 'Ngọt thanh & dịu êm',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_sweet_root.png',
    color: '#d6b382',
    accentColor: '#fef3c7',
    zone: 'Đất mùn Rừng Sương',
    description: 'Những lát rễ cây màu kem thái mỏng phơi nắng, có vị ngọt thanh giúp dịu cơn ho và mệt mỏi.',
  },
  cedar_chips: {
    id: 'cedar_chips',
    name: 'Vụn Gỗ Tuyết Tùng',
    subtitle: 'Hương gỗ trầm ấm',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_cedar_chips.png',
    color: '#9a3412',
    accentColor: '#ffedd5',
    zone: 'Gốc thông cổ thụ',
    description: 'Vụn gỗ đỏ thơm dịu mùi nhựa thông, giúp nước thuốc giữ được hơi ấm thật lâu.',
  },
  dried_petals: {
    id: 'dried_petals',
    name: 'Cánh Hoa Hồng Khô',
    subtitle: 'Sắc hồng & hương thơm',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_dried_petals.png',
    color: '#e11d48',
    accentColor: '#ffe4e6',
    zone: 'Vườn hoa rìa rừng',
    description: 'Những cánh hoa đỏ viền vàng ủ khô giữ nguyên hương thơm dịu dàng cho thuốc dưỡng sắc.',
  },
  golden_salt: {
    id: 'golden_salt',
    name: 'Muối Vàng Tinh Khiết',
    subtitle: 'Kết tinh lấp lánh',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_golden_salt.png',
    color: '#eab308',
    accentColor: '#fef9c3',
    zone: 'Ghềnh đá Suối Ngọc',
    description: 'Cát muối khoáng màu kem vàng lấp lánh tia sáng nhỏ, giúp giữ trọn dược tính trong bình thủy tinh.',
  },
  amber_resin: {
    id: 'amber_resin',
    name: 'Nhựa Hổ Phách Rừng',
    subtitle: 'Bền bỉ & phục hồi',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_amber_resin.png',
    color: '#d97706',
    accentColor: '#fef3c7',
    zone: 'Nhựa thông hóa thạch',
    description: 'Khối nhựa hổ phách trong suốt óng vàng, tan chảy chậm trong vạc tạo lớp ánh kim rực rỡ.',
  },
  cardamom_seed: {
    id: 'cardamom_seed',
    name: 'Hạt Bạch Đậu Khấu',
    subtitle: 'Thơm thanh & an thần',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_cardamom_seed.png',
    color: '#84cc16',
    accentColor: '#ecfccb',
    zone: 'Bụi cây rìa rừng',
    description: 'Hạt gia vị xanh lục nhỏ nhắn có hương thơm thanh khiết giúp xua tan âu lo.',
  },
  ember_coal: {
    id: 'ember_coal',
    name: 'Than Hồng Rừng Sâu',
    subtitle: 'Giữ lửa bền bỉ',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_ember_coal.png',
    color: '#ea580c',
    accentColor: '#fed7aa',
    zone: 'Lò rèn & bìa rừng',
    description: 'Mẩu than sồi vẫn âm ỉ đốm lửa đỏ bên trong, truyền sức mạnh bền bỉ cho chiến binh.',
  },
  silver_scale: {
    id: 'silver_scale',
    name: 'Vảy Cá Suối Bạc',
    subtitle: 'Nhẹ nhàng & linh hoạt',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_silver_scale.png',
    color: '#60a5fa',
    accentColor: '#dbeafe',
    zone: 'Làn nước Suối Ngọc',
    description: 'Những chiếc vảy ánh lam bạc lấp lánh rớt lại trên đá cuội ven suối, giúp bước chân nhẹ tênh.',
  },
  white_ash: {
    id: 'white_ash',
    name: 'Tro Thảo Mộc Trắng',
    subtitle: 'Cân bằng dược tính',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_white_ash.png',
    color: '#a8a29e',
    accentColor: '#f5f5f4',
    zone: 'Tro gỗ tầm xuân',
    description: 'Lớp tro trắng mịn màng gói trên mảnh giấy cổ, dung hòa mọi nguyên liệu trái tính trong vạc.',
  },
  ruby_dust: {
    id: 'ruby_dust',
    name: 'Bột Hồng Ngọc Lấp Lánh',
    subtitle: 'Sinh lực rực rỡ',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_ruby_dust.png',
    color: '#e11d48',
    accentColor: '#ffe4e6',
    zone: 'Vách đá ánh đỏ',
    description: 'Bột đá hồng ngọc nghiền mịn phát sáng nhè nhẹ, tăng cường hiệu lực hồi máu.',
  },
  lavender: {
    id: 'lavender',
    name: 'Bó Oải Hương Tím',
    subtitle: 'Êm dịu giấc ngủ',
    category: 'herb',
    iconImg: '/assets/sprites/herb_lavender.png',
    color: '#8b5cf6',
    accentColor: '#ede9fe',
    zone: 'Đồi gió Rừng Sương',
    description: 'Những nhánh oải hương thơm ngát phơi nắng nhẹ, xua tan căng thẳng sau ngày dài.',
  },
  emerald_shard: {
    id: 'emerald_shard',
    name: 'Tinh Thể Ngọc Lục Bảo',
    subtitle: 'Bảo hộ & sinh khí',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_emerald_shard.png',
    color: '#10b981',
    accentColor: '#d1fae5',
    zone: 'Động đá xanh Suối Ngọc',
    description: 'Khối tinh thể xanh ngọc trong suốt chứa mạch ma lực thuần khiết của rừng già.',
  },
  obsidian_dust: {
    id: 'obsidian_dust',
    name: 'Bụi Đá Hắc Diệu',
    subtitle: 'Hấp thụ tà khí',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_obsidian_dust.png',
    color: '#334155',
    accentColor: '#cbd5e1',
    zone: 'Hầm đá cổ phía Tây',
    description: 'Bột khoáng đen ánh sao lấp lánh, giúp cô đặc dược tính và chống nguyền rủa.',
  },
  honeycomb: {
    id: 'honeycomb',
    name: 'Tổ Sáp Mật Vàng',
    subtitle: 'Ngọt ngào bồi bổ',
    category: 'herb',
    iconImg: '/assets/sprites/herb_honeycomb.png',
    color: '#f59e0b',
    accentColor: '#fef3c7',
    zone: 'Tán sồi mật ong',
    description: 'Miếng sáp ong rừng ứa mật vàng óng, làm dịu cổ họng và tăng hương thơm thuốc.',
  },
  sky_feather: {
    id: 'sky_feather',
    name: 'Lông Vũ Chim Trời Lam',
    subtitle: 'Khinh công nhẹ bước',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_sky_feather.png',
    color: '#0ea5e9',
    accentColor: '#e0f2fe',
    zone: 'Ngọn đồi gió Suối Ngọc',
    description: 'Chiếc lông vũ xanh ngọc mềm mại, thường dùng cho thuốc tăng tốc và nhẹ người.',
  },
  star_anise: {
    id: 'star_anise',
    name: 'Hoa Hồi & Đinh Hương',
    subtitle: 'Thơm nồng ấm áp',
    category: 'herb',
    iconImg: '/assets/sprites/herb_star_anise.png',
    color: '#92400e',
    accentColor: '#fde68a',
    zone: 'Rừng thông cổ',
    description: 'Cánh hồi tám góc cùng đinh hương khô tỏa mùi ấm áp, trị cảm lạnh hiệu quả.',
  },
  ghost_shroom: {
    id: 'ghost_shroom',
    name: 'Nấm Bạch Tuyết Phát Sáng',
    subtitle: 'Ẩn mình trong sương',
    category: 'herb',
    iconImg: '/assets/sprites/herb_ghost_shroom.png',
    color: '#e2e8f0',
    accentColor: '#f8fafc',
    zone: 'Thân gỗ mục Rừng Sương',
    description: 'Cụm nấm trắng ngà tỏa hào quang mờ ảo, giúp người uống hòa mình vào màn sương.',
  },
  copper_curls: {
    id: 'copper_curls',
    name: 'Vỏ Gỗ Đồng Bào Mỏng',
    subtitle: 'Giữ lửa dược liệu',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_copper_curls.png',
    color: '#c2410c',
    accentColor: '#ffedd5',
    zone: 'Xưởng mộc bìa rừng',
    description: 'Những dải vỏ cây ánh đồng thơm dịu, giữ độ ấm bền bỉ cho các bình thuốc chiến đấu.',
  },
  night_berry: {
    id: 'night_berry',
    name: 'Việt Quất Đêm Rừng',
    subtitle: 'Tăng thị lực đêm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_night_berry.png',
    color: '#3730a3',
    accentColor: '#c7d2fe',
    zone: 'Bụi rậm sườn đồi',
    description: 'Chùm quả xanh đen căng mọng nước sương, cải thiện khả năng quan sát trong bóng tối.',
  },
  moon_eggshell: {
    id: 'moon_eggshell',
    name: 'Vỏ Trứng Chim Đêm Đốm',
    subtitle: 'Khoáng chất phòng hộ',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_moon_eggshell.png',
    color: '#d6d3d1',
    accentColor: '#fafaf9',
    zone: 'Tổ chim bỏ trống',
    description: 'Mảnh vỏ trứng lốm đốm tự nhiên giàu canxi ma thuật, giúp gia cố lớp khiên phép.',
  },
  sea_salt: {
    id: 'sea_salt',
    name: 'Muối Ngọc Lam Tinh Khiết',
    subtitle: 'Thanh lọc tâm trí',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_sea_salt.png',
    color: '#2dd4bf',
    accentColor: '#ccfbf1',
    zone: 'Mạch khoáng Suối Ngọc',
    description: 'Hạt muối màu ngọc lam kết tinh tự nhiên bên thác nước, hóa giải mọi tạp chất.',
  },
  sage_root: {
    id: 'sage_root',
    name: 'Rễ Xô Thơm Cổ Thụ',
    subtitle: 'Cường hóa gân cốt',
    category: 'herb',
    iconImg: '/assets/sprites/herb_sage_root.png',
    color: '#84cc16',
    accentColor: '#ecfccb',
    zone: 'Gốc cây đại thụ',
    description: 'Chùm rễ xù xì chứa dưỡng chất cô đặc suốt nhiều năm dưới lòng đất rừng thiêng.',
  },
  crimson_rose: {
    id: 'crimson_rose',
    name: 'Cánh Hoa Hồng Nhung Đỏ',
    subtitle: 'Hồi phục sắc khí',
    category: 'herb',
    iconImg: '/assets/sprites/herb_crimson_rose.png',
    color: '#be123c',
    accentColor: '#ffe4e6',
    zone: 'Vườn hồng sau tiệm',
    description: 'Những cánh hồng đỏ thẫm tươi tắn, giúp tái tạo máu và mang lại vẻ rạng rỡ.',
  },
  citrine_chunk: {
    id: 'citrine_chunk',
    name: 'Đá Thạch Anh Vàng Nắng',
    subtitle: 'Tăng sinh khí ấm',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_citrine_chunk.png',
    color: '#eab308',
    accentColor: '#fef9c3',
    zone: 'Bãi đá nắng Suối Ngọc',
    description: 'Mảnh khoáng vàng óng như ánh mặt trời thu nhỏ, nạp lại năng lượng nhanh chóng.',
  },
  rose_salt: {
    id: 'rose_salt',
    name: 'Muối Hồng Pha Lê Mịn',
    subtitle: 'Dịu nhẹ & may mắn',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_rose_salt.png',
    color: '#f472b6',
    accentColor: '#fce7f3',
    zone: 'Hang muối cổ phía Đông',
    description: 'Bột muối hồng mịn màng gói trên giấy thảo mộc, đem lại cảm giác thư thái an nhiên.',
  },
  ladybug_shell: {
    id: 'ladybug_shell',
    name: 'Vỏ Bọ Rùa Đỏ Chấm',
    subtitle: 'May mắn & nhẹ nhàng',
    category: 'curio',
    iconImg: '/assets/sprites/curio_ladybug_shell.png',
    color: '#ef4444',
    accentColor: '#fecaca',
    zone: 'Bụi hoa dại Rừng Sương',
    description: 'Mảnh vỏ rùa nhỏ rụng tự nhiên sau mùa lột xác, tượng trưng cho vận may đường xa.',
  },
  glow_grub: {
    id: 'glow_grub',
    name: 'Nhộng Đom Đóm Phát Quang',
    subtitle: 'Thắp sáng màn đêm',
    category: 'curio',
    iconImg: '/assets/sprites/curio_glow_grub.png',
    color: '#22d3ee',
    accentColor: '#cffafe',
    zone: 'Hang rêu Suối Ngọc',
    description: 'Tỏa ánh sáng xanh lam rực rỡ không cần lửa, dùng chế thuốc soi sáng hang động.',
  },
  morpho_wing: {
    id: 'morpho_wing',
    name: 'Cánh Bướm Lam Điểm Vàng',
    subtitle: 'Giấc mộng êm đềm',
    category: 'curio',
    iconImg: '/assets/sprites/curio_morpho_wing.png',
    color: '#3b82f6',
    accentColor: '#dbeafe',
    zone: 'Thung lũng hoa rừng',
    description: 'Cánh bướm xanh thẫm rắc bụi vàng óng ánh, mang lại những giấc mơ ngọt ngào.',
  },
  shadow_leg: {
    id: 'shadow_leg',
    name: 'Chân Bọ Đen Gai Nhọn',
    subtitle: 'Bám đá leo vách',
    category: 'curio',
    iconImg: '/assets/sprites/curio_shadow_leg.png',
    color: '#334155',
    accentColor: '#94a3b8',
    zone: 'Hốc đá tối Rừng Sương',
    description: 'Giúp bào chế thuốc tăng lực bám cho các thợ săn leo vách đá hiểm trở.',
  },
  fossil_amber: {
    id: 'fossil_amber',
    name: 'Hổ Phách Hóa Thạch Cổ',
    subtitle: 'Trường tồn thời gian',
    category: 'curio',
    iconImg: '/assets/sprites/curio_fossil_amber.png',
    color: '#d97706',
    accentColor: '#fef3c7',
    zone: 'Rễ cổ thụ nghìn năm',
    description: 'Khối nhựa thông cổ đại gói giữ sinh khí hàng trăm năm của khu rừng nguyên sinh.',
  },
  amber_fern: {
    id: 'amber_fern',
    name: 'Lông Bọ Cánh Vàng Khô',
    subtitle: 'Nhanh nhẹn tinh tế',
    category: 'curio',
    iconImg: '/assets/sprites/curio_amber_fern.png',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Bờ cát Suối Ngọc',
    description: 'Những sợi râu lông mảnh màu nâu mật ong nhẹ bẫng, giúp tinh chỉnh công thức nhạy bén.',
  },
  stag_horn: {
    id: 'stag_horn',
    name: 'Sừng Bọ Kẹp Ánh Tím',
    subtitle: 'Sức mạnh giáp trụ',
    category: 'curio',
    iconImg: '/assets/sprites/curio_stag_horn.png',
    color: '#7c3aed',
    accentColor: '#ede9fe',
    zone: 'Thân sồi già Rừng Sương',
    description: 'Cặp kìm óng ánh sắc tím lam cực cứng, tăng sức chống chịu cho thuốc chiến binh.',
  },
  silk_larva: {
    id: 'silk_larva',
    name: 'Kén Tằm Trắng Mềm',
    subtitle: 'Liền sẹo & êm da',
    category: 'curio',
    iconImg: '/assets/sprites/curio_silk_larva.png',
    color: '#e5e7eb',
    accentColor: '#ffffff',
    zone: 'Vòm lá dâu Rừng Sương',
    description: 'Giàu tơ dưỡng chất tự nhiên giúp vết thương ngoài da liền nhanh không để lại dấu.',
  },
  jade_carapace: {
    id: 'jade_carapace',
    name: 'Giáp Cuốn Ngọc Bích',
    subtitle: 'Khiên chắn bền bỉ',
    category: 'curio',
    iconImg: '/assets/sprites/curio_jade_carapace.png',
    color: '#059669',
    accentColor: '#d1fae5',
    zone: 'Lớp lá mục ẩm ướt',
    description: 'Các đốt vỏ xanh ngọc viền vàng óng, tạo nên lớp bảo vệ dẻo dai trong chiến đấu.',
  },
  amethyst_stinger: {
    id: 'amethyst_stinger',
    name: 'Đốt Bọ Cạp Tím Khử Độc',
    subtitle: 'Lấy độc trị độc',
    category: 'curio',
    iconImg: '/assets/sprites/curio_amethyst_stinger.png',
    color: '#6b21a8',
    accentColor: '#f3e8ff',
    zone: 'Bãi đá khô phía Bắc',
    description: 'Khi nấu cùng thảo mộc giải độc sẽ trung hòa hoàn toàn nọc độc hang sâu.',
  },
  dew_wing: {
    id: 'dew_wing',
    name: 'Cánh Chuồn Chuồn Trong Suốt',
    subtitle: 'Lướt gió trên nước',
    category: 'curio',
    iconImg: '/assets/sprites/curio_dew_wing.png',
    color: '#93c5fd',
    accentColor: '#eff6ff',
    zone: 'Mặt nước Suối Ngọc',
    description: 'Đôi cánh mỏng manh phản chiếu ánh nắng, mang lại sự linh hoạt kỳ diệu.',
  },
  prism_flakes: {
    id: 'prism_flakes',
    name: 'Vảy Khoáng Lấp Lánh Xanh',
    subtitle: 'Khuếch đại ma lực',
    category: 'curio',
    iconImg: '/assets/sprites/curio_prism_flakes.png',
    color: '#14b8a6',
    accentColor: '#ccfbf1',
    zone: 'Đáy cát Suối Ngọc',
    description: 'Hỗn hợp mảnh vỏ ngọc và hạt vàng li ti giúp chất lỏng trong vạc sáng rực rỡ.',
  },
  mantis_claw: {
    id: 'mantis_claw',
    name: 'Càng Bọ Ngựa Lá Xanh',
    subtitle: 'Phản xạ chớp nhoáng',
    category: 'curio',
    iconImg: '/assets/sprites/curio_mantis_claw.png',
    color: '#65a30d',
    accentColor: '#ecfccb',
    zone: 'Bụi cỏ cao Rừng Sương',
    description: 'Ngụy trang hoàn hảo giữa lá cây, giúp người uống phản xạ nhanh nhẹn hơn.',
  },
  bronze_cicada: {
    id: 'bronze_cicada',
    name: 'Xác Ve Sầu Ánh Đồng',
    subtitle: 'Thanh âm & tỉnh táo',
    category: 'curio',
    iconImg: '/assets/sprites/curio_bronze_cicada.png',
    color: '#b45309',
    accentColor: '#fef3c7',
    zone: 'Vỏ cây thông mùa hạ',
    description: 'Vỏ lột trong veo sắc đồng cổ, thường dùng chữa khàn tiếng và giúp đầu óc sảng khoái.',
  },
  frost_fang: {
    id: 'frost_fang',
    name: 'Tơ Nhện Băng & Nanh Bạc',
    subtitle: 'Kết dính ma pháp',
    category: 'curio',
    iconImg: '/assets/sprites/curio_frost_fang.png',
    color: '#64748b',
    accentColor: '#f1f5f9',
    zone: 'Hốc đá sương mù',
    description: 'Sợi tơ bạc dẻo dai giữ trọn tinh chất bay hơi trong các công thức cấp cao.',
  },
  rhino_shell: {
    id: 'rhino_shell',
    name: 'Giáp Bọ Tê Giác Nâu',
    subtitle: 'Sức mạnh phi thường',
    category: 'curio',
    iconImg: '/assets/sprites/curio_rhino_shell.png',
    color: '#78350f',
    accentColor: '#fed7aa',
    zone: 'Khúc gỗ sồi mục',
    description: 'Lớp giáp nâu bóng mang lại nguồn sức mạnh cơ bắp bền bỉ cho các hiệp sĩ.',
  },
  astral_root: {
    id: 'astral_root',
    name: 'Củ Sâm Tinh Tú Tím',
    subtitle: 'Hồi sinh ma lực',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_astral_root.png',
    color: '#a855f7',
    accentColor: '#f3e8ff',
    zone: 'Mạch ngầm Rừng Sương',
    description: 'Rễ sâm quý phát tia sáng tím nhạt, khôi phục nguồn ma lực đã cạn kiệt.',
  },
  frost_fern: {
    id: 'frost_fern',
    name: 'Dương Xỉ Tuyết Băng',
    subtitle: 'Thanh mát cực độ',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_frost_fern.png',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Thác lạnh Suối Ngọc',
    description: 'Những tán dương xỉ phủ băng tuyết quanh năm không héo, hạ sốt ngay tức khắc.',
  },
  crimson_kelp: {
    id: 'crimson_kelp',
    name: 'Tảo Gai Đỏ Suối Thiêng',
    subtitle: 'Tái tạo khí huyết',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_crimson_kelp.png',
    color: '#e11d48',
    accentColor: '#ffe4e6',
    zone: 'Lòng Suối Ngọc sâu',
    description: 'Loài tảo đỏ viền gai mềm chứa hàm lượng khoáng chất hồi sinh hiếm có.',
  },
  serpent_vine: {
    id: 'serpent_vine',
    name: 'Dây Leo Lục Xà Cuộn',
    subtitle: 'Dẻo dai bền sức',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_serpent_vine.png',
    color: '#10b981',
    accentColor: '#d1fae5',
    zone: 'Cổ thụ tầng sâu',
    description: 'Cuộn dây leo xanh ngọc tự uốn lượn nhẹ trong gió, chuyên trị vết thương gân khớp.',
  },
  nebula_powder: {
    id: 'nebula_powder',
    name: 'Bột Tinh Vân Lam Tím',
    subtitle: 'Phép thuật cao cấp',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_nebula_powder.png',
    color: '#8b5cf6',
    accentColor: '#ede9fe',
    zone: 'Đài đá sao Rừng Sương',
    description: 'Bột ma thuật bốc khói tím mờ ảo, dùng làm chất xúc tác cho dược phẩm hoàng gia.',
  },
  cinder_ash: {
    id: 'cinder_ash',
    name: 'Tro Than Đỏ Lửa Thiêng',
    subtitle: 'Giữ nhiệt bất tận',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_cinder_ash.png',
    color: '#f97316',
    accentColor: '#ffedd5',
    zone: 'Tro lò giả kim cổ',
    description: 'Mớ tro xám điểm tàn lửa cam li ti không bao giờ tắt, truyền hơi ấm lâu dài.',
  },
  prism_soot: {
    id: 'prism_soot',
    name: 'Bụi Cầu Vồng Đêm Đen',
    subtitle: 'Biến hóa sắc màu',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_prism_soot.png',
    color: '#6366f1',
    accentColor: '#e0e7ff',
    zone: 'Hang tinh thể tối',
    description: 'Lớp bụi đen ánh dải cầu vồng kỳ ảo, tăng phẩm chất Thượng Hạng khi pha thuốc.',
  },
  glow_spores: {
    id: 'glow_spores',
    name: 'Bào Tử Nấm Lục Huỳnh Quang',
    subtitle: 'Tăng sinh trưởng',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_glow_spores.png',
    color: '#84cc16',
    accentColor: '#ecfccb',
    zone: 'Thảm rêu phát sáng',
    description: 'Bột bào tử xanh chanh phát sáng dịu trong đêm, thúc đẩy hồi phục tế bào nhanh.',
  },
  midnight_petal: {
    id: 'midnight_petal',
    name: 'Cánh Hoa Hắc Ngọc Sao',
    subtitle: 'Màn đêm huyền bí',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_midnight_petal.png',
    color: '#1e293b',
    accentColor: '#fef08a',
    zone: 'Bụi hoa đêm Rừng Sương',
    description: 'Những cánh hoa đen tuyền lấm tấm bụi vàng như dải ngân hà thu nhỏ.',
  },
  glacial_lotus: {
    id: 'glacial_lotus',
    name: 'Liên Hoa Băng Tinh Thể',
    subtitle: 'An thần tuyệt đối',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_glacial_lotus.png',
    color: '#0ea5e9',
    accentColor: '#e0f2fe',
    zone: 'Hồ băng thượng nguồn',
    description: 'Đóa sen kết từ băng tinh khiết không tan dưới nắng, giữ tâm trí tĩnh lặng như mặt hồ.',
  },
  fairy_orchid: {
    id: 'fairy_orchid',
    name: 'Lan Tiên Hồng Ánh Vàng',
    subtitle: 'Mê hoặc & tinh túy',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_fairy_orchid.png',
    color: '#db2777',
    accentColor: '#fce7f3',
    zone: 'Gốc cây tiên Rừng Sương',
    description: 'Loài hoa lan hiếm chỉ nở vào đêm trăng tròn, tỏa hương quyến rũ khó quên.',
  },
  moon_succulent: {
    id: 'moon_succulent',
    name: 'Sen Đá Ngọc Trăng Non',
    subtitle: 'Trữ nước thanh lọc',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_moon_succulent.png',
    color: '#6ee7b7',
    accentColor: '#ecfdf5',
    zone: 'Khe đá ẩm Suối Ngọc',
    description: 'Đài sen đá màu xanh ngọc viền tím nhạt, giữ ẩm và làm dịu làn da bỏng rát.',
  },
  emerald_scarab: {
    id: 'emerald_scarab',
    name: 'Vỏ Bọ Cánh Cứng Lục Bảo',
    subtitle: 'Hộ mệnh bất khả xâm phạm',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_emerald_scarab.png',
    color: '#059669',
    accentColor: '#a7f3d0',
    zone: 'Hốc cây cổ thụ',
    description: 'Mảnh giáp bọ ánh kim xanh lục bảo rực rỡ, mang năng lượng bảo hộ quý hiếm.',
  },
  prism_wing: {
    id: 'prism_wing',
    name: 'Cánh Tiên Bảy Sắc Mỏng',
    subtitle: 'Tăng tốc & bay bổng',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_prism_wing.png',
    color: '#ec4899',
    accentColor: '#fdf2f8',
    zone: 'Thác cầu vồng Suối Ngọc',
    description: 'Đôi cánh óng ánh sắc xà cừ bảy màu, giúp tinh chất trong lọ thuốc hòa quyện hoàn hảo.',
  },
  copper_beetle: {
    id: 'copper_beetle',
    name: 'Bọ Kẹp Đồng Cổ Đại',
    subtitle: 'Cường lực thép nguội',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_copper_beetle.png',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Đá quặng đồng bìa rừng',
    description: 'Cứng cáp như đồng rèn, rất được thợ rèn và kỵ sĩ tin dùng trong thuốc sức bền.',
  },
  golden_cocoon: {
    id: 'golden_cocoon',
    name: 'Kén Tơ Vàng Huyền Thoại',
    subtitle: 'Tái sinh & phú quý',
    category: 'arcane',
    iconImg: '/assets/sprites/arcane_golden_cocoon.png',
    color: '#eab308',
    accentColor: '#fef9c3',
    zone: 'Cành cây cao Rừng Sương',
    description: 'Những chiếc kén óng ánh sắc vàng ròng, tạo nên những lọ thần dược đắt giá nhất tiệm.',
  },
  cicada_green_wing: {
    id: 'cicada_green_wing',
    name: 'Cánh Ve Sầu Xanh Ngọc',
    subtitle: 'Trong veo & vang vọng',
    category: 'curio',
    iconImg: '/assets/sprites/curio_cicada_green_wing.png',
    color: '#4ade80',
    accentColor: '#dcfce7',
    zone: 'Thân cây sồi Suối Ngọc',
    description: 'Đôi cánh ve sầu mỏng như lụa xanh lục phát ánh lấp lánh dưới nắng mai.',
  },
  magenta_grub: {
    id: 'magenta_grub',
    name: 'Ấu Trùng Tím Phát Sáng',
    subtitle: 'Quang năng huyền ảo',
    category: 'curio',
    iconImg: '/assets/sprites/curio_magenta_grub.png',
    color: '#d946ef',
    accentColor: '#fae8ff',
    zone: 'Hốc rêu ẩm Suối Ngọc',
    description: 'Tỏa ánh hồng tím dịu dàng trong đêm, mang nguồn ma lực thuần khiết.',
  },
  copper_carapace: {
    id: 'copper_carapace',
    name: 'Mảnh Giáp Bọ Đồng Cổ',
    subtitle: 'Bền chắc & chống va đập',
    category: 'curio',
    iconImg: '/assets/sprites/curio_copper_carapace.png',
    color: '#b45309',
    accentColor: '#fed7aa',
    zone: 'Vỏ cây thông khô Rừng Sương',
    description: 'Mảnh vỏ cứng ánh đồng đỏ giúp tăng cường sức chịu đựng cho chiến binh.',
  },
  sun_tendril: {
    id: 'sun_tendril',
    name: 'Râu Hoa Hướng Dương Vàng',
    subtitle: 'Xoắn ốc tụ nắng',
    category: 'curio',
    iconImg: '/assets/sprites/curio_sun_tendril.png',
    color: '#f59e0b',
    accentColor: '#fef3c7',
    zone: 'Trảng cỏ nắng Rừng Sương',
    description: 'Những tua xoắn vàng cam lưu giữ hơi ấm mặt trời suốt bốn mùa.',
  },
  ember_caterpillar: {
    id: 'ember_caterpillar',
    name: 'Sâu Lông Lửa Cam',
    subtitle: 'Kích nhiệt tức thì',
    category: 'curio',
    iconImg: '/assets/sprites/curio_ember_caterpillar.png',
    color: '#ea580c',
    accentColor: '#ffedd5',
    zone: 'Bụi cây khô bìa rừng',
    description: 'Chú sâu lông xù rực sắc cam lửa, truyền năng lượng ấm áp cho thuốc chống rét.',
  },
  shadow_whisker: {
    id: 'shadow_whisker',
    name: 'Sợi Râu Đêm Vằn Bạc',
    subtitle: 'Ẩn ảnh & tĩnh lặng',
    category: 'curio',
    iconImg: '/assets/sprites/curio_shadow_whisker.png',
    color: '#64748b',
    accentColor: '#e2e8f0',
    zone: 'Hang đá tối Rừng Sương',
    description: 'Sợi râu mềm mại vằn đen trắng giúp người dùng di chuyển không một tiếng động.',
  },
  frost_leg: {
    id: 'frost_leg',
    name: 'Chân Bọ Băng Lam',
    subtitle: 'Nhanh nhẹn băng giá',
    category: 'curio',
    iconImg: '/assets/sprites/curio_frost_leg.png',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Phiến đá lạnh Suối Ngọc',
    description: 'Ánh xanh băng thanh thoát, thường dùng chế thuốc tăng tốc và giải nhiệt.',
  },
  ruby_isopod: {
    id: 'ruby_isopod',
    name: 'Bọ Cuốn Hồng Ngọc',
    subtitle: 'Hồi huyết & kết tụ',
    category: 'curio',
    iconImg: '/assets/sprites/curio_ruby_isopod.png',
    color: '#be123c',
    accentColor: '#ffe4e6',
    zone: 'Dưới lớp lá mục Rừng Sương',
    description: 'Những chú bọ nhỏ sắc đỏ rượu vang giàu khoáng chất tái tạo hồng cầu.',
  },
  hollow_comb: {
    id: 'hollow_comb',
    name: 'Tổ Ong Đất Khô Giòn',
    subtitle: 'Hương trầm tự nhiên',
    category: 'curio',
    iconImg: '/assets/sprites/curio_hollow_comb.png',
    color: '#a16207',
    accentColor: '#fef08a',
    zone: 'Hốc cây khô Rừng Sương',
    description: 'Tổ ong rừng bỏ không đã khô ráo, giữ hương mật dịu làm chất nền thuốc quý.',
  },
  azure_weevil: {
    id: 'azure_weevil',
    name: 'Bọ Vòi Voi Lam Ngọc',
    subtitle: 'Lanh lợi & tinh anh',
    category: 'curio',
    iconImg: '/assets/sprites/curio_azure_weevil.png',
    color: '#0284c7',
    accentColor: '#bae6fd',
    zone: 'Cành liễu bên Suối Ngọc',
    description: 'Lớp vỏ óng ánh xanh lam và lục bảo, giúp tăng phản xạ và sự tỉnh táo.',
  },
  silver_plume: {
    id: 'silver_plume',
    name: 'Lông Vũ Bạc Tuyết',
    subtitle: 'Khinh công & thanh khiết',
    category: 'curio',
    iconImg: '/assets/sprites/curio_silver_plume.png',
    color: '#94a3b8',
    accentColor: '#f8fafc',
    zone: 'Mỏm đá gió Suối Ngọc',
    description: 'Chiếc lông tơ trắng bạc nhẹ tựa mây trời, giúp bước chân nhẹ bẫng trên sỏi đá.',
  },
  iron_pincer: {
    id: 'iron_pincer',
    name: 'Càng Kẹp Thép Đỏ',
    subtitle: 'Sức mạnh bền bỉ',
    category: 'curio',
    iconImg: '/assets/sprites/curio_iron_pincer.png',
    color: '#7f1d1d',
    accentColor: '#fecaca',
    zone: 'Đá rêu Rừng Sương',
    description: 'Đôi càng cứng như sắt rèn, được các hiệp sĩ ưa chuộng trong thuốc cường lực.',
  },
  emerald_droplet: {
    id: 'emerald_droplet',
    name: 'Giọt Nhựa Ngọc Lục Bảo',
    subtitle: 'Thanh lọc & làm dịu',
    category: 'curio',
    iconImg: '/assets/sprites/curio_emerald_droplet.png',
    color: '#22c55e',
    accentColor: '#dcfce7',
    zone: 'Lá non bên Suối Ngọc',
    description: 'Những giọt dịch xanh trong veo kết tụ từ sương sớm và nhựa cây thiêng.',
  },
  fuzzy_pod: {
    id: 'fuzzy_pod',
    name: 'Kén Lông Mịn Vàng Nhạt',
    subtitle: 'Che chở êm dịu',
    category: 'curio',
    iconImg: '/assets/sprites/curio_fuzzy_pod.png',
    color: '#ca8a04',
    accentColor: '#fef9c3',
    zone: 'Cành thông thấp Rừng Sương',
    description: 'Lớp vỏ kén mềm mịn như nhung giúp giữ ấm và làm dịu cơn đau nhức.',
  },
  amber_nymph: {
    id: 'amber_nymph',
    name: 'Xác Ve Hổ Phách Cổ',
    subtitle: 'Lột xác & phục hồi',
    category: 'curio',
    iconImg: '/assets/sprites/curio_amber_nymph.png',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Gốc sồi cổ thụ Rừng Sương',
    description: 'Lớp vỏ ve nâu vàng còn nguyên vẹn sau mùa hạ, biểu tượng của sự tái sinh.',
  },
  violet_stardust: {
    id: 'violet_stardust',
    name: 'Bụi Sao Tím Mộng Mơ',
    subtitle: 'Tăng ma lực dịu nhẹ',
    category: 'curio',
    iconImg: '/assets/sprites/curio_violet_stardust.png',
    color: '#a855f7',
    accentColor: '#f3e8ff',
    zone: 'Khe đá Suối Ngọc đêm trăng',
    description: 'Thứ bột tím lấp lánh ánh bạc rơi từ cánh bướm đêm, nâng cao độ tinh khiết.',
  },
  lantern_berry: {
    id: 'lantern_berry',
    name: 'Quả Lồng Đèn Cam',
    subtitle: 'Thắp sáng & ấm áp',
    category: 'herb',
    iconImg: '/assets/sprites/herb_lantern_berry.png',
    color: '#f97316',
    accentColor: '#ffedd5',
    zone: 'Bìa Rừng Sương nắng mai',
    description: 'Lớp đài mỏng ôm lấy trái tròn rực cam như chiếc đèn lồng tí hon giữa lùm cây.',
  },
  maple_wing: {
    id: 'maple_wing',
    name: 'Hạt Cánh Phong Vàng',
    subtitle: 'Nhẹ nhàng theo gió',
    category: 'herb',
    iconImg: '/assets/sprites/herb_maple_wing.png',
    color: '#d97706',
    accentColor: '#fef3c7',
    zone: 'Rừng phong Làng Sương',
    description: 'Những hạt chong chóng xoay tít trong gió thu, giúp thuốc dễ hấp thụ hơn.',
  },
  crimson_thistle: {
    id: 'crimson_thistle',
    name: 'Búp Kế Gai Hồng Thẫm',
    subtitle: 'Kích thích tuần hoàn',
    category: 'herb',
    iconImg: '/assets/sprites/herb_crimson_thistle.png',
    color: '#db2777',
    accentColor: '#fce7f3',
    zone: 'Đồi cỏ Rừng Sương',
    description: 'Búp hoa tím hồng gai góc nhưng giàu dưỡng chất bổ máu và phục hồi thể lực.',
  },
  speckled_bean: {
    id: 'speckled_bean',
    name: 'Đậu Đen Đốm Sao',
    subtitle: 'Dẻo dai & bền sức',
    category: 'herb',
    iconImg: '/assets/sprites/herb_speckled_bean.png',
    color: '#475569',
    accentColor: '#e2e8f0',
    zone: 'Bụi leo Rừng Sương',
    description: 'Những hạt đậu đen lốm đốm trắng như bầu trời đêm, bổ sung sinh lực bền lâu.',
  },
  cinnamon_quill: {
    id: 'cinnamon_quill',
    name: 'Thanh Quế Cuộn Thơm',
    subtitle: 'Ấm lòng & dậy hương',
    category: 'herb',
    iconImg: '/assets/sprites/herb_cinnamon_quill.png',
    color: '#9a3412',
    accentColor: '#fed7aa',
    zone: 'Rừng cây hương liệu',
    description: 'Cuộn vỏ quế thơm nồng ngọt ấm, làm dịu những ngày mưa dầm gió rét.',
  },
  thorn_crown: {
    id: 'thorn_crown',
    name: 'Dây Gai Tầm Xuân Xanh',
    subtitle: 'Kháng độc & hộ thân',
    category: 'herb',
    iconImg: '/assets/sprites/herb_thorn_crown.png',
    color: '#166534',
    accentColor: '#bbf7d0',
    zone: 'Hàng rào cổ Rừng Sương',
    description: 'Vòng dây leo gai nhọn có tính chất bảo vệ, đẩy lùi chướng khí rừng sâu.',
  },
  moon_garlic: {
    id: 'moon_garlic',
    name: 'Củ Tỏi Tím Ánh Trăng',
    subtitle: 'Trừ tà & giải cảm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_moon_garlic.png',
    color: '#9333ea',
    accentColor: '#f3e8ff',
    zone: 'Vườn thảo mộc cổ',
    description: 'Lớp vỏ tím nhạt óng ánh, bài thuốc dân gian tuyệt vời chống cảm lạnh và tà khí.',
  },
  honey_cane: {
    id: 'honey_cane',
    name: 'Ống Mía Mật Rừng',
    subtitle: 'Ngọt thanh hồi sức',
    category: 'herb',
    iconImg: '/assets/sprites/herb_honey_cane.png',
    color: '#65a30d',
    accentColor: '#fef08a',
    zone: 'Bờ nắng Suối Ngọc',
    description: 'Đốt mía xanh mọng nhỏ ra dòng mật vàng sánh ngọt, hồi phục mệt mỏi tức thì.',
  },
  coral_moss: {
    id: 'coral_moss',
    name: 'Rêu San Hô Đầu Đỏ',
    subtitle: 'Hấp thụ thủy khí',
    category: 'herb',
    iconImg: '/assets/sprites/herb_coral_moss.png',
    color: '#10b981',
    accentColor: '#fecdd3',
    zone: 'Ghềnh đá ẩm Suối Ngọc',
    description: 'Loài rêu mọc thành nhánh san hô xanh điểm chóp đỏ, giúp thanh nhiệt giải độc.',
  },
  dried_sage: {
    id: 'dried_sage',
    name: 'Lá Xô Thơm Sấy Bạc',
    subtitle: 'Tĩnh tâm & thanh lọc',
    category: 'herb',
    iconImg: '/assets/sprites/herb_dried_sage.png',
    color: '#6b7280',
    accentColor: '#d1fae5',
    zone: 'Triền đồi khô Rừng Sương',
    description: 'Những phiến lá xô thơm xanh xám thoảng hương gỗ thanh tao, xua tan phiền muộn.',
  },
  teal_seaweed: {
    id: 'teal_seaweed',
    name: 'Rong Suối Lam Phát Sáng',
    subtitle: 'Thở dưới nước & mát dịu',
    category: 'herb',
    iconImg: '/assets/sprites/herb_teal_seaweed.png',
    color: '#0d9488',
    accentColor: '#ccfbf1',
    zone: 'Đáy trong Suối Ngọc',
    description: 'Sợi rong ngọc lam uyển chuyển mang bọt khí phát sáng, hỗ trợ hô hấp và giải nhiệt.',
  },
  shadow_ivy: {
    id: 'shadow_ivy',
    name: 'Lá Thường Xuân Rừng Tối',
    subtitle: 'Bền bỉ trong bóng râm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_shadow_ivy.png',
    color: '#14532d',
    accentColor: '#bbf7d0',
    zone: 'Thân cây cổ thụ Rừng Sương',
    description: 'Phiến lá tim xanh thẫm gân bạc, bám rễ bền chặt quanh thân gỗ mục.',
  },
  opal_quartz: {
    id: 'opal_quartz',
    name: 'Đá Thạch Anh Ngũ Sắc',
    subtitle: 'Khuếch đại tinh chất',
    category: 'reagent',
    iconImg: '/assets/sprites/reagent_opal_quartz.png',
    color: '#93c5fd',
    accentColor: '#fef3c7',
    zone: 'Lòng đá Suối Ngọc',
    description: 'Khối khoáng thạch trắng ánh xà cừ ngũ sắc giúp dung hòa nhiều vị thuốc khó tính.',
  },
  chamomile: {
    id: 'chamomile',
    name: 'Hoa Cúc La Mã Mộc',
    subtitle: 'An giấc & dịu êm',
    category: 'herb',
    iconImg: '/assets/sprites/herb_chamomile.png',
    color: '#eab308',
    accentColor: '#fef9c3',
    zone: 'Thảm cỏ Làng Sương',
    description: 'Những bông cúc trắng nhụy vàng thơm nhẹ mùi táo chín, nấu trà ngủ ngon tuyệt hảo.',
  },
  marigold: {
    id: 'marigold',
    name: 'Hoa Cúc Vạn Thọ Cam',
    subtitle: 'Kháng viêm & rực rỡ',
    category: 'herb',
    iconImg: '/assets/sprites/herb_marigold.png',
    color: '#ea580c',
    accentColor: '#ffedd5',
    zone: 'Vườn nắng Làng Sương',
    description: 'Cánh hoa cam rực rỡ giúp làm lành vết thương ngoài da và xua tan mệt mỏi.',
  },
  lotus_pod: {
    id: 'lotus_pod',
    name: 'Đài Sen Khô Rừng Tĩnh',
    subtitle: 'Định thần & thanh cao',
    category: 'herb',
    iconImg: '/assets/sprites/herb_lotus_pod.png',
    color: '#6366f1',
    accentColor: '#e0e7ff',
    zone: 'Đầm sen cạnh Suối Ngọc',
    description: 'Đài sen tím xám chứa những hạt sen già đượm hương thanh tịnh sâu lắng.',
  },
};

export const VIALS: Record<VialShapeId, VialDef> = {
  round: {
    id: 'round',
    name: 'Lọ Tròn Cổ Điển',
    bonusMultiplier: 1.0,
    description: 'Bình cầu thủy tinh thổi tay mộc mạc, giữ nhiệt thảo dược ổn định.',
    unlockedByDefault: true,
  },
  teardrop: {
    id: 'teardrop',
    name: 'Lọ Bình Tam Giác',
    bonusMultiplier: 1.15,
    description: 'Bình chóp nón cổ điển giúp tinh chất cô đọng hơn (+15% giá trị).',
    unlockedByDefault: true,
  },
  star: {
    id: 'star',
    name: 'Lọ Trái Tim Pha Lê',
    bonusMultiplier: 1.35,
    description: 'Lọ hình trái tim trong suốt lưu giữ ánh ma thuật dịu dàng (+35% giá trị).',
    unlockedByDefault: false,
  },
  gourd: {
    id: 'gourd',
    name: 'Lọ Ống Thử Thuốc',
    bonusMultiplier: 1.25,
    description: 'Ống thủy tinh gọn nhẹ được các mạo hiểm giả ưa chuộng mang theo đường dài (+25% giá trị).',
    unlockedByDefault: true,
  },
};

export const POTIONS: Record<PotionId, PotionDef> = {
  ruby_vitality: {
    id: 'ruby_vitality',
    name: 'Thuốc Hồi Máu Hồng Ngọc',
    ingredients: ['crimson_cap', 'dewmint'],
    liquidColor: '#e11d48',
    liquidHighlight: '#fda4af',
    basePrice: 28,
    effectTag: 'Hồi Sinh Lực',
    description: 'Vị ngọt dịu bạc hà hòa cùng sinh lực nấm đỏ, chữa lành vết trầy xước sau những chuyến đi săn.',
  },
  moonlight_mana: {
    id: 'moonlight_mana',
    name: 'Thuốc Ma Lực Ánh Trăng',
    ingredients: ['moonbloom', 'crystal_moss'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#c7d2fe',
    basePrice: 36,
    effectTag: 'Phục Hồi Ma Lực',
    description: 'Chất lỏng xanh tím lấp lánh bụi sao, tiếp thêm nguồn phép thuật tinh khiết.',
  },
  hearthfire_tonic: {
    id: 'hearthfire_tonic',
    name: 'Thuốc Ấm Lòng Mùa Đông',
    ingredients: ['emberberry', 'wild_honey'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fde68a',
    basePrice: 30,
    effectTag: 'Giữ Ấm & Giảm Đau',
    description: 'Uống một ngụm thấy như đang ngồi bên bếp lửa hồng, xua tan mệt mỏi và giá rét.',
  },
  forest_antidote: {
    id: 'forest_antidote',
    name: 'Thuốc Giải Độc Rừng Xanh',
    ingredients: ['dewmint', 'crystal_moss'],
    liquidColor: '#10b981',
    liquidHighlight: '#a7f3d0',
    basePrice: 32,
    effectTag: 'Thanh Tẩy Độc Tố',
    description: 'Trong vắt như ngọc bích, hóa giải nhanh nọc độc đầm lầy và côn trùng rừng sâu.',
  },
  slumbermist_tea: {
    id: 'slumbermist_tea',
    name: 'Trà Sương Ngủ Ngon',
    ingredients: ['moonbloom', 'wild_honey'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ddd6fe',
    basePrice: 34,
    effectTag: 'An Thần Ngủ Ngon',
    description: 'Hương hoa đêm dịu nhẹ cùng mật ong rừng, mang đến giấc ngủ êm đềm không mộng mị.',
  },
  lionheart_potion: {
    id: 'lionheart_potion',
    name: 'Thuốc Dũng Khí Sư Tử',
    ingredients: ['emberberry', 'crimson_cap'],
    liquidColor: '#dc2626',
    liquidHighlight: '#fcd34d',
    basePrice: 38,
    effectTag: 'Tăng Sức Bền',
    description: 'Sắc đỏ rực lửa giúp bước chân vững vàng hơn khi đối mặt quái vật nơi hang sâu.',
  },
  owleye_philter: {
    id: 'owleye_philter',
    name: 'Thuốc Tầm Nhìn Đêm',
    ingredients: ['moonbloom', 'dewmint', 'crystal_moss'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#bae6fd',
    basePrice: 52,
    effectTag: 'Nhìn Xuyên Bóng Tối',
    description: 'Ba tầng ánh sáng xanh lam xoay nhẹ trong bình, giúp nhìn rõ từng ngọn cỏ lúc nửa đêm.',
  },
  sacred_panacea: {
    id: 'sacred_panacea',
    name: 'Thần Dược Rừng Thiêng',
    ingredients: ['crimson_cap', 'moonbloom', 'wild_honey'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 64,
    effectTag: 'Trị Thương Toàn Diện',
    description: 'Tinh hoa của khu rừng cổ xưa: phục hồi cả thể xác lẫn tinh thần chỉ trong một giọt.',
  },
  azure_frost_draught: {
    id: 'azure_frost_draught',
    name: 'Thuốc Sương Băng Thanh Nhiệt',
    ingredients: ['bluebell', 'frostberry'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 36,
    effectTag: 'Hạ Nhiệt & Tỉnh Táo',
    description: 'Tinh chất hoa chuông xanh kết hợp quả mọng băng giá giúp đầu óc minh mẫn tức thì.',
  },
  sunburst_nectar: {
    id: 'sunburst_nectar',
    name: 'Mật Nắng Ban Mai',
    ingredients: ['sunflower', 'golden_apple'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef3c7',
    basePrice: 44,
    effectTag: 'Hồi Phục Thể Lực',
    description: 'Sắc vàng rực rỡ từ hướng dương và táo vàng rừng thiêng, tràn đầy sinh lực ấm áp.',
  },
  clover_fortune_brew: {
    id: 'clover_fortune_brew',
    name: 'Linh Dược May Mắn',
    ingredients: ['clover', 'silverleaf'],
    liquidColor: '#16a34a',
    liquidHighlight: '#dcfce7',
    basePrice: 40,
    effectTag: 'Khí Vận Hanh Thông',
    description: 'Món bùa hộ mệnh dạng lỏng được các mạo hiểm giả săn đón trước mỗi chuyến thám hiểm.',
  },
  starlight_elixir: {
    id: 'starlight_elixir',
    name: 'Tinh Chất Lan Đêm Tinh Tú',
    ingredients: ['night_orchid', 'glowfern', 'silverleaf'],
    liquidColor: '#6d28d9',
    liquidHighlight: '#ede9fe',
    basePrice: 66,
    effectTag: 'Tăng Cường Ma Thuật',
    description: 'Phát sáng dịu dàng như bầu trời đêm đầy sao, nâng cao tối đa sức mạnh phép thuật.',
  },
  mandrake_vigor: {
    id: 'mandrake_vigor',
    name: 'Cao Nhân Sâm Bền Bỉ',
    ingredients: ['mandrake', 'chestnut', 'briar'],
    liquidColor: '#b45309',
    liquidHighlight: '#fde68a',
    basePrice: 58,
    effectTag: 'Cường Hóa Gân Cốt',
    description: 'Bài thuốc cổ truyền giúp chịu đựng đường dài và chống chịu sương gió.',
  },
  scarlet_vital_wine: {
    id: 'scarlet_vital_wine',
    name: 'Rượu Hồng Lựu Phục Hồi',
    ingredients: ['pomegranate', 'golden_apple', 'wild_honey'],
    liquidColor: '#be123c',
    liquidHighlight: '#ffe4e6',
    basePrice: 62,
    effectTag: 'Tái Tạo Sinh Lực',
    description: 'Hương vị thơm lừng của lựu đỏ và táo vàng, giúp vết thương nặng khép miệng nhanh chóng.',
  },
  moondust_serenity: {
    id: 'moondust_serenity',
    name: 'Thuốc Bụi Trăng Tĩnh Tâm',
    ingredients: ['moondust', 'moonbloom'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 44,
    effectTag: 'Định Thần & Hồi Mana',
    description: 'Muối ánh trăng hòa tan cùng cánh hoa đêm, làm dịu tâm trí ngay lập tức.',
  },
  amber_warmth_balm: {
    id: 'amber_warmth_balm',
    name: 'Cao Hổ Phách Quế Ấm',
    ingredients: ['amber_resin', 'cinnamon_bark', 'wild_honey'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef3c7',
    basePrice: 68,
    effectTag: 'Xua Lạnh & Bồi Bổ',
    description: 'Nhựa hổ phách sánh quyện cùng quế thơm, giữ ấm cơ thể suốt những đêm tuyết rơi.',
  },
  glacier_clarity_draft: {
    id: 'glacier_clarity_draft',
    name: 'Tinh Dầu Băng Ngọc Minh Mẫn',
    ingredients: ['ice_crystal', 'bluebell'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#e0f2fe',
    basePrice: 46,
    effectTag: 'Hạ Nhiệt & Sáng Suốt',
    description: 'Tinh thể băng tan trong hương hoa chuông xanh, giúp đầu óc tỉnh táo như ban mai.',
  },
  nacre_purifier: {
    id: 'nacre_purifier',
    name: 'Thuốc Xà Cừ Thanh Tẩy',
    ingredients: ['pearl_shell', 'dewmint', 'white_ash'],
    liquidColor: '#ec4899',
    liquidHighlight: '#fce7f3',
    basePrice: 66,
    effectTag: 'Giải Độc Tuyệt Đối',
    description: 'Ánh xà cừ hòa tro trắng và bạc hà sương, cuốn trôi mọi độc tố rừng sâu.',
  },
  astral_nebula_philter: {
    id: 'astral_nebula_philter',
    name: 'Thuốc Tinh Tú Ngân Hà',
    ingredients: ['star_ash', 'night_orchid', 'golden_salt'],
    liquidColor: '#7c3aed',
    liquidHighlight: '#ede9fe',
    basePrice: 74,
    effectTag: 'Khai Mở Ma Lực',
    description: 'Chất lỏng xoay nhẹ bụi sao lam tím lấp lánh, bảo vật được giới học giả săn tìm.',
  },
  crimson_petal_cordial: {
    id: 'crimson_petal_cordial',
    name: 'Hồng Dược Cánh Hoa Nắng',
    ingredients: ['dried_petals', 'sun_pollen', 'pomegranate'],
    liquidColor: '#e11d48',
    liquidHighlight: '#ffe4e6',
    basePrice: 70,
    effectTag: 'Phục Hồi Sắc Khí',
    description: 'Thơm ngát hương hoa hồng khô và phấn nắng, giúp người bệnh hồng hào tươi tắn.',
  },
  emberheart_forge_tonic: {
    id: 'emberheart_forge_tonic',
    name: 'Thuốc Than Hồng Lò Rèn',
    ingredients: ['ember_coal', 'cedar_chips', 'emberberry'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fed7aa',
    basePrice: 65,
    effectTag: 'Sức Bền Chiến Binh',
    description: 'Công thức đặc chế cho thợ rèn và kỵ sĩ tuần tra với sức nóng bền bỉ.',
  },
  cardamom_peace_tea: {
    id: 'cardamom_peace_tea',
    name: 'Trà Bạch Đậu Khấu An Nhiên',
    ingredients: ['cardamom_seed', 'sweet_root'],
    liquidColor: '#65a30d',
    liquidHighlight: '#ecfccb',
    basePrice: 42,
    effectTag: 'An Thần Thư Giãn',
    description: 'Hương hạt bạch đậu khấu dịu nhẹ hòa cùng vị ngọt tự nhiên của rễ bạch mộc.',
  },
  ancient_root_infusion: {
    id: 'ancient_root_infusion',
    name: 'Tinh Chất Bột Rừng Cổ',
    ingredients: ['herb_powder', 'mandrake', 'golden_salt'],
    liquidColor: '#15803d',
    liquidHighlight: '#dcfce7',
    basePrice: 72,
    effectTag: 'Cường Hóa Thể Lực',
    description: 'Bột thảo mộc cô đặc cùng nhân sâm rừng, bài thuốc quý cho chuyến thám hiểm dài ngày.',
  },
  silverfin_mist_elixir: {
    id: 'silverfin_mist_elixir',
    name: 'Thuốc Vảy Bạc Lướt Sương',
    ingredients: ['silver_scale', 'silverleaf', 'glowfern'],
    liquidColor: '#3b82f6',
    liquidHighlight: '#dbeafe',
    basePrice: 70,
    effectTag: 'Nhanh Nhẹn & Tàng Hình',
    description: 'Vảy cá bạc và dương xỉ phát sáng giúp bước chân thợ săn nhẹ như làn sương sớm.',
  },
  ruby_elixir_dust: {
    id: 'ruby_elixir_dust',
    name: 'Hồng Ngọc Phấn Dược',
    ingredients: ['ruby_dust', 'crimson_rose'],
    liquidColor: '#e11d48',
    liquidHighlight: '#ffe4e6',
    basePrice: 54,
    effectTag: 'Hồi Sinh Lực Cao Cấp',
    description: 'Bột hồng ngọc hòa cùng cánh hoa hồng nhung, hồi phục vết thương sâu tức thì.',
  },
  lavender_calm_mist: {
    id: 'lavender_calm_mist',
    name: 'Sương Oải Hương Êm Ái',
    ingredients: ['lavender', 'sea_salt'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ede9fe',
    basePrice: 46,
    effectTag: 'Thư Giãn & An Giấc',
    description: 'Hương oải hương tím hòa tan cùng muối ngọc lam, xua tan mọi lo âu mệt mỏi.',
  },
  emerald_warden_draught: {
    id: 'emerald_warden_draught',
    name: 'Ngọc Lục Bảo Hộ Thân',
    ingredients: ['emerald_shard', 'sage_root', 'jade_carapace'],
    liquidColor: '#10b981',
    liquidHighlight: '#d1fae5',
    basePrice: 84,
    effectTag: 'Giáp Phép Bảo Vệ',
    description: 'Tinh thể ngọc lục bảo kết hợp giáp cuốn xanh, tạo lớp khiên ma thuật quanh cơ thể.',
  },
  star_anise_winter_brew: {
    id: 'star_anise_winter_brew',
    name: 'Rượu Hồi Ấm Gió Đông',
    ingredients: ['star_anise', 'honeycomb', 'copper_curls'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef3c7',
    basePrice: 76,
    effectTag: 'Chống Rét & Bồi Bổ',
    description: 'Vị thơm nồng của hoa hồi, sáp mật ong và vỏ đồng bào giúp giữ ấm suốt ngày tuyết rơi.',
  },
  skyfeather_breeze: {
    id: 'skyfeather_breeze',
    name: 'Tinh Chất Lông Vũ Khinh Công',
    ingredients: ['sky_feather', 'dew_wing'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#e0f2fe',
    basePrice: 58,
    effectTag: 'Chạy Nhanh & Nhẹ Bước',
    description: 'Lông chim trời và cánh chuồn chuồn trong suốt, khiến từng bước chạy lướt như cơn gió.',
  },
  ghost_shroom_veil: {
    id: 'ghost_shroom_veil',
    name: 'Nấm Trắng Ẩn Thân',
    ingredients: ['ghost_shroom', 'night_berry', 'moon_eggshell'],
    liquidColor: '#64748b',
    liquidHighlight: '#f1f5f9',
    basePrice: 80,
    effectTag: 'Ẩn Mình Trong Sương',
    description: 'Giúp cung thủ và thợ săn hòa lẫn vào sương mù mà lũ quái vật không thể phát hiện.',
  },
  morpho_dream_tonic: {
    id: 'morpho_dream_tonic',
    name: 'Cánh Bướm Lam Mộng Đẹp',
    ingredients: ['morpho_wing', 'rose_salt'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 56,
    effectTag: 'Bình An & Mơ Đẹp',
    description: 'Ánh xanh rắc bụi vàng từ cánh bướm hòa cùng muối hồng, xoa dịu tâm hồn.',
  },
  amber_fossil_vigor: {
    id: 'amber_fossil_vigor',
    name: 'Hổ Phách Cổ Thụ Bền Bỉ',
    ingredients: ['fossil_amber', 'stag_horn', 'rhino_shell'],
    liquidColor: '#b45309',
    liquidHighlight: '#fde68a',
    basePrice: 88,
    effectTag: 'Sức Mạnh Vô Song',
    description: 'Nhựa cổ thụ nghìn năm cô đặc cùng giáp bọ sừng, tăng thể lực vượt trội.',
  },
  glow_grub_beacon: {
    id: 'glow_grub_beacon',
    name: 'Ánh Đom Đóm Dẫn Lối',
    ingredients: ['glow_grub', 'prism_flakes'],
    liquidColor: '#06b6d4',
    liquidHighlight: '#cffafe',
    basePrice: 52,
    effectTag: 'Phát Sáng Hang Tối',
    description: 'Lọ thuốc phát sáng rực rỡ sắc lam ngọc, soi sáng mọi hang động sâu thẳm.',
  },
  astral_mandrake_essence: {
    id: 'astral_mandrake_essence',
    name: 'Sâm Tinh Tú Huyền Ảo',
    ingredients: ['astral_root', 'nebula_powder', 'fairy_orchid'],
    liquidColor: '#9333ea',
    liquidHighlight: '#f3e8ff',
    basePrice: 98,
    effectTag: 'Hồi Phục Toàn Phần',
    description: 'Tinh hoa bậc nhất của rừng thiêng: phục hồi ma lực lẫn sinh lực cực đại.',
  },
  glacial_lotus_serum: {
    id: 'glacial_lotus_serum',
    name: 'Liên Hoa Băng Giá Tĩnh Tâm',
    ingredients: ['glacial_lotus', 'frost_fern'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 68,
    effectTag: 'Kháng Hỏa & Tỉnh Táo',
    description: 'Đóa sen băng tan vào lá dương xỉ tuyết, giúp chiến binh miễn nhiễm hơi nóng hang rồng.',
  },
  midnight_prism_elixir: {
    id: 'midnight_prism_elixir',
    name: 'Hắc Hoa Cầu Vồng Ánh Sao',
    ingredients: ['midnight_petal', 'prism_soot', 'prism_wing'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#fdf2f8',
    basePrice: 96,
    effectTag: 'Khai Mở Linh Thị',
    description: 'Tỏa ánh cầu vồng lấp lánh trên nền đêm huyền bí, được các đại pháp sư săn lùng.',
  },
  serpent_kelp_vitality: {
    id: 'serpent_kelp_vitality',
    name: 'Tảo Đỏ Xà Đằng Hồi Sinh',
    ingredients: ['crimson_kelp', 'serpent_vine', 'emerald_scarab'],
    liquidColor: '#dc2626',
    liquidHighlight: '#d1fae5',
    basePrice: 92,
    effectTag: 'Tái Sinh Gân Cốt',
    description: 'Sự hòa quyện giữa tảo đỏ Suối Ngọc và dây leo xanh, chữa lành chấn thương nặng.',
  },
  golden_cocoon_blessing: {
    id: 'golden_cocoon_blessing',
    name: 'Kén Vàng Tái Tạo Sinh Khí',
    ingredients: ['golden_cocoon', 'glow_spores', 'moon_succulent'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 105,
    effectTag: 'Thần Dược Tối Thượng',
    description: 'Bảo vật trứ danh của Tiệm Thuốc Rừng Sương: phục hồi toàn diện và mang lại vận may rực rỡ.',
  },
  lantern_berry_glow: {
    id: 'lantern_berry_glow',
    name: 'Thuốc Đèn Lồng Rừng Sáng',
    ingredients: ['lantern_berry', 'sun_tendril'],
    liquidColor: '#f97316',
    liquidHighlight: '#ffedd5',
    basePrice: 48,
    effectTag: 'Soi Sáng & Ấm Áp',
    description: 'Tỏa ánh cam dịu ấm như chiếc đèn lồng giữa rừng khuya, giúp chống lạnh và nhìn rõ đường.',
  },
  chamomile_marigold_tea: {
    id: 'chamomile_marigold_tea',
    name: 'Trà Cúc Vạn Thọ An Giấc',
    ingredients: ['chamomile', 'marigold'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 44,
    effectTag: 'Thư Thái & Ngủ Sâu',
    description: 'Hương cúc trắng hòa cùng cánh vạn thọ cam vàng, xoa dịu cơn đau đầu và giúp ngủ êm.',
  },
  opal_lotus_elixir: {
    id: 'opal_lotus_elixir',
    name: 'Thạch Anh Đài Sen Thanh Tịnh',
    ingredients: ['opal_quartz', 'lotus_pod', 'dried_sage'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 82,
    effectTag: 'Định Tâm & Giải Ma',
    description: 'Tinh chất đá ngũ sắc hòa quyện hạt sen và xô thơm, thanh lọc tinh thần khỏi mộng mị.',
  },
  violet_stardust_draught: {
    id: 'violet_stardust_draught',
    name: 'Mộng Tím Bụi Sao Suối Ngọc',
    ingredients: ['violet_stardust', 'cicada_green_wing'],
    liquidColor: '#a855f7',
    liquidHighlight: '#f3e8ff',
    basePrice: 66,
    effectTag: 'Hồi Phục Ma Lực',
    description: 'Bột sao tím và cánh ve ngọc tan vào nhau tạo dòng thuốc óng ánh dành cho pháp sư.',
  },
  emerald_droplet_balm: {
    id: 'emerald_droplet_balm',
    name: 'Cao Nhựa Ngọc Lục Chữa Lành',
    ingredients: ['emerald_droplet', 'coral_moss', 'ruby_isopod'],
    liquidColor: '#10b981',
    liquidHighlight: '#d1fae5',
    basePrice: 78,
    effectTag: 'Chữa Thương Tức Thì',
    description: 'Nhựa ngọc lục bảo kết hợp rêu san hô giúp khép miệng vết thương nhanh chóng.',
  },
  azure_weevil_swiftness: {
    id: 'azure_weevil_swiftness',
    name: 'Thuốc Lam Ngọc Lướt Gió',
    ingredients: ['azure_weevil', 'silver_plume', 'maple_wing'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 80,
    effectTag: 'Khinh Công & Phản Xạ',
    description: 'Giúp cơ thể nhẹ nhàng tựa cánh phong bay, tăng tốc độ và sự chuẩn xác khi săn bắn.',
  },
  teal_kelp_breath: {
    id: 'teal_kelp_breath',
    name: 'Lọ Rong Lam Thở Nước',
    ingredients: ['teal_seaweed', 'frost_leg'],
    liquidColor: '#0d9488',
    liquidHighlight: '#ccfbf1',
    basePrice: 56,
    effectTag: 'Hô Hấp & Giải Nhiệt',
    description: 'Tạo luồng hơi mát dịu trong phổi, rất hữu ích khi vượt đầm lầy hay hang ẩm.',
  },
  garlic_thorn_ward: {
    id: 'garlic_thorn_ward',
    name: 'Thuốc Tỏi Tím Trừ Chướng Khí',
    ingredients: ['moon_garlic', 'thorn_crown', 'shadow_ivy'],
    liquidColor: '#7e22ce',
    liquidHighlight: '#bbf7d0',
    basePrice: 74,
    effectTag: 'Kháng Độc & Hộ Mệnh',
    description: 'Bài thuốc bảo hộ truyền thống chống lại hơi độc và chướng khí nơi rừng sâu.',
  },
  honey_cane_vigor: {
    id: 'honey_cane_vigor',
    name: 'Mật Mía Quế Cuộn Bồi Bổ',
    ingredients: ['honey_cane', 'cinnamon_quill', 'speckled_bean'],
    liquidColor: '#b45309',
    liquidHighlight: '#fef08a',
    basePrice: 72,
    effectTag: 'Đại Bổ Sinh Lực',
    description: 'Vị ngọt mía mật hòa quế thơm và đậu đốm sao, nạp đầy năng lượng cho chuyến đi dài.',
  },
  magenta_grub_luminescence: {
    id: 'magenta_grub_luminescence',
    name: 'Hào Quang Tím Rừng Khuya',
    ingredients: ['magenta_grub', 'crimson_thistle', 'opal_quartz'],
    liquidColor: '#d946ef',
    liquidHighlight: '#fae8ff',
    basePrice: 88,
    effectTag: 'Thức Tỉnh Linh Lực',
    description: 'Phát ánh sáng hồng tím mê hoặc trong lọ thủy tinh, tăng mạnh cảm nhận phép thuật.',
  },
  breeze_speckle_tonic: {
    id: 'breeze_speckle_tonic',
    name: 'Thuốc Gió Nhẹ Đậu Đốm Sao',
    ingredients: ['maple_wing', 'speckled_bean'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef3c7',
    basePrice: 46,
    effectTag: 'Bền Sức & Nhẹ Bước',
    description: 'Cân bằng giữa hạt đậu giàu đạm và cánh phong nhẹ gió cho người đi đường xa.',
  },
  cinnamon_honey_cordial: {
    id: 'cinnamon_honey_cordial',
    name: 'Rượu Quế Cuộn Mật Rừng',
    ingredients: ['cinnamon_quill', 'wild_honey'],
    liquidColor: '#b45309',
    liquidHighlight: '#ffedd5',
    basePrice: 48,
    effectTag: 'Ấm Bụng & Khoan Khoái',
    description: 'Mùi quế cay dịu quyện mật ong nguyên chất, làm ấm cơ thể sau cơn mưa rào.',
  },
  sage_coral_mist: {
    id: 'sage_coral_mist',
    name: 'Sương Xô Thơm Rêu San Hô',
    ingredients: ['dried_sage', 'coral_moss'],
    liquidColor: '#10b981',
    liquidHighlight: '#d1fae5',
    basePrice: 52,
    effectTag: 'Thanh Nhiệt & An Tâm',
    description: 'Làm dịu cơn nóng sốt và giải tỏa căng thẳng cho các học giả đọc sách khuya.',
  },
  iron_carapace_fortifier: {
    id: 'iron_carapace_fortifier',
    name: 'Hợp Dược Giáp Đồng Thép Đỏ',
    ingredients: ['iron_pincer', 'copper_carapace'],
    liquidColor: '#991b1b',
    liquidHighlight: '#fed7aa',
    basePrice: 62,
    effectTag: 'Cường Hóa Cơ Bắp',
    description: 'Bột giáp bọ đồng và càng thép tạo lớp sinh khí cứng cáp bảo vệ người cận chiến.',
  },
  ember_caterpillar_heat: {
    id: 'ember_caterpillar_heat',
    name: 'Tinh Chất Sâu Lửa Than Hồng',
    ingredients: ['ember_caterpillar', 'ember_coal'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fef08a',
    basePrice: 60,
    effectTag: 'Kháng Băng Giá',
    description: 'Giữ thân nhiệt ổn định ngay cả trên đỉnh núi tuyết quanh năm đóng băng.',
  },
  shadow_whisker_stealth: {
    id: 'shadow_whisker_stealth',
    name: 'Mực Ảnh Râu Bạc Ẩn Mình',
    ingredients: ['shadow_whisker', 'obsidian_dust'],
    liquidColor: '#334155',
    liquidHighlight: '#e2e8f0',
    basePrice: 64,
    effectTag: 'Tĩnh Lặng Tuyệt Đối',
    description: 'Làm mờ dấu chân và tiếng động khi di chuyển trong hang đá tối.',
  },
  hollow_comb_nectar: {
    id: 'hollow_comb_nectar',
    name: 'Mật Tổ Ong Mía Rừng Ngọt',
    ingredients: ['hollow_comb', 'honey_cane'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 50,
    effectTag: 'Hồi Thể Lực Nhanh',
    description: 'Nước mật vàng sóng sánh thơm mùi sáp ong khô và mía ngọt vùng suối.',
  },
  fuzzy_pod_slumber: {
    id: 'fuzzy_pod_slumber',
    name: 'Trà Kén Nhung Hoa Cúc Êm',
    ingredients: ['fuzzy_pod', 'chamomile'],
    liquidColor: '#ca8a04',
    liquidHighlight: '#fef3c7',
    basePrice: 46,
    effectTag: 'Ngủ Say Không Mộng Mị',
    description: 'Vị êm ái như chăn nhung ấm áp ru giấc ngủ sâu cho người mất ngủ lâu ngày.',
  },
  amber_nymph_renewal: {
    id: 'amber_nymph_renewal',
    name: 'Dịch Lột Xác Táo Vàng Thiêng',
    ingredients: ['amber_nymph', 'golden_apple'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 64,
    effectTag: 'Phục Hồi Thanh Xuân',
    description: 'Biểu tượng của sự thay mới, giúp làn da và gân cốt hồi sinh sau mệt mỏi.',
  },
  pomegranate_ruby_elixir: {
    id: 'pomegranate_ruby_elixir',
    name: 'Hồng Lựu Bọ Cuốn Bổ Huyết',
    ingredients: ['pomegranate', 'ruby_isopod'],
    liquidColor: '#be123c',
    liquidHighlight: '#ffe4e6',
    basePrice: 58,
    effectTag: 'Bổ Máu Tức Thì',
    description: 'Sắc đỏ rượu vang đậm đặc giúp bù đắp lượng máu mất đi khi chiến đấu.',
  },
  chestnut_cedar_balm: {
    id: 'chestnut_cedar_balm',
    name: 'Cao Hạt Dẻ Gỗ Tuyết Tùng',
    ingredients: ['chestnut', 'cedar_chips'],
    liquidColor: '#78350f',
    liquidHighlight: '#fde68a',
    basePrice: 48,
    effectTag: 'Dưỡng Khớp & Ấm Da',
    description: 'Mùi gỗ ấm dễ chịu giúp bác thợ rèn và người cao tuổi giảm ê ẩm xương khớp.',
  },
  briar_thorn_shield: {
    id: 'briar_thorn_shield',
    name: 'Thuốc Gai Tầm Xuân Hộ Mệnh',
    ingredients: ['briar', 'thorn_crown'],
    liquidColor: '#15803d',
    liquidHighlight: '#bbf7d0',
    basePrice: 54,
    effectTag: 'Phản Chấn & Kháng Độc',
    description: 'Tạo lớp khí gai bảo vệ nhẹ quanh cơ thể khi băng qua bụi rậm độc hại.',
  },
  silver_plume_zephyr: {
    id: 'silver_plume_zephyr',
    name: 'Lông Bạc Thiên Thanh Lướt Mây',
    ingredients: ['silver_plume', 'sky_feather'],
    liquidColor: '#38bdf8',
    liquidHighlight: '#f8fafc',
    basePrice: 66,
    effectTag: 'Khinh Công Tối Đa',
    description: 'Hai loại lông vũ quý hòa quyện cho bước nhảy nhẹ bẫng vượt khe suối rộng.',
  },
  moon_garlic_immunity: {
    id: 'moon_garlic_immunity',
    name: 'Tỏi Tím Bạc Hà Trừ Cảm Mạo',
    ingredients: ['moon_garlic', 'dewmint', 'sea_salt'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ccfbf1',
    basePrice: 68,
    effectTag: 'Kháng Bệnh Toàn Diện',
    description: 'Bài thuốc dân gian quý hóa giúp tăng đề kháng trước sương muối mùa đông.',
  },
  frost_leg_glacier_mint: {
    id: 'frost_leg_glacier_mint',
    name: 'Băng Hà Bạc Hà Giải Nhiệt',
    ingredients: ['frost_leg', 'ice_crystal', 'dewmint'],
    liquidColor: '#06b6d4',
    liquidHighlight: '#e0f2fe',
    basePrice: 74,
    effectTag: 'Thanh Mát & Tốc Độ',
    description: 'Làm mát dòng máu đang sôi sục và tăng tốc độ phản xạ trong vài canh giờ.',
  },
  crimson_thistle_vital: {
    id: 'crimson_thistle_vital',
    name: 'Hoa Kế Hồng Ngọc Hồi Sinh',
    ingredients: ['crimson_thistle', 'crimson_rose', 'ruby_dust'],
    liquidColor: '#e11d48',
    liquidHighlight: '#fecdd3',
    basePrice: 82,
    effectTag: 'Đại Hồi Sinh Lực',
    description: 'Ba sắc đỏ hòa quyện tạo nên lọ thuốc hồi máu cao cấp bậc nhất vùng Rừng Sương.',
  },
  shadow_ivy_night_brew: {
    id: 'shadow_ivy_night_brew',
    name: 'Thường Xuân Đêm Đen Tịnh Tâm',
    ingredients: ['shadow_ivy', 'night_berry', 'moonbloom'],
    liquidColor: '#4338ca',
    liquidHighlight: '#e0e7ff',
    basePrice: 76,
    effectTag: 'Ẩn Thân & Ma Lực',
    description: 'Lá thường xuân tối màu kết hợp trái đêm giúp phù thủy hòa mình vào bóng trăng.',
  },
  lotus_pod_opal_tea: {
    id: 'lotus_pod_opal_tea',
    name: 'Trà Sen Thạch Anh Bạch Đậu Khấu',
    ingredients: ['lotus_pod', 'opal_quartz', 'cardamom_seed'],
    liquidColor: '#818cf8',
    liquidHighlight: '#fef9c3',
    basePrice: 78,
    effectTag: 'Khai Trí & An Thần',
    description: 'Giúp trí óc minh mẫn suốt đêm khi giải mã các bản thảo phép thuật cổ.',
  },
  cicada_prism_melody: {
    id: 'cicada_prism_melody',
    name: 'Khúc Hát Ve Ngọc Bảy Sắc',
    ingredients: ['cicada_green_wing', 'prism_wing', 'moondust'],
    liquidColor: '#34d399',
    liquidHighlight: '#fdf2f8',
    basePrice: 88,
    effectTag: 'Ngân Vang & Hồi Ma Lực',
    description: 'Lắc nhẹ lọ thuốc sẽ nghe tiếng ngân trong trẻo như cánh ve dưới ánh trăng.',
  },
  sun_tendril_marigold_gold: {
    id: 'sun_tendril_marigold_gold',
    name: 'Vạn Thọ Hướng Dương Tỏa Nắng',
    ingredients: ['sun_tendril', 'marigold', 'sun_pollen'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 72,
    effectTag: 'Hào Quang Bình Minh',
    description: 'Mang ánh nắng rực rỡ xua tan u ám, chữa lành vết thương và nâng cao tinh thần.',
  },
  mistwood_quad_hearth: {
    id: 'mistwood_quad_hearth',
    name: 'Tứ Vị Bếp Ấm Rừng Sương',
    ingredients: ['crimson_cap', 'lantern_berry', 'cinnamon_quill', 'wild_honey'],
    liquidColor: '#ea580c',
    liquidHighlight: '#ffedd5',
    basePrice: 96,
    effectTag: 'Ấm Áp & Hồi Sinh Lực (4 vị)',
    description: 'Bốn hương vị rừng thu hòa quyện mang lại cảm giác ấm áp như ngồi bên lò sưởi.',
  },
  brookside_crystal_quartet: {
    id: 'brookside_crystal_quartet',
    name: 'Tứ Tinh Suối Ngọc Thanh Khiết',
    ingredients: ['dewmint', 'crystal_moss', 'emerald_droplet', 'opal_quartz'],
    liquidColor: '#14b8a6',
    liquidHighlight: '#ccfbf1',
    basePrice: 102,
    effectTag: 'Thanh Tẩy & Hồi Mana (4 vị)',
    description: 'Kết tinh tinh túy bốn mùa của dòng Suối Ngọc, rửa trôi mọi độc tố mệt mỏi.',
  },
  moonlit_garden_quartet: {
    id: 'moonlit_garden_quartet',
    name: 'Tứ Hoa Vườn Trăng Êm Dịu',
    ingredients: ['moonbloom', 'chamomile', 'lavender', 'moondust'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ede9fe',
    basePrice: 98,
    effectTag: 'Thư Giãn Sâu & Định Thần (4 vị)',
    description: 'Hương hoa đêm thanh khiết đưa người uống vào giấc ngủ ngọt ngào không mộng mị.',
  },
  forest_warden_armor: {
    id: 'forest_warden_armor',
    name: 'Tứ Giáp Vệ Binh Cổ Thụ',
    ingredients: ['iron_pincer', 'copper_carapace', 'emerald_scarab', 'amber_resin'],
    liquidColor: '#b45309',
    liquidHighlight: '#d1fae5',
    basePrice: 118,
    effectTag: 'Khiên Thép Phép Thuật (4 vị)',
    description: 'Bốn lớp vỏ và nhựa cây quý tạo nên lớp giáp vô hình cực kỳ vững chắc.',
  },
  frost_wind_sprint: {
    id: 'frost_wind_sprint',
    name: 'Tứ Phong Băng Lam Siêu Tốc',
    ingredients: ['azure_weevil', 'frost_leg', 'silver_plume', 'maple_wing'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 112,
    effectTag: 'Tốc Độ Gió Cuốn (4 vị)',
    description: 'Cho phép mạo hiểm giả chạy băng băng qua đầm lầy và triền núi dốc đứng.',
  },
  crimson_heart_feast: {
    id: 'crimson_heart_feast',
    name: 'Tứ Ngọc Hồng Tâm Bổ Dưỡng',
    ingredients: ['pomegranate', 'crimson_rose', 'crimson_thistle', 'ruby_isopod'],
    liquidColor: '#be123c',
    liquidHighlight: '#ffe4e6',
    basePrice: 110,
    effectTag: 'Siêu Hồi Máu (4 vị)',
    description: 'Bốn nguyên liệu đỏ thẫm cô đặc thành giọt ngọc hồi phục sinh lực tức thì.',
  },
  golden_orchard_nectar: {
    id: 'golden_orchard_nectar',
    name: 'Ngũ Quả Vườn Nắng Hoàng Kim',
    ingredients: ['golden_apple', 'sunflower', 'honey_cane', 'marigold', 'sun_pollen'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 132,
    effectTag: 'Phú Quý & Tràn Đầy Sinh Lực (5 vị)',
    description: 'Năm vị ngọt vàng óng ả đem lại vận may và nguồn năng lượng dồi dào cả ngày.',
  },
  deep_cave_mineral_brew: {
    id: 'deep_cave_mineral_brew',
    name: 'Ngũ Khoáng Hang Đá Sâu',
    ingredients: ['obsidian_dust', 'citrine_chunk', 'emerald_shard', 'ruby_dust', 'opal_quartz'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#fef08a',
    basePrice: 145,
    effectTag: 'Cường Hóa Linh Lực Đá Quý (5 vị)',
    description: 'Tinh luyện từ năm loại đá quý hiếm, là báu vật của các học giả giả kim.',
  },
  twilight_wing_symphony: {
    id: 'twilight_wing_symphony',
    name: 'Ngũ Dực Hoàng Hôn Bay Bổng',
    ingredients: ['morpho_wing', 'dew_wing', 'cicada_green_wing', 'prism_wing', 'sky_feather'],
    liquidColor: '#ec4899',
    liquidHighlight: '#e0f2fe',
    basePrice: 150,
    effectTag: 'Hòa Nhạc Cánh Tiên (5 vị)',
    description: 'Năm đôi cánh óng ánh tan chảy thành dòng thuốc cầu vồng nhẹ hơn không khí.',
  },
  ancient_herb_pentad: {
    id: 'ancient_herb_pentad',
    name: 'Ngũ Căn Rễ Cổ Ngàn Năm',
    ingredients: ['mandrake', 'sage_root', 'dried_sage', 'sweet_root', 'astral_root'],
    liquidColor: '#15803d',
    liquidHighlight: '#dcfce7',
    basePrice: 142,
    effectTag: 'Trường Thọ & Bền Bỉ (5 vị)',
    description: 'Năm loại rễ cây quý hiếm ngâm ủ kỹ giúp phục hồi nguyên khí tổn hao.',
  },
  winter_spice_caravan: {
    id: 'winter_spice_caravan',
    name: 'Ngũ Hương Đoàn Lữ Hành Đông',
    ingredients: ['star_anise', 'cinnamon_quill', 'cardamom_seed', 'ember_coal', 'honeycomb'],
    liquidColor: '#9a3412',
    liquidHighlight: '#fde68a',
    basePrice: 128,
    effectTag: 'Chống Băng Tuyết (5 vị)',
    description: 'Hương gia vị ấm nồng kết hợp mật ong giúp thương nhân vượt đèo tuyết an toàn.',
  },
  kelp_coral_marine_draught: {
    id: 'kelp_coral_marine_draught',
    name: 'Ngũ Hải Suối Ngọc Xanh Thẳm',
    ingredients: ['crimson_kelp', 'teal_seaweed', 'coral_moss', 'pearl_shell', 'sea_salt'],
    liquidColor: '#0d9488',
    liquidHighlight: '#ccfbf1',
    basePrice: 136,
    effectTag: 'Thủy Tức & Thanh Lọc (5 vị)',
    description: 'Cho phép lặn lâu dưới hồ sâu và giữ hơi thở mát lạnh không bị ngạt.',
  },
  luminescent_night_lantern: {
    id: 'luminescent_night_lantern',
    name: 'Ngũ Quang Đom Đóm Rừng Đêm',
    ingredients: ['glow_grub', 'magenta_grub', 'glow_spores', 'lantern_berry', 'glowfern'],
    liquidColor: '#d946ef',
    liquidHighlight: '#ecfccb',
    basePrice: 148,
    effectTag: 'Soi Sáng Bóng Tối (5 vị)',
    description: 'Lọ thuốc phát quang rực rỡ năm sắc ánh sáng dịu không thu hút quái vật.',
  },
  witch_robe_ward_brew: {
    id: 'witch_robe_ward_brew',
    name: 'Ngũ Thảo Áo Choàng Hộ Pháp',
    ingredients: ['thorn_crown', 'shadow_ivy', 'moon_garlic', 'briar', 'night_orchid'],
    liquidColor: '#6d28d9',
    liquidHighlight: '#bbf7d0',
    basePrice: 140,
    effectTag: 'Kết Giới Phù Thủy (5 vị)',
    description: 'Tạo vòng kết giới thảo mộc đẩy lùi lời nguyền và tà khí rừng sâu.',
  },
  sixfold_blossom_perfume: {
    id: 'sixfold_blossom_perfume',
    name: 'Lục Hoa Hương Phép Tuyệt Mỹ',
    ingredients: ['moonbloom', 'crimson_rose', 'lavender', 'chamomile', 'marigold', 'fairy_orchid'],
    liquidColor: '#db2777',
    liquidHighlight: '#fdf2f8',
    basePrice: 168,
    effectTag: 'Mị Lực & Hồi Tâm (6 vị)',
    description: 'Sáu loài hoa trân quý hòa chung mùi hương làm say đắm lòng người cả thị trấn.',
  },
  sixfold_amber_forge: {
    id: 'sixfold_amber_forge',
    name: 'Lục Luyện Hổ Phách Lò Rèn',
    ingredients: ['amber_resin', 'fossil_amber', 'amber_nymph', 'ember_caterpillar', 'copper_beetle', 'copper_curls'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef08a',
    basePrice: 175,
    effectTag: 'Sức Mạnh Lò Thép (6 vị)',
    description: 'Bài thuốc sáu vị đồng-hổ phách giúp thợ rèn và hiệp sĩ đánh không biết mệt.',
  },
  sixfold_frost_sanctuary: {
    id: 'sixfold_frost_sanctuary',
    name: 'Lục Băng Thánh Địa Tuyết Trắng',
    ingredients: ['frostberry', 'ice_crystal', 'glacial_lotus', 'frost_fern', 'frost_fang', 'moon_succulent'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#e0f2fe',
    basePrice: 182,
    effectTag: 'Đóng Băng Độc Tố (6 vị)',
    description: 'Sáu tinh túy băng giá giúp đóng băng mọi cơn sốt cao và chất độc mạnh.',
  },
  sixfold_shadow_assassin: {
    id: 'sixfold_shadow_assassin',
    name: 'Lục Ảnh Dạ Hành Vô Thanh',
    ingredients: ['shadow_leg', 'shadow_whisker', 'ghost_shroom', 'midnight_petal', 'night_berry', 'prism_soot'],
    liquidColor: '#1e293b',
    liquidHighlight: '#c7d2fe',
    basePrice: 178,
    effectTag: 'Ẩn Thân Cấp Cao (6 vị)',
    description: 'Giúp người dùng bước đi giữa màn đêm mà không để lại một vệt bóng.',
  },
  sixfold_scholar_clarity: {
    id: 'sixfold_scholar_clarity',
    name: 'Lục Tinh Tú Trí Tuệ Học Giả',
    ingredients: ['lotus_pod', 'opal_quartz', 'star_ash', 'nebula_powder', 'violet_stardust', 'white_ash'],
    liquidColor: '#6366f1',
    liquidHighlight: '#f3e8ff',
    basePrice: 186,
    effectTag: 'Siêu Hồi Ma Lực (6 vị)',
    description: 'Mở rộng dòng chảy trí nhớ và ma lực cho các pháp sư cấp cao.',
  },
  sixfold_harvest_blessing: {
    id: 'sixfold_harvest_blessing',
    name: 'Lục Lộc Mùa Màng Thịnh Vượng',
    ingredients: ['clover', 'golden_cocoon', 'golden_salt', 'speckled_bean', 'chestnut', 'hollow_comb'],
    liquidColor: '#ca8a04',
    liquidHighlight: '#fef9c3',
    basePrice: 172,
    effectTag: 'Đại Cát & Sung Túc (6 vị)',
    description: 'Sáu nguyên liệu may mắn kết hợp giúp công việc buôn bán và săn tìm thuận lợi.',
  },
  seven_stars_mana_surge: {
    id: 'seven_stars_mana_surge',
    name: 'Thất Tinh Ngân Hà Ma Dược',
    ingredients: ['moonbloom', 'moondust', 'star_ash', 'nebula_powder', 'violet_stardust', 'midnight_petal', 'opal_quartz'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#fdf4ff',
    basePrice: 215,
    effectTag: 'Thất Tinh Ma Lực (7 vị)',
    description: 'Bảy vị tinh tú xoay chuyển trong lọ pha lê tạo ánh sáng như chòm sao Bắc Đẩu.',
  },
  seven_forest_spirits_tea: {
    id: 'seven_forest_spirits_tea',
    name: 'Thất Linh Trà Thảo Rừng Sương',
    ingredients: ['dewmint', 'chamomile', 'marigold', 'dried_sage', 'sweet_root', 'wild_honey', 'clover'],
    liquidColor: '#22c55e',
    liquidHighlight: '#fef9c3',
    basePrice: 195,
    effectTag: 'Bồi Bổ Tinh Thần (7 vị)',
    description: 'Chén trà bảy vị thảo mộc tinh túy nhất Rừng Sương giúp phục hồi cả thân và tâm.',
  },
  eight_winds_messenger_oil: {
    id: 'eight_winds_messenger_oil',
    name: 'Bát Phong Lướt Sương Thần Tốc',
    ingredients: ['sky_feather', 'silver_plume', 'maple_wing', 'morpho_wing', 'dew_wing', 'cicada_green_wing', 'prism_wing', 'azure_weevil'],
    liquidColor: '#0284c7',
    liquidHighlight: '#f0f9ff',
    basePrice: 245,
    effectTag: 'Bát Phong Khinh Công (8 vị)',
    description: 'Tám loại cánh và lông vũ quý giúp tốc độ di chuyển nhanh như cơn gió tám hướng.',
  },
  eight_jewels_alchemist_stone: {
    id: 'eight_jewels_alchemist_stone',
    name: 'Bát Bảo Khoáng Thạch Giả Kim',
    ingredients: ['ruby_dust', 'emerald_shard', 'citrine_chunk', 'opal_quartz', 'ice_crystal', 'pearl_shell', 'golden_salt', 'rose_salt'],
    liquidColor: '#a855f7',
    liquidHighlight: '#fef08a',
    basePrice: 260,
    effectTag: 'Ngũ Hành Kết Tinh (8 vị)',
    description: 'Tám loại khoáng tinh thể hòa tan hoàn hảo tạo dòng nước lấp lánh như bảo ngọc.',
  },
  eight_brook_lotus_ceremony: {
    id: 'eight_brook_lotus_ceremony',
    name: 'Bát Liên Suối Ngọc Tẩy Trần',
    ingredients: ['glacial_lotus', 'lotus_pod', 'teal_seaweed', 'coral_moss', 'crystal_moss', 'silverleaf', 'bluebell', 'emerald_droplet'],
    liquidColor: '#06b6d4',
    liquidHighlight: '#d1fae5',
    basePrice: 250,
    effectTag: 'Giải Bách Độc Suối Thiêng (8 vị)',
    description: 'Tám thảo thủy sinh Suối Ngọc giúp hóa giải mọi loại độc tố hiếm gặp.',
  },
  eight_knight_bastion_tonic: {
    id: 'eight_knight_bastion_tonic',
    name: 'Bát Giáp Đại Kỵ Sĩ Bất Bại',
    ingredients: ['iron_pincer', 'copper_carapace', 'stag_horn', 'rhino_shell', 'jade_carapace', 'emerald_scarab', 'copper_beetle', 'mandrake'],
    liquidColor: '#b91c1c',
    liquidHighlight: '#fde68a',
    basePrice: 258,
    effectTag: 'Bát Giáp Hộ Thân (8 vị)',
    description: 'Tám món giáp sừng thiên nhiên tôi luyện thành thuốc tăng sức mạnh phi thường.',
  },
  nine_embers_dragon_hearth: {
    id: 'nine_embers_dragon_hearth',
    name: 'Cửu Hỏa Long Diễm Bất Diệt',
    ingredients: ['emberberry', 'ember_coal', 'cinder_ash', 'ember_caterpillar', 'lantern_berry', 'sun_tendril', 'cinnamon_quill', 'star_anise', 'crimson_cap'],
    liquidColor: '#dc2626',
    liquidHighlight: '#ffedd5',
    basePrice: 285,
    effectTag: 'Cửu Dương Hộ Thể (9 vị)',
    description: 'Chín nguyên liệu hệ Hỏa tạo luồng nhiệt thuần khiết xua tan giá lạnh ngàn năm.',
  },
  nine_moon_fairy_garland: {
    id: 'nine_moon_fairy_garland',
    name: 'Cửu Nguyệt Tiên Hoa Lộ',
    ingredients: ['fairy_orchid', 'night_orchid', 'moon_succulent', 'moon_eggshell', 'moon_garlic', 'moonbloom', 'silver_scale', 'silk_larva', 'fuzzy_pod'],
    liquidColor: '#c084fc',
    liquidHighlight: '#fdf2f8',
    basePrice: 290,
    effectTag: 'Cửu Nguyệt Huyền Diệu (9 vị)',
    description: 'Hương hoa dưới chín đêm trăng tròn hợp thành giọt tiên lộ đẹp tựa giấc mơ.',
  },
  ten_roots_earth_vitality: {
    id: 'ten_roots_earth_vitality',
    name: 'Thập Căn Đại Địa Hồi Xuân',
    ingredients: ['mandrake', 'sage_root', 'sweet_root', 'astral_root', 'speckled_bean', 'chestnut', 'pomegranate', 'golden_apple', 'honey_cane', 'herb_powder'],
    liquidColor: '#15803d',
    liquidHighlight: '#fef08a',
    basePrice: 320,
    effectTag: 'Thập Căn Cường Lực (10 vị)',
    description: 'Mười loại rễ, hạt và trái quý kết tụ sức sống bền bỉ của mẹ đất.',
  },
  ten_spores_whispering_mist: {
    id: 'ten_spores_whispering_mist',
    name: 'Thập Diệp Rừng Thì Thầm',
    ingredients: ['crimson_cap', 'ghost_shroom', 'glow_spores', 'glowfern', 'amber_fern', 'frost_fern', 'serpent_vine', 'shadow_ivy', 'thorn_crown', 'crimson_kelp'],
    liquidColor: '#10b981',
    liquidHighlight: '#ecfccb',
    basePrice: 330,
    effectTag: 'Ẩn Thân & Tái Tạo (10 vị)',
    description: 'Mười loài nấm, dương xỉ và dây leo cổ tạo nên tinh chất rừng rậm bất khả xâm phạm.',
  },
  ten_insect_chitin_sovereign: {
    id: 'ten_insect_chitin_sovereign',
    name: 'Thập Linh Trùng Bảo Vương Dược',
    ingredients: ['ladybug_shell', 'glow_grub', 'magenta_grub', 'ruby_isopod', 'amber_nymph', 'bronze_cicada', 'mantis_claw', 'amethyst_stinger', 'hollow_comb', 'golden_cocoon'],
    liquidColor: '#a855f7',
    liquidHighlight: '#fef9c3',
    basePrice: 345,
    effectTag: 'Thập Linh Biến Hóa (10 vị)',
    description: 'Mười bảo vật côn trùng rừng sâu mang lại năng lực phục hồi kỳ diệu.',
  },
  ten_spices_feast_cordial: {
    id: 'ten_spices_feast_cordial',
    name: 'Thập Vị Trà Hoàng Gia Rừng Sương',
    ingredients: ['wild_honey', 'honeycomb', 'cinnamon_quill', 'cinnamon_bark', 'cardamom_seed', 'star_anise', 'dried_petals', 'sea_salt', 'sun_pollen', 'cedar_chips'],
    liquidColor: '#b45309',
    liquidHighlight: '#ffedd5',
    basePrice: 315,
    effectTag: 'Thập Vị An Khang (10 vị)',
    description: 'Mười loại hương liệu cao quý làm nên bình rượu trà trứ danh mùa lễ hội.',
  },
  twelve_seasons_mistwood_panacea: {
    id: 'twelve_seasons_mistwood_panacea',
    name: 'Thập Nhị Tiết Khí Bách Bệnh Tiêu',
    ingredients: ['dewmint', 'crimson_cap', 'moonbloom', 'emberberry', 'crystal_moss', 'wild_honey', 'bluebell', 'sunflower', 'clover', 'silverleaf', 'chamomile', 'marigold'],
    liquidColor: '#16a34a',
    liquidHighlight: '#fef9c3',
    basePrice: 390,
    effectTag: 'Thập Nhị Hòa Hợp (12 vị)',
    description: 'Mười hai thảo mộc ứng với mười hai tháng trong năm, bồi bổ toàn diện.',
  },
  twelve_astral_constellation_draught: {
    id: 'twelve_astral_constellation_draught',
    name: 'Thập Nhị Tinh Tú Ngân Hà Đan',
    ingredients: ['moondust', 'star_ash', 'nebula_powder', 'violet_stardust', 'midnight_petal', 'fairy_orchid', 'night_orchid', 'astral_root', 'prism_soot', 'prism_wing', 'opal_quartz', 'lotus_pod'],
    liquidColor: '#4338ca',
    liquidHighlight: '#fdf4ff',
    basePrice: 420,
    effectTag: 'Thập Nhị Tinh Tú (12 vị)',
    description: 'Mười hai tinh hoa ánh sao tụ hội, chỉ bậc đại phù thủy mới đủ kiên nhẫn điều chế.',
  },
  twelve_crimson_phoenix_elixir: {
    id: 'twelve_crimson_phoenix_elixir',
    name: 'Thập Nhị Phượng Hoàng Niết Bàn',
    ingredients: ['crimson_rose', 'crimson_thistle', 'pomegranate', 'ruby_dust', 'ruby_isopod', 'ember_coal', 'cinder_ash', 'ember_caterpillar', 'lantern_berry', 'golden_cocoon', 'sun_pollen', 'amber_resin'],
    liquidColor: '#e11d48',
    liquidHighlight: '#fef08a',
    basePrice: 435,
    effectTag: 'Phượng Hoàng Tái Sinh (12 vị)',
    description: 'Mười hai sắc đỏ-vàng rực cháy như đôi cánh phượng hoàng hồi sinh từ tro tàn.',
  },
  twelve_sapphire_ocean_heart: {
    id: 'twelve_sapphire_ocean_heart',
    name: 'Thập Nhị Lam Hải Trái Tim Suối',
    ingredients: ['ice_crystal', 'glacial_lotus', 'frostberry', 'frost_fern', 'frost_leg', 'teal_seaweed', 'coral_moss', 'emerald_droplet', 'azure_weevil', 'pearl_shell', 'silver_scale', 'sea_salt'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 410,
    effectTag: 'Thập Nhị Thủy Tinh (12 vị)',
    description: 'Mười hai giọt tinh chất xanh ngọc mát lạnh tựa trái tim đại dương thu nhỏ.',
  },
  fourteen_grand_apothecary_symphony: {
    id: 'fourteen_grand_apothecary_symphony',
    name: 'Thập Tứ Đại Giao Hưởng Thảo Mộc',
    ingredients: ['dewmint', 'moonbloom', 'lavender', 'chamomile', 'marigold', 'crimson_rose', 'golden_apple', 'wild_honey', 'cinnamon_quill', 'star_anise', 'dried_sage', 'honey_cane', 'lotus_pod', 'opal_quartz'],
    liquidColor: '#eab308',
    liquidHighlight: '#d1fae5',
    basePrice: 495,
    effectTag: 'Thập Tứ Giao Hưởng (14 vị)',
    description: 'Mười bốn vị thảo dược và đá quý hòa quyện thành kiệt tác hương sắc khó quên.',
  },
  fourteen_ancient_witch_grimoire: {
    id: 'fourteen_ancient_witch_grimoire',
    name: 'Thập Tứ Cổ Thư Phù Thủy Rừng Sương',
    ingredients: ['mandrake', 'night_orchid', 'fairy_orchid', 'ghost_shroom', 'glow_spores', 'midnight_petal', 'glacial_lotus', 'emerald_scarab', 'prism_wing', 'copper_beetle', 'golden_cocoon', 'magenta_grub', 'cicada_green_wing', 'violet_stardust'],
    liquidColor: '#7e22ce',
    liquidHighlight: '#fef08a',
    basePrice: 540,
    effectTag: 'Thập Tứ Bí Thuật (14 vị)',
    description: 'Công thức cổ xưa ghi ở trang cuối Sổ Tay Phù Thủy với mười bốn bảo vật quý.',
  },
  sixteen_supreme_mistwood_immortal: {
    id: 'sixteen_supreme_mistwood_immortal',
    name: 'Thập Lục Thần Dược Rừng Sương Bất Tử',
    ingredients: ['dewmint', 'crimson_cap', 'moonbloom', 'mandrake', 'golden_apple', 'lantern_berry', 'chamomile', 'lotus_pod', 'moondust', 'ruby_dust', 'emerald_shard', 'opal_quartz', 'morpho_wing', 'glow_grub', 'glacial_lotus', 'golden_cocoon'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 680,
    effectTag: 'Thập Lục Tối Thượng (16 vị)',
    description: 'Đỉnh cao giả kim 16 vị: quy tụ đủ 4 hệ Thảo Mộc, Khoáng Thạch, Sinh Vật và Bí Thuật.',
  },
  sixteen_celestial_prism_genesis: {
    id: 'sixteen_celestial_prism_genesis',
    name: 'Thập Lục Tinh Cầu Thất Sắc Nguyên Sơ',
    ingredients: ['star_ash', 'nebula_powder', 'prism_soot', 'prism_flakes', 'prism_wing', 'violet_stardust', 'magenta_grub', 'cicada_green_wing', 'azure_weevil', 'emerald_droplet', 'fairy_orchid', 'moon_succulent', 'emerald_scarab', 'teal_seaweed', 'silver_plume', 'amber_nymph'],
    liquidColor: '#6366f1',
    liquidHighlight: '#fae8ff',
    basePrice: 720,
    effectTag: 'Thập Lục Nguyên Sơ (16 vị)',
    description: 'Mười sáu tinh chất rực rỡ bảy sắc cầu vồng kết tinh thành lọ thần dược huyền thoại.',
  },
  mystery_brew: {
    id: 'mystery_brew',
    name: 'Hợp Dược Phối Chế Tự Do',
    ingredients: [],
    liquidColor: '#14b8a6',
    liquidHighlight: '#99f6e4',
    basePrice: 28,
    effectTag: 'Phối Chế Tự Do (2–16 vị)',
    description: 'Công thức sáng tạo tự do kết hợp nhiều thảo mộc, khoáng chất và tinh hoa rừng sương.',
  },
};

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'extra_shelf',
    name: 'Kệ Trưng Bày Gỗ Sồi',
    cost: 75,
    iconImg: '/assets/sprites/shelf.png',
    description: 'Mở rộng quầy hàng thêm ô trưng bày lọ thuốc để thu hút nhiều khách hơn.',
    effectLabel: '+2 ô trưng bày tại quầy',
  },
  {
    id: 'copper_cauldron',
    name: 'Vạc Đồng Phù Phép',
    cost: 120,
    iconImg: '/assets/sprites/cauldron.png',
    description: 'Vạc đồng chạm khắc cổ ngữ giúp pha chế nhanh hơn và tăng tỷ lệ ra thuốc Thượng Hạng.',
    effectLabel: '+30% tỷ lệ Thượng Hạng',
  },
  {
    id: 'star_vials',
    name: 'Bộ Lọ Pha Lê Trái Tim',
    cost: 110,
    iconImg: '/assets/sprites/vial_heart.png',
    description: 'Mở khóa mẫu Lọ Trái Tim pha lê lấp lánh giúp tăng giá bán thêm 35%.',
    effectLabel: 'Mở khóa Lọ Trái Tim',
  },
  {
    id: 'forest_lanterns',
    name: 'Đèn Lồng Đom Đóm',
    cost: 90,
    iconImg: '/assets/sprites/lantern.png',
    description: 'Treo thêm đèn lồng ấm áp quanh tiệm, tăng danh tiếng và tiền thưởng từ khách quý.',
    effectLabel: '+5 Vàng mỗi đơn hàng',
  },
  {
    id: 'herb_satchel',
    name: 'Giỏ Mây Phép Thuật',
    cost: 85,
    iconImg: '/assets/sprites/basket.png',
    description: 'Đôi khi hái được 2 nhánh thảo mộc cùng lúc trong Rừng Sương.',
    effectLabel: '35% cơ hội hái x2 thảo mộc',
  },
  {
    id: 'mortar_pestle',
    name: 'Cối Đá Giã Thảo Mộc',
    cost: 95,
    iconImg: '/assets/sprites/mortar.png',
    description: 'Nghiền nhuyễn thảo dược trước khi nấu, tăng giá trị mọi lọ thuốc thêm 20%.',
    effectLabel: '+20% giá bán mọi thuốc',
  },
  {
    id: 'brass_scale',
    name: 'Cân Tiểu Ly Đồng',
    cost: 105,
    iconImg: '/assets/sprites/scale.png',
    description: 'Định lượng chuẩn xác từng gam bột hoa, nâng cao tỷ lệ pha ra thuốc Thượng Hạng.',
    effectLabel: '+25% tỷ lệ Thượng Hạng',
  },
  {
    id: 'harvest_sickle',
    name: 'Liềm Bạc Hái Thuốc',
    cost: 80,
    iconImg: '/assets/sprites/sickle.png',
    description: 'Cắt gọn gàng giúp rễ cây không bị tổn thương, thảo mộc mọc lại nhanh gấp đôi.',
    effectLabel: 'Thảo mộc hồi nhanh x2',
  },
  {
    id: 'alchemy_hourglass',
    name: 'Đồng Hồ Cát Giả Kim',
    cost: 100,
    iconImg: '/assets/sprites/hourglass.png',
    description: 'Canh lửa chuẩn từng nhịp cát rơi, rút ngắn thời gian khuấy vạc phép thuật.',
    effectLabel: 'Chế thuốc nhanh hơn 40%',
  },
  {
    id: 'enchanted_broom',
    name: 'Chổi Cỏ Dọn Tiệm',
    cost: 115,
    iconImg: '/assets/sprites/broom.png',
    description: 'Giữ tiệm thuốc luôn sạch sẽ thơm tho, khách quý hào phóng thưởng thêm Vàng.',
    effectLabel: '+8 Vàng mỗi đơn hàng',
  },
];

export const NPCS: Record<NpcId, NpcDef> = {
  rowan: {
    id: 'rowan',
    name: 'Hiệp Sĩ Rowan',
    role: 'Mạo hiểm giả tuần tra',
    spriteKey: 'npc_rowan',
    portraitImg: '/assets/sprites/npc_rowan.png',
    emblemImg: '/assets/sprites/sword.png',
    emblemName: 'Thanh Kiếm Bạc Tuần Tra',
    favoritePotions: ['ruby_vitality', 'lionheart_potion', 'sacred_panacea', 'scarlet_vital_wine'],
    greeting: 'Chào cô chủ tiệm! Sáng nay sương trên cầu lành lạnh dễ chịu thật.',
    homePos: { x: 10.5, z: 3.5 },
    stories: [
      [
        {
          speaker: 'Hiệp Sĩ Rowan',
          text: 'Hôm qua tôi vừa đi tuần qua bìa Rừng Sương. Nghe đồn có một vị tiên thảo dược sống sâu trong tán cây cổ thụ, cứ đêm xuống lại thấy ánh sáng xanh dịu.',
        },
        {
          speaker: 'Bạn (Phù thủy ẩn danh)',
          text: 'Ồ... chắc là ánh đom đóm thôi anh Rowan ạ! Ở đó cỏ cây tốt tươi lắm.',
        },
        {
          speaker: 'Hiệp Sĩ Rowan',
          text: 'Haha, dù sao thì những lọ thuốc của cô luôn có mùi rừng rất giống truyền thuyết ấy. Nhờ nó mà lũ sói xám chưa từng làm khó được tôi.',
        },
      ],
      [
        {
          speaker: 'Hiệp Sĩ Rowan',
          text: 'Phía bắc thị trấn có Tàn Tích Tháp Cổ. Đêm qua tôi nghe tiếng chuông gió ngân vang từ tầng cao nhất, dù tháp đã bỏ hoang cả trăm năm nay.',
        },
        {
          speaker: 'Hiệp Sĩ Rowan',
          text: 'Nếu có ngày tôi leo lên đỉnh tháp ấy, nhất định phải mang theo Thuốc Dũng Khí hoặc Tầm Nhìn Đêm của tiệm cô.',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Tôi vừa trượt chân khi đuổi bọn yêu tinh nhỏ ở bìa rừng, cần một lọ Thuốc Hồi Máu, Cao Nhựa Ngọc Lục hay Thuốc Dũng Khí!',
        acceptedPotions: ['ruby_vitality', 'lionheart_potion', 'sacred_panacea', 'scarlet_vital_wine', 'emerald_droplet_balm'],
        rewardBonus: 12,
        thankYouText: 'Tuyệt vời! Vết thương dịu hẳn rồi. Cảm ơn cô chủ nhé!',
      },
      {
        requestText: 'Tối nay tôi trực gác cổng Bắc, trời tối mịt lắm. Cô có thuốc gì giúp nhìn rõ ban đêm, soi sáng hay tăng sức bền không?',
        acceptedPotions: ['owleye_philter', 'lionheart_potion', 'hearthfire_tonic', 'mandrake_vigor', 'lantern_berry_glow', 'honey_cane_vigor'],
        rewardBonus: 15,
        thankYouText: 'Ánh thuốc này sáng trong thật! Đêm nay tôi yên tâm canh gác rồi.',
      },
    ],
  },
  gorm: {
    id: 'gorm',
    name: 'Bác Thợ Rèn Gorm',
    role: 'Thợ rèn làng Làng Sương',
    spriteKey: 'npc_gorm',
    portraitImg: '/assets/sprites/npc_gorm.png',
    emblemImg: '/assets/sprites/dagger.png',
    emblemName: 'Dao Găm Rèn Thủ Công',
    favoritePotions: ['hearthfire_tonic', 'ruby_vitality', 'sunburst_nectar', 'mandrake_vigor', 'honey_cane_vigor'],
    greeting: 'Khà khà, mới sáng sớm mà mùi thảo mộc từ tiệm cháu thơm sang tận lò rèn của bác!',
    homePos: { x: 16.5, z: -2.0 },
    stories: [
      [
        {
          speaker: 'Bác Thợ Rèn Gorm',
          text: 'Bác rèn kiếm bạc cho đám mạo hiểm giả suốt ba mươi năm rồi. Thứ thép tốt nhất không phải thép cứng nhất, mà là thứ được tôi luyện chậm rãi với lửa ấm.',
        },
        {
          speaker: 'Bác Thợ Rèn Gorm',
          text: 'Cháu chế thuốc cũng giống vậy đấy — kiên nhẫn khuấy đều tay, lọ thủy tinh nào ra lò cũng lấp lánh như ngọc.',
        },
      ],
      [
        {
          speaker: 'Bác Thợ Rèn Gorm',
          text: 'Tuần trước có gã lữ khách mang tới mảnh quặng phát sáng từ Hang Rồng Ngủ Quên. Lạ là khi đặt cạnh bình Rêu Tinh Thể của cháu, mảnh quặng lại ngân lên khe khẽ!',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Đêm qua trở gió, vai bác nhức mỏi quá cháu ạ. Có lọ nào uống vào ấm người, Mật Mía Quế hay bồi bổ gân cốt không?',
        acceptedPotions: ['hearthfire_tonic', 'ruby_vitality', 'sacred_panacea', 'mandrake_vigor', 'sunburst_nectar', 'honey_cane_vigor'],
        rewardBonus: 12,
        thankYouText: 'Ấm rân cả người! Khà khà, lát nữa bác gõ búa lại khỏe như voi.',
      },
      {
        requestText: 'Bác lỡ hít phải khói quặng lạ trong lò, cổ họng hơi rát. Cháu có thuốc giải độc, Lọ Rong Lam hay thanh nhiệt mát lành không?',
        acceptedPotions: ['forest_antidote', 'azure_frost_draught', 'ruby_vitality', 'teal_kelp_breath', 'garlic_thorn_ward'],
        rewardBonus: 12,
        thankYouText: 'Mát rượi cổ họng! Tay nghề pha chế của cháu ngày càng đáng nể.',
      },
    ],
  },
  ti_na: {
    id: 'ti_na',
    name: 'Bé Tí & Bé Na',
    role: 'Trẻ em trong làng',
    spriteKey: 'npc_kids',
    portraitImg: '/assets/sprites/npc_ti.png',
    portraitImgSecondary: '/assets/sprites/npc_na.png',
    emblemImg: '/assets/sprites/herb_bowl.png',
    emblemName: 'Bát Quả Mọng Ngọt',
    favoritePotions: ['slumbermist_tea', 'hearthfire_tonic', 'sunburst_nectar', 'clover_fortune_brew'],
    greeting: 'Chị ơi! Hôm nay chị có lọ thuốc màu sắc lấp lánh như kẹo phép thuật không ạ?',
    homePos: { x: 9.0, z: -5.5 },
    stories: [
      [
        {
          speaker: 'Bé Na',
          text: 'Chị ơi, hôm qua em thấy một chú đom đóm to bằng nắm tay bay từ bên kia cầu gỗ sang đấy! Chị có biết vị phù thủy tốt bụng trong rừng không ạ?',
        },
        {
          speaker: 'Bạn (Phù thủy ẩn danh)',
          text: 'Suỵt... chị nghe nói vị phù thủy ấy thích những bạn nhỏ biết yêu thương cây cỏ lắm đấy.',
        },
        {
          speaker: 'Bé Tí',
          text: 'Vậy tụi em sẽ không giẫm lên nấm đỏ trong rừng đâu! Để dành cho chị hái làm thuốc ngon!',
        },
      ],
      [
        {
          speaker: 'Bé Tí',
          text: 'Ông nội kể ngày xưa thị trấn mình từng bị sương mù phủ kín, chính một phù thủy đã trồng Hoa Ánh Trăng và Hoa Chuông Xanh để dẫn đường cho dân làng về nhà.',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Mẹ tụi em dạo này khó ngủ lắm. Chị có Trà Cúc Vạn Thọ hay loại trà giúp ngủ ngon, bình an không ạ?',
        acceptedPotions: ['slumbermist_tea', 'hearthfire_tonic', 'clover_fortune_brew', 'chamomile_marigold_tea'],
        rewardBonus: 10,
        thankYouText: 'Oa! Lọ thuốc thơm mùi mật ong với hoa cúc quá! Tụi em cảm ơn chị ạ!',
      },
      {
        requestText: 'Bé Tí chạy nắng mệt quá, chị có Mật Nắng Ban Mai hay thuốc xanh mát nào không ạ?',
        acceptedPotions: ['forest_antidote', 'sunburst_nectar', 'azure_frost_draught', 'teal_kelp_breath'],
        rewardBonus: 11,
        thankYouText: 'Mát lạnh ngọt dịu luôn! Thích quá chị ơi!',
      },
    ],
  },
  ba_may: {
    id: 'ba_may',
    name: 'Bà Mây',
    role: 'Cụ bà giữ vườn thảo mộc',
    spriteKey: 'npc_elder',
    portraitImg: '/assets/sprites/npc_ba_may.png',
    emblemImg: '/assets/sprites/key.png',
    emblemName: 'Chìa Khóa Vườn Cổ',
    favoritePotions: ['slumbermist_tea', 'sacred_panacea', 'forest_antidote', 'clover_fortune_brew', 'chamomile_marigold_tea', 'opal_lotus_elixir'],
    greeting: 'Chào cháu gái. Bà nhìn đôi tay cháu dính phấn Hoa Ánh Trăng là biết sáng nay cháu lại vào rừng sớm rồi.',
    homePos: { x: 14.5, z: 6.0 },
    stories: [
      [
        {
          speaker: 'Bà Mây',
          text: 'Đừng lo, bí mật của cháu bà giữ kín hơn cả hũ trà khô. Thị trấn này cần phép thuật dịu dàng của cháu, chỉ là dân làng chưa quen gọi tên nó thôi.',
        },
        {
          speaker: 'Bà Mây',
          text: 'Mách nhỏ nhé: nếu đem Nấm Đỏ Đốm, Hoa Ánh Trăng và Mật Ong Rừng nấu chung, cháu sẽ tạo ra Thần Dược Rừng Thiêng quý giá lắm đấy.',
        },
      ],
      [
        {
          speaker: 'Bà Mây',
          text: 'Còn khi kết hợp Lan Đêm Tinh Tú, Dương Xỉ Phát Sáng và Lá Bạc Sương, cháu sẽ pha ra Tinh Chất Lan Đêm vô cùng quý hiếm.',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Mùa mưa tới khiến khớp gối bà hơi ê ẩm. Cháu pha cho bà một lọ Trà Sương Ngủ Ngon, Trà Cúc Vạn Thọ hay Thạch Anh Đài Sen nhé?',
        acceptedPotions: ['slumbermist_tea', 'sacred_panacea', 'hearthfire_tonic', 'mandrake_vigor', 'amber_warmth_balm', 'cardamom_peace_tea', 'chamomile_marigold_tea', 'opal_lotus_elixir'],
        rewardBonus: 14,
        thankYouText: 'Cảm ơn cháu hiền. Uống ngụm trà của cháu mà lòng nhẹ bẫng.',
      },
    ],
  },
  lyra: {
    id: 'lyra',
    name: 'Pháp Sư Lyra',
    role: 'Học giả du hành',
    spriteKey: 'npc_lyra',
    portraitImg: '/assets/sprites/npc_lyra.png',
    emblemImg: '/assets/sprites/staff.png',
    emblemName: 'Trượng Đá Hổ Phách',
    favoritePotions: ['moonlight_mana', 'owleye_philter', 'sacred_panacea', 'starlight_elixir', 'moondust_serenity', 'astral_nebula_philter', 'astral_mandrake_essence', 'midnight_prism_elixir', 'violet_stardust_draught', 'magenta_grub_luminescence'],
    greeting: 'Xin chào! Tôi nghe danh tiệm thuốc nhỏ bên bìa rừng từ tận kinh đô đấy.',
    homePos: { x: 7.0, z: 5.5 },
    stories: [
      [
        {
          speaker: 'Pháp Sư Lyra',
          text: 'Ở học viện hoàng gia, người ta dùng lò luyện kim khổng lồ để ép ma lực. Nhưng thuốc ở đây lại có hương vị tự nhiên thanh khiết đến lạ.',
        },
        {
          speaker: 'Pháp Sư Lyra',
          text: 'Tôi đang vẽ lại bản đồ các mạch ma lực quanh Làng Sương. Hình như trung tâm mạch ngầm nằm ngay dưới cây cầu gỗ dẫn vào rừng!',
        },
      ],
      [
        {
          speaker: 'Pháp Sư Lyra',
          text: 'Lần tới tôi định thám hiểm Đầm Lầy Sương Mù phía Nam. Nghe nói sương ở đó có độc nhẹ nhưng ẩn chứa nhiều loài hoa cổ đại như Lan Đêm Tinh Tú hay Lan Tiên Hồng.',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Tôi vừa dịch xong cuộn giấy cổ nên cạn sạch ma lực. Tiệm còn Thuốc Ma Lực Ánh Trăng, Mộng Tím Bụi Sao hay Hào Quang Tím không?',
        acceptedPotions: ['moonlight_mana', 'owleye_philter', 'starlight_elixir', 'sacred_panacea', 'moondust_serenity', 'astral_nebula_philter', 'astral_mandrake_essence', 'midnight_prism_elixir', 'violet_stardust_draught', 'magenta_grub_luminescence'],
        rewardBonus: 16,
        thankYouText: 'Đúng chuẩn tinh chất ánh trăng! Dòng chảy phép thuật hồi phục ngay lập tức.',
      },
      {
        requestText: 'Chuẩn bị xuống Đầm Lầy Sương Mù khảo sát rồi, cô bán cho tôi một lọ Thuốc Giải Độc, Thạch Anh Đài Sen hoặc Liên Hoa Băng Giá nhé!',
        acceptedPotions: ['forest_antidote', 'azure_frost_draught', 'sacred_panacea', 'nacre_purifier', 'glacier_clarity_draft', 'glacial_lotus_serum', 'opal_lotus_elixir', 'garlic_thorn_ward'],
        rewardBonus: 14,
        thankYouText: 'Màu trong veo thế này thì tôi an tâm lên đường rồi!',
      },
    ],
  },
  bram: {
    id: 'bram',
    name: 'Mạo Hiểm Giả Bram',
    role: 'Thợ săn hang cổ',
    spriteKey: 'npc_bram',
    portraitImg: '/assets/sprites/npc_bram.png',
    emblemImg: '/assets/sprites/bow.png',
    emblemName: 'Cung & Móc Neo Leo Núi',
    favoritePotions: ['owleye_philter', 'forest_antidote', 'lionheart_potion', 'mandrake_vigor', 'emberheart_forge_tonic', 'silverfin_mist_elixir', 'amber_fossil_vigor', 'garlic_thorn_ward'],
    greeting: 'Chào cô chủ! Tôi vừa từ vách đá Hang Rồng xuống, gió sương ở đây dễ chịu hơn nhiều.',
    homePos: { x: 6.0, z: -2.0 },
    stories: [
      [
        {
          speaker: 'Mạo Hiểm Giả Bram',
          text: 'Tôi đeo đại kiếm và móc neo đi khắp các vách đá quanh Rừng Sương. Lạ là gần đây lũ hươu trắng hay tụ tập bên một bụi hoa phát sáng, chẳng hề sợ người.',
        },
        {
          speaker: 'Mạo Hiểm Giả Bram',
          text: 'Nếu trong rừng quả thật có người bảo hộ thầm lặng, tôi chỉ muốn cảm ơn họ vì đã giữ cho khu rừng luôn bình yên.',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Đêm nay tôi phải leo vách đá theo dấu đàn sói bạc trong rừng sâu, cần Thuốc Tầm Nhìn Đêm, Đèn Lồng Rừng Sáng hay Thuốc Tỏi Tím Trừ Chướng Khí!',
        acceptedPotions: ['owleye_philter', 'lionheart_potion', 'mandrake_vigor', 'ruby_vitality', 'emberheart_forge_tonic', 'silverfin_mist_elixir', 'ancient_root_infusion', 'glow_grub_beacon', 'amber_fossil_vigor', 'lantern_berry_glow', 'garlic_thorn_ward'],
        rewardBonus: 15,
        thankYouText: 'Đa tạ cô chủ! Có lọ thuốc này thì đường xa mấy cũng nhẹ tênh.',
      },
    ],
  },
  aria: {
    id: 'aria',
    name: 'Cung Thủ Aria',
    role: 'Người gác rừng Sương Mù',
    spriteKey: 'npc_aria',
    portraitImg: '/assets/sprites/npc_aria.png',
    emblemImg: '/assets/sprites/bow.png',
    emblemName: 'Cung Gỗ Sồi Sương Mai',
    favoritePotions: ['skyfeather_breeze', 'ghost_shroom_veil', 'silverfin_mist_elixir', 'ruby_elixir_dust', 'emerald_warden_draught', 'serpent_kelp_vitality', 'azure_weevil_swiftness', 'emerald_droplet_balm'],
    greeting: 'Chào cô chủ tiệm! Sáng nay gió trên tán thông êm lắm, tiện đường tuần tra tôi ghé thăm tiệm một chút.',
    homePos: { x: 8.5, z: 2.0 },
    stories: [
      [
        {
          speaker: 'Cung Thủ Aria',
          text: 'Mỗi sớm mai tôi đều leo lên chòi gỗ phía Đông để canh chừng bầy hươu trắng và những lùm hoa hiếm. Đôi khi tôi thấy một bóng áo choàng sao lướt nhẹ qua cầu Suối Ngọc.',
        },
        {
          speaker: 'Bạn (Phù thủy ẩn danh)',
          text: 'À... chắc là sương sớm bay qua cầu khiến mắt chị nhìn nhầm đấy thôi!',
        },
        {
          speaker: 'Cung Thủ Aria',
          text: 'Cười khẽ, thế cũng tốt. Chỉ cần khu rừng còn bình yên và tiệm thuốc nhỏ này vẫn sáng đèn mỗi tối là dân làng vui rồi.',
        },
      ],
      [
        {
          speaker: 'Cung Thủ Aria',
          text: 'Mũi tên của tôi bay chuẩn nhất khi uống một ngụm Tinh Chất Lông Vũ Khinh Công. Đôi tay giữ cung nhẹ bẫng mà chẳng hề run khi trời trở gió.',
        },
      ],
    ],
    orders: [
      {
        requestText: 'Chiều nay tôi phải theo dấu đàn hươu lạc vào vùng sương dày, cô có Tinh Chất Lông Vũ, Thuốc Lam Ngọc Lướt Gió hay Thuốc Vảy Bạc không?',
        acceptedPotions: ['skyfeather_breeze', 'ghost_shroom_veil', 'silverfin_mist_elixir', 'owleye_philter', 'emerald_warden_draught', 'azure_weevil_swiftness'],
        rewardBonus: 15,
        thankYouText: 'Nhẹ bẫng như làn gió rừng! Cảm ơn cô chủ nhiều lắm nhé!',
      },
      {
        requestText: 'Mấy nhánh gai tầm xuân làm xước cánh tay tôi lúc kéo cung, cho tôi xin một lọ Hồng Ngọc Phấn Dược hoặc Cao Nhựa Ngọc Lục nhé!',
        acceptedPotions: ['ruby_elixir_dust', 'ruby_vitality', 'serpent_kelp_vitality', 'golden_cocoon_blessing', 'emerald_droplet_balm'],
        rewardBonus: 14,
        thankYouText: 'Hương hoa hồng dịu nhẹ thật, vết trầy dịu hẳn ngay!',
      },
    ],
  },
};

export function formatNpcDialogue(text: string, gender: PlayerGender): string {
  if (gender === 'female') return text;
  return text
    .replace(/Chào cháu gái/g, 'Chào cháu trai')
    .replace(/cô chủ tiệm/g, 'cậu chủ tiệm')
    .replace(/cô chủ/g, 'cậu chủ')
    .replace(/của cô/g, 'của cậu')
    .replace(/tiệm cô/g, 'tiệm cậu')
    .replace(/cô bán/g, 'cậu bán')
    .replace(/Chị ơi/g, 'Anh ơi')
    .replace(/chị có/g, 'anh có')
    .replace(/chị nghe/g, 'anh nghe')
    .replace(/cho chị/g, 'cho anh')
    .replace(/cảm ơn chị/g, 'cảm ơn anh')
    .replace(/chị ơi/g, 'anh ơi');
}

export const RECIPE_LIST: PotionDef[] = [
  POTIONS.ruby_vitality,
  POTIONS.moonlight_mana,
  POTIONS.hearthfire_tonic,
  POTIONS.forest_antidote,
  POTIONS.slumbermist_tea,
  POTIONS.lionheart_potion,
  POTIONS.azure_frost_draught,
  POTIONS.sunburst_nectar,
  POTIONS.clover_fortune_brew,
  POTIONS.moondust_serenity,
  POTIONS.glacier_clarity_draft,
  POTIONS.cardamom_peace_tea,
  POTIONS.ruby_elixir_dust,
  POTIONS.lavender_calm_mist,
  POTIONS.skyfeather_breeze,
  POTIONS.morpho_dream_tonic,
  POTIONS.glow_grub_beacon,
  POTIONS.glacial_lotus_serum,
  POTIONS.owleye_philter,
  POTIONS.sacred_panacea,
  POTIONS.starlight_elixir,
  POTIONS.mandrake_vigor,
  POTIONS.scarlet_vital_wine,
  POTIONS.amber_warmth_balm,
  POTIONS.nacre_purifier,
  POTIONS.astral_nebula_philter,
  POTIONS.crimson_petal_cordial,
  POTIONS.emberheart_forge_tonic,
  POTIONS.ancient_root_infusion,
  POTIONS.silverfin_mist_elixir,
  POTIONS.emerald_warden_draught,
  POTIONS.star_anise_winter_brew,
  POTIONS.ghost_shroom_veil,
  POTIONS.amber_fossil_vigor,
  POTIONS.astral_mandrake_essence,
  POTIONS.midnight_prism_elixir,
  POTIONS.serpent_kelp_vitality,
  POTIONS.golden_cocoon_blessing,
  POTIONS.lantern_berry_glow,
  POTIONS.chamomile_marigold_tea,
  POTIONS.opal_lotus_elixir,
  POTIONS.violet_stardust_draught,
  POTIONS.emerald_droplet_balm,
  POTIONS.azure_weevil_swiftness,
  POTIONS.teal_kelp_breath,
  POTIONS.garlic_thorn_ward,
  POTIONS.honey_cane_vigor,
  POTIONS.magenta_grub_luminescence,
  POTIONS.breeze_speckle_tonic,
  POTIONS.cinnamon_honey_cordial,
  POTIONS.sage_coral_mist,
  POTIONS.iron_carapace_fortifier,
  POTIONS.ember_caterpillar_heat,
  POTIONS.shadow_whisker_stealth,
  POTIONS.hollow_comb_nectar,
  POTIONS.fuzzy_pod_slumber,
  POTIONS.amber_nymph_renewal,
  POTIONS.pomegranate_ruby_elixir,
  POTIONS.chestnut_cedar_balm,
  POTIONS.briar_thorn_shield,
  POTIONS.silver_plume_zephyr,
  POTIONS.moon_garlic_immunity,
  POTIONS.frost_leg_glacier_mint,
  POTIONS.crimson_thistle_vital,
  POTIONS.shadow_ivy_night_brew,
  POTIONS.lotus_pod_opal_tea,
  POTIONS.cicada_prism_melody,
  POTIONS.sun_tendril_marigold_gold,
  POTIONS.mistwood_quad_hearth,
  POTIONS.brookside_crystal_quartet,
  POTIONS.moonlit_garden_quartet,
  POTIONS.forest_warden_armor,
  POTIONS.frost_wind_sprint,
  POTIONS.crimson_heart_feast,
  POTIONS.golden_orchard_nectar,
  POTIONS.deep_cave_mineral_brew,
  POTIONS.twilight_wing_symphony,
  POTIONS.ancient_herb_pentad,
  POTIONS.winter_spice_caravan,
  POTIONS.kelp_coral_marine_draught,
  POTIONS.luminescent_night_lantern,
  POTIONS.witch_robe_ward_brew,
  POTIONS.sixfold_blossom_perfume,
  POTIONS.sixfold_amber_forge,
  POTIONS.sixfold_frost_sanctuary,
  POTIONS.sixfold_shadow_assassin,
  POTIONS.sixfold_scholar_clarity,
  POTIONS.sixfold_harvest_blessing,
  POTIONS.seven_stars_mana_surge,
  POTIONS.seven_forest_spirits_tea,
  POTIONS.eight_winds_messenger_oil,
  POTIONS.eight_jewels_alchemist_stone,
  POTIONS.eight_brook_lotus_ceremony,
  POTIONS.eight_knight_bastion_tonic,
  POTIONS.nine_embers_dragon_hearth,
  POTIONS.nine_moon_fairy_garland,
  POTIONS.ten_roots_earth_vitality,
  POTIONS.ten_spores_whispering_mist,
  POTIONS.ten_insect_chitin_sovereign,
  POTIONS.ten_spices_feast_cordial,
  POTIONS.twelve_seasons_mistwood_panacea,
  POTIONS.twelve_astral_constellation_draught,
  POTIONS.twelve_crimson_phoenix_elixir,
  POTIONS.twelve_sapphire_ocean_heart,
  POTIONS.fourteen_grand_apothecary_symphony,
  POTIONS.fourteen_ancient_witch_grimoire,
  POTIONS.sixteen_supreme_mistwood_immortal,
  POTIONS.sixteen_celestial_prism_genesis,
];

export function matchPotionRecipe(selectedHerbs: HerbId[]): PotionDef {
  const sortedInput = [...selectedHerbs].sort().join(',');
  for (const potion of RECIPE_LIST) {
    const sortedRecipe = [...potion.ingredients].sort().join(',');
    if (sortedInput === sortedRecipe) {
      return potion;
    }
  }
  return POTIONS.mystery_brew;
}

export interface CustomSynthesisPreview {
  name: string;
  liquidColor: string;
  liquidHighlight: string;
  basePrice: number;
  effectTag: string;
  description: string;
}

export function synthesizeCustomPotion(selectedHerbs: HerbId[]): CustomSynthesisPreview {
  const count = selectedHerbs.length;
  const uniqueCount = new Set(selectedHerbs).size;
  const catCounts: Record<IngredientCategory, number> = {
    herb: 0,
    reagent: 0,
    curio: 0,
    arcane: 0,
  };
  for (const h of selectedHerbs) {
    catCounts[HERBS[h].category] += 1;
  }

  let dominantCat: IngredientCategory = 'herb';
  let maxCat = -1;
  (['herb', 'reagent', 'curio', 'arcane'] as IngredientCategory[]).forEach((c) => {
    if (catCounts[c] >= maxCat) {
      maxCat = catCounts[c];
      dominantCat = c;
    }
  });

  const leadHerb = selectedHerbs[0] ? HERBS[selectedHerbs[0]] : null;
  const liquidColor = leadHerb ? leadHerb.color : '#14b8a6';
  const liquidHighlight = leadHerb ? leadHerb.accentColor : '#99f6e4';

  const tierPrefix =
    count >= 12
      ? 'Thần Dược Bách Thảo'
      : count >= 7
        ? 'Đại Dược Giả Kim'
        : count >= 4
          ? 'Hợp Dược Đa Vị'
          : 'Hương Dược Sáng Tạo';

  const styleSuffix: Record<IngredientCategory, string> = {
    herb: 'Thảo Mộc',
    reagent: 'Khoáng Tinh',
    curio: 'Linh Vật',
    arcane: 'Bí Thuật',
  };

  const basePrice = Math.round(
    18 + count * 16 + uniqueCount * 8 + catCounts.arcane * 14 + catCounts.curio * 6,
  );

  return {
    name: `${tierPrefix} ${styleSuffix[dominantCat]} (${count} vị)`,
    liquidColor,
    liquidHighlight,
    basePrice,
    effectTag: `Phối Chế Tự Do · ${count} nguyên liệu`,
    description: `Công thức sáng tạo kết hợp ${uniqueCount} loại nguyên liệu độc đáo (${count} phần), mang sắc màu ${leadHerb ? leadHerb.name : 'thảo mộc'} và độ cô đặc cao.`,
  };
}

export function getPotionDisplay(item: PotionItem): {
  name: string;
  liquidColor: string;
  liquidHighlight: string;
  effectTag: string;
  description: string;
} {
  const def = POTIONS[item.potionId] || POTIONS.mystery_brew;
  return {
    name: item.customName || def.name,
    liquidColor: item.customColor || def.liquidColor,
    liquidHighlight: item.customHighlight || def.liquidHighlight,
    effectTag: item.customEffect || def.effectTag,
    description: def.description,
  };
}

export const SHOP_DECOR_CATALOG: ShopDecorDef[] = [
  { id: 'arched_door', name: 'Cửa Gỗ Vòm Cổ', img: '/assets/sprites/decor_arched_door.png', category: 'furniture', defaultSizePx: 146 },
  { id: 'wood_window', name: 'Cửa Sổ Gỗ Mở', img: '/assets/sprites/decor_wood_window.png', category: 'furniture', defaultSizePx: 118 },
  { id: 'wall_clock', name: 'Đồng Hồ Quả Lắc Gỗ', img: '/assets/sprites/decor_wall_clock.png', category: 'furniture', defaultSizePx: 102 },
  { id: 'treasure_chest', name: 'Rương Gỗ Đai Sắt', img: '/assets/sprites/decor_treasure_chest.png', category: 'furniture', defaultSizePx: 106 },
  { id: 'wall_tapestry', name: 'Thảm Treo Tường Dệt', img: '/assets/sprites/decor_wall_tapestry.png', category: 'decor', defaultSizePx: 102 },
  { id: 'leaf_frame', name: 'Tranh Lá Ép Khung Gỗ', img: '/assets/sprites/decor_leaf_frame.png', category: 'decor', defaultSizePx: 84 },
  { id: 'potted_herb', name: 'Chậu Cây Thảo Mộc', img: '/assets/sprites/decor_potted_herb.png', category: 'decor', defaultSizePx: 84 },
  { id: 'wall_sconce', name: 'Giá Nến Gắn Tường', img: '/assets/sprites/decor_wall_sconce.png', category: 'decor', defaultSizePx: 66 },
  { id: 'hanging_herbs', name: 'Bó Lá Thơm Treo Khô', img: '/assets/sprites/decor_hanging_herbs.png', category: 'decor', defaultSizePx: 82 },
  { id: 'terracotta_jar', name: 'Bình Đất Nung Hai Quai', img: '/assets/sprites/decor_terracotta_jar.png', category: 'decor', defaultSizePx: 92 },
  { id: 'ceramic_bowls', name: 'Chồng Bát Gốm Mộc', img: '/assets/sprites/decor_ceramic_bowls.png', category: 'decor', defaultSizePx: 68 },
  { id: 'burlap_sack', name: 'Bao Tải Thảo Mộc', img: '/assets/sprites/decor_burlap_sack.png', category: 'tool', defaultSizePx: 88 },
  { id: 'wood_bucket', name: 'Xô Gỗ Đai Sắt', img: '/assets/sprites/decor_wood_bucket.png', category: 'tool', defaultSizePx: 76 },
  { id: 'brass_watering_can', name: 'Bình Tưới Cây Đồng', img: '/assets/sprites/decor_brass_watering_can.png', category: 'tool', defaultSizePx: 78 },
  { id: 'straw_broom', name: 'Chổi Rơm Cán Gỗ', img: '/assets/sprites/decor_straw_broom.png', category: 'tool', defaultSizePx: 88 },
  { id: 'iron_kettle', name: 'Ấm Sắt Đun Thảo Dược', img: '/assets/sprites/decor_iron_kettle.png', category: 'tool', defaultSizePx: 74 },
  { id: 'tall_bookcase', name: 'Tủ Sách Gỗ Cao', img: '/assets/sprites/decor_tall_bookcase.png', category: 'furniture', defaultSizePx: 148 },
  { id: 'wood_cabinet', name: 'Tủ Thuốc Ngăn Kéo', img: '/assets/sprites/decor_wood_cabinet.png', category: 'furniture', defaultSizePx: 136 },
  { id: 'wood_counter', name: 'Quầy Gỗ Pha Chế', img: '/assets/sprites/decor_wood_counter.png', category: 'furniture', defaultSizePx: 138 },
  { id: 'wood_table', name: 'Bàn Gỗ Bốn Chân', img: '/assets/sprites/decor_wood_table.png', category: 'furniture', defaultSizePx: 118 },
  { id: 'double_rack', name: 'Kệ Gỗ Hai Tầng', img: '/assets/sprites/decor_double_rack.png', category: 'furniture', defaultSizePx: 116 },
  { id: 'herb_drawer_chest', name: 'Hộp Ngăn Kéo Thảo Mộc', img: '/assets/sprites/decor_herb_drawer_chest.png', category: 'furniture', defaultSizePx: 92 },
  { id: 'wall_plank', name: 'Thanh Kệ Treo Tường', img: '/assets/sprites/decor_wall_plank.png', category: 'furniture', defaultSizePx: 108 },
  { id: 'wood_chair', name: 'Ghế Tựa Gỗ Ấm', img: '/assets/sprites/decor_wood_chair.png', category: 'furniture', defaultSizePx: 96 },
  { id: 'wood_stool', name: 'Ghế Đẩu Tròn', img: '/assets/sprites/decor_wood_stool.png', category: 'furniture', defaultSizePx: 70 },
  { id: 'step_stool', name: 'Ghế Bậc Gỗ Nhỏ', img: '/assets/sprites/decor_step_stool.png', category: 'furniture', defaultSizePx: 74 },
  { id: 'oak_barrel', name: 'Thùng Gỗ Sồi Ủ Rượu', img: '/assets/sprites/decor_oak_barrel.png', category: 'furniture', defaultSizePx: 88 },
  { id: 'wood_crate', name: 'Thùng Gỗ Đựng Hàng', img: '/assets/sprites/decor_wood_crate.png', category: 'furniture', defaultSizePx: 86 },
  { id: 'iron_lantern', name: 'Đèn Lồng Sắt Treo', img: '/assets/sprites/decor_iron_lantern.png', category: 'decor', defaultSizePx: 66 },
  { id: 'hanging_sign', name: 'Biển Hiệu Gỗ Lọ Thuốc', img: '/assets/sprites/decor_hanging_sign.png', category: 'decor', defaultSizePx: 84 },
  { id: 'peg_rack', name: 'Giá Móc Treo Áo', img: '/assets/sprites/decor_peg_rack.png', category: 'decor', defaultSizePx: 86 },
  { id: 'hemp_rope', name: 'Cuộn Dây Thừng Gai', img: '/assets/sprites/decor_hemp_rope.png', category: 'tool', defaultSizePx: 62 },
  { id: 'shelf', name: 'Kệ Gỗ Treo Tường', img: '/assets/sprites/shelf.png', category: 'decor', defaultSizePx: 112 },
  { id: 'herb_bundle', name: 'Bó Thảo Mộc Phơi Khô', img: '/assets/sprites/herb_bundle.png', category: 'decor', defaultSizePx: 68 },
  { id: 'lantern', name: 'Đèn Lồng Ấm Áp', img: '/assets/sprites/lantern.png', category: 'decor', defaultSizePx: 64 },
  { id: 'candle', name: 'Chân Nến Đồng', img: '/assets/sprites/candle.png', category: 'decor', defaultSizePx: 54 },
  { id: 'grimoire', name: 'Sách Phép Trăng Khuyết', img: '/assets/sprites/grimoire.png', category: 'tool', defaultSizePx: 58 },
  { id: 'mortar', name: 'Cối Đá Giã Thảo Mộc', img: '/assets/sprites/mortar.png', category: 'tool', defaultSizePx: 56 },
  { id: 'scale', name: 'Cân Tiểu Ly Đồng', img: '/assets/sprites/scale.png', category: 'tool', defaultSizePx: 62 },
  { id: 'hourglass', name: 'Đồng Hồ Cát Giả Kim', img: '/assets/sprites/hourglass.png', category: 'tool', defaultSizePx: 54 },
  { id: 'amethyst', name: 'Cụm Thạch Anh Tím', img: '/assets/sprites/amethyst.png', category: 'decor', defaultSizePx: 56 },
  { id: 'seed_jar', name: 'Lọ Hạt Giống Phát Sáng', img: '/assets/sprites/seed_jar.png', category: 'decor', defaultSizePx: 52 },
  { id: 'clay_jug', name: 'Bình Gốm Nước Suối', img: '/assets/sprites/clay_jug.png', category: 'decor', defaultSizePx: 58 },
  { id: 'herb_bowl', name: 'Bát Gỗ Quả Mọng', img: '/assets/sprites/herb_bowl.png', category: 'decor', defaultSizePx: 56 },
  { id: 'basket', name: 'Giỏ Mây Hái Thuốc', img: '/assets/sprites/basket.png', category: 'gear', defaultSizePx: 66 },
  { id: 'pouch', name: 'Túi Vải Thảo Dược', img: '/assets/sprites/pouch.png', category: 'gear', defaultSizePx: 54 },
  { id: 'broom', name: 'Chổi Cỏ Phù Thủy', img: '/assets/sprites/broom.png', category: 'tool', defaultSizePx: 78 },
  { id: 'mirror', name: 'Gương Bạc Cổ Điển', img: '/assets/sprites/mirror.png', category: 'decor', defaultSizePx: 54 },
  { id: 'scroll', name: 'Cuộn Giấy Công Thức', img: '/assets/sprites/scroll.png', category: 'tool', defaultSizePx: 54 },
  { id: 'witch_hat', name: 'Mũ Phù Thủy Dự Phòng', img: '/assets/sprites/witch_hat.png', category: 'gear', defaultSizePx: 66 },
  { id: 'satchel', name: 'Túi Da Đeo Hông', img: '/assets/sprites/satchel.png', category: 'gear', defaultSizePx: 60 },
  { id: 'boots', name: 'Ủng Da Đi Rừng', img: '/assets/sprites/boots.png', category: 'gear', defaultSizePx: 60 },
  { id: 'cloak', name: 'Áo Choàng Sao Gấp Gọn', img: '/assets/sprites/cloak.png', category: 'gear', defaultSizePx: 62 },
  { id: 'gloves', name: 'Găng Tay Hái Thảo Mộc', img: '/assets/sprites/gloves.png', category: 'gear', defaultSizePx: 52 },
];

export const DEFAULT_SHOP_DECOR: PlacedShopItem[] = [
  { uid: 'd_bookcase_1', decorId: 'tall_bookcase', xPercent: 15, yPercent: 41, scale: 1.0 },
  { uid: 'd_clock_1', decorId: 'wall_clock', xPercent: 34, yPercent: 26, scale: 0.9 },
  { uid: 'd_sign_1', decorId: 'hanging_sign', xPercent: 86, yPercent: 22, scale: 1.0 },
  { uid: 'd_shelf_1', decorId: 'shelf', xPercent: 52, yPercent: 25, scale: 1.0 },
  { uid: 'd_amethyst_1', decorId: 'amethyst', xPercent: 47, yPercent: 19, scale: 0.9 },
  { uid: 'd_seed_1', decorId: 'seed_jar', xPercent: 56, yPercent: 19, scale: 0.9 },
  { uid: 'd_bundle_1', decorId: 'hanging_herbs', xPercent: 74, yPercent: 21, scale: 1.0 },
  { uid: 'd_lantern_1', decorId: 'iron_lantern', xPercent: 25, yPercent: 18, scale: 1.0 },
  { uid: 'd_drawer_1', decorId: 'herb_drawer_chest', xPercent: 64, yPercent: 60, scale: 0.95 },
  { uid: 'd_potted_1', decorId: 'potted_herb', xPercent: 77, yPercent: 68, scale: 0.95 },
  { uid: 'd_mortar_1', decorId: 'mortar', xPercent: 39, yPercent: 70, scale: 0.95 },
  { uid: 'd_candle_1', decorId: 'candle', xPercent: 56, yPercent: 68, scale: 0.95 },
  { uid: 'd_barrel_1', decorId: 'oak_barrel', xPercent: 89, yPercent: 66, scale: 0.95 },
  { uid: 'd_basket_1', decorId: 'basket', xPercent: 11, yPercent: 74, scale: 0.95 },
];

export const INITIAL_SAVE: SaveData = {
  gender: 'female',
  day: 1,
  gold: 40,
  reputation: 1,
  herbs: {
    dewmint: 2,
    crimson_cap: 2,
    moonbloom: 1,
    emberberry: 1,
    crystal_moss: 1,
    wild_honey: 1,
    bluebell: 1,
    sunflower: 1,
    night_orchid: 0,
    clover: 1,
    silverleaf: 0,
    mandrake: 0,
    glowfern: 0,
    briar: 0,
    golden_apple: 1,
    frostberry: 1,
    chestnut: 0,
    pomegranate: 0,
    moondust: 1,
    sun_pollen: 1,
    herb_powder: 1,
    star_ash: 0,
    ice_crystal: 1,
    cinnamon_bark: 1,
    pearl_shell: 0,
    sweet_root: 1,
    cedar_chips: 0,
    dried_petals: 1,
    golden_salt: 1,
    amber_resin: 0,
    cardamom_seed: 1,
    ember_coal: 0,
    silver_scale: 0,
    white_ash: 0,
    ruby_dust: 1,
    lavender: 1,
    emerald_shard: 0,
    obsidian_dust: 0,
    honeycomb: 1,
    sky_feather: 1,
    star_anise: 0,
    ghost_shroom: 0,
    copper_curls: 0,
    night_berry: 0,
    moon_eggshell: 0,
    sea_salt: 1,
    sage_root: 0,
    crimson_rose: 1,
    citrine_chunk: 0,
    rose_salt: 1,
    ladybug_shell: 1,
    glow_grub: 1,
    morpho_wing: 1,
    shadow_leg: 0,
    fossil_amber: 0,
    amber_fern: 0,
    stag_horn: 0,
    silk_larva: 0,
    jade_carapace: 0,
    amethyst_stinger: 0,
    dew_wing: 1,
    prism_flakes: 1,
    mantis_claw: 0,
    bronze_cicada: 0,
    frost_fang: 0,
    rhino_shell: 0,
    astral_root: 0,
    frost_fern: 1,
    crimson_kelp: 0,
    serpent_vine: 0,
    nebula_powder: 0,
    cinder_ash: 0,
    prism_soot: 0,
    glow_spores: 0,
    midnight_petal: 0,
    glacial_lotus: 1,
    fairy_orchid: 0,
    moon_succulent: 0,
    emerald_scarab: 0,
    prism_wing: 0,
    copper_beetle: 0,
    golden_cocoon: 0,
    cicada_green_wing: 1,
    magenta_grub: 0,
    copper_carapace: 0,
    sun_tendril: 1,
    ember_caterpillar: 0,
    shadow_whisker: 0,
    frost_leg: 0,
    ruby_isopod: 0,
    hollow_comb: 0,
    azure_weevil: 0,
    silver_plume: 0,
    iron_pincer: 0,
    emerald_droplet: 0,
    fuzzy_pod: 0,
    amber_nymph: 0,
    violet_stardust: 1,
    lantern_berry: 1,
    maple_wing: 0,
    crimson_thistle: 0,
    speckled_bean: 0,
    cinnamon_quill: 0,
    thorn_crown: 0,
    moon_garlic: 0,
    honey_cane: 0,
    coral_moss: 0,
    dried_sage: 0,
    teal_seaweed: 0,
    shadow_ivy: 0,
    opal_quartz: 1,
    chamomile: 1,
    marigold: 1,
    lotus_pod: 0,
  },
  potions: [],
  shelfPotionIds: [null, null],
  discoveredPotions: ['ruby_vitality'],
  npcHearts: {
    rowan: 0,
    gorm: 0,
    ti_na: 0,
    ba_may: 1,
    lyra: 0,
    bram: 0,
    aria: 0,
  },
  npcStoryIndex: {
    rowan: 0,
    gorm: 0,
    ti_na: 0,
    ba_may: 0,
    lyra: 0,
    bram: 0,
    aria: 0,
  },
  upgrades: [],
  shopDecor: DEFAULT_SHOP_DECOR,
  totalSold: 0,
  totalBrewed: 0,
};
