export type PlayerGender = 'female' | 'male';

export type GatheringSceneId =
  | 'forest'
  | 'brook'
  | 'meadow'
  | 'cavern'
  | 'mine'
  | 'marsh'
  | 'frost_peak'
  | 'orchard'
  | 'harbor';

export type SceneId = 'shop' | 'plaza' | 'guild' | GatheringSceneId;
/** Rooms inside the shop scene: the main brewing room and its two side rooms. */
export type ShopRoomId = 'shop' | 'tea_room' | 'bedroom';

export interface GatheringSceneMeta {
  id: GatheringSceneId;
  shortLabel: string;
  name: string;
  specialty: string;
  description: string;
  accentColor: string;
  refreshToast: string;
}

export const GATHERING_SCENES_META: Record<GatheringSceneId, GatheringSceneMeta> = {
  forest: {
    id: 'forest',
    shortLabel: 'Rừng Sương',
    name: 'Rừng Sương Mù',
    specialty: 'Thảo mộc, quả mọng, hạt gỗ & côn trùng rừng',
    description:
      'Rừng Sương cổ thụ um tùm thảo mộc, nấm rừng, quả mọng, hạt dẻ và nhiều loài côn trùng thân thiện.',
    accentColor: '#2d5a3d',
    refreshToast: 'Đã tìm thấy thêm thảo mộc, hạt rừng & nguyên liệu mới trong Rừng Sương!',
  },
  brook: {
    id: 'brook',
    shortLabel: 'Suối Ngọc',
    name: 'Cầu Gỗ Suối Ngọc',
    specialty: 'Bạc hà, rêu ngọc, hoa lưu ly & sinh vật suối',
    description:
      'Làn nước Suối Ngọc trong mát nuôi dưỡng lá bạc hà sương, hoa chuông xanh, ngọc rêu và cánh chuồn chuồn.',
    accentColor: '#0f766e',
    refreshToast: 'Dòng Suối Ngọc vừa trôi về nhiều thảo dược, rêu ngọc & khoáng suối mới!',
  },
  meadow: {
    id: 'meadow',
    shortLabel: 'Đồi Hoa',
    name: 'Đồi Hoa Nắng Sớm',
    specialty: 'Trăm loài hoa, cánh hoa khô, mật & phấn hoa',
    description:
      'Triền đồi rực rỡ ánh nắng mai nở rộ anh thảo, tử đinh hương, hoa quế, mẫu đơn, đậu biếc cùng hương phấn hoa thơm ngát.',
    accentColor: '#db2777',
    refreshToast: 'Gió sớm trên Đồi Hoa vừa thổi nở thêm nhiều khóm hoa tươi rực rỡ!',
  },
  cavern: {
    id: 'cavern',
    shortLabel: 'Hang Tinh Thể',
    name: 'Hang Tinh Thể',
    specialty: 'Thạch anh, đá quý, hổ phách & tinh thể ma lực',
    description:
      'Hang đá lấp lánh thạch anh tím, hồng ngọc, ngọc bích, hổ phách và những cụm tinh thể phát quang huyền ảo.',
    accentColor: '#7c3aed',
    refreshToast: 'Ánh sáng pha lê vừa soi lộ thêm nhiều cụm tinh thể và đá quý lấp lánh!',
  },
  mine: {
    id: 'mine',
    shortLabel: 'Hang Quặng',
    name: 'Hang Quặng Cổ',
    specialty: 'Quặng sắt, đồng, than đá, lưu huỳnh & bọ khoáng',
    description:
      'Hầm mỏ cổ sâu trong lòng núi với đường ray chở quặng, lò rèn cũ, mạch quặng sắt đồng và than lửa âm ỉ.',
    accentColor: '#b45309',
    refreshToast: 'Ánh đèn lồng hầm mỏ vừa soi thấy thêm mạch quặng kim loại và than đá mới!',
  },
  marsh: {
    id: 'marsh',
    shortLabel: 'Đầm Sương',
    name: 'Đầm Lầy Sương Đêm',
    specialty: 'Nấm phát sáng, rễ cổ, dây leo & hoa bóng đêm',
    description:
      'Vùng đầm lầy tĩnh mịch phủ màn sương lam, ẩn giấu nấm bạch tuyết, dây leo lam quang, rễ sâm và bọ đêm hiếm.',
    accentColor: '#4338ca',
    refreshToast: 'Sương đêm lắng xuống làm lộ ra thêm nấm huỳnh quang và rễ quý quanh đầm!',
  },
  frost_peak: {
    id: 'frost_peak',
    shortLabel: 'Đỉnh Tuyết',
    name: 'Đỉnh Tuyết & Hồ Băng',
    specialty: 'Liên hoa băng, lan tuyết, quả băng & tinh thể lạnh',
    description:
      'Rặng núi tuyết phương Bắc quanh năm phủ băng trong vắt, nơi sinh trưởng Liên Hoa Băng Tuyết và Lan Băng quý hiếm.',
    accentColor: '#0284c7',
    refreshToast: 'Làn gió tuyết mới vừa để lộ thêm Liên Hoa Băng và tinh thể băng ngọc!',
  },
  orchard: {
    id: 'orchard',
    shortLabel: 'Vườn Quả',
    name: 'Nông Trại & Vườn Quả',
    specialty: 'Táo vàng, lựu đỏ, hạt dẻ, đậu xanh & gia vị',
    description:
      'Khu vườn trái cây và thung lũng nông trại ngập nắng, trĩu quả táo vàng, lựu ngọc, việt quất, đậu rừng và các loại hạt bùi.',
    accentColor: '#d97706',
    refreshToast: 'Các tán cây trong Vườn Quả vừa chín rộ thêm nhiều trái mọng và hạt bùi!',
  },
  harbor: {
    id: 'harbor',
    shortLabel: 'Bến Cảng',
    name: 'Bến Cảng & Bãi Biển',
    specialty: 'Vỏ ốc, san hô đỏ, muối biển, tảo & hóa thạch',
    description:
      'Bãi cát trắng sóng vỗ nhẹ mang theo vỏ ốc xoắn, san hô đỏ, hóa thạch cổ, muối ngọc lam và rong biển thơm mát.',
    accentColor: '#0369a1',
    refreshToast: 'Con sóng thủy triều vừa dạt lên bờ thêm vỏ ốc, san hô và muối biển mới!',
  },
};

export const GATHERING_SCENE_IDS: GatheringSceneId[] = [
  'forest',
  'brook',
  'meadow',
  'cavern',
  'mine',
  'marsh',
  'frost_peak',
  'orchard',
  'harbor',
];

export type IngredientCategory = 'herb' | 'reagent' | 'curio' | 'arcane';

export type IngredientSubType =
  | 'flower'
  | 'seed'
  | 'fruit'
  | 'plant'
  | 'root'
  | 'fungi'
  | 'insect'
  | 'mineral'
  | 'spice';

export const INGREDIENT_SUBTYPE_META: { id: IngredientSubType; label: string }[] = [
  { id: 'flower', label: 'Hoa & Cánh hoa' },
  { id: 'plant', label: 'Thực vật & Dây leo' },
  { id: 'root', label: 'Rễ & Vỏ cây' },
  { id: 'fruit', label: 'Quả & Trái mọng' },
  { id: 'seed', label: 'Hạt & Đậu' },
  { id: 'fungi', label: 'Nấm & Rêu' },
  { id: 'insect', label: 'Côn trùng & Sinh vật' },
  { id: 'mineral', label: 'Khoáng & Đá quý' },
  { id: 'spice', label: 'Gia vị, Mật & Bột' },
];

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
  | 'lotus_pod'
  | 'sheep_wool'
  | 'bird_feather'
  | 'speckled_egg'
  | 'conch_shell'
  | 'iron_ore'
  | 'sulfur_chunk'
  | 'black_coal'
  | 'raw_quartz'
  | 'pine_cone'
  | 'forest_acorn'
  | 'tangled_root'
  | 'wild_walnut'
  | 'silk_cocoon'
  | 'almond_nut'
  | 'hazelnut_seed'
  | 'roasted_coffee'
  | 'pistachio_nut'
  | 'sesame_mix'
  | 'dried_cinnamon'
  | 'vanilla_pod'
  | 'dried_orange'
  | 'dried_ginger'
  | 'black_pepper'
  | 'amethyst_geode'
  | 'pyrite_cluster'
  | 'red_coral'
  | 'moon_diamond'
  | 'ammonite_fossil'
  | 'sakura_blossom'
  | 'frost_lotus'
  | 'pink_peony'
  | 'red_hibiscus'
  | 'tiger_lily'
  | 'flame_petals'
  | 'white_jasmine'
  | 'black_peony'
  | 'red_camellia'
  | 'spider_lily'
  | 'white_magnolia'
  | 'honeysuckle'
  | 'forget_me_not'
  | 'saffron_crocus'
  | 'jade_lotus'
  | 'wisteria_branch'
  | 'wild_rosebuds'
  | 'dandelion_pile'
  | 'thorny_vine'
  | 'glow_vine'
  | 'gnarled_root'
  | 'wild_blueberry'
  | 'dried_gourd'
  | 'green_peapod'
  | 'golden_grapes'
  | 'herbal_sap'
  | 'oak_bark'
  | 'silver_starvine'
  | 'yellow_primrose'
  | 'purple_lilac'
  | 'white_nerine'
  | 'orange_peony'
  | 'pink_heather'
  | 'yellow_osmanthus'
  | 'violet_iris_petals'
  | 'pink_primrose'
  | 'orange_safflower'
  | 'parchment_lotus'
  | 'ice_orchid'
  | 'crimson_dried_petals'
  | 'pink_carnation'
  | 'ivory_petals'
  | 'butterfly_pea'
  | 'golden_champaca'
  | 'amber_cube'
  | 'azure_quartz'
  | 'desert_rose'
  | 'grape_agate'
  | 'ice_stalactite'
  | 'jade_step'
  | 'seafoam_burst'
  | 'silk_selenite'
  | 'spiral_amethyst'
  | 'twin_crystal'
  | 'volcanic_ruby'
  | 'amber_petals'
  | 'bauhinia'
  | 'buttercup'
  | 'cosmic_petals'
  | 'cream_petals'
  | 'crimson_rose_petals'
  | 'daffodil_bundle'
  | 'dried_indigo_petals'
  | 'dried_lavender'
  | 'flamboyant'
  | 'forest_bluebell'
  | 'gold_chrysanthemum'
  | 'golden_petals'
  | 'ice_petals'
  | 'jacaranda'
  | 'magenta_geranium'
  | 'marigold_pile'
  | 'moon_lily'
  | 'pink_azalea'
  | 'pink_camellia'
  | 'pink_lotus'
  | 'purple_cornflower'
  | 'purple_cosmos'
  | 'red_daylily'
  | 'roasted_petals'
  | 'rose_quartz_petals'
  | 'star_jasmine'
  | 'sunset_tulip'
  | 'tiger_orchid'
  | 'violet_petals'
  | 'violet_thistle'
  | 'wild_chamomile'
  | 'berry_branch'
  | 'dried_straw'
  | 'green_tendril'
  | 'twisted_wood'
  | 'acorn_cap'
  | 'cashew_nut'
  | 'sweet_chestnut'
  | 'flax_seed'
  | 'macadamia_nut'
  | 'mustard_seed'
  | 'roasted_peanut'
  | 'pine_nut'
  | 'pumpkin_seed'
  | 'sunflower_seed'
  | 'shell_walnut'
  | 'pearl_barley'
  | 'wild_blackberry'
  | 'green_cardamom'
  | 'cedar_cone'
  | 'crimson_chili'
  | 'aromatic_clove'
  | 'red_garlic'
  | 'hazelnut_meal'
  | 'whole_nutmeg'
  | 'dried_rosehip'
  | 'eight_star_anise';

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
  | 'hunter_feather_wind'
  | 'wool_hearth_salve'
  | 'spiced_ginger_elixir'
  | 'lunar_sulfur_tincture'
  | 'sakura_mist_tonic'
  | 'saffron_royal_elixir'
  | 'starvine_healing_draught'
  | 'osmanthus_lilac_tea'
  | 'butterfly_pea_elixir'
  | 'ice_orchid_champaca_serum'
  | 'peony_camellia_blush'
  | 'hibiscus_safflower_rubies'
  | 'magnolia_ivory_calm'
  | 'forget_me_not_wisteria_mist'
  | 'dandelion_primrose_breeze'
  | 'carnation_blueberry_cordial'
  | 'coffee_hazelnut_focus'
  | 'pistachio_sesame_vigor'
  | 'walnut_gourd_vital_broth'
  | 'conch_coral_tide_tonic'
  | 'ammonite_quartz_clarity'
  | 'iron_coal_blacksmith_draught'
  | 'silk_cocoon_egg_remedy'
  | 'spider_lily_black_peony_veil'
  | 'flame_tiger_lily_surge'
  | 'thorny_glow_vine_ward'
  | 'spring_meadow_bouquet_elixir'
  | 'roasted_nut_caravan_stamina'
  | 'abyssal_reef_pearl_potion'
  | 'volcanic_forge_sovereign_oil'
  | 'twilight_wisteria_orchid_dew'
  | 'ancient_grove_seven_roots'
  | 'crimson_blossom_eight_nectar'
  | 'crystal_fossil_nine_oracle'
  | 'twelve_blossom_forest_crown'
  | 'sixteen_grand_harvest_cosmos'
  | 'volcanic_crystal_forge'
  | 'celestial_selenite_balm'
  | 'seafoam_lotus_mist'
  | 'crimson_chili_spice_tonic'
  | 'forest_nut_energy_elixir'
  | 'moon_lily_cosmic_tea'
  | 'tiger_orchid_amber_draught'
  | 'jacaranda_cornflower_calm'
  | 'golden_chrysanthemum_dew'
  | 'blackberry_rosehip_cordial'
  | 'stalactite_ice_petal_serum'
  | 'twelve_gems_arcane_crown'
  | 'mystery_brew';

export type NpcId =
  | 'rowan'
  | 'gorm'
  | 'ti_na'
  | 'linnea'
  | 'ba_may'
  | 'lyra'
  | 'bram'
  | 'aria'
  | 'kael'
  | 'moc_lan'
  | 'luc_dien'
  | 'lao_thao'
  | 'lancel'
  | 'garen'
  | 'linh_lan'
  | 'ba_tung'
  | 'da_huong'
  | 'huu_dien'
  | 'phong_vu'
  | 'tuyet_lan'
  | 'thao_chi'
  | 'nguyet_linh'
  | 'thiet_hung'
  | 'to_tam'
  | 'minh_khoi'
  | 'ayinviel'
  | 'illiasviel'
  | 'ba_loc'
  | 'brorin';

export type AcquisitionTier = 'easy' | 'medium' | 'rare' | 'npc_shop';

export interface NpcShopGood {
  id: string;
  title: string;
  cost: number;
  iconImg: string;
  description: string;
  harvestNote: string;
  rewards: { herbId: HerbId; amount: number }[];
  supplyRewards?: {
    emptyVials?: number;
    emptyVialsByType?: Partial<Record<VialShapeId, number>>;
    labelPaper?: number;
  };
  upgradeUnlock?: UpgradeId;
}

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
  | 'enchanted_broom'
  | 'divination_compass'
  | 'astrology_lens'
  | 'star_chime';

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
  emptyImg: string;
  unitPrice: number;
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

export type PotionQuality = 'common' | 'uncommon' | 'fine' | 'epic' | 'legendary';

export type LegacyPotionQuality = PotionQuality | 'standard' | 'masterwork';

export interface PotionQualityMeta {
  id: PotionQuality;
  label: string;
  shortLabel: string;
  colorName: string;
  priceMultiplier: number;
  swatchHex: string;
  badgeClass: string;
  glowColor: string;
  description: string;
}

export const POTION_QUALITY_ORDER: PotionQuality[] = [
  'common',
  'uncommon',
  'fine',
  'epic',
  'legendary',
];

export const POTION_QUALITY_META: Record<PotionQuality, PotionQualityMeta> = {
  common: {
    id: 'common',
    label: 'Phẩm Thường',
    shortLabel: 'Thường',
    colorName: 'Xanh Lá',
    priceMultiplier: 1.0,
    swatchHex: '#4ade80',
    badgeClass: 'bg-[#dcfce7] text-[#166534] border-[#86efac]',
    glowColor: 'rgba(74, 222, 128, 0.22)',
    description: 'Lọ sắc Xanh Lá dịu nhẹ — dược tính ổn định, dễ dùng hằng ngày.',
  },
  uncommon: {
    id: 'uncommon',
    label: 'Trung Phẩm',
    shortLabel: 'Trung Phẩm',
    colorName: 'Xanh Ngọc',
    priceMultiplier: 1.15,
    swatchHex: '#38bdf8',
    badgeClass: 'bg-[#e0f2fe] text-[#0369a1] border-[#7dd3fc]',
    glowColor: 'rgba(56, 189, 248, 0.28)',
    description: 'Lọ sắc Xanh Ngọc trong trẻo — tinh chất thanh lọc tốt (+15% giá).',
  },
  fine: {
    id: 'fine',
    label: 'Hảo Hạng',
    shortLabel: 'Hảo Hạng',
    colorName: 'Đỏ Hồng',
    priceMultiplier: 1.32,
    swatchHex: '#f43f5e',
    badgeClass: 'bg-[#ffe4e6] text-[#be123c] border-[#fda4af]',
    glowColor: 'rgba(244, 63, 94, 0.3)',
    description: 'Lọ sắc Đỏ Hồng đậm đà — dược lực dồi dào, rất được ưa chuộng (+32% giá).',
  },
  epic: {
    id: 'epic',
    label: 'Cực Phẩm',
    shortLabel: 'Cực Phẩm',
    colorName: 'Tím Huyền',
    priceMultiplier: 1.55,
    swatchHex: '#a855f7',
    badgeClass: 'bg-[#f3e8ff] text-[#6b21a8] border-[#d8b4fe]',
    glowColor: 'rgba(168, 85, 247, 0.42)',
    description: 'Lọ sắc Tím Huyền ảo — hội tụ ma lực sâu lắng hiếm có (+55% giá).',
  },
  legendary: {
    id: 'legendary',
    label: 'Thượng Phẩm',
    shortLabel: 'Thượng Phẩm',
    colorName: 'Vàng Kim',
    priceMultiplier: 1.85,
    swatchHex: '#f59e0b',
    badgeClass: 'bg-[#fef3c7] text-[#b45309] border-[#fcd34d]',
    glowColor: 'rgba(245, 158, 11, 0.55)',
    description: 'Lọ sắc Vàng Kim quý hiếm nhất — kiệt tác giả kim lấp lánh (+85% giá)!',
  },
};

export function normalizePotionQuality(q?: LegacyPotionQuality): PotionQuality {
  if (q === 'legendary' || q === 'masterwork') return 'legendary';
  if (q === 'epic') return 'epic';
  if (q === 'fine') return 'fine';
  if (q === 'uncommon') return 'uncommon';
  return 'common';
}

export function rollPotionQuality(
  ingredients: HerbId[],
  isExactRecipe: boolean,
  hasCopperCauldron: boolean,
  hasBrassScale: boolean,
  hasHatCauldron = false,
): PotionQuality {
  let score = 0;
  if (isExactRecipe) score += 16;
  score += Math.min(28, Math.max(0, ingredients.length - 2) * 4);
  for (const id of ingredients) {
    const h = HERBS[id];
    if (!h) continue;
    if (h.category === 'arcane') score += 11;
    else if (h.category === 'curio') score += 5;
    else if (h.category === 'reagent') score += 3;
  }
  if (hasCopperCauldron) score += 9;
  if (hasBrassScale) score += 8;
  if (hasHatCauldron) score += 10;

  // Add gentle luck variance so every brew has excitement
  const luck = Math.random() * 58 + score;
  if (luck >= 96) return 'legendary';
  if (luck >= 76) return 'epic';
  if (luck >= 56) return 'fine';
  if (luck >= 36) return 'uncommon';
  return 'common';
}

export interface PotionItem {
  uid: string;
  potionId: PotionId;
  vial: VialShapeId;
  quality: PotionQuality;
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
  homeScene?: 'plaza' | 'guild';
  isUltraRare?: boolean;
  shopTitle?: string;
  shopIntro?: string;
  shopGoods?: NpcShopGood[];
  sellsFurniture?: boolean;
}

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  cost: number;
  iconImg: string;
  description: string;
  effectLabel: string;
  vendorOnlyNpcId?: NpcId;
}

export type RelicId = 'hat_cauldron' | 'levitation_sphere';

export type WildBountyId =
  | 'bounty_mist_wisp'
  | 'bounty_shadow_wolf'
  | 'bounty_stone_beetle'
  | 'bounty_orchard_thieves'
  | 'bounty_harbor_ruffians';

export type GuildQuestId = RelicId | WildBountyId;

export type QuestStage = 'undiscovered' | 'encountered' | 'posted' | 'accepted' | 'completed';

export interface PostedGuildContract {
  goldBounty: number;
  postingFeeGold?: number;
  potionSubstituteGold?: number;
  potionUid: string;
  potionId: PotionId;
  potionName: string;
  acceptedNpcId: NpcId;
  acceptedNpcIds?: NpcId[];
  requestedPartySize?: number;
  postedDay: number;
  postedMinute?: number;
  postedTimePhase?: TimePhase;
  acceptDay?: number;
  acceptMinute?: number;
  /** Agreed face to face with the adventurer instead of posted on the guild board. */
  direct?: boolean;
}

export interface GuildQuestState {
  stage: QuestStage;
  discoveredScene?: GatheringSceneId;
  discoveredDay?: number;
  contract?: PostedGuildContract;
  completedDay?: number;
}

export interface ShopDecorDef {
  id: string;
  name: string;
  img: string;
  category: 'furniture' | 'decor' | 'gear' | 'tool';
  defaultSizePx: number;
  price: number;
  /** True for natural branches/vines/flowers gathered free outdoors instead of bought at the carpenter. */
  collectibleOnly?: boolean;
  /** True for unique magical artifacts unlocked only through Guild House expeditions. */
  relicOnly?: boolean;
  /** True for personal starter belongings owned automatically by the protagonist (not sold in shops). */
  starterOwned?: boolean;
  /** True for magical items/artifacts (excluding raw ingredients) classified under "Vật phẩm ma thuật". */
  isMagical?: boolean;
  /** Which NPC sells this decor item. Defaults to 'ba_tung' (carpenter) for purchasable items. */
  vendorNpcId?: NpcId;
  /** Biomes where this collectible decor naturally spawns outdoors. */
  forageBiomes?: GatheringSceneId[];
  /** Optional second look of the same piece (e.g. herb bundle without its wall peg). */
  altImg?: string;
  /** Button labels in the decorator: [switch to alt look, switch back]. */
  altLabels?: [string, string];
}

export interface CoatRackAccessoryPlacement {
  xPct: number;
  yPct: number;
  scale: number;
  rotation?: number;
}

export interface PlacedShopItem {
  uid: string;
  decorId: string;
  xPercent: number;
  yPercent: number;
  scale: number;
  flipped?: boolean;
  /** Shows the def's altImg instead of img. */
  altStyle?: boolean;
  /** Stands against the room's left or right side wall, in its wall look (see game/wallDecor). */
  wallSide?: 'left' | 'right';
  rotation?: number;
  zOrder?: number;
  floating?: boolean;
  locked?: boolean;
  coatRackCloak?: CoatRackAccessoryPlacement;
  coatRackHat?: CoatRackAccessoryPlacement;
  /** Player-adjusted offset of the folded cloak & hat resting on this piece at bedtime. */
  foldedClothes?: CoatRackAccessoryPlacement;
  /** Beds only: where the player put the bedtime clothes stool (absent = picked next to the bed). */
  nightStool?: NightStoolPlacement;
  /** Side room the piece stands in; absent = the main shop room. */
  room?: Exclude<ShopRoomId, 'shop'>;
}

/** Bedtime clothes stool, saved on its bed. x/y are where its legs stand (bottom centre), in stage %. */
export interface NightStoolPlacement {
  xPercent: number;
  yPercent: number;
  /** Size on top of the keeper-matched default (1 = default). */
  scale?: number;
  flipped?: boolean;
}

export interface ShopEntityPlacement {
  xPercent: number;
  yPercent: number;
  scale: number;
  flipped?: boolean;
  rotation?: number;
  zOrder?: number;
  locked?: boolean;
}

export interface PlacedShopPotion {
  potionUid: string;
  xPercent: number;
  yPercent: number;
  scale: number;
  rotation?: number;
  zOrder?: number;
  floating?: boolean;
  locked?: boolean;
}

export interface NpcGatheringCommission {
  id: string;
  npcId: NpcId;
  partnerNpcId?: NpcId;
  brokerNpcId?: NpcId;
  brokerFeeGold?: number;
  herbId: HerbId;
  amount: number;
  paidGold: number;
  createdDay: number;
  createdMinute: number;
  dueDay: number;
  dueMinute: number;
  status?: 'active' | 'returned';
  outcomeKind?: 'full' | 'partial' | 'failed';
  deliveredAmount?: number;
  refundGold?: number;
  returnDialogue?: string;
  failureReason?: string;
}

export interface SaveData {
  /** Customers told "missing ingredients" who come back with the same order (docs/ke-hoach-khach-ghe-tiem.md 3.10). */
  promisedOrders?: Partial<Record<NpcId, { orderIdx: number; fromDay: number; tries: number }>>;
  gender: PlayerGender;
  day: number;
  gold: number;
  reputation: number;
  herbs: Record<HerbId, number>;
  potions: PotionItem[];
  shelfPotionIds: (string | null)[];
  placedPotions: PlacedShopPotion[];
  discoveredPotions: PotionId[];
  /** Affection points per NPC, 0..1000 (see game/affection.ts). */
  npcHearts: Record<NpcId, number>;
  /** 1000 once npcHearts holds points; older saves counted whole hearts. */
  affectionScale?: number;
  /** Outcome of each NPC's confession scene. */
  npcRomance?: Partial<Record<NpcId, 'romance' | 'friend'>>;
  /** Heart scenes already played per NPC. */
  npcHeartScenes?: Partial<Record<NpcId, ('bond' | 'soul' | 'romance')[]>>;
  npcStoryIndex: Record<NpcId, number>;
  /** Day on which each NPC last told a story (one story per NPC per day). */
  npcStoryDay: Partial<Record<NpcId, number>>;
  upgrades: UpgradeId[];
  shopDecor: PlacedShopItem[];
  ownedDecor: Record<string, number>;
  playerPlacement: ShopEntityPlacement;
  cauldronPlacement: ShopEntityPlacement;
  /** 2 = shop positions are % of the wide 1680x720 room; older saves used 1280x720. */
  shopLayoutVersion?: number;
  emptyVials: number;
  emptyVialsByType?: Record<VialShapeId, number>;
  labelPaper: number;
  totalSold: number;
  totalBrewed: number;
  notebookChecks?: Record<string, boolean>;
  unlockedRelics?: RelicId[];
  guildQuests?: Partial<Record<GuildQuestId, GuildQuestState>>;
  completedNightEmergencies?: string[];
  completedVillagePostings?: Record<string, number>;
  npcGatheringCommissions?: NpcGatheringCommission[];
  /** Background music toggle persisted per player save (defaults to false / OFF). */
  musicEnabled?: boolean;
}

export const HERBS: Record<HerbId, HerbDef> = {
  dewmint: {
    id: 'dewmint',
    name: 'Lá Bạc Hà Sương',
    subtitle: 'Thanh mát & hồi phục',
    category: 'herb',
    iconImg: '/assets/sprites/herb_dewmint.webp',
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
    iconImg: '/assets/sprites/herb_crimson_cap.webp',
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
    iconImg: '/assets/sprites/herb_moonbloom.webp',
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
    iconImg: '/assets/sprites/herb_emberberry.webp',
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
    iconImg: '/assets/sprites/herb_crystal_moss.webp',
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
    iconImg: '/assets/sprites/herb_wild_honey.webp',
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
    iconImg: '/assets/sprites/herb_bluebell.webp',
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
    iconImg: '/assets/sprites/herb_sunflower.webp',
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
    iconImg: '/assets/sprites/herb_night_orchid.webp',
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
    iconImg: '/assets/sprites/herb_clover.webp',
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
    iconImg: '/assets/sprites/herb_silverleaf.webp',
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
    iconImg: '/assets/sprites/herb_mandrake.webp',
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
    iconImg: '/assets/sprites/herb_glowfern.webp',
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
    iconImg: '/assets/sprites/herb_briar.webp',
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
    iconImg: '/assets/sprites/herb_golden_apple.webp',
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
    iconImg: '/assets/sprites/herb_frostberry.webp',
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
    iconImg: '/assets/sprites/herb_chestnut.webp',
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
    iconImg: '/assets/sprites/herb_pomegranate.webp',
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
    iconImg: '/assets/sprites/reagent_moondust.webp',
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
    iconImg: '/assets/sprites/reagent_sun_pollen.webp',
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
    iconImg: '/assets/sprites/reagent_herb_powder.webp',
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
    iconImg: '/assets/sprites/reagent_star_ash.webp',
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
    iconImg: '/assets/sprites/reagent_ice_crystal.webp',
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
    iconImg: '/assets/sprites/reagent_cinnamon_bark.webp',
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
    iconImg: '/assets/sprites/reagent_pearl_shell.webp',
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
    iconImg: '/assets/sprites/reagent_sweet_root.webp',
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
    iconImg: '/assets/sprites/reagent_cedar_chips.webp',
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
    iconImg: '/assets/sprites/reagent_dried_petals.webp',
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
    iconImg: '/assets/sprites/reagent_golden_salt.webp',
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
    iconImg: '/assets/sprites/reagent_amber_resin.webp',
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
    iconImg: '/assets/sprites/reagent_cardamom_seed.webp',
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
    iconImg: '/assets/sprites/reagent_ember_coal.webp',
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
    iconImg: '/assets/sprites/reagent_silver_scale.webp',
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
    iconImg: '/assets/sprites/reagent_white_ash.webp',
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
    iconImg: '/assets/sprites/reagent_ruby_dust.webp',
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
    iconImg: '/assets/sprites/herb_lavender.webp',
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
    iconImg: '/assets/sprites/reagent_emerald_shard.webp',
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
    iconImg: '/assets/sprites/reagent_obsidian_dust.webp',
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
    iconImg: '/assets/sprites/herb_honeycomb.webp',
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
    iconImg: '/assets/sprites/reagent_sky_feather.webp',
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
    iconImg: '/assets/sprites/herb_star_anise.webp',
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
    iconImg: '/assets/sprites/herb_ghost_shroom.webp',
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
    iconImg: '/assets/sprites/reagent_copper_curls.webp',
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
    iconImg: '/assets/sprites/herb_night_berry.webp',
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
    iconImg: '/assets/sprites/reagent_moon_eggshell.webp',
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
    iconImg: '/assets/sprites/reagent_sea_salt.webp',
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
    iconImg: '/assets/sprites/herb_sage_root.webp',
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
    iconImg: '/assets/sprites/herb_crimson_rose.webp',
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
    iconImg: '/assets/sprites/reagent_citrine_chunk.webp',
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
    iconImg: '/assets/sprites/reagent_rose_salt.webp',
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
    iconImg: '/assets/sprites/curio_ladybug_shell.webp',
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
    iconImg: '/assets/sprites/curio_glow_grub.webp',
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
    iconImg: '/assets/sprites/curio_morpho_wing.webp',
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
    iconImg: '/assets/sprites/curio_shadow_leg.webp',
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
    iconImg: '/assets/sprites/curio_fossil_amber.webp',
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
    iconImg: '/assets/sprites/curio_amber_fern.webp',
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
    iconImg: '/assets/sprites/curio_stag_horn.webp',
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
    iconImg: '/assets/sprites/curio_silk_larva.webp',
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
    iconImg: '/assets/sprites/curio_jade_carapace.webp',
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
    iconImg: '/assets/sprites/curio_amethyst_stinger.webp',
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
    iconImg: '/assets/sprites/curio_dew_wing.webp',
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
    iconImg: '/assets/sprites/curio_prism_flakes.webp',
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
    iconImg: '/assets/sprites/curio_mantis_claw.webp',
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
    iconImg: '/assets/sprites/curio_bronze_cicada.webp',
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
    iconImg: '/assets/sprites/curio_frost_fang.webp',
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
    iconImg: '/assets/sprites/curio_rhino_shell.webp',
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
    iconImg: '/assets/sprites/arcane_astral_root.webp',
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
    iconImg: '/assets/sprites/arcane_frost_fern.webp',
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
    iconImg: '/assets/sprites/arcane_crimson_kelp.webp',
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
    iconImg: '/assets/sprites/arcane_serpent_vine.webp',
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
    iconImg: '/assets/sprites/arcane_nebula_powder.webp',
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
    iconImg: '/assets/sprites/arcane_cinder_ash.webp',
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
    iconImg: '/assets/sprites/arcane_prism_soot.webp',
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
    iconImg: '/assets/sprites/arcane_glow_spores.webp',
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
    iconImg: '/assets/sprites/arcane_midnight_petal.webp',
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
    iconImg: '/assets/sprites/arcane_glacial_lotus.webp',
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
    iconImg: '/assets/sprites/arcane_fairy_orchid.webp',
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
    iconImg: '/assets/sprites/arcane_moon_succulent.webp',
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
    iconImg: '/assets/sprites/arcane_emerald_scarab.webp',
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
    iconImg: '/assets/sprites/arcane_prism_wing.webp',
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
    iconImg: '/assets/sprites/arcane_copper_beetle.webp',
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
    iconImg: '/assets/sprites/arcane_golden_cocoon.webp',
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
    iconImg: '/assets/sprites/curio_cicada_green_wing.webp',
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
    iconImg: '/assets/sprites/curio_magenta_grub.webp',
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
    iconImg: '/assets/sprites/curio_copper_carapace.webp',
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
    iconImg: '/assets/sprites/curio_sun_tendril.webp',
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
    iconImg: '/assets/sprites/curio_ember_caterpillar.webp',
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
    iconImg: '/assets/sprites/curio_shadow_whisker.webp',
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
    iconImg: '/assets/sprites/curio_frost_leg.webp',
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
    iconImg: '/assets/sprites/curio_ruby_isopod.webp',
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
    iconImg: '/assets/sprites/curio_hollow_comb.webp',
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
    iconImg: '/assets/sprites/curio_azure_weevil.webp',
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
    iconImg: '/assets/sprites/curio_silver_plume.webp',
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
    iconImg: '/assets/sprites/curio_iron_pincer.webp',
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
    iconImg: '/assets/sprites/curio_emerald_droplet.webp',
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
    iconImg: '/assets/sprites/curio_fuzzy_pod.webp',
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
    iconImg: '/assets/sprites/curio_amber_nymph.webp',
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
    iconImg: '/assets/sprites/curio_violet_stardust.webp',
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
    iconImg: '/assets/sprites/herb_lantern_berry.webp',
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
    iconImg: '/assets/sprites/herb_maple_wing.webp',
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
    iconImg: '/assets/sprites/herb_crimson_thistle.webp',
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
    iconImg: '/assets/sprites/herb_speckled_bean.webp',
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
    iconImg: '/assets/sprites/herb_cinnamon_quill.webp',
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
    iconImg: '/assets/sprites/herb_thorn_crown.webp',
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
    iconImg: '/assets/sprites/herb_moon_garlic.webp',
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
    iconImg: '/assets/sprites/herb_honey_cane.webp',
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
    iconImg: '/assets/sprites/herb_coral_moss.webp',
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
    iconImg: '/assets/sprites/herb_dried_sage.webp',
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
    iconImg: '/assets/sprites/herb_teal_seaweed.webp',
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
    iconImg: '/assets/sprites/herb_shadow_ivy.webp',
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
    iconImg: '/assets/sprites/reagent_opal_quartz.webp',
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
    iconImg: '/assets/sprites/herb_chamomile.webp',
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
    iconImg: '/assets/sprites/herb_marigold.webp',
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
    iconImg: '/assets/sprites/herb_lotus_pod.webp',
    color: '#6366f1',
    accentColor: '#e0e7ff',
    zone: 'Đầm sen cạnh Suối Ngọc',
    description: 'Đài sen tím xám chứa những hạt sen già đượm hương thanh tịnh sâu lắng.',
  },
  sheep_wool: {
    id: 'sheep_wool',
    name: 'Búi Lông Cừu',
    subtitle: 'Ấm áp & mềm mịn',
    category: 'curio',
    iconImg: '/assets/sprites/mat_sheep_wool.webp',
    color: '#e5dec9',
    accentColor: '#faf6ec',
    zone: 'Sạp Thôn Nữ Mộc Lan',
    description: 'Lông cừu đồng cỏ mới xén mềm như mây, giúp giữ nhiệt cho các bài cao xoa ấm cốt.',
  },
  bird_feather: {
    id: 'bird_feather',
    name: 'Lông Chim Rừng',
    subtitle: 'Nhẹ bẫng & thuận gió',
    category: 'curio',
    iconImg: '/assets/sprites/mat_bird_feather.webp',
    color: '#a16207',
    accentColor: '#fde68a',
    zone: 'Tiệm Thợ Săn Kael (mua chim)',
    description: 'Lông cánh chim rừng săn được từ Tiệm Thợ Săn Kael, là vị chính cho thuốc khinh công.',
  },
  speckled_egg: {
    id: 'speckled_egg',
    name: 'Trứng Chim Đốm',
    subtitle: 'Bồi bổ & kết dính',
    category: 'curio',
    iconImg: '/assets/sprites/mat_speckled_egg.webp',
    color: '#93c5fd',
    accentColor: '#fef3c7',
    zone: 'Tiệm Thợ Săn Kael / Thôn Nữ Mộc Lan',
    description: 'Trứng chim rừng vỏ đốm xanh kem, lòng trắng dùng làm chất kết tinh dược liệu cực chuẩn.',
  },
  conch_shell: {
    id: 'conch_shell',
    name: 'Vỏ Ốc Suối',
    subtitle: 'Âm vang thủy khí',
    category: 'curio',
    iconImg: '/assets/sprites/mat_conch_shell.webp',
    color: '#d6a28c',
    accentColor: '#fde8df',
    zone: 'Bờ đá Suối Ngọc',
    description: 'Vỏ ốc xoắn hồng nhạt nằm lẫn trong cát Suối Ngọc, nghiền mịn giúp thanh lọc dược dịch.',
  },
  iron_ore: {
    id: 'iron_ore',
    name: 'Quặng Sắt Thô',
    subtitle: 'Cứng cỏi & hộ thân',
    category: 'reagent',
    iconImg: '/assets/sprites/mat_iron_ore.webp',
    color: '#57534e',
    accentColor: '#d97706',
    zone: 'Kho Đội Trưởng Garen / Vách đá Rừng',
    description: 'Khối quặng sắt lẫn gỉ đỏ nặng tay, dùng để tăng cường độ bền bỉ cho thuốc hộ thể.',
  },
  sulfur_chunk: {
    id: 'sulfur_chunk',
    name: 'Đá Lưu Huỳnh',
    subtitle: 'Xúc tác hỏa thuật',
    category: 'reagent',
    iconImg: '/assets/sprites/mat_sulfur_chunk.webp',
    color: '#eab308',
    accentColor: '#fef08a',
    zone: 'Gánh Lão Dược Sư Thảo Nguyên',
    description: 'Tinh thể lưu huỳnh vàng rực mang hơi nóng địa nhiệt, chất xúc tác đắt giá của giả kim thuật.',
  },
  black_coal: {
    id: 'black_coal',
    name: 'Than Đá Đen',
    subtitle: 'Hấp phụ & lọc độc',
    category: 'reagent',
    iconImg: '/assets/sprites/mat_black_coal.webp',
    color: '#27272a',
    accentColor: '#71717a',
    zone: 'Kho Đội Trưởng Garen / Rừng Sương',
    description: 'Cục than đen nhánh giữ lửa lâu và hấp phụ tạp chất hiệu quả khi nấu thuốc giải độc.',
  },
  raw_quartz: {
    id: 'raw_quartz',
    name: 'Thạch Anh Trắng',
    subtitle: 'Trong suốt & dẫn ma lực',
    category: 'reagent',
    iconImg: '/assets/sprites/mat_raw_quartz.webp',
    color: '#e2e8f0',
    accentColor: '#ffffff',
    zone: 'Ghềnh đá Suối Ngọc',
    description: 'Khối thạch anh thô ánh hồng nhạt giúp cân bằng và dẫn truyền dòng chảy ma lực.',
  },
  pine_cone: {
    id: 'pine_cone',
    name: 'Quả Thông Khô',
    subtitle: 'Hương nhựa rừng dễ hái',
    category: 'herb',
    iconImg: '/assets/sprites/mat_pine_cone.webp',
    color: '#92400e',
    accentColor: '#65a30d',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Quả thông rụng đầy dưới tán thông cổ thụ, nhựa thơm ấm rất dễ thu thập quanh năm.',
  },
  forest_acorn: {
    id: 'forest_acorn',
    name: 'Hạt Dẻ Sồi Rừng',
    subtitle: 'Bền sức & phổ biến',
    category: 'herb',
    iconImg: '/assets/sprites/mat_forest_acorn.webp',
    color: '#b45309',
    accentColor: '#f59e0b',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Những hạt sồi nâu bóng rụng dưới gốc cây lớn, dễ nhặt và bổ sung thể lực rất tốt.',
  },
  tangled_root: {
    id: 'tangled_root',
    name: 'Rễ Cây Cổ Thụ',
    subtitle: 'Bền bỉ & địa khí',
    category: 'herb',
    iconImg: '/assets/sprites/mat_tangled_root.webp',
    color: '#78350f',
    accentColor: '#d97706',
    zone: 'Rừng Sương Mù',
    description: 'Chùm rễ đan xoắn hấp thụ tinh khí lòng đất suốt nhiều mùa mưa nắng.',
  },
  wild_walnut: {
    id: 'wild_walnut',
    name: 'Quả Óc Chó Rừng',
    subtitle: 'Minh mẫn & dễ hái',
    category: 'herb',
    iconImg: '/assets/sprites/mat_wild_walnut.webp',
    color: '#854d0e',
    accentColor: '#d6a25e',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Quả óc chó vỏ cứng rụng dọc lối mòn bìa rừng, nhân béo bùi giúp sáng suốt đầu óc.',
  },
  silk_cocoon: {
    id: 'silk_cocoon',
    name: 'Kén Tằm Rừng',
    subtitle: 'Tơ mềm & hộ mệnh',
    category: 'curio',
    iconImg: '/assets/sprites/mat_silk_cocoon.webp',
    color: '#d4c39a',
    accentColor: '#fef9c3',
    zone: 'Tiệm Thợ Săn Kael',
    description: 'Tổ kén tơ vàng bám trên cành cây cao trong rừng sâu, chỉ thợ săn lành nghề mới trèo lấy được.',
  },
  almond_nut: {
    id: 'almond_nut',
    name: 'Hạt Hạnh Nhân',
    subtitle: 'Dịu ngọt & dưỡng tâm',
    category: 'herb',
    iconImg: '/assets/sprites/seed_almond.webp',
    color: '#c2783e',
    accentColor: '#f5d0a9',
    zone: 'Sạp Thôn Nữ Mộc Lan',
    description: 'Hạt hạnh nhân phơi khô giòn thơm từ vườn đồi, giúp điều hòa vị đắng của thuốc cổ.',
  },
  hazelnut_seed: {
    id: 'hazelnut_seed',
    name: 'Hạt Phỉ Rừng',
    subtitle: 'Thơm bùi & dễ hái',
    category: 'herb',
    iconImg: '/assets/sprites/seed_hazelnut.webp',
    color: '#9a5828',
    accentColor: '#a3be68',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Hạt phỉ mọc thành chùm bên bìa rừng nắng ấm, sóc rừng và người hái thuốc đều yêu thích.',
  },
  roasted_coffee: {
    id: 'roasted_coffee',
    name: 'Hạt Cà Phê Rang',
    subtitle: 'Tỉnh táo tức thì',
    category: 'reagent',
    iconImg: '/assets/sprites/seed_coffee_bean.webp',
    color: '#5c3317',
    accentColor: '#a66b38',
    zone: 'Sạp Bác Nông Dân Lục Điền',
    description: 'Hạt cà phê rang thủ công thơm nức, vài hạt thả vào vạc giúp xua tan cơn buồn ngủ.',
  },
  pistachio_nut: {
    id: 'pistachio_nut',
    name: 'Hạt Dẻ Cười',
    subtitle: 'Sinh khí tươi vui',
    category: 'herb',
    iconImg: '/assets/sprites/seed_pistachio.webp',
    color: '#84cc16',
    accentColor: '#e7dcc5',
    zone: 'Sạp Bác Nông Dân Lục Điền',
    description: 'Hạt dẻ hé vỏ lộ nhân xanh ngọc, mang lại vị ngọt thanh cho các loại trà bồi bổ.',
  },
  sesame_mix: {
    id: 'sesame_mix',
    name: 'Mè Đen Trắng',
    subtitle: 'Cân bằng âm dương',
    category: 'reagent',
    iconImg: '/assets/sprites/seed_sesame.webp',
    color: '#44403c',
    accentColor: '#e7e5e4',
    zone: 'Sạp Bác Nông Dân Lục Điền',
    description: 'Hỗn hợp hạt mè đen và mè trắng phơi nắng, dùng để cân bằng dược tính nóng lạnh.',
  },
  dried_cinnamon: {
    id: 'dried_cinnamon',
    name: 'Quế Khô Nghiền',
    subtitle: 'Ấm phổi & thơm nồng',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_cinnamon.webp',
    color: '#b45309',
    accentColor: '#f59e0b',
    zone: 'Sạp Bác Nông Dân Lục Điền',
    description: 'Thanh quế phơi giòn cùng bột quế mịn tỏa hương cay ấm nồng nàn khắp gian tiệm.',
  },
  vanilla_pod: {
    id: 'vanilla_pod',
    name: 'Quả Vani Đen',
    subtitle: 'Hương thơm quý phái',
    category: 'arcane',
    iconImg: '/assets/sprites/spice_vanilla.webp',
    color: '#3f2a1d',
    accentColor: '#a87d56',
    zone: 'Gánh Lão Dược Sư Thảo Nguyên',
    description: 'Quả vani ủ sương đen bóng tỏa hương ngọt dịu, giúp nâng hạng các lọ thuốc quý.',
  },
  dried_orange: {
    id: 'dried_orange',
    name: 'Cam Khô Thái Lát',
    subtitle: 'Thanh hương giải cảm',
    category: 'herb',
    iconImg: '/assets/sprites/spice_orange_slice.webp',
    color: '#ea580c',
    accentColor: '#fdba74',
    zone: 'Sạp Thôn Nữ Mộc Lan',
    description: 'Lát cam vàng sấy khô giữ nguyên tinh dầu vỏ cam, đem lại sự khoan khoái dễ chịu.',
  },
  dried_ginger: {
    id: 'dried_ginger',
    name: 'Gừng Khô Thái Lát',
    subtitle: 'Trừ hàn tức thì',
    category: 'herb',
    iconImg: '/assets/sprites/spice_ginger.webp',
    color: '#ca8a04',
    accentColor: '#fef08a',
    zone: 'Sạp Bác Nông Dân Lục Điền',
    description: 'Gừng già thái lát phơi nắng cùng bột gừng mịn, vị thuốc không thể thiếu khi trời trở gió.',
  },
  black_pepper: {
    id: 'black_pepper',
    name: 'Tiêu Hạt Rừng',
    subtitle: 'Kích hoạt dược lực',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_peppercorn.webp',
    color: '#292524',
    accentColor: '#dc2626',
    zone: 'Sạp Bác Nông Dân Lục Điền',
    description: 'Hạt tiêu đen và tiêu đỏ phơi khô xay dập, tăng tốc độ phát huy tác dụng của mọi lọ thuốc.',
  },
  amethyst_geode: {
    id: 'amethyst_geode',
    name: 'Hốc Thạch Anh Tím',
    subtitle: 'Tụ linh ma thuật',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_amethyst_geode.webp',
    color: '#9333ea',
    accentColor: '#e9d5ff',
    zone: 'Suối Ngọc (Hiếm) / Lão Dược Sư',
    description: 'Khối đá mở ra hốc tinh thể tím lấp lánh, chứa đựng nguồn ma lực cổ xưa cô đặc.',
  },
  pyrite_cluster: {
    id: 'pyrite_cluster',
    name: 'Khối Pyrite Vàng',
    subtitle: 'Ánh kim rực lửa',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_pyrite_cluster.webp',
    color: '#b48a2c',
    accentColor: '#fef08a',
    zone: 'Kho Đội Trưởng Garen',
    description: 'Những khối lập phương vàng óng ánh kim loại, mang năng lượng bảo hộ cực mạnh.',
  },
  red_coral: {
    id: 'red_coral',
    name: 'San Hô Đỏ Cổ',
    subtitle: 'Huyết mạch thủy tinh',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_red_coral.webp',
    color: '#dc2626',
    accentColor: '#fca5a5',
    zone: 'Suối Ngọc (Hiếm)',
    description: 'Nhánh san hô đỏ thắm kết tinh từ mạch nước ngầm cổ đại chảy qua Suối Ngọc.',
  },
  moon_diamond: {
    id: 'moon_diamond',
    name: 'Tinh Thể Nguyệt Quang',
    subtitle: 'Cực phẩm ánh trăng',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_moon_diamond.webp',
    color: '#6366f1',
    accentColor: '#e0e7ff',
    zone: 'Gánh Lão Dược Sư Thảo Nguyên',
    description: 'Tinh thể bát diện trong vắt phản chiếu ánh trăng lam, nguyên liệu thượng hạng hiếm có.',
  },
  ammonite_fossil: {
    id: 'ammonite_fossil',
    name: 'Hóa Thạch Ốc Vàng',
    subtitle: 'Dấu ấn thời gian',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_ammonite.webp',
    color: '#d97706',
    accentColor: '#fde68a',
    zone: 'Suối Ngọc (Hiếm)',
    description: 'Vỏ ốc cổ hóa thạch ánh hổ phách vàng rực, lưu giữ linh khí của khu rừng từ ngàn năm trước.',
  },
  sakura_blossom: {
    id: 'sakura_blossom',
    name: 'Hoa Anh Đào Rừng',
    subtitle: 'Cánh xuân thanh tao',
    category: 'herb',
    iconImg: '/assets/sprites/flower_sakura_blossom.webp',
    color: '#f472b6',
    accentColor: '#fbcfe8',
    zone: 'Rừng Sương Mù / Sạp Hoa Dạ Hương',
    description: 'Những cánh anh đào hồng phớt thơm dịu, giúp làm mềm hương thuốc và an thần rất tốt.',
  },
  frost_lotus: {
    id: 'frost_lotus',
    name: 'Liên Hoa Băng Tuyết',
    subtitle: 'Đóa sen sương giá',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_frost_lotus.webp',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Suối Ngọc (Hiếm) / Nữ Kiếm Sĩ Tuyết Lan',
    description: 'Đóa sen kết tinh từ sương băng thanh khiết, giúp hạ sốt cao và giải độc hỏa tính.',
  },
  pink_peony: {
    id: 'pink_peony',
    name: 'Hoa Mẫu Đơn Hồng',
    subtitle: 'Phú quý dưỡng nhan',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_peony.webp',
    color: '#fb7185',
    accentColor: '#ffe4e6',
    zone: 'Rừng Sương Mù',
    description: 'Đóa mẫu đơn nhiều lớp cánh mềm mịn, thường dùng trong các loại cao dưỡng da và hoạt huyết.',
  },
  red_hibiscus: {
    id: 'red_hibiscus',
    name: 'Hoa Dâm Bụt Đỏ',
    subtitle: 'Vị chua thanh mát',
    category: 'herb',
    iconImg: '/assets/sprites/flower_red_hibiscus.webp',
    color: '#dc2626',
    accentColor: '#fecaca',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Cánh hoa đỏ thắm giàu sinh khí, hãm trà giải nhiệt và phục hồi thể lực nhanh.',
  },
  tiger_lily: {
    id: 'tiger_lily',
    name: 'Hoa Bách Hợp Đốm',
    subtitle: 'Hương rừng nồng nàn',
    category: 'herb',
    iconImg: '/assets/sprites/flower_tiger_lily.webp',
    color: '#e11d48',
    accentColor: '#fde68a',
    zone: 'Rừng Sương Mù',
    description: 'Loài bách hợp cánh kem điểm chấm đỏ tía, hỗ trợ sáng mắt và giảm ho khan.',
  },
  flame_petals: {
    id: 'flame_petals',
    name: 'Cánh Hoa Hỏa Diệm',
    subtitle: 'Ngọn lửa thảo mộc',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_flame_petals.webp',
    color: '#ea580c',
    accentColor: '#fde047',
    zone: 'Nữ Kiếm Sĩ Tuyết Lan',
    description: 'Những cánh hoa đỏ rực phát ra hơi ấm như đốm lửa nhỏ, tăng mạnh uy lực thuốc hỏa hệ.',
  },
  white_jasmine: {
    id: 'white_jasmine',
    name: 'Hoa Nhài Trắng',
    subtitle: 'Hương đêm dịu nhẹ',
    category: 'herb',
    iconImg: '/assets/sprites/flower_white_jasmine.webp',
    color: '#f5f5f4',
    accentColor: '#fef9c3',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Hoa nhài trắng tinh khôi tỏa hương thanh mát, rất hợp pha trà an giấc.',
  },
  black_peony: {
    id: 'black_peony',
    name: 'Hắc Mẫu Đơn',
    subtitle: 'Đóa hoa bóng đêm',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_black_peony.webp',
    color: '#3b0764',
    accentColor: '#d8b4fe',
    zone: 'Sạp Hoa Dạ Hương',
    description: 'Loài mẫu đơn cánh tím đen hiếm thấy chỉ nở dưới trăng non, giúp khuếch đại ma lực.',
  },
  red_camellia: {
    id: 'red_camellia',
    name: 'Hoa Sơn Trà Đỏ',
    subtitle: 'Tinh túy mùa đông',
    category: 'herb',
    iconImg: '/assets/sprites/flower_red_camellia.webp',
    color: '#be123c',
    accentColor: '#fda4af',
    zone: 'Rừng Sương Mù',
    description: 'Bông sơn trà đỏ mọng bền bỉ trong sương lạnh, giúp bổ huyết và tăng sức bền.',
  },
  spider_lily: {
    id: 'spider_lily',
    name: 'Hoa Bỉ Ngạn Đỏ',
    subtitle: 'Đóa hoa ranh giới',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_spider_lily.webp',
    color: '#b91c1c',
    accentColor: '#fca5a5',
    zone: 'Sạp Hoa Dạ Hương',
    description: 'Cánh hoa mảnh cong rực đỏ đầy bí ẩn, dùng trong các bài thuốc thanh tẩy và tĩnh tâm sâu.',
  },
  white_magnolia: {
    id: 'white_magnolia',
    name: 'Hoa Mộc Lan Trắng',
    subtitle: 'Hương ngọc thanh cao',
    category: 'herb',
    iconImg: '/assets/sprites/flower_white_magnolia.webp',
    color: '#e7e5e4',
    accentColor: '#f5d0fe',
    zone: 'Rừng Sương Mù',
    description: 'Đóa mộc lan trắng ngà dày cánh, giúp thông mũi, dịu đầu óc và thư thái tinh thần.',
  },
  honeysuckle: {
    id: 'honeysuckle',
    name: 'Hoa Kim Ngân',
    subtitle: 'Thảo dược thanh nhiệt',
    category: 'herb',
    iconImg: '/assets/sprites/flower_honeysuckle.webp',
    color: '#eab308',
    accentColor: '#fef08a',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Bó hoa kim ngân vàng nhạt vị ngọt thanh, là vị thuốc giải độc và tiêu viêm quen thuộc.',
  },
  forget_me_not: {
    id: 'forget_me_not',
    name: 'Hoa Lưu Ly Xanh',
    subtitle: 'Sắc xanh ký ức',
    category: 'herb',
    iconImg: '/assets/sprites/flower_forget_me_not.webp',
    color: '#3b82f6',
    accentColor: '#bfdbfe',
    zone: 'Suối Ngọc (Dễ hái)',
    description: 'Những bông hoa xanh biếc nhỏ xinh mọc ven suối, giúp minh mẫn và tăng trí nhớ.',
  },
  saffron_crocus: {
    id: 'saffron_crocus',
    name: 'Nhụy Hoa Nghệ Tây',
    subtitle: 'Vàng đỏ quý hiếm',
    category: 'reagent',
    iconImg: '/assets/sprites/flower_saffron_crocus.webp',
    color: '#7e22ce',
    accentColor: '#ef4444',
    zone: 'Sạp Hoa Dạ Hương / Thợ May Linh Lan',
    description: 'Sợi nhụy đỏ thắm hái tỉ mỉ từ hoa nghệ tây tím, mang lại giá trị cực cao cho thuốc hoàng gia.',
  },
  jade_lotus: {
    id: 'jade_lotus',
    name: 'Liên Hoa Phỉ Thúy',
    subtitle: 'Ngọc bích mặt hồ',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_jade_lotus.webp',
    color: '#10b981',
    accentColor: '#a7f3d0',
    zone: 'Suối Ngọc (Hiếm) / Sạp Hoa Dạ Hương',
    description: 'Đóa liên hoa xanh ngọc trong suốt như pha lê, chứa sinh lực chữa lành cực kỳ dồi dào.',
  },
  wisteria_branch: {
    id: 'wisteria_branch',
    name: 'Cành Hoa Tử Đằng',
    subtitle: 'Chùm tím dịu dàng',
    category: 'herb',
    iconImg: '/assets/sprites/flower_wisteria_branch.webp',
    color: '#8b5cf6',
    accentColor: '#ddd6fe',
    zone: 'Rừng Sương Mù',
    description: 'Chùm hoa tử đằng tím buông rủ tỏa hương ngọt ngào, giúp xua tan ác mộng.',
  },
  wild_rosebuds: {
    id: 'wild_rosebuds',
    name: 'Nụ Tầm Xuân Hồng',
    subtitle: 'Nụ hoa sương sớm',
    category: 'herb',
    iconImg: '/assets/sprites/flower_wild_rosebuds.webp',
    color: '#ec4899',
    accentColor: '#fbcfe8',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Những nụ tầm xuân hồng phớt e ấp trên cành gai, giữ trọn tinh dầu thơm nguyên chất.',
  },
  dandelion_pile: {
    id: 'dandelion_pile',
    name: 'Hoa Bồ Công Anh',
    subtitle: 'Nắng vàng đồng cỏ',
    category: 'herb',
    iconImg: '/assets/sprites/flower_dandelion_pile.webp',
    color: '#facc15',
    accentColor: '#fef9c3',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Hoa bồ công anh vàng rực dễ bắt gặp dọc lối mòn, giúp mát gan và giải độc nhẹ.',
  },
  thorny_vine: {
    id: 'thorny_vine',
    name: 'Dây Gai Rừng Sâu',
    subtitle: 'Dây leo phòng hộ',
    category: 'herb',
    iconImg: '/assets/sprites/plant_thorny_vine.webp',
    color: '#4d7c0f',
    accentColor: '#bef264',
    zone: 'Cung Thủ Phong Vũ / Rừng Sương',
    description: 'Cuộn dây leo đầy gai cứng cáp do thợ rừng cắt tỉa, dùng luyện thuốc tăng sức đề kháng.',
  },
  glow_vine: {
    id: 'glow_vine',
    name: 'Dây Leo Lam Quang',
    subtitle: 'Nhánh sáng ma lực',
    category: 'arcane',
    iconImg: '/assets/sprites/plant_glow_vine.webp',
    color: '#06b6d4',
    accentColor: '#a5f3fc',
    zone: 'Cung Thủ Phong Vũ / Rừng Sương (Hiếm)',
    description: 'Nhánh dây leo phát sáng màu xanh ngọc bích trong đêm, dẫn truyền ma lực cực nhanh.',
  },
  gnarled_root: {
    id: 'gnarled_root',
    name: 'Rễ Cổ Thụ Xoắn',
    subtitle: 'Cội nguồn bền bỉ',
    category: 'herb',
    iconImg: '/assets/sprites/root_gnarled_tree.webp',
    color: '#78350f',
    accentColor: '#d97706',
    zone: 'Thợ Mộc Bá Tùng / Rừng Sương',
    description: 'Chùm rễ cổ thụ bám đất hàng trăm năm, giàu dưỡng chất giúp bồi bổ gân cốt.',
  },
  wild_blueberry: {
    id: 'wild_blueberry',
    name: 'Chùm Việt Quất Rừng',
    subtitle: 'Quả mọng sáng mắt',
    category: 'herb',
    iconImg: '/assets/sprites/fruit_wild_blueberry.webp',
    color: '#3730a3',
    accentColor: '#a5b4fc',
    zone: 'Rừng Sương Mù (Dễ hái)',
    description: 'Chùm việt quất rừng tím đậm mọng nước, rất tốt cho thị lực ban đêm.',
  },
  dried_gourd: {
    id: 'dried_gourd',
    name: 'Quả Hồ Lô Khô',
    subtitle: 'Vỏ khô chứa linh khí',
    category: 'herb',
    iconImg: '/assets/sprites/fruit_dried_gourd.webp',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Bác Nông Dân Hữu Điền',
    description: 'Quả hồ lô phơi nắng vàng ươm từ nông trại làng, nghiền bột giúp giữ ổn định thuốc lâu dài.',
  },
  green_peapod: {
    id: 'green_peapod',
    name: 'Quả Đậu Rừng Xanh',
    subtitle: 'Hạt đậu non giàu đạm',
    category: 'herb',
    iconImg: '/assets/sprites/seed_green_peapod.webp',
    color: '#65a30d',
    accentColor: '#d9f99d',
    zone: 'Bác Nông Dân Hữu Điền / Rừng Sương',
    description: 'Những trái đậu rừng xanh mướt hạt chắc nịch, giúp phục hồi thể lực và chống đói khi đi xa.',
  },
  golden_grapes: {
    id: 'golden_grapes',
    name: 'Chùm Nho Ánh Dương',
    subtitle: 'Ngọc ngọt nắng sớm',
    category: 'herb',
    iconImg: '/assets/sprites/fruit_golden_grapes.webp',
    color: '#f59e0b',
    accentColor: '#fef08a',
    zone: 'Bác Nông Dân Hữu Điền',
    description: 'Chùm nho chín vàng trong suốt lấp lánh như mật ong, tạo vị ngọt tự nhiên cho thuốc quý.',
  },
  herbal_sap: {
    id: 'herbal_sap',
    name: 'Lọ Nhựa Thảo Mộc',
    subtitle: 'Tinh nhựa cây rừng',
    category: 'reagent',
    iconImg: '/assets/sprites/essence_herbal_sap.webp',
    color: '#16a34a',
    accentColor: '#bbf7d0',
    zone: 'Thợ Mộc Bá Tùng',
    description: 'Nhựa cây xanh mát được bác thợ mộc hứng từ thân cây cổ thụ, làm dung môi kết dính hoàn hảo.',
  },
  oak_bark: {
    id: 'oak_bark',
    name: 'Vỏ Cây Sồi Khô',
    subtitle: 'Vỏ gỗ kiên cố',
    category: 'reagent',
    iconImg: '/assets/sprites/bark_rolled_oak.webp',
    color: '#92400e',
    accentColor: '#fed7aa',
    zone: 'Thợ Mộc Bá Tùng / Rừng Sương',
    description: 'Mảnh vỏ cây sồi phơi khô thơm mùi gỗ rừng, dùng chế thuốc bảo vệ và cầm máu.',
  },
  silver_starvine: {
    id: 'silver_starvine',
    name: 'Dây Leo Ngân Tinh',
    subtitle: 'Nhánh bạc ánh sao',
    category: 'arcane',
    iconImg: '/assets/sprites/plant_silver_starvine.webp',
    color: '#818cf8',
    accentColor: '#e0e7ff',
    zone: 'Đỉnh Tuyết / Nữ Kiếm Sĩ Tuyết Lan',
    description: 'Loài dây leo lá bạc lấp lánh bụi sao mang về từ đỉnh núi xa, cực quý trong các đại dược.',
  },
  yellow_primrose: {
    id: 'yellow_primrose',
    name: 'Hoa Anh Thảo Vàng',
    subtitle: 'Dịu êm & thanh tâm',
    category: 'herb',
    iconImg: '/assets/sprites/flower_yellow_primrose.webp',
    color: '#facc15',
    accentColor: '#fef9c3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Đóa anh thảo năm cánh vàng nhạt phơi trên mảnh vải thô, làm dịu cơn đau đầu và mệt mỏi.',
  },
  purple_lilac: {
    id: 'purple_lilac',
    name: 'Hoa Tử Đinh Hương',
    subtitle: 'Hương tím an giấc',
    category: 'herb',
    iconImg: '/assets/sprites/flower_purple_lilac.webp',
    color: '#a855f7',
    accentColor: '#f3e8ff',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Chùm hoa tử đinh hương tím mộng mơ tỏa mùi thơm dịu giúp ngủ ngon và giảm lo âu.',
  },
  white_nerine: {
    id: 'white_nerine',
    name: 'Hoa Bạch Thần Lan',
    subtitle: 'Thuần khiết & thanh lọc',
    category: 'herb',
    iconImg: '/assets/sprites/flower_white_nerine.webp',
    color: '#f5f5f4',
    accentColor: '#ffffff',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoa trắng muốt uốn cong thanh mảnh, chuyên dùng thanh lọc tạp chất trong thuốc quý.',
  },
  orange_peony: {
    id: 'orange_peony',
    name: 'Hoa Mẫu Đơn Cam',
    subtitle: 'Rực rỡ & ấm khí huyết',
    category: 'herb',
    iconImg: '/assets/sprites/flower_orange_peony.webp',
    color: '#fb923c',
    accentColor: '#ffedd5',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Bông mẫu đơn cam san hô nở bung cánh dày, mang lại sinh khí dồi dào và sắc mặt hồng hào.',
  },
  pink_heather: {
    id: 'pink_heather',
    name: 'Hoa Thạch Nam Hồng',
    subtitle: 'Bền bỉ gió sương',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_heather.webp',
    color: '#f472b6',
    accentColor: '#fce7f3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Từng bông thạch nam hồng nhỏ li ti mọc trên triền đồi gió, giúp tăng sức đề kháng tự nhiên.',
  },
  yellow_osmanthus: {
    id: 'yellow_osmanthus',
    name: 'Hoa Quế Vàng Thơm',
    subtitle: 'Ngọt ngào & ấm bụng',
    category: 'herb',
    iconImg: '/assets/sprites/flower_yellow_osmanthus.webp',
    color: '#eab308',
    accentColor: '#fef08a',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Chùm hoa quế bốn cánh vàng óng tỏa hương ngọt thanh, rất hợp nấu trà thuốc dưỡng sinh.',
  },
  violet_iris_petals: {
    id: 'violet_iris_petals',
    name: 'Cánh Diên Vĩ Tím',
    subtitle: 'Tĩnh trí & minh mẫn',
    category: 'herb',
    iconImg: '/assets/sprites/flower_violet_iris_petals.webp',
    color: '#7c3aed',
    accentColor: '#ede9fe',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoa diên vĩ tím thẫm mịn như nhung, giúp mở rộng tâm trí và tăng độ tập trung.',
  },
  pink_primrose: {
    id: 'pink_primrose',
    name: 'Hoa Xuân Thảo Hồng',
    subtitle: 'Tươi tắn ban mai',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_primrose.webp',
    color: '#ec4899',
    accentColor: '#fbcfe8',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Khóm xuân thảo cánh hồng nhụy vàng nở rộ đầu xuân, hồi phục tinh thần nhanh chóng.',
  },
  orange_safflower: {
    id: 'orange_safflower',
    name: 'Hoa Hồng Hoa Khô',
    subtitle: 'Hoạt huyết & ấm áp',
    category: 'reagent',
    iconImg: '/assets/sprites/flower_orange_safflower.webp',
    color: '#ea580c',
    accentColor: '#fed7aa',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Những sợi hồng hoa phơi khô sắc cam rực rỡ, chuyên dùng hoạt huyết và pha thuốc trị thương.',
  },
  parchment_lotus: {
    id: 'parchment_lotus',
    name: 'Cánh Sen Hồng Ép',
    subtitle: 'An thần & thanh khiết',
    category: 'herb',
    iconImg: '/assets/sprites/flower_parchment_lotus.webp',
    color: '#e11d48',
    accentColor: '#ffe4e6',
    zone: 'Suối Ngọc / Đồi Hoa',
    description: 'Cánh sen hồng tươi đặt trên giấy da giữ nguyên hương thơm thanh khiết của mặt hồ sớm.',
  },
  ice_orchid: {
    id: 'ice_orchid',
    name: 'Lan Băng Tuyết',
    subtitle: 'Mát lạnh tinh khiết',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_ice_orchid.webp',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Đỉnh Tuyết & Hồ Băng',
    description: 'Cánh lan trắng ánh băng xanh trong suốt đọng sương tuyết, quý hiếm trong thuốc giải nhiệt cao cấp.',
  },
  crimson_dried_petals: {
    id: 'crimson_dried_petals',
    name: 'Cánh Hoa Đỏ Sấy',
    subtitle: 'Cô đặc hồng huyết',
    category: 'reagent',
    iconImg: '/assets/sprites/flower_crimson_dried_petals.webp',
    color: '#991b1b',
    accentColor: '#fecaca',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoa đỏ thẫm sấy chậm trên lửa than gỗ, tăng mạnh dược tính cho các bình hồi sinh lực.',
  },
  pink_carnation: {
    id: 'pink_carnation',
    name: 'Hoa Cẩm Chướng Hồng',
    subtitle: 'Ân cần & dịu lành',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_carnation.webp',
    color: '#f43f5e',
    accentColor: '#ffe4e6',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Đóa cẩm chướng xếp cánh cầu kỳ viền trắng hồng, đem lại cảm giác thư thái ấm áp.',
  },
  ivory_petals: {
    id: 'ivory_petals',
    name: 'Cánh Ngọc Lan Trắng',
    subtitle: 'Hương ngọc thanh tao',
    category: 'herb',
    iconImg: '/assets/sprites/flower_ivory_petals.webp',
    color: '#e7e5e4',
    accentColor: '#fafaf9',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Từng cánh ngọc lan trắng ngà dày dặn ngát hương, giữ mùi thơm bền bỉ cho nước thuốc.',
  },
  butterfly_pea: {
    id: 'butterfly_pea',
    name: 'Hoa Đậu Biếc Khô',
    subtitle: 'Sắc lam ma thuật',
    category: 'herb',
    iconImg: '/assets/sprites/flower_butterfly_pea.webp',
    color: '#3b82f6',
    accentColor: '#dbeafe',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Hoa đậu biếc xanh chàm phơi khô trên vải lanh, đổi màu huyền ảo khi nhỏ vào vạc giả kim.',
  },
  golden_champaca: {
    id: 'golden_champaca',
    name: 'Hoa Hoàng Lan Sấy',
    subtitle: 'Vương giả & hoàng kim',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_golden_champaca.webp',
    color: '#f59e0b',
    accentColor: '#fef3c7',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoàng lan vàng rực phơi nắng nhẹ, là linh hồn nâng tầm thuốc lên bậc Thượng Phẩm.',
  },
  amber_cube: {
    id: 'amber_cube',
    name: 'Hổ Phách Vuông Rừng',
    subtitle: 'Nhựa thông hóa ngọc',
    category: 'reagent',
    iconImg: '/assets/sprites/crys_amber_cube.webp',
    color: '#d97706',
    accentColor: '#fde68a',
    zone: 'Hang Tinh Thể',
    description: 'Khối hổ phách vuông sắc nét ngậm nắng cổ đại, dẫn nhiệt êm và giữ mùi thuốc rất bền.',
  },
  azure_quartz: {
    id: 'azure_quartz',
    name: 'Thạch Anh Thiên Thanh',
    subtitle: 'Thanh lọc khí tức',
    category: 'reagent',
    iconImg: '/assets/sprites/crys_azure_quartz.webp',
    color: '#0284c7',
    accentColor: '#bae6fd',
    zone: 'Hang Tinh Thể',
    description: 'Cụm tinh thể thạch anh xanh da trời trong vắt, giúp làm dịu tâm trí và hạ hỏa.',
  },
  desert_rose: {
    id: 'desert_rose',
    name: 'Tinh Thể Hoa Cát',
    subtitle: 'Khoáng đá kết cánh',
    category: 'reagent',
    iconImg: '/assets/sprites/crys_desert_rose.webp',
    color: '#c28b5e',
    accentColor: '#f5e1c8',
    zone: 'Hang Tinh Thể',
    description: 'Những phiến thạch cao sa mạc kết thành hình đóa hoa hồng độc đáo, ổn định phản ứng giả kim.',
  },
  grape_agate: {
    id: 'grape_agate',
    name: 'Mã Não Chùm Nho',
    subtitle: 'Ma lực kết tụ',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_grape_agate.webp',
    color: '#7c3aed',
    accentColor: '#ddd6fe',
    zone: 'Hang Tinh Thể',
    description: 'Cụm mã não tím biếc hình chùm nho lấp lánh, chứa năng lượng bảo hộ và tĩnh tâm.',
  },
  ice_stalactite: {
    id: 'ice_stalactite',
    name: 'Nhũ Băng Pha Lê',
    subtitle: 'Hàn khí vĩnh cửu',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_ice_stalactite.webp',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Đỉnh Tuyết & Hồ Băng',
    description: 'Mũi nhũ băng kết tinh ngàn năm không tan, là nguyên liệu tối thượng cho thuốc giải nhiệt và bảo quản.',
  },
  jade_step: {
    id: 'jade_step',
    name: 'Ngọc Bích Bậc Thang',
    subtitle: 'Sinh khí địa mạch',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_jade_step.webp',
    color: '#10b981',
    accentColor: '#a7f3d0',
    zone: 'Hang Tinh Thể',
    description: 'Khối ngọc bích xanh thẫm xếp tầng bậc kỳ lạ, khuếch đại dược tính hồi phục của mọi thảo dược.',
  },
  seafoam_burst: {
    id: 'seafoam_burst',
    name: 'Tinh Thể Bọt Biển',
    subtitle: 'Muối ngọc đại dương',
    category: 'reagent',
    iconImg: '/assets/sprites/crys_seafoam_burst.webp',
    color: '#0d9488',
    accentColor: '#99f6e4',
    zone: 'Bến Cảng & Bãi Biển',
    description: 'Cụm tinh thể xanh ngọc bọt biển tỏa hương gió khơi mặn mà, chuyên dùng tẩy uế và thanh lọc.',
  },
  silk_selenite: {
    id: 'silk_selenite',
    name: 'Thạch Cao Ánh Trăng',
    subtitle: 'Tia sáng dịu êm',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_silk_selenite.webp',
    color: '#e2e8f0',
    accentColor: '#f8fafc',
    zone: 'Hang Tinh Thể',
    description: 'Phiến khoáng chất trắng mượt như lụa phản chiếu ánh trăng bạc, cân bằng ma lực hỗn loạn.',
  },
  spiral_amethyst: {
    id: 'spiral_amethyst',
    name: 'Tử Tinh Thạch Xoắn',
    subtitle: 'Xoáy tụ tinh thần',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_spiral_amethyst.webp',
    color: '#9333ea',
    accentColor: '#e9d5ff',
    zone: 'Hang Tinh Thể',
    description: 'Tinh thể thạch anh tím xoắn ốc hiếm gặp, giúp pháp sư hồi mana nhanh gấp bội.',
  },
  twin_crystal: {
    id: 'twin_crystal',
    name: 'Song Tinh Thạch Hồng',
    subtitle: 'Cộng hưởng đôi',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_twin_crystal.webp',
    color: '#ec4899',
    accentColor: '#fbcfe8',
    zone: 'Hang Tinh Thể',
    description: 'Hai mũi tinh thể hồng thạch anh mọc song sinh gắn kết, nhân đôi độ hòa hợp khi pha đa vị.',
  },
  volcanic_ruby: {
    id: 'volcanic_ruby',
    name: 'Hồng Ngọc Dung Nham',
    subtitle: 'Hỏa tâm bất diệt',
    category: 'arcane',
    iconImg: '/assets/sprites/crys_volcanic_ruby.webp',
    color: '#dc2626',
    accentColor: '#fecaca',
    zone: 'Hang Tinh Thể',
    description: 'Viên hồng ngọc đỏ sẫm ấm nóng như than hồng, bùng cháy sinh lực trong các bình thuốc chiến đấu.',
  },
  amber_petals: {
    id: 'amber_petals',
    name: 'Cánh Hoa Hổ Phách',
    subtitle: 'Ấm hương mật nắng',
    category: 'herb',
    iconImg: '/assets/sprites/flower_amber_petals.webp',
    color: '#f59e0b',
    accentColor: '#fde68a',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoa màu hổ phách óng ánh ngọt dịu, rất được ưa chuộng pha trà giữ ấm giọng.',
  },
  bauhinia: {
    id: 'bauhinia',
    name: 'Hoa Ban Tím Sương',
    subtitle: 'Thanh mảnh núi rừng',
    category: 'herb',
    iconImg: '/assets/sprites/flower_bauhinia.webp',
    color: '#c084fc',
    accentColor: '#f3e8ff',
    zone: 'Rừng Sương Mù',
    description: 'Cánh hoa ban hồng tím phớt mọc ven triền rừng sương, giúp dịu cổ họng và nhẹ bước chân.',
  },
  buttercup: {
    id: 'buttercup',
    name: 'Hoa Mao Lương Vàng',
    subtitle: 'Nắng sớm tinh khôi',
    category: 'herb',
    iconImg: '/assets/sprites/flower_buttercup.webp',
    color: '#facc15',
    accentColor: '#fef9c3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Bông hoa năm cánh vàng tươi như chén bơ nhỏ, đem lại sự tỉnh táo dễ chịu.',
  },
  cosmic_petals: {
    id: 'cosmic_petals',
    name: 'Cánh Hoa Tinh Vân',
    subtitle: 'Lấp lánh sao đêm',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_cosmic_petals.webp',
    color: '#6366f1',
    accentColor: '#c7d2fe',
    zone: 'Đầm Lầy Sương Đêm',
    description: 'Cánh hoa tím lam lấm tấm bụi sao phát sáng nhẹ trong đêm, tăng trực giác và linh lực.',
  },
  cream_petals: {
    id: 'cream_petals',
    name: 'Cánh Hoa Kem Sữa',
    subtitle: 'Dịu êm hương sữa',
    category: 'herb',
    iconImg: '/assets/sprites/flower_cream_petals.webp',
    color: '#fef3c7',
    accentColor: '#fffbeb',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoa màu kem ngà mềm mịn thơm ngọt nhẹ, giúp làm dịu vị đắng của rễ cây.',
  },
  crimson_rose_petals: {
    id: 'crimson_rose_petals',
    name: 'Cánh Hồng Nhung Tươi',
    subtitle: 'Nồng nàn sinh khí',
    category: 'herb',
    iconImg: '/assets/sprites/flower_crimson_rose_petals.webp',
    color: '#be123c',
    accentColor: '#fecdd3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hồng đỏ thẫm vừa hái lúc sương mai còn đọng, cực kỳ đắt giá trong mỹ dược và hồi máu.',
  },
  daffodil_bundle: {
    id: 'daffodil_bundle',
    name: 'Bó Hoa Thủy Tiên Vàng',
    subtitle: 'Đón nắng đầu mùa',
    category: 'herb',
    iconImg: '/assets/sprites/flower_daffodil_bundle.webp',
    color: '#eab308',
    accentColor: '#fef08a',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Bó thủy tiên vàng rực thơm thanh khiết, giải tỏa mệt mỏi sau những chuyến đi xa.',
  },
  dried_indigo_petals: {
    id: 'dried_indigo_petals',
    name: 'Cánh Hoa Chàm Khô',
    subtitle: 'Sắc chàm tĩnh lặng',
    category: 'reagent',
    iconImg: '/assets/sprites/flower_dried_indigo_petals.webp',
    color: '#3730a3',
    accentColor: '#c7d2fe',
    zone: 'Đầm Lầy Sương Đêm',
    description: 'Cánh hoa chàm phơi râm giữ sắc xanh tím sâu thẳm, dùng nhuộm sắc và ổn định thuốc ma thuật.',
  },
  dried_lavender: {
    id: 'dried_lavender',
    name: 'Oải Hương Khô Bó',
    subtitle: 'An giấc ngàn sao',
    category: 'herb',
    iconImg: '/assets/sprites/flower_dried_lavender.webp',
    color: '#8b5cf6',
    accentColor: '#ede9fe',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Bó oải hương buộc dây gai phơi khô giữ trọn tinh dầu thơm ngát, chuyên trị mất ngủ.',
  },
  flamboyant: {
    id: 'flamboyant',
    name: 'Hoa Phượng Đỏ Rực',
    subtitle: 'Rực cháy mùa hạ',
    category: 'herb',
    iconImg: '/assets/sprites/flower_flamboyant.webp',
    color: '#ef4444',
    accentColor: '#fee2e2',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cụm hoa phượng đỏ rực như ngọn lửa mùa hè, truyền nhiệt huyết và xua tan hàn khí.',
  },
  forest_bluebell: {
    id: 'forest_bluebell',
    name: 'Hoa Chuông Rừng Xanh',
    subtitle: 'Ngân vang gió rừng',
    category: 'herb',
    iconImg: '/assets/sprites/flower_forest_bluebell.webp',
    color: '#3b82f6',
    accentColor: '#dbeafe',
    zone: 'Rừng Sương Mù',
    description: 'Nhánh hoa chuông lam biếc mọc dưới tán cổ thụ Rừng Sương, giải độc và làm mát cơ thể.',
  },
  gold_chrysanthemum: {
    id: 'gold_chrysanthemum',
    name: 'Cúc Đại Đóa Hoàng Kim',
    subtitle: 'Thanh nhiệt sáng mắt',
    category: 'herb',
    iconImg: '/assets/sprites/flower_gold_chrysanthemum.webp',
    color: '#f59e0b',
    accentColor: '#fef3c7',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Bông cúc vàng trăm cánh xếp đều tăm tắp, vị thuốc cổ truyền giúp sáng mắt và hạ hỏa.',
  },
  golden_petals: {
    id: 'golden_petals',
    name: 'Cánh Hoa Vàng Rọi Nắng',
    subtitle: 'Ánh dương dịu nhẹ',
    category: 'herb',
    iconImg: '/assets/sprites/flower_golden_petals.webp',
    color: '#eab308',
    accentColor: '#fef9c3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Những cánh hoa vàng ươm nhẹ tênh như nắng mai, tăng độ tươi sáng cho nước thuốc.',
  },
  ice_petals: {
    id: 'ice_petals',
    name: 'Cánh Hoa Băng Giá',
    subtitle: 'Lạnh buốt tinh khiết',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_ice_petals.webp',
    color: '#38bdf8',
    accentColor: '#e0f2fe',
    zone: 'Đỉnh Tuyết & Hồ Băng',
    description: 'Cánh hoa trong mờ phủ lớp sương giá lấp lánh, giữ lạnh dược tính cực lâu.',
  },
  jacaranda: {
    id: 'jacaranda',
    name: 'Hoa Phượng Tím Mơ',
    subtitle: 'Mộng mơ thanh cảnh',
    category: 'herb',
    iconImg: '/assets/sprites/flower_jacaranda.webp',
    color: '#a855f7',
    accentColor: '#f3e8ff',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Chùm hoa phượng tím hình chuông mềm mại, mang lại sự bình yên cho người hay lo âu.',
  },
  magenta_geranium: {
    id: 'magenta_geranium',
    name: 'Hoa Phong Lữ Đỏ Tía',
    subtitle: 'Ấm áp & bền bỉ',
    category: 'herb',
    iconImg: '/assets/sprites/flower_magenta_geranium.webp',
    color: '#db2777',
    accentColor: '#fce7f3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cụm phong lữ hồng tía tỏa mùi thảo mộc cay nhẹ giúp đuổi côn trùng và làm ấm người.',
  },
  marigold_pile: {
    id: 'marigold_pile',
    name: 'Cánh Cúc Vạn Thọ Khô',
    subtitle: 'Liền da & kháng viêm',
    category: 'herb',
    iconImg: '/assets/sprites/flower_marigold_pile.webp',
    color: '#f97316',
    accentColor: '#ffedd5',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Đống cánh cúc vạn thọ vò tơi phơi nắng, rất công hiệu khi nấu thuốc bôi ngoài da.',
  },
  moon_lily: {
    id: 'moon_lily',
    name: 'Hoa Bách Hợp Trăng',
    subtitle: 'Thanh bạch đêm khuya',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_moon_lily.webp',
    color: '#e2e8f0',
    accentColor: '#f8fafc',
    zone: 'Đầm Lầy Sương Đêm',
    description: 'Bông bách hợp trắng bạc chỉ hé nở lúc nửa đêm, tỏa hương dịu làm lành tổn thương tinh thần.',
  },
  pink_azalea: {
    id: 'pink_azalea',
    name: 'Hoa Đỗ Quyên Hồng',
    subtitle: 'Sắc xuân sơn cước',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_azalea.webp',
    color: '#f472b6',
    accentColor: '#fce7f3',
    zone: 'Rừng Sương Mù',
    description: 'Khóm đỗ quyên hồng rực nở dọc lối mòn Rừng Sương, giúp lưu thông khí huyết.',
  },
  pink_camellia: {
    id: 'pink_camellia',
    name: 'Hoa Trà My Hồng Phấn',
    subtitle: 'Ngọc nữ thanh tao',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_camellia.webp',
    color: '#fb7185',
    accentColor: '#ffe4e6',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Đóa trà my hồng phấn nhiều lớp cánh mịn màng, tạo hương thanh lịch cho mọi lọ thuốc quý.',
  },
  pink_lotus: {
    id: 'pink_lotus',
    name: 'Sen Hồng Hồ Sương',
    subtitle: 'Tĩnh tâm & thanh khiết',
    category: 'herb',
    iconImg: '/assets/sprites/flower_pink_lotus.webp',
    color: '#ec4899',
    accentColor: '#fbcfe8',
    zone: 'Cầu Gỗ Suối Ngọc',
    description: 'Búp sen hồng nở xòe bên mặt hồ tĩnh lặng, thanh lọc độc tố và an định tâm trí.',
  },
  purple_cornflower: {
    id: 'purple_cornflower',
    name: 'Hoa Cúc Tím Dược Thảo',
    subtitle: 'Tăng cường miễn dịch',
    category: 'herb',
    iconImg: '/assets/sprites/flower_purple_cornflower.webp',
    color: '#a855f7',
    accentColor: '#f3e8ff',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Loài cúc tím nhụy nâu cao vút, nổi tiếng với công dụng phòng cảm mạo và tăng đề kháng.',
  },
  purple_cosmos: {
    id: 'purple_cosmos',
    name: 'Hoa Sao Nhái Tím',
    subtitle: 'Nhẹ nhàng gió đồng',
    category: 'herb',
    iconImg: '/assets/sprites/flower_purple_cosmos.webp',
    color: '#c084fc',
    accentColor: '#f3e8ff',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh sao nhái mỏng manh rung rinh trong nắng, giúp giảm căng thẳng và mệt mỏi.',
  },
  red_daylily: {
    id: 'red_daylily',
    name: 'Hoa Hiên Đỏ Nắng',
    subtitle: 'Quên sầu dưỡng tâm',
    category: 'herb',
    iconImg: '/assets/sprites/flower_red_daylily.webp',
    color: '#dc2626',
    accentColor: '#fecaca',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Hoa hiên đỏ rực nở trọn một ngày nắng, theo dân gian giúp xua tan nỗi buồn và bổ máu.',
  },
  roasted_petals: {
    id: 'roasted_petals',
    name: 'Cánh Hoa Sao Khô',
    subtitle: 'Thơm lừng lửa nhẹ',
    category: 'reagent',
    iconImg: '/assets/sprites/flower_roasted_petals.webp',
    color: '#9a3412',
    accentColor: '#fed7aa',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Cánh hoa được sao vàng trên chảo gang đến khi dậy mùi khói thảo mộc ấm áp.',
  },
  rose_quartz_petals: {
    id: 'rose_quartz_petals',
    name: 'Cánh Hoa Thạch Anh Hồng',
    subtitle: 'Trong veo sắc hồng',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_rose_quartz_petals.webp',
    color: '#f472b6',
    accentColor: '#fce7f3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Những cánh hoa mịn màng óng ánh như đá thạch anh hồng, chuyên dùng trong thuốc quyến rũ và hồi xuân.',
  },
  star_jasmine: {
    id: 'star_jasmine',
    name: 'Hoa Nhài Sao Trắng',
    subtitle: 'Ngát hương đêm suối',
    category: 'herb',
    iconImg: '/assets/sprites/flower_star_jasmine.webp',
    color: '#f8fafc',
    accentColor: '#ffffff',
    zone: 'Cầu Gỗ Suối Ngọc',
    description: 'Chùm hoa nhài năm cánh nhỏ xíu như ngôi sao trắng, tỏa hương thanh mát bên bờ suối.',
  },
  sunset_tulip: {
    id: 'sunset_tulip',
    name: 'Hoa Uất Kim Hương Hoàng Hôn',
    subtitle: 'Rực rỡ ánh chiều',
    category: 'herb',
    iconImg: '/assets/sprites/flower_sunset_tulip.webp',
    color: '#f97316',
    accentColor: '#ffedd5',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Bông tulip chuyển sắc cam đỏ rực rỡ như hoàng hôn, bổ sung năng lượng ấm áp cho bình thuốc.',
  },
  tiger_orchid: {
    id: 'tiger_orchid',
    name: 'Lan Vằn Hổ Rừng',
    subtitle: 'Dũng mãnh & hoang dã',
    category: 'arcane',
    iconImg: '/assets/sprites/flower_tiger_orchid.webp',
    color: '#d97706',
    accentColor: '#fde68a',
    zone: 'Rừng Sương Mù',
    description: 'Loài lan quý cánh vàng điểm vằn nâu hổ mọc trên thân gỗ mục, tăng sức bền cho mạo hiểm giả.',
  },
  violet_petals: {
    id: 'violet_petals',
    name: 'Cánh Hoa Violet Rừng',
    subtitle: 'Dịu dàng sương sớm',
    category: 'herb',
    iconImg: '/assets/sprites/flower_violet_petals.webp',
    color: '#7c3aed',
    accentColor: '#ede9fe',
    zone: 'Rừng Sương Mù',
    description: 'Cánh violet tím biếc nhỏ nhắn hái dưới tán dương xỉ, giúp giọng nói trong trẻo và dịu ho.',
  },
  violet_thistle: {
    id: 'violet_thistle',
    name: 'Hoa Kế Tím Gai',
    subtitle: 'Giải độc gan mật',
    category: 'herb',
    iconImg: '/assets/sprites/flower_violet_thistle.webp',
    color: '#9333ea',
    accentColor: '#f3e8ff',
    zone: 'Đầm Lầy Sương Đêm',
    description: 'Bông kế tím mọc trên đài lá gai nhọn, vị thảo dược đắng nhẹ rất mạnh trong thuốc giải độc.',
  },
  wild_chamomile: {
    id: 'wild_chamomile',
    name: 'Hoa Cúc Dại Đồng Nội',
    subtitle: 'Bình dị & dễ ngủ',
    category: 'herb',
    iconImg: '/assets/sprites/flower_wild_chamomile.webp',
    color: '#facc15',
    accentColor: '#fef9c3',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Những bông cúc nhỏ cánh trắng nhụy vàng mộc mạc, nền tảng của mọi loại trà an thần.',
  },
  berry_branch: {
    id: 'berry_branch',
    name: 'Cành Quả Mọng Đỏ',
    subtitle: 'Chín mọng đầu thu',
    category: 'herb',
    iconImg: '/assets/sprites/plant_berry_branch.webp',
    color: '#dc2626',
    accentColor: '#fecaca',
    zone: 'Rừng Sương Mù',
    description: 'Cành cây trĩu chùm quả đỏ căng bóng, vị chua ngọt dịu nhẹ rất giàu sinh tố tự nhiên.',
  },
  dried_straw: {
    id: 'dried_straw',
    name: 'Cọng Rơm Thảo Mộc Khô',
    subtitle: 'Thơm mùi đồng nắng',
    category: 'herb',
    iconImg: '/assets/sprites/plant_dried_straw.webp',
    color: '#ca8a04',
    accentColor: '#fef08a',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Bó rơm thảo mộc vàng óng phơi giòn, dùng lót nồi chưng cất và giữ ấm cốt thuốc.',
  },
  green_tendril: {
    id: 'green_tendril',
    name: 'Tua Dây Leo Xanh Non',
    subtitle: 'Sinh trưởng mãnh liệt',
    category: 'herb',
    iconImg: '/assets/sprites/plant_green_tendril.webp',
    color: '#22c55e',
    accentColor: '#bbf7d0',
    zone: 'Rừng Sương Mù',
    description: 'Những tua leo xoắn xanh mướt đầy nhựa sống, giúp vết thương mau khép miệng.',
  },
  twisted_wood: {
    id: 'twisted_wood',
    name: 'Rễ Cổ Thụ Xoắn',
    subtitle: 'Vững chãi trăm năm',
    category: 'reagent',
    iconImg: '/assets/sprites/root_twisted_wood.webp',
    color: '#78350f',
    accentColor: '#fed7aa',
    zone: 'Đầm Lầy Sương Đêm',
    description: 'Đoạn rễ gỗ xoắn chặt vào nhau thấm đẫm hơi sương lâu năm, tăng sức đề kháng và độ bền thể lực.',
  },
  acorn_cap: {
    id: 'acorn_cap',
    name: 'Hạt Sồi Nâu Bóng',
    subtitle: 'Chắc khỏe cốt tủy',
    category: 'herb',
    iconImg: '/assets/sprites/seed_acorn.webp',
    color: '#92400e',
    accentColor: '#fde68a',
    zone: 'Rừng Sương Mù',
    description: 'Hạt sồi tròn lẳn còn nguyên mũ nâu sần, bổ sung tinh chất bền bỉ của rừng già.',
  },
  cashew_nut: {
    id: 'cashew_nut',
    name: 'Hạt Điều Vàng Rang',
    subtitle: 'Béo bùi bổ dưỡng',
    category: 'reagent',
    iconImg: '/assets/sprites/seed_cashew.webp',
    color: '#d97706',
    accentColor: '#fef3c7',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Nhân hạt điều cong hình trăng khuyết béo ngậy, bồi bổ thể lực cho người suy nhược.',
  },
  sweet_chestnut: {
    id: 'sweet_chestnut',
    name: 'Hạt Dẻ Ngọt Vỏ Nâu',
    subtitle: 'Ấm lòng ngày lạnh',
    category: 'herb',
    iconImg: '/assets/sprites/seed_chestnut.webp',
    color: '#7c2d12',
    accentColor: '#fed7aa',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt dẻ nâu bóng bẩy ruột vàng bùi ngọt, giữ ấm dạ dày trong mùa sương giá.',
  },
  flax_seed: {
    id: 'flax_seed',
    name: 'Hạt Lanh Dầu Thơm',
    subtitle: 'Mượt mà tinh chất',
    category: 'herb',
    iconImg: '/assets/sprites/seed_flax.webp',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Những hạt lanh dẹt nâu bóng giàu dầu thực vật, giúp dung dịch thuốc sánh mượt tự nhiên.',
  },
  macadamia_nut: {
    id: 'macadamia_nut',
    name: 'Hạt Mắc Ca Rừng',
    subtitle: 'Nữ hoàng các loại hạt',
    category: 'reagent',
    iconImg: '/assets/sprites/seed_macadamia.webp',
    color: '#eab308',
    accentColor: '#fef9c3',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Nhân hạt mắc ca trắng ngà béo thơm bậc nhất, nâng tầm giá trị thuốc bồi bổ trí lực.',
  },
  mustard_seed: {
    id: 'mustard_seed',
    name: 'Hạt Cải Vàng Cay',
    subtitle: 'Thông khí giải hàn',
    category: 'reagent',
    iconImg: '/assets/sprites/seed_mustard.webp',
    color: '#ca8a04',
    accentColor: '#fef08a',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt cải vàng nhỏ xíu vị cay nồng ấm, giúp kích thích tuần hoàn và làm tan máu bầm.',
  },
  roasted_peanut: {
    id: 'roasted_peanut',
    name: 'Hạt Đậu Phộng Rừng',
    subtitle: 'Giàu đạm & bùi béo',
    category: 'herb',
    iconImg: '/assets/sprites/seed_peanut.webp',
    color: '#d97706',
    accentColor: '#ffedd5',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Củ lạc vỏ sần vàng ấm ruột đôi bùi thơm, làm nguyên liệu nền cho các loại cao bổ.',
  },
  pine_nut: {
    id: 'pine_nut',
    name: 'Hạt Thông Rừng Sương',
    subtitle: 'Tinh dầu thông non',
    category: 'herb',
    iconImg: '/assets/sprites/seed_pine_nut.webp',
    color: '#a16207',
    accentColor: '#fef3c7',
    zone: 'Rừng Sương Mù',
    description: 'Hạt thông nhỏ thơm mùi nhựa thông dễ chịu, giúp sáng suốt tinh thần và bền sức.',
  },
  pumpkin_seed: {
    id: 'pumpkin_seed',
    name: 'Hạt Bí Ngô Vàng',
    subtitle: 'Lành tính & thanh lọc',
    category: 'herb',
    iconImg: '/assets/sprites/seed_pumpkin.webp',
    color: '#16a34a',
    accentColor: '#dcfce7',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt bí vỏ trắng nhân xanh mập mạp, rất tốt cho giấc ngủ và tiêu hóa.',
  },
  sunflower_seed: {
    id: 'sunflower_seed',
    name: 'Hạt Hướng Dương Sọc',
    subtitle: 'Hứng trọn ánh nắng',
    category: 'herb',
    iconImg: '/assets/sprites/seed_sunflower.webp',
    color: '#57534e',
    accentColor: '#e7e5e4',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt hướng dương sọc đen trắng giòn tan giàu dưỡng chất, bổ sung sinh khí dương ấm.',
  },
  shell_walnut: {
    id: 'shell_walnut',
    name: 'Quả Óc Chó Tách Vỏ',
    subtitle: 'Khai trí & minh mẫn',
    category: 'herb',
    iconImg: '/assets/sprites/seed_walnut.webp',
    color: '#92400e',
    accentColor: '#fde68a',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Nhân óc chó hình não bộ béo bùi, cực kỳ nổi tiếng trong đơn thuốc bổ não cho học giả.',
  },
  pearl_barley: {
    id: 'pearl_barley',
    name: 'Hạt Ý Dĩ Trắng',
    subtitle: 'Thanh nhiệt tiêu sưng',
    category: 'herb',
    iconImg: '/assets/sprites/spice_barley.webp',
    color: '#f5f5f4',
    accentColor: '#ffffff',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt ý dĩ trắng tròn mẩy, thường dùng hầm nước thuốc thanh nhiệt và làm dịu cơ bắp.',
  },
  wild_blackberry: {
    id: 'wild_blackberry',
    name: 'Quả Mâm Xôi Đen',
    subtitle: 'Ngọt đậm rừng rậm',
    category: 'herb',
    iconImg: '/assets/sprites/spice_blackberry.webp',
    color: '#4c1d95',
    accentColor: '#ddd6fe',
    zone: 'Rừng Sương Mù',
    description: 'Chùm mâm xôi tím đen mọng nước ngọt lịm, giàu chất chống oxy hóa phục hồi thanh xuân.',
  },
  green_cardamom: {
    id: 'green_cardamom',
    name: 'Quả Bạch Đậu Khấu Xanh',
    subtitle: 'Cay thơm thanh thoát',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_cardamom.webp',
    color: '#65a30d',
    accentColor: '#ecfccb',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Quả đậu khấu xanh lục còn nguyên vỏ thơm nồng ấm, khử tanh và dẫn thuốc đi khắp kinh mạch.',
  },
  cedar_cone: {
    id: 'cedar_cone',
    name: 'Nón Thông Tuyết Tùng',
    subtitle: 'Hương gỗ đại ngàn',
    category: 'herb',
    iconImg: '/assets/sprites/spice_cedar_cone.webp',
    color: '#78350f',
    accentColor: '#fed7aa',
    zone: 'Đỉnh Tuyết & Hồ Băng',
    description: 'Quả thông tuyết tùng xếp vảy đều đặn thơm hương gỗ trầm ấm, chuyên dùng ủ thuốc mùa đông.',
  },
  crimson_chili: {
    id: 'crimson_chili',
    name: 'Ớt Đỏ Sấy Ấm',
    subtitle: 'Cay nồng xua hàn',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_chili.webp',
    color: '#dc2626',
    accentColor: '#fecaca',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Trái ớt đỏ tươi sấy nhẹ giữ vị cay bùng nổ, làm nóng cơ thể tức thì khi đi vùng tuyết lạnh.',
  },
  aromatic_clove: {
    id: 'aromatic_clove',
    name: 'Nụ Đinh Hương Khô',
    subtitle: 'Thơm nồng sát khuẩn',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_clove.webp',
    color: '#7c2d12',
    accentColor: '#fed7aa',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Nụ đinh hương khô nâu thẫm thơm ngát, dùng giảm đau răng, sát khuẩn và bảo quản thuốc.',
  },
  red_garlic: {
    id: 'red_garlic',
    name: 'Tỏi Tía Rừng',
    subtitle: 'Kháng độc trừ tà',
    category: 'herb',
    iconImg: '/assets/sprites/spice_garlic.webp',
    color: '#9d174d',
    accentColor: '#fbcfe8',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Củ tỏi vỏ tía cay nồng vị dã sinh, nguyên liệu dân gian chống cảm cúm và trừ chướng khí.',
  },
  hazelnut_meal: {
    id: 'hazelnut_meal',
    name: 'Bột Hạt Phỉ Nghiền',
    subtitle: 'Bùi thơm mịn màng',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_hazelnut_meal.webp',
    color: '#b45309',
    accentColor: '#fde68a',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt phỉ rang chín giã mịn thành bột thơm lừng, giúp hoàn thiện vị ngọt hậu cho thuốc bổ.',
  },
  whole_nutmeg: {
    id: 'whole_nutmeg',
    name: 'Hạt Nhục Đậu Khấu',
    subtitle: 'Hương gia vị cổ điển',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_nutmeg.webp',
    color: '#92400e',
    accentColor: '#fed7aa',
    zone: 'Nông Trại & Vườn Quả',
    description: 'Hạt nhục đậu khấu vân gỗ thơm sâu lắng, kích thích tiêu hóa và làm ấm kinh lạc.',
  },
  dried_rosehip: {
    id: 'dried_rosehip',
    name: 'Quả Tầm Xuân Đỏ',
    subtitle: 'Chua dịu sáng da',
    category: 'herb',
    iconImg: '/assets/sprites/spice_rosehip.webp',
    color: '#e11d48',
    accentColor: '#ffe4e6',
    zone: 'Đồi Hoa Nắng Sớm',
    description: 'Quả tầm xuân đỏ thắm phơi khô giàu vitamin, tăng sức đề kháng và phục hồi da dẻ hồng hào.',
  },
  eight_star_anise: {
    id: 'eight_star_anise',
    name: 'Hoa Hồi Tám Cánh',
    subtitle: 'Ngát hương ôn trung',
    category: 'reagent',
    iconImg: '/assets/sprites/spice_star_anise.webp',
    color: '#7c2d12',
    accentColor: '#fed7aa',
    zone: 'Rừng Sương Mù',
    description: 'Đóa hồi tám cánh đều tăm tắp tỏa hương cay ngọt đặc trưng, xua tan khí lạnh cực nhanh.',
  },
};

export interface IngredientAcquisitionInfo {
  tier: AcquisitionTier;
  tierLabel: string;
  dropWeight: number;
  vendorNpcId?: NpcId;
  sourceLabel: string;
}

const NPC_ONLY_SOURCES: Partial<Record<HerbId, { npcId: NpcId; label: string }>> = {
  bird_feather: { npcId: 'kael', label: 'Mua chim tại Tiệm Thợ Săn Kael' },
  silk_cocoon: { npcId: 'kael', label: 'Mua tại Tiệm Thợ Săn Kael / Thợ May Linh Lan' },
  sky_feather: { npcId: 'kael', label: 'Mua chim trời tại Tiệm Thợ Săn Kael' },
  speckled_egg: { npcId: 'kael', label: 'Tiệm Thợ Săn Kael / Thôn Nữ Mộc Lan' },
  sheep_wool: { npcId: 'moc_lan', label: 'Mua len tại Thôn Nữ Mộc Lan / Thợ May Linh Lan' },
  almond_nut: { npcId: 'moc_lan', label: 'Sạp Thôn Nữ Mộc Lan' },
  dried_orange: { npcId: 'moc_lan', label: 'Sạp Thôn Nữ Mộc Lan' },
  roasted_coffee: { npcId: 'luc_dien', label: 'Sạp Bác Nông Dân Lục Điền' },
  pistachio_nut: { npcId: 'luc_dien', label: 'Sạp Bác Nông Dân Lục Điền' },
  sesame_mix: { npcId: 'luc_dien', label: 'Sạp Bác Nông Dân Lục Điền' },
  dried_cinnamon: { npcId: 'luc_dien', label: 'Sạp Bác Nông Dân Lục Điền' },
  dried_ginger: { npcId: 'luc_dien', label: 'Sạp Bác Nông Dân Lục Điền' },
  black_pepper: { npcId: 'luc_dien', label: 'Sạp Bác Nông Dân Lục Điền' },
  sulfur_chunk: { npcId: 'lao_thao', label: 'Gánh Lão Dược Sư Thảo Nguyên' },
  vanilla_pod: { npcId: 'lao_thao', label: 'Gánh Lão Dược Sư Thảo Nguyên' },
  moon_diamond: { npcId: 'lao_thao', label: 'Gánh Lão Dược Sư Thảo Nguyên' },
  pyrite_cluster: { npcId: 'garen', label: 'Kho Đội Trưởng Vệ Binh Garen' },
  saffron_crocus: { npcId: 'da_huong', label: 'Sạp Hoa Dạ Hương / Thợ May Linh Lan' },
  black_peony: { npcId: 'da_huong', label: 'Sạp Hoa Cô Gái Dạ Hương' },
  spider_lily: { npcId: 'da_huong', label: 'Sạp Hoa Cô Gái Dạ Hương' },
  herbal_sap: { npcId: 'ba_tung', label: 'Xưởng Thợ Mộc Bá Tùng' },
  dried_gourd: { npcId: 'huu_dien', label: 'Nông Sản Bác Hữu Điền' },
  golden_grapes: { npcId: 'huu_dien', label: 'Nông Sản Bác Hữu Điền' },
  flame_petals: { npcId: 'tuyet_lan', label: 'Kỳ Trân Nữ Kiếm Sĩ Tuyết Lan' },
  silver_starvine: { npcId: 'tuyet_lan', label: 'Kỳ Trân Nữ Kiếm Sĩ Tuyết Lan' },
};

const EASY_FORAGE_SET = new Set<HerbId>([
  'dewmint',
  'crimson_cap',
  'emberberry',
  'wild_honey',
  'bluebell',
  'sunflower',
  'clover',
  'chamomile',
  'marigold',
  'pine_cone',
  'forest_acorn',
  'wild_walnut',
  'hazelnut_seed',
  'herb_powder',
  'dried_petals',
  'sea_salt',
  'chestnut',
  'briar',
  'honeycomb',
  'maple_wing',
  'dried_sage',
  'red_hibiscus',
  'white_jasmine',
  'honeysuckle',
  'forget_me_not',
  'wild_rosebuds',
  'dandelion_pile',
  'wild_blueberry',
  'yellow_primrose',
  'purple_lilac',
  'pink_heather',
  'yellow_osmanthus',
  'pink_primrose',
  'pink_carnation',
  'butterfly_pea',
  'amber_petals',
  'bauhinia',
  'buttercup',
  'cream_petals',
  'daffodil_bundle',
  'dried_lavender',
  'forest_bluebell',
  'golden_petals',
  'magenta_geranium',
  'marigold_pile',
  'purple_cornflower',
  'purple_cosmos',
  'star_jasmine',
  'violet_petals',
  'wild_chamomile',
  'berry_branch',
  'dried_straw',
  'green_tendril',
  'acorn_cap',
  'sweet_chestnut',
  'flax_seed',
  'roasted_peanut',
  'pumpkin_seed',
  'sunflower_seed',
  'pearl_barley',
  'wild_blackberry',
  'red_garlic',
  'dried_rosehip',
]);

const RARE_FORAGE_SET = new Set<HerbId>([
  'night_orchid',
  'mandrake',
  'golden_apple',
  'iron_ore',
  'amethyst_geode',
  'red_coral',
  'ammonite_fossil',
  'emerald_shard',
  'obsidian_dust',
  'ghost_shroom',
  'astral_root',
  'glacial_lotus',
  'fairy_orchid',
  'emerald_scarab',
  'golden_cocoon',
  'violet_stardust',
  'opal_quartz',
  'fossil_amber',
  'prism_wing',
  'nebula_powder',
  'frost_lotus',
  'jade_lotus',
  'glow_vine',
  'ice_orchid',
  'golden_champaca',
  'grape_agate',
  'ice_stalactite',
  'jade_step',
  'silk_selenite',
  'spiral_amethyst',
  'twin_crystal',
  'volcanic_ruby',
  'cosmic_petals',
  'ice_petals',
  'moon_lily',
  'rose_quartz_petals',
  'tiger_orchid',
]);

export function getIngredientAcquisition(id: HerbId): IngredientAcquisitionInfo {
  const npcOnly = NPC_ONLY_SOURCES[id];
  if (npcOnly) {
    return {
      tier: 'npc_shop',
      tierLabel: 'Cửa tiệm NPC',
      dropWeight: 0,
      vendorNpcId: npcOnly.npcId,
      sourceLabel: npcOnly.label,
    };
  }
  if (EASY_FORAGE_SET.has(id)) {
    return {
      tier: 'easy',
      tierLabel: 'Dễ thu thập',
      dropWeight: 10,
      sourceLabel: HERBS[id].zone,
    };
  }
  if (RARE_FORAGE_SET.has(id) || HERBS[id].category === 'arcane') {
    return {
      tier: 'rare',
      tierLabel: 'Hiếm gặp',
      dropWeight: 1.5,
      sourceLabel: HERBS[id].zone,
    };
  }
  return {
    tier: 'medium',
    tierLabel: 'Trung bình',
    dropWeight: 4.5,
    sourceLabel: HERBS[id].zone,
  };
}

const FLOWER_IDS = new Set<HerbId>([
  'moonbloom',
  'bluebell',
  'sunflower',
  'night_orchid',
  'dried_petals',
  'lavender',
  'crimson_rose',
  'midnight_petal',
  'glacial_lotus',
  'fairy_orchid',
  'crimson_thistle',
  'chamomile',
  'marigold',
  'sakura_blossom',
  'frost_lotus',
  'pink_peony',
  'red_hibiscus',
  'tiger_lily',
  'flame_petals',
  'white_jasmine',
  'black_peony',
  'red_camellia',
  'spider_lily',
  'white_magnolia',
  'honeysuckle',
  'forget_me_not',
  'saffron_crocus',
  'jade_lotus',
  'wisteria_branch',
  'wild_rosebuds',
  'dandelion_pile',
  'yellow_primrose',
  'purple_lilac',
  'white_nerine',
  'orange_peony',
  'pink_heather',
  'yellow_osmanthus',
  'violet_iris_petals',
  'pink_primrose',
  'orange_safflower',
  'parchment_lotus',
  'ice_orchid',
  'crimson_dried_petals',
  'pink_carnation',
  'ivory_petals',
  'butterfly_pea',
  'golden_champaca',
  'amber_petals',
  'bauhinia',
  'buttercup',
  'cosmic_petals',
  'cream_petals',
  'crimson_rose_petals',
  'daffodil_bundle',
  'dried_indigo_petals',
  'dried_lavender',
  'flamboyant',
  'forest_bluebell',
  'gold_chrysanthemum',
  'golden_petals',
  'ice_petals',
  'jacaranda',
  'magenta_geranium',
  'marigold_pile',
  'moon_lily',
  'pink_azalea',
  'pink_camellia',
  'pink_lotus',
  'purple_cornflower',
  'purple_cosmos',
  'red_daylily',
  'roasted_petals',
  'rose_quartz_petals',
  'star_jasmine',
  'sunset_tulip',
  'tiger_orchid',
  'violet_petals',
  'violet_thistle',
  'wild_chamomile',
]);

const SEED_IDS = new Set<HerbId>([
  'chestnut',
  'cardamom_seed',
  'star_anise',
  'speckled_bean',
  'fuzzy_pod',
  'lotus_pod',
  'pine_cone',
  'forest_acorn',
  'wild_walnut',
  'almond_nut',
  'hazelnut_seed',
  'roasted_coffee',
  'pistachio_nut',
  'sesame_mix',
  'green_peapod',
  'maple_wing',
  'acorn_cap',
  'cashew_nut',
  'sweet_chestnut',
  'flax_seed',
  'macadamia_nut',
  'mustard_seed',
  'roasted_peanut',
  'pine_nut',
  'pumpkin_seed',
  'sunflower_seed',
  'shell_walnut',
  'pearl_barley',
  'green_cardamom',
  'cedar_cone',
  'whole_nutmeg',
  'eight_star_anise',
]);

const FRUIT_IDS = new Set<HerbId>([
  'emberberry',
  'golden_apple',
  'frostberry',
  'pomegranate',
  'night_berry',
  'lantern_berry',
  'dried_orange',
  'wild_blueberry',
  'dried_gourd',
  'golden_grapes',
  'berry_branch',
  'wild_blackberry',
  'dried_rosehip',
]);

const ROOT_BARK_IDS = new Set<HerbId>([
  'mandrake',
  'cinnamon_bark',
  'sweet_root',
  'cedar_chips',
  'sage_root',
  'astral_root',
  'cinnamon_quill',
  'moon_garlic',
  'tangled_root',
  'dried_cinnamon',
  'dried_ginger',
  'gnarled_root',
  'oak_bark',
  'twisted_wood',
  'red_garlic',
]);

const FUNGI_MOSS_IDS = new Set<HerbId>([
  'crimson_cap',
  'crystal_moss',
  'ghost_shroom',
  'glow_spores',
  'coral_moss',
  'crimson_kelp',
  'teal_seaweed',
]);

const PLANT_LEAF_IDS = new Set<HerbId>([
  'dewmint',
  'clover',
  'silverleaf',
  'glowfern',
  'briar',
  'amber_fern',
  'frost_fern',
  'serpent_vine',
  'moon_succulent',
  'sun_tendril',
  'thorn_crown',
  'honey_cane',
  'dried_sage',
  'shadow_ivy',
  'thorny_vine',
  'glow_vine',
  'silver_starvine',
  'dried_straw',
  'green_tendril',
]);

const MINERAL_IDS = new Set<HerbId>([
  'ice_crystal',
  'ember_coal',
  'ruby_dust',
  'emerald_shard',
  'obsidian_dust',
  'citrine_chunk',
  'opal_quartz',
  'iron_ore',
  'sulfur_chunk',
  'black_coal',
  'raw_quartz',
  'amethyst_geode',
  'pyrite_cluster',
  'red_coral',
  'moon_diamond',
  'ammonite_fossil',
  'fossil_amber',
  'emerald_droplet',
  'violet_stardust',
  'moondust',
  'star_ash',
  'nebula_powder',
  'cinder_ash',
  'prism_soot',
  'prism_flakes',
  'copper_curls',
  'amber_cube',
  'azure_quartz',
  'desert_rose',
  'grape_agate',
  'ice_stalactite',
  'jade_step',
  'seafoam_burst',
  'silk_selenite',
  'spiral_amethyst',
  'twin_crystal',
  'volcanic_ruby',
]);

const SPICE_POWDER_IDS = new Set<HerbId>([
  'wild_honey',
  'sun_pollen',
  'herb_powder',
  'golden_salt',
  'amber_resin',
  'white_ash',
  'honeycomb',
  'sea_salt',
  'rose_salt',
  'hollow_comb',
  'vanilla_pod',
  'black_pepper',
  'herbal_sap',
  'crimson_chili',
  'aromatic_clove',
  'hazelnut_meal',
]);

export function getIngredientSubType(id: HerbId): IngredientSubType {
  if (FLOWER_IDS.has(id)) return 'flower';
  if (SEED_IDS.has(id)) return 'seed';
  if (FRUIT_IDS.has(id)) return 'fruit';
  if (ROOT_BARK_IDS.has(id)) return 'root';
  if (FUNGI_MOSS_IDS.has(id)) return 'fungi';
  if (PLANT_LEAF_IDS.has(id)) return 'plant';
  if (MINERAL_IDS.has(id)) return 'mineral';
  if (SPICE_POWDER_IDS.has(id)) return 'spice';
  return 'insect';
}

export interface IngredientGuideInfo {
  subType: IngredientSubType;
  subTypeLabel: string;
  tier: AcquisitionTier;
  tierLabel: string;
  summaryLocation: string;
  steps: string[];
  targetScene: SceneId;
  vendorNpcId?: NpcId;
  vendorGoodTitle?: string;
  vendorGoodCost?: number;
}

const FROST_PEAK_IDS = new Set<HerbId>([
  'frostberry',
  'ice_crystal',
  'frost_fern',
  'glacial_lotus',
  'frost_lotus',
  'jade_lotus',
  'frost_fang',
  'frost_leg',
  'ice_orchid',
  'silver_starvine',
  'silverleaf',
  'white_ash',
  'ice_stalactite',
  'ice_petals',
  'cedar_cone',
]);

const HARBOR_IDS = new Set<HerbId>([
  'conch_shell',
  'red_coral',
  'ammonite_fossil',
  'pearl_shell',
  'sea_salt',
  'golden_salt',
  'crimson_kelp',
  'teal_seaweed',
  'coral_moss',
  'silver_scale',
  'dew_wing',
  'silver_plume',
  'seafoam_burst',
]);

const MINE_IDS = new Set<HerbId>([
  'iron_ore',
  'black_coal',
  'ember_coal',
  'cinder_ash',
  'prism_soot',
  'prism_flakes',
  'obsidian_dust',
  'rose_salt',
  'sulfur_chunk',
  'pyrite_cluster',
  'copper_curls',
  'copper_beetle',
  'copper_carapace',
  'iron_pincer',
  'ruby_isopod',
]);

const CAVERN_IDS = new Set<HerbId>([
  'raw_quartz',
  'amethyst_geode',
  'emerald_shard',
  'ruby_dust',
  'citrine_chunk',
  'opal_quartz',
  'violet_stardust',
  'amethyst_stinger',
  'emerald_droplet',
  'moon_diamond',
  'amber_cube',
  'azure_quartz',
  'desert_rose',
  'grape_agate',
  'jade_step',
  'silk_selenite',
  'spiral_amethyst',
  'twin_crystal',
  'volcanic_ruby',
]);

const MARSH_IDS = new Set<HerbId>([
  'ghost_shroom',
  'glow_spores',
  'glowfern',
  'glow_grub',
  'magenta_grub',
  'glow_vine',
  'thorny_vine',
  'serpent_vine',
  'shadow_ivy',
  'shadow_leg',
  'shadow_whisker',
  'midnight_petal',
  'night_orchid',
  'night_berry',
  'astral_root',
  'gnarled_root',
  'tangled_root',
  'mandrake',
  'nebula_powder',
  'star_ash',
  'moondust',
  'moon_garlic',
  'moon_eggshell',
  'moon_succulent',
  'lotus_pod',
  'cosmic_petals',
  'dried_indigo_petals',
  'moon_lily',
  'violet_thistle',
  'twisted_wood',
]);

const ORCHARD_IDS = new Set<HerbId>([
  'golden_apple',
  'pomegranate',
  'wild_blueberry',
  'emberberry',
  'lantern_berry',
  'chestnut',
  'wild_walnut',
  'hazelnut_seed',
  'forest_acorn',
  'pine_cone',
  'green_peapod',
  'speckled_bean',
  'fuzzy_pod',
  'honey_cane',
  'wild_honey',
  'honeycomb',
  'hollow_comb',
  'cardamom_seed',
  'star_anise',
  'cinnamon_bark',
  'cinnamon_quill',
  'sweet_root',
  'dried_gourd',
  'golden_grapes',
  'dried_straw',
  'cashew_nut',
  'sweet_chestnut',
  'flax_seed',
  'macadamia_nut',
  'mustard_seed',
  'roasted_peanut',
  'pumpkin_seed',
  'sunflower_seed',
  'shell_walnut',
  'pearl_barley',
  'green_cardamom',
  'crimson_chili',
  'aromatic_clove',
  'red_garlic',
  'hazelnut_meal',
  'whole_nutmeg',
]);

const MEADOW_IDS = new Set<HerbId>([
  'yellow_primrose',
  'purple_lilac',
  'white_nerine',
  'orange_peony',
  'pink_heather',
  'yellow_osmanthus',
  'violet_iris_petals',
  'pink_primrose',
  'orange_safflower',
  'parchment_lotus',
  'crimson_dried_petals',
  'pink_carnation',
  'ivory_petals',
  'butterfly_pea',
  'golden_champaca',
  'sakura_blossom',
  'pink_peony',
  'red_hibiscus',
  'tiger_lily',
  'white_jasmine',
  'red_camellia',
  'white_magnolia',
  'honeysuckle',
  'wisteria_branch',
  'wild_rosebuds',
  'dandelion_pile',
  'chamomile',
  'marigold',
  'lavender',
  'sunflower',
  'crimson_rose',
  'dried_petals',
  'sun_pollen',
  'fairy_orchid',
  'morpho_wing',
  'prism_wing',
  'ladybug_shell',
  'sun_tendril',
  'amber_petals',
  'buttercup',
  'cream_petals',
  'crimson_rose_petals',
  'daffodil_bundle',
  'dried_lavender',
  'flamboyant',
  'gold_chrysanthemum',
  'golden_petals',
  'jacaranda',
  'magenta_geranium',
  'marigold_pile',
  'pink_camellia',
  'purple_cornflower',
  'purple_cosmos',
  'red_daylily',
  'roasted_petals',
  'rose_quartz_petals',
  'sunset_tulip',
  'wild_chamomile',
  'dried_rosehip',
]);

export function getIngredientMapScene(id: HerbId): GatheringSceneId {
  if (FROST_PEAK_IDS.has(id)) return 'frost_peak';
  if (HARBOR_IDS.has(id)) return 'harbor';
  if (MINE_IDS.has(id)) return 'mine';
  if (CAVERN_IDS.has(id)) return 'cavern';
  if (MARSH_IDS.has(id)) return 'marsh';
  if (MEADOW_IDS.has(id)) return 'meadow';
  if (ORCHARD_IDS.has(id)) return 'orchard';
  const z = HERBS[id].zone.toLowerCase();
  if (
    z.includes('suối') ||
    z.includes('bờ') ||
    z.includes('nước') ||
    id === 'dewmint' ||
    id === 'crystal_moss' ||
    id === 'bluebell' ||
    id === 'clover' ||
    id === 'forget_me_not' ||
    id === 'pink_lotus' ||
    id === 'star_jasmine'
  ) {
    return 'brook';
  }
  return 'forest';
}

export function getIngredientGuide(id: HerbId): IngredientGuideInfo {
  const herb = HERBS[id];
  const acq = getIngredientAcquisition(id);
  const subType = getIngredientSubType(id);
  const subTypeLabel =
    INGREDIENT_SUBTYPE_META.find((m) => m.id === subType)?.label || 'Nguyên liệu';

  // Find if any NPC sells a good yielding this herb
  let matchedVendor: { npc: NpcDef; good: NpcShopGood; amount: number } | null = null;
  for (const npc of Object.values(NPCS)) {
    if (!npc.shopGoods) continue;
    for (const good of npc.shopGoods) {
      const rw = good.rewards.find((r) => r.herbId === id);
      if (rw) {
        matchedVendor = { npc, good, amount: rw.amount };
        break;
      }
    }
    if (matchedVendor) break;
  }

  if (acq.tier === 'npc_shop') {
    const npc = acq.vendorNpcId ? NPCS[acq.vendorNpcId] : matchedVendor?.npc;
    const good = matchedVendor?.good;
    const amt = matchedVendor?.amount || 1;
    const steps: string[] = [
      `Bước 1: Di chuyển đến Quảng Trường Làng (nút "Làng" ở thanh bản đồ trên cùng).`,
      npc
        ? `Bước 2: Chọn gặp ${npc.name} (${npc.role}) rồi nhấn nút "Mua Nguyên Liệu".`
        : `Bước 2: Tìm thương nhân chuyên trách tại Quảng Trường Làng.`,
      good
        ? `Bước 3: Mua "${good.title}" với giá ${good.cost} Vàng để thu ngay +${amt} ${herb.name}.`
        : `Bước 3: Chọn gói hàng tương ứng để thu ngay ${herb.name} vào túi.`,
    ];
    return {
      subType,
      subTypeLabel,
      tier: acq.tier,
      tierLabel: acq.tierLabel,
      summaryLocation: npc ? `Quảng Trường Làng → ${npc.name}` : acq.sourceLabel,
      steps,
      targetScene: 'plaza',
      vendorNpcId: npc?.id,
      vendorGoodTitle: good?.title,
      vendorGoodCost: good?.cost,
    };
  }

  const targetScene = getIngredientMapScene(id);
  const mapName = GATHERING_SCENES_META[targetScene].name;

  const rateNote =
    acq.tier === 'easy'
      ? 'Tỷ lệ xuất hiện CAO — thường mọc sẵn ngay khi vào bản đồ.'
      : acq.tier === 'medium'
        ? 'Tỷ lệ xuất hiện TRUNG BÌNH — nếu chưa thấy, nhấn "Tìm Thêm" để quét khu vực mới.'
        : 'Nguyên liệu HIẾM (có viền tím sáng) — hãy nhấn "Tìm Thêm" nhiều lượt hoặc ghé lại vào ngày mới.';

  const steps: string[] = [
    `Bước 1: Mở mục Bản Đồ trên thanh điều hướng và chọn khu vực ${mapName}.`,
    `Bước 2: Nhấn trực tiếp vào biểu tượng ${herb.name} trên cảnh để thu thập. ${rateNote}`,
  ];

  if (matchedVendor) {
    steps.push(
      `Mẹo nhanh: Bạn cũng có thể gặp ${matchedVendor.npc.name} ở Quảng Trường Làng, mua "${matchedVendor.good.title}" (${matchedVendor.good.cost} Vàng) để lấy ngay +${matchedVendor.amount} cái.`,
    );
  } else {
    steps.push(
      `Mẹo: Mua nâng cấp "Giỏ Mây Phép Thuật" trong Dược Thư để có cơ hội thu nhân đôi số lượng mỗi lần nhặt.`,
    );
  }

  return {
    subType,
    subTypeLabel,
    tier: acq.tier,
    tierLabel: acq.tierLabel,
    summaryLocation: matchedVendor
      ? `${mapName} (hoặc mua ở ${matchedVendor.npc.name})`
      : mapName,
    steps,
    targetScene,
    vendorNpcId: matchedVendor?.npc.id,
    vendorGoodTitle: matchedVendor?.good.title,
    vendorGoodCost: matchedVendor?.good.cost,
  };
}

export const VIAL_ORDER: VialShapeId[] = ['round', 'teardrop', 'gourd', 'star'];

export const VIALS: Record<VialShapeId, VialDef> = {
  round: {
    id: 'round',
    name: 'Lọ Tròn Cổ Điển',
    emptyImg: '/assets/sprites/vial_empty_round.webp',
    unitPrice: 4,
    bonusMultiplier: 1.0,
    description: 'Bình cầu thủy tinh thổi tay mộc mạc, giữ nhiệt thảo dược ổn định.',
    unlockedByDefault: true,
  },
  teardrop: {
    id: 'teardrop',
    name: 'Lọ Bình Tam Giác',
    emptyImg: '/assets/sprites/vial_empty_flask.webp',
    unitPrice: 6,
    bonusMultiplier: 1.08,
    description: 'Bình chóp nón cổ điển giúp tinh chất cô đọng hơn (+8% giá trị).',
    unlockedByDefault: true,
  },
  gourd: {
    id: 'gourd',
    name: 'Lọ Ống Thử Thuốc',
    emptyImg: '/assets/sprites/vial_empty_tube.webp',
    unitPrice: 8,
    bonusMultiplier: 1.15,
    description: 'Ống thủy tinh gọn nhẹ được các mạo hiểm giả ưa chuộng mang theo đường dài (+15% giá trị).',
    unlockedByDefault: true,
  },
  star: {
    id: 'star',
    name: 'Lọ Trái Tim Pha Lê',
    emptyImg: '/assets/sprites/vial_empty_heart.webp',
    unitPrice: 11,
    bonusMultiplier: 1.22,
    description: 'Lọ hình trái tim trong suốt lưu giữ ánh ma thuật dịu dàng (+22% giá trị).',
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
    basePrice: 22,
    effectTag: 'Hồi Sinh Lực',
    description: 'Vị ngọt dịu bạc hà hòa cùng sinh lực nấm đỏ, chữa lành vết trầy xước sau những chuyến đi săn.',
  },
  moonlight_mana: {
    id: 'moonlight_mana',
    name: 'Thuốc Ma Lực Ánh Trăng',
    ingredients: ['moonbloom', 'crystal_moss'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#c7d2fe',
    basePrice: 28,
    effectTag: 'Phục Hồi Ma Lực',
    description: 'Chất lỏng xanh tím lấp lánh bụi sao, tiếp thêm nguồn phép thuật tinh khiết.',
  },
  hearthfire_tonic: {
    id: 'hearthfire_tonic',
    name: 'Thuốc Ấm Lòng Mùa Đông',
    ingredients: ['emberberry', 'wild_honey'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fde68a',
    basePrice: 23,
    effectTag: 'Giữ Ấm & Giảm Đau',
    description: 'Uống một ngụm thấy như đang ngồi bên bếp lửa hồng, xua tan mệt mỏi và giá rét.',
  },
  forest_antidote: {
    id: 'forest_antidote',
    name: 'Thuốc Giải Độc Rừng Xanh',
    ingredients: ['dewmint', 'crystal_moss'],
    liquidColor: '#10b981',
    liquidHighlight: '#a7f3d0',
    basePrice: 25,
    effectTag: 'Thanh Tẩy Độc Tố',
    description: 'Trong vắt như ngọc bích, hóa giải nhanh nọc độc đầm lầy và côn trùng rừng sâu.',
  },
  slumbermist_tea: {
    id: 'slumbermist_tea',
    name: 'Trà Sương Ngủ Ngon',
    ingredients: ['moonbloom', 'wild_honey'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ddd6fe',
    basePrice: 27,
    effectTag: 'An Thần Ngủ Ngon',
    description: 'Hương hoa đêm dịu nhẹ cùng mật ong rừng, mang đến giấc ngủ êm đềm không mộng mị.',
  },
  lionheart_potion: {
    id: 'lionheart_potion',
    name: 'Thuốc Dũng Khí Sư Tử',
    ingredients: ['emberberry', 'crimson_cap'],
    liquidColor: '#dc2626',
    liquidHighlight: '#fcd34d',
    basePrice: 30,
    effectTag: 'Tăng Sức Bền',
    description: 'Sắc đỏ rực lửa giúp bước chân vững vàng hơn khi đối mặt quái vật nơi hang sâu.',
  },
  owleye_philter: {
    id: 'owleye_philter',
    name: 'Thuốc Tầm Nhìn Đêm',
    ingredients: ['moonbloom', 'dewmint', 'crystal_moss'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#bae6fd',
    basePrice: 41,
    effectTag: 'Nhìn Xuyên Bóng Tối',
    description: 'Ba tầng ánh sáng xanh lam xoay nhẹ trong bình, giúp nhìn rõ từng ngọn cỏ lúc nửa đêm.',
  },
  sacred_panacea: {
    id: 'sacred_panacea',
    name: 'Thần Dược Rừng Thiêng',
    ingredients: ['crimson_cap', 'moonbloom', 'wild_honey'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 50,
    effectTag: 'Trị Thương Toàn Diện',
    description: 'Tinh hoa của khu rừng cổ xưa: phục hồi cả thể xác lẫn tinh thần chỉ trong một giọt.',
  },
  azure_frost_draught: {
    id: 'azure_frost_draught',
    name: 'Thuốc Sương Băng Thanh Nhiệt',
    ingredients: ['bluebell', 'frostberry'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 28,
    effectTag: 'Hạ Nhiệt & Tỉnh Táo',
    description: 'Tinh chất hoa chuông xanh kết hợp quả mọng băng giá giúp đầu óc minh mẫn tức thì.',
  },
  sunburst_nectar: {
    id: 'sunburst_nectar',
    name: 'Mật Nắng Ban Mai',
    ingredients: ['sunflower', 'golden_apple'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef3c7',
    basePrice: 34,
    effectTag: 'Hồi Phục Thể Lực',
    description: 'Sắc vàng rực rỡ từ hướng dương và táo vàng rừng thiêng, tràn đầy sinh lực ấm áp.',
  },
  clover_fortune_brew: {
    id: 'clover_fortune_brew',
    name: 'Linh Dược May Mắn',
    ingredients: ['clover', 'silverleaf'],
    liquidColor: '#16a34a',
    liquidHighlight: '#dcfce7',
    basePrice: 31,
    effectTag: 'Khí Vận Hanh Thông',
    description: 'Món bùa hộ mệnh dạng lỏng được các mạo hiểm giả săn đón trước mỗi chuyến thám hiểm.',
  },
  starlight_elixir: {
    id: 'starlight_elixir',
    name: 'Tinh Chất Lan Đêm Tinh Tú',
    ingredients: ['night_orchid', 'glowfern', 'silverleaf'],
    liquidColor: '#6d28d9',
    liquidHighlight: '#ede9fe',
    basePrice: 51,
    effectTag: 'Tăng Cường Ma Thuật',
    description: 'Phát sáng dịu dàng như bầu trời đêm đầy sao, nâng cao tối đa sức mạnh phép thuật.',
  },
  mandrake_vigor: {
    id: 'mandrake_vigor',
    name: 'Cao Nhân Sâm Bền Bỉ',
    ingredients: ['mandrake', 'chestnut', 'briar'],
    liquidColor: '#b45309',
    liquidHighlight: '#fde68a',
    basePrice: 45,
    effectTag: 'Cường Hóa Gân Cốt',
    description: 'Bài thuốc cổ truyền giúp chịu đựng đường dài và chống chịu sương gió.',
  },
  scarlet_vital_wine: {
    id: 'scarlet_vital_wine',
    name: 'Rượu Hồng Lựu Phục Hồi',
    ingredients: ['pomegranate', 'golden_apple', 'wild_honey'],
    liquidColor: '#be123c',
    liquidHighlight: '#ffe4e6',
    basePrice: 48,
    effectTag: 'Tái Tạo Sinh Lực',
    description: 'Hương vị thơm lừng của lựu đỏ và táo vàng, giúp vết thương nặng khép miệng nhanh chóng.',
  },
  moondust_serenity: {
    id: 'moondust_serenity',
    name: 'Thuốc Bụi Trăng Tĩnh Tâm',
    ingredients: ['moondust', 'moonbloom'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 34,
    effectTag: 'Định Thần & Hồi Mana',
    description: 'Muối ánh trăng hòa tan cùng cánh hoa đêm, làm dịu tâm trí ngay lập tức.',
  },
  amber_warmth_balm: {
    id: 'amber_warmth_balm',
    name: 'Cao Hổ Phách Quế Ấm',
    ingredients: ['amber_resin', 'cinnamon_bark', 'wild_honey'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef3c7',
    basePrice: 53,
    effectTag: 'Xua Lạnh & Bồi Bổ',
    description: 'Nhựa hổ phách sánh quyện cùng quế thơm, giữ ấm cơ thể suốt những đêm tuyết rơi.',
  },
  glacier_clarity_draft: {
    id: 'glacier_clarity_draft',
    name: 'Tinh Dầu Băng Ngọc Minh Mẫn',
    ingredients: ['ice_crystal', 'bluebell'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#e0f2fe',
    basePrice: 36,
    effectTag: 'Hạ Nhiệt & Sáng Suốt',
    description: 'Tinh thể băng tan trong hương hoa chuông xanh, giúp đầu óc tỉnh táo như ban mai.',
  },
  nacre_purifier: {
    id: 'nacre_purifier',
    name: 'Thuốc Xà Cừ Thanh Tẩy',
    ingredients: ['pearl_shell', 'dewmint', 'white_ash'],
    liquidColor: '#ec4899',
    liquidHighlight: '#fce7f3',
    basePrice: 51,
    effectTag: 'Giải Độc Tuyệt Đối',
    description: 'Ánh xà cừ hòa tro trắng và bạc hà sương, cuốn trôi mọi độc tố rừng sâu.',
  },
  astral_nebula_philter: {
    id: 'astral_nebula_philter',
    name: 'Thuốc Tinh Tú Ngân Hà',
    ingredients: ['star_ash', 'night_orchid', 'golden_salt'],
    liquidColor: '#7c3aed',
    liquidHighlight: '#ede9fe',
    basePrice: 58,
    effectTag: 'Khai Mở Ma Lực',
    description: 'Chất lỏng xoay nhẹ bụi sao lam tím lấp lánh, bảo vật được giới học giả săn tìm.',
  },
  crimson_petal_cordial: {
    id: 'crimson_petal_cordial',
    name: 'Hồng Dược Cánh Hoa Nắng',
    ingredients: ['dried_petals', 'sun_pollen', 'pomegranate'],
    liquidColor: '#e11d48',
    liquidHighlight: '#ffe4e6',
    basePrice: 55,
    effectTag: 'Phục Hồi Sắc Khí',
    description: 'Thơm ngát hương hoa hồng khô và phấn nắng, giúp người bệnh hồng hào tươi tắn.',
  },
  emberheart_forge_tonic: {
    id: 'emberheart_forge_tonic',
    name: 'Thuốc Than Hồng Lò Rèn',
    ingredients: ['ember_coal', 'cedar_chips', 'emberberry'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fed7aa',
    basePrice: 51,
    effectTag: 'Sức Bền Chiến Binh',
    description: 'Công thức đặc chế cho thợ rèn và kỵ sĩ tuần tra với sức nóng bền bỉ.',
  },
  cardamom_peace_tea: {
    id: 'cardamom_peace_tea',
    name: 'Trà Bạch Đậu Khấu An Nhiên',
    ingredients: ['cardamom_seed', 'sweet_root'],
    liquidColor: '#65a30d',
    liquidHighlight: '#ecfccb',
    basePrice: 33,
    effectTag: 'An Thần Thư Giãn',
    description: 'Hương hạt bạch đậu khấu dịu nhẹ hòa cùng vị ngọt tự nhiên của rễ bạch mộc.',
  },
  ancient_root_infusion: {
    id: 'ancient_root_infusion',
    name: 'Tinh Chất Bột Rừng Cổ',
    ingredients: ['herb_powder', 'mandrake', 'golden_salt'],
    liquidColor: '#15803d',
    liquidHighlight: '#dcfce7',
    basePrice: 56,
    effectTag: 'Cường Hóa Thể Lực',
    description: 'Bột thảo mộc cô đặc cùng nhân sâm rừng, bài thuốc quý cho chuyến thám hiểm dài ngày.',
  },
  silverfin_mist_elixir: {
    id: 'silverfin_mist_elixir',
    name: 'Thuốc Vảy Bạc Lướt Sương',
    ingredients: ['silver_scale', 'silverleaf', 'glowfern'],
    liquidColor: '#3b82f6',
    liquidHighlight: '#dbeafe',
    basePrice: 55,
    effectTag: 'Nhanh Nhẹn & Tàng Hình',
    description: 'Vảy cá bạc và dương xỉ phát sáng giúp bước chân thợ săn nhẹ như làn sương sớm.',
  },
  ruby_elixir_dust: {
    id: 'ruby_elixir_dust',
    name: 'Hồng Ngọc Phấn Dược',
    ingredients: ['ruby_dust', 'crimson_rose'],
    liquidColor: '#e11d48',
    liquidHighlight: '#ffe4e6',
    basePrice: 42,
    effectTag: 'Hồi Sinh Lực Cao Cấp',
    description: 'Bột hồng ngọc hòa cùng cánh hoa hồng nhung, hồi phục vết thương sâu tức thì.',
  },
  lavender_calm_mist: {
    id: 'lavender_calm_mist',
    name: 'Sương Oải Hương Êm Ái',
    ingredients: ['lavender', 'sea_salt'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ede9fe',
    basePrice: 36,
    effectTag: 'Thư Giãn & An Giấc',
    description: 'Hương oải hương tím hòa tan cùng muối ngọc lam, xua tan mọi lo âu mệt mỏi.',
  },
  emerald_warden_draught: {
    id: 'emerald_warden_draught',
    name: 'Ngọc Lục Bảo Hộ Thân',
    ingredients: ['emerald_shard', 'sage_root', 'jade_carapace'],
    liquidColor: '#10b981',
    liquidHighlight: '#d1fae5',
    basePrice: 66,
    effectTag: 'Giáp Phép Bảo Vệ',
    description: 'Tinh thể ngọc lục bảo kết hợp giáp cuốn xanh, tạo lớp khiên ma thuật quanh cơ thể.',
  },
  star_anise_winter_brew: {
    id: 'star_anise_winter_brew',
    name: 'Rượu Hồi Ấm Gió Đông',
    ingredients: ['star_anise', 'honeycomb', 'copper_curls'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef3c7',
    basePrice: 59,
    effectTag: 'Chống Rét & Bồi Bổ',
    description: 'Vị thơm nồng của hoa hồi, sáp mật ong và vỏ đồng bào giúp giữ ấm suốt ngày tuyết rơi.',
  },
  skyfeather_breeze: {
    id: 'skyfeather_breeze',
    name: 'Tinh Chất Lông Vũ Khinh Công',
    ingredients: ['sky_feather', 'dew_wing'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#e0f2fe',
    basePrice: 45,
    effectTag: 'Chạy Nhanh & Nhẹ Bước',
    description: 'Lông chim trời và cánh chuồn chuồn trong suốt, khiến từng bước chạy lướt như cơn gió.',
  },
  ghost_shroom_veil: {
    id: 'ghost_shroom_veil',
    name: 'Nấm Trắng Ẩn Thân',
    ingredients: ['ghost_shroom', 'night_berry', 'moon_eggshell'],
    liquidColor: '#64748b',
    liquidHighlight: '#f1f5f9',
    basePrice: 62,
    effectTag: 'Ẩn Mình Trong Sương',
    description: 'Giúp cung thủ và thợ săn hòa lẫn vào sương mù mà lũ quái vật không thể phát hiện.',
  },
  morpho_dream_tonic: {
    id: 'morpho_dream_tonic',
    name: 'Cánh Bướm Lam Mộng Đẹp',
    ingredients: ['morpho_wing', 'rose_salt'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 44,
    effectTag: 'Bình An & Mơ Đẹp',
    description: 'Ánh xanh rắc bụi vàng từ cánh bướm hòa cùng muối hồng, xoa dịu tâm hồn.',
  },
  amber_fossil_vigor: {
    id: 'amber_fossil_vigor',
    name: 'Hổ Phách Cổ Thụ Bền Bỉ',
    ingredients: ['fossil_amber', 'stag_horn', 'rhino_shell'],
    liquidColor: '#b45309',
    liquidHighlight: '#fde68a',
    basePrice: 69,
    effectTag: 'Sức Mạnh Vô Song',
    description: 'Nhựa cổ thụ nghìn năm cô đặc cùng giáp bọ sừng, tăng thể lực vượt trội.',
  },
  glow_grub_beacon: {
    id: 'glow_grub_beacon',
    name: 'Ánh Đom Đóm Dẫn Lối',
    ingredients: ['glow_grub', 'prism_flakes'],
    liquidColor: '#06b6d4',
    liquidHighlight: '#cffafe',
    basePrice: 41,
    effectTag: 'Phát Sáng Hang Tối',
    description: 'Lọ thuốc phát sáng rực rỡ sắc lam ngọc, soi sáng mọi hang động sâu thẳm.',
  },
  astral_mandrake_essence: {
    id: 'astral_mandrake_essence',
    name: 'Sâm Tinh Tú Huyền Ảo',
    ingredients: ['astral_root', 'nebula_powder', 'fairy_orchid'],
    liquidColor: '#9333ea',
    liquidHighlight: '#f3e8ff',
    basePrice: 76,
    effectTag: 'Hồi Phục Toàn Phần',
    description: 'Tinh hoa bậc nhất của rừng thiêng: phục hồi ma lực lẫn sinh lực cực đại.',
  },
  glacial_lotus_serum: {
    id: 'glacial_lotus_serum',
    name: 'Liên Hoa Băng Giá Tĩnh Tâm',
    ingredients: ['glacial_lotus', 'frost_fern'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 53,
    effectTag: 'Kháng Hỏa & Tỉnh Táo',
    description: 'Đóa sen băng tan vào lá dương xỉ tuyết, giúp chiến binh miễn nhiễm hơi nóng hang rồng.',
  },
  midnight_prism_elixir: {
    id: 'midnight_prism_elixir',
    name: 'Hắc Hoa Cầu Vồng Ánh Sao',
    ingredients: ['midnight_petal', 'prism_soot', 'prism_wing'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#fdf2f8',
    basePrice: 75,
    effectTag: 'Khai Mở Linh Thị',
    description: 'Tỏa ánh cầu vồng lấp lánh trên nền đêm huyền bí, được các đại pháp sư săn lùng.',
  },
  serpent_kelp_vitality: {
    id: 'serpent_kelp_vitality',
    name: 'Tảo Đỏ Xà Đằng Hồi Sinh',
    ingredients: ['crimson_kelp', 'serpent_vine', 'emerald_scarab'],
    liquidColor: '#dc2626',
    liquidHighlight: '#d1fae5',
    basePrice: 72,
    effectTag: 'Tái Sinh Gân Cốt',
    description: 'Sự hòa quyện giữa tảo đỏ Suối Ngọc và dây leo xanh, chữa lành chấn thương nặng.',
  },
  golden_cocoon_blessing: {
    id: 'golden_cocoon_blessing',
    name: 'Kén Vàng Tái Tạo Sinh Khí',
    ingredients: ['golden_cocoon', 'glow_spores', 'moon_succulent'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 82,
    effectTag: 'Thần Dược Tối Thượng',
    description: 'Bảo vật trứ danh của Tiệm Thuốc Rừng Sương: phục hồi toàn diện và mang lại vận may rực rỡ.',
  },
  lantern_berry_glow: {
    id: 'lantern_berry_glow',
    name: 'Thuốc Đèn Lồng Rừng Sáng',
    ingredients: ['lantern_berry', 'sun_tendril'],
    liquidColor: '#f97316',
    liquidHighlight: '#ffedd5',
    basePrice: 37,
    effectTag: 'Soi Sáng & Ấm Áp',
    description: 'Tỏa ánh cam dịu ấm như chiếc đèn lồng giữa rừng khuya, giúp chống lạnh và nhìn rõ đường.',
  },
  chamomile_marigold_tea: {
    id: 'chamomile_marigold_tea',
    name: 'Trà Cúc Vạn Thọ An Giấc',
    ingredients: ['chamomile', 'marigold'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 34,
    effectTag: 'Thư Thái & Ngủ Sâu',
    description: 'Hương cúc trắng hòa cùng cánh vạn thọ cam vàng, xoa dịu cơn đau đầu và giúp ngủ êm.',
  },
  opal_lotus_elixir: {
    id: 'opal_lotus_elixir',
    name: 'Thạch Anh Đài Sen Thanh Tịnh',
    ingredients: ['opal_quartz', 'lotus_pod', 'dried_sage'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 64,
    effectTag: 'Định Tâm & Giải Ma',
    description: 'Tinh chất đá ngũ sắc hòa quyện hạt sen và xô thơm, thanh lọc tinh thần khỏi mộng mị.',
  },
  violet_stardust_draught: {
    id: 'violet_stardust_draught',
    name: 'Mộng Tím Bụi Sao Suối Ngọc',
    ingredients: ['violet_stardust', 'cicada_green_wing'],
    liquidColor: '#a855f7',
    liquidHighlight: '#f3e8ff',
    basePrice: 51,
    effectTag: 'Hồi Phục Ma Lực',
    description: 'Bột sao tím và cánh ve ngọc tan vào nhau tạo dòng thuốc óng ánh dành cho pháp sư.',
  },
  emerald_droplet_balm: {
    id: 'emerald_droplet_balm',
    name: 'Cao Nhựa Ngọc Lục Chữa Lành',
    ingredients: ['emerald_droplet', 'coral_moss', 'ruby_isopod'],
    liquidColor: '#10b981',
    liquidHighlight: '#d1fae5',
    basePrice: 61,
    effectTag: 'Chữa Thương Tức Thì',
    description: 'Nhựa ngọc lục bảo kết hợp rêu san hô giúp khép miệng vết thương nhanh chóng.',
  },
  azure_weevil_swiftness: {
    id: 'azure_weevil_swiftness',
    name: 'Thuốc Lam Ngọc Lướt Gió',
    ingredients: ['azure_weevil', 'silver_plume', 'maple_wing'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 62,
    effectTag: 'Khinh Công & Phản Xạ',
    description: 'Giúp cơ thể nhẹ nhàng tựa cánh phong bay, tăng tốc độ và sự chuẩn xác khi săn bắn.',
  },
  teal_kelp_breath: {
    id: 'teal_kelp_breath',
    name: 'Lọ Rong Lam Thở Nước',
    ingredients: ['teal_seaweed', 'frost_leg'],
    liquidColor: '#0d9488',
    liquidHighlight: '#ccfbf1',
    basePrice: 44,
    effectTag: 'Hô Hấp & Giải Nhiệt',
    description: 'Tạo luồng hơi mát dịu trong phổi, rất hữu ích khi vượt đầm lầy hay hang ẩm.',
  },
  garlic_thorn_ward: {
    id: 'garlic_thorn_ward',
    name: 'Thuốc Tỏi Tím Trừ Chướng Khí',
    ingredients: ['moon_garlic', 'thorn_crown', 'shadow_ivy'],
    liquidColor: '#7e22ce',
    liquidHighlight: '#bbf7d0',
    basePrice: 58,
    effectTag: 'Kháng Độc & Hộ Mệnh',
    description: 'Bài thuốc bảo hộ truyền thống chống lại hơi độc và chướng khí nơi rừng sâu.',
  },
  honey_cane_vigor: {
    id: 'honey_cane_vigor',
    name: 'Mật Mía Quế Cuộn Bồi Bổ',
    ingredients: ['honey_cane', 'cinnamon_quill', 'speckled_bean'],
    liquidColor: '#b45309',
    liquidHighlight: '#fef08a',
    basePrice: 56,
    effectTag: 'Đại Bổ Sinh Lực',
    description: 'Vị ngọt mía mật hòa quế thơm và đậu đốm sao, nạp đầy năng lượng cho chuyến đi dài.',
  },
  magenta_grub_luminescence: {
    id: 'magenta_grub_luminescence',
    name: 'Hào Quang Tím Rừng Khuya',
    ingredients: ['magenta_grub', 'crimson_thistle', 'opal_quartz'],
    liquidColor: '#d946ef',
    liquidHighlight: '#fae8ff',
    basePrice: 69,
    effectTag: 'Thức Tỉnh Linh Lực',
    description: 'Phát ánh sáng hồng tím mê hoặc trong lọ thủy tinh, tăng mạnh cảm nhận phép thuật.',
  },
  breeze_speckle_tonic: {
    id: 'breeze_speckle_tonic',
    name: 'Thuốc Gió Nhẹ Đậu Đốm Sao',
    ingredients: ['maple_wing', 'speckled_bean'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef3c7',
    basePrice: 36,
    effectTag: 'Bền Sức & Nhẹ Bước',
    description: 'Cân bằng giữa hạt đậu giàu đạm và cánh phong nhẹ gió cho người đi đường xa.',
  },
  cinnamon_honey_cordial: {
    id: 'cinnamon_honey_cordial',
    name: 'Rượu Quế Cuộn Mật Rừng',
    ingredients: ['cinnamon_quill', 'wild_honey'],
    liquidColor: '#b45309',
    liquidHighlight: '#ffedd5',
    basePrice: 37,
    effectTag: 'Ấm Bụng & Khoan Khoái',
    description: 'Mùi quế cay dịu quyện mật ong nguyên chất, làm ấm cơ thể sau cơn mưa rào.',
  },
  sage_coral_mist: {
    id: 'sage_coral_mist',
    name: 'Sương Xô Thơm Rêu San Hô',
    ingredients: ['dried_sage', 'coral_moss'],
    liquidColor: '#10b981',
    liquidHighlight: '#d1fae5',
    basePrice: 41,
    effectTag: 'Thanh Nhiệt & An Tâm',
    description: 'Làm dịu cơn nóng sốt và giải tỏa căng thẳng cho các học giả đọc sách khuya.',
  },
  iron_carapace_fortifier: {
    id: 'iron_carapace_fortifier',
    name: 'Hợp Dược Giáp Đồng Thép Đỏ',
    ingredients: ['iron_pincer', 'copper_carapace'],
    liquidColor: '#991b1b',
    liquidHighlight: '#fed7aa',
    basePrice: 48,
    effectTag: 'Cường Hóa Cơ Bắp',
    description: 'Bột giáp bọ đồng và càng thép tạo lớp sinh khí cứng cáp bảo vệ người cận chiến.',
  },
  ember_caterpillar_heat: {
    id: 'ember_caterpillar_heat',
    name: 'Tinh Chất Sâu Lửa Than Hồng',
    ingredients: ['ember_caterpillar', 'ember_coal'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fef08a',
    basePrice: 47,
    effectTag: 'Kháng Băng Giá',
    description: 'Giữ thân nhiệt ổn định ngay cả trên đỉnh núi tuyết quanh năm đóng băng.',
  },
  shadow_whisker_stealth: {
    id: 'shadow_whisker_stealth',
    name: 'Mực Ảnh Râu Bạc Ẩn Mình',
    ingredients: ['shadow_whisker', 'obsidian_dust'],
    liquidColor: '#334155',
    liquidHighlight: '#e2e8f0',
    basePrice: 50,
    effectTag: 'Tĩnh Lặng Tuyệt Đối',
    description: 'Làm mờ dấu chân và tiếng động khi di chuyển trong hang đá tối.',
  },
  hollow_comb_nectar: {
    id: 'hollow_comb_nectar',
    name: 'Mật Tổ Ong Mía Rừng Ngọt',
    ingredients: ['hollow_comb', 'honey_cane'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 39,
    effectTag: 'Hồi Thể Lực Nhanh',
    description: 'Nước mật vàng sóng sánh thơm mùi sáp ong khô và mía ngọt vùng suối.',
  },
  fuzzy_pod_slumber: {
    id: 'fuzzy_pod_slumber',
    name: 'Trà Kén Nhung Hoa Cúc Êm',
    ingredients: ['fuzzy_pod', 'chamomile'],
    liquidColor: '#ca8a04',
    liquidHighlight: '#fef3c7',
    basePrice: 36,
    effectTag: 'Ngủ Say Không Mộng Mị',
    description: 'Vị êm ái như chăn nhung ấm áp ru giấc ngủ sâu cho người mất ngủ lâu ngày.',
  },
  amber_nymph_renewal: {
    id: 'amber_nymph_renewal',
    name: 'Dịch Lột Xác Táo Vàng Thiêng',
    ingredients: ['amber_nymph', 'golden_apple'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 50,
    effectTag: 'Phục Hồi Thanh Xuân',
    description: 'Biểu tượng của sự thay mới, giúp làn da và gân cốt hồi sinh sau mệt mỏi.',
  },
  pomegranate_ruby_elixir: {
    id: 'pomegranate_ruby_elixir',
    name: 'Hồng Lựu Bọ Cuốn Bổ Huyết',
    ingredients: ['pomegranate', 'ruby_isopod'],
    liquidColor: '#be123c',
    liquidHighlight: '#ffe4e6',
    basePrice: 45,
    effectTag: 'Bổ Máu Tức Thì',
    description: 'Sắc đỏ rượu vang đậm đặc giúp bù đắp lượng máu mất đi khi chiến đấu.',
  },
  chestnut_cedar_balm: {
    id: 'chestnut_cedar_balm',
    name: 'Cao Hạt Dẻ Gỗ Tuyết Tùng',
    ingredients: ['chestnut', 'cedar_chips'],
    liquidColor: '#78350f',
    liquidHighlight: '#fde68a',
    basePrice: 37,
    effectTag: 'Dưỡng Khớp & Ấm Da',
    description: 'Mùi gỗ ấm dễ chịu giúp bác thợ rèn và người cao tuổi giảm ê ẩm xương khớp.',
  },
  briar_thorn_shield: {
    id: 'briar_thorn_shield',
    name: 'Thuốc Gai Tầm Xuân Hộ Mệnh',
    ingredients: ['briar', 'thorn_crown'],
    liquidColor: '#15803d',
    liquidHighlight: '#bbf7d0',
    basePrice: 42,
    effectTag: 'Phản Chấn & Kháng Độc',
    description: 'Tạo lớp khí gai bảo vệ nhẹ quanh cơ thể khi băng qua bụi rậm độc hại.',
  },
  silver_plume_zephyr: {
    id: 'silver_plume_zephyr',
    name: 'Lông Bạc Thiên Thanh Lướt Mây',
    ingredients: ['silver_plume', 'sky_feather'],
    liquidColor: '#38bdf8',
    liquidHighlight: '#f8fafc',
    basePrice: 51,
    effectTag: 'Khinh Công Tối Đa',
    description: 'Hai loại lông vũ quý hòa quyện cho bước nhảy nhẹ bẫng vượt khe suối rộng.',
  },
  moon_garlic_immunity: {
    id: 'moon_garlic_immunity',
    name: 'Tỏi Tím Bạc Hà Trừ Cảm Mạo',
    ingredients: ['moon_garlic', 'dewmint', 'sea_salt'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ccfbf1',
    basePrice: 53,
    effectTag: 'Kháng Bệnh Toàn Diện',
    description: 'Bài thuốc dân gian quý hóa giúp tăng đề kháng trước sương muối mùa đông.',
  },
  frost_leg_glacier_mint: {
    id: 'frost_leg_glacier_mint',
    name: 'Băng Hà Bạc Hà Giải Nhiệt',
    ingredients: ['frost_leg', 'ice_crystal', 'dewmint'],
    liquidColor: '#06b6d4',
    liquidHighlight: '#e0f2fe',
    basePrice: 58,
    effectTag: 'Thanh Mát & Tốc Độ',
    description: 'Làm mát dòng máu đang sôi sục và tăng tốc độ phản xạ trong vài canh giờ.',
  },
  crimson_thistle_vital: {
    id: 'crimson_thistle_vital',
    name: 'Hoa Kế Hồng Ngọc Hồi Sinh',
    ingredients: ['crimson_thistle', 'crimson_rose', 'ruby_dust'],
    liquidColor: '#e11d48',
    liquidHighlight: '#fecdd3',
    basePrice: 64,
    effectTag: 'Đại Hồi Sinh Lực',
    description: 'Ba sắc đỏ hòa quyện tạo nên lọ thuốc hồi máu cao cấp bậc nhất vùng Rừng Sương.',
  },
  shadow_ivy_night_brew: {
    id: 'shadow_ivy_night_brew',
    name: 'Thường Xuân Đêm Đen Tịnh Tâm',
    ingredients: ['shadow_ivy', 'night_berry', 'moonbloom'],
    liquidColor: '#4338ca',
    liquidHighlight: '#e0e7ff',
    basePrice: 59,
    effectTag: 'Ẩn Thân & Ma Lực',
    description: 'Lá thường xuân tối màu kết hợp trái đêm giúp phù thủy hòa mình vào bóng trăng.',
  },
  lotus_pod_opal_tea: {
    id: 'lotus_pod_opal_tea',
    name: 'Trà Sen Thạch Anh Bạch Đậu Khấu',
    ingredients: ['lotus_pod', 'opal_quartz', 'cardamom_seed'],
    liquidColor: '#818cf8',
    liquidHighlight: '#fef9c3',
    basePrice: 61,
    effectTag: 'Khai Trí & An Thần',
    description: 'Giúp trí óc minh mẫn suốt đêm khi giải mã các bản thảo phép thuật cổ.',
  },
  cicada_prism_melody: {
    id: 'cicada_prism_melody',
    name: 'Khúc Hát Ve Ngọc Bảy Sắc',
    ingredients: ['cicada_green_wing', 'prism_wing', 'moondust'],
    liquidColor: '#34d399',
    liquidHighlight: '#fdf2f8',
    basePrice: 69,
    effectTag: 'Ngân Vang & Hồi Ma Lực',
    description: 'Lắc nhẹ lọ thuốc sẽ nghe tiếng ngân trong trẻo như cánh ve dưới ánh trăng.',
  },
  sun_tendril_marigold_gold: {
    id: 'sun_tendril_marigold_gold',
    name: 'Vạn Thọ Hướng Dương Tỏa Nắng',
    ingredients: ['sun_tendril', 'marigold', 'sun_pollen'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 56,
    effectTag: 'Hào Quang Bình Minh',
    description: 'Mang ánh nắng rực rỡ xua tan u ám, chữa lành vết thương và nâng cao tinh thần.',
  },
  mistwood_quad_hearth: {
    id: 'mistwood_quad_hearth',
    name: 'Tứ Vị Bếp Ấm Rừng Sương',
    ingredients: ['crimson_cap', 'lantern_berry', 'cinnamon_quill', 'wild_honey'],
    liquidColor: '#ea580c',
    liquidHighlight: '#ffedd5',
    basePrice: 75,
    effectTag: 'Ấm Áp & Hồi Sinh Lực (4 vị)',
    description: 'Bốn hương vị rừng thu hòa quyện mang lại cảm giác ấm áp như ngồi bên lò sưởi.',
  },
  brookside_crystal_quartet: {
    id: 'brookside_crystal_quartet',
    name: 'Tứ Tinh Suối Ngọc Thanh Khiết',
    ingredients: ['dewmint', 'crystal_moss', 'emerald_droplet', 'opal_quartz'],
    liquidColor: '#14b8a6',
    liquidHighlight: '#ccfbf1',
    basePrice: 80,
    effectTag: 'Thanh Tẩy & Hồi Mana (4 vị)',
    description: 'Kết tinh tinh túy bốn mùa của dòng Suối Ngọc, rửa trôi mọi độc tố mệt mỏi.',
  },
  moonlit_garden_quartet: {
    id: 'moonlit_garden_quartet',
    name: 'Tứ Hoa Vườn Trăng Êm Dịu',
    ingredients: ['moonbloom', 'chamomile', 'lavender', 'moondust'],
    liquidColor: '#8b5cf6',
    liquidHighlight: '#ede9fe',
    basePrice: 76,
    effectTag: 'Thư Giãn Sâu & Định Thần (4 vị)',
    description: 'Hương hoa đêm thanh khiết đưa người uống vào giấc ngủ ngọt ngào không mộng mị.',
  },
  forest_warden_armor: {
    id: 'forest_warden_armor',
    name: 'Tứ Giáp Vệ Binh Cổ Thụ',
    ingredients: ['iron_pincer', 'copper_carapace', 'emerald_scarab', 'amber_resin'],
    liquidColor: '#b45309',
    liquidHighlight: '#d1fae5',
    basePrice: 92,
    effectTag: 'Khiên Thép Phép Thuật (4 vị)',
    description: 'Bốn lớp vỏ và nhựa cây quý tạo nên lớp giáp vô hình cực kỳ vững chắc.',
  },
  frost_wind_sprint: {
    id: 'frost_wind_sprint',
    name: 'Tứ Phong Băng Lam Siêu Tốc',
    ingredients: ['azure_weevil', 'frost_leg', 'silver_plume', 'maple_wing'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 87,
    effectTag: 'Tốc Độ Gió Cuốn (4 vị)',
    description: 'Cho phép mạo hiểm giả chạy băng băng qua đầm lầy và triền núi dốc đứng.',
  },
  crimson_heart_feast: {
    id: 'crimson_heart_feast',
    name: 'Tứ Ngọc Hồng Tâm Bổ Dưỡng',
    ingredients: ['pomegranate', 'crimson_rose', 'crimson_thistle', 'ruby_isopod'],
    liquidColor: '#be123c',
    liquidHighlight: '#ffe4e6',
    basePrice: 86,
    effectTag: 'Siêu Hồi Máu (4 vị)',
    description: 'Bốn nguyên liệu đỏ thẫm cô đặc thành giọt ngọc hồi phục sinh lực tức thì.',
  },
  golden_orchard_nectar: {
    id: 'golden_orchard_nectar',
    name: 'Ngũ Quả Vườn Nắng Hoàng Kim',
    ingredients: ['golden_apple', 'sunflower', 'honey_cane', 'marigold', 'sun_pollen'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef9c3',
    basePrice: 103,
    effectTag: 'Phú Quý & Tràn Đầy Sinh Lực (5 vị)',
    description: 'Năm vị ngọt vàng óng ả đem lại vận may và nguồn năng lượng dồi dào cả ngày.',
  },
  deep_cave_mineral_brew: {
    id: 'deep_cave_mineral_brew',
    name: 'Ngũ Khoáng Hang Đá Sâu',
    ingredients: ['obsidian_dust', 'citrine_chunk', 'emerald_shard', 'ruby_dust', 'opal_quartz'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#fef08a',
    basePrice: 113,
    effectTag: 'Cường Hóa Linh Lực Đá Quý (5 vị)',
    description: 'Tinh luyện từ năm loại đá quý hiếm, là báu vật của các học giả giả kim.',
  },
  twilight_wing_symphony: {
    id: 'twilight_wing_symphony',
    name: 'Ngũ Dực Hoàng Hôn Bay Bổng',
    ingredients: ['morpho_wing', 'dew_wing', 'cicada_green_wing', 'prism_wing', 'sky_feather'],
    liquidColor: '#ec4899',
    liquidHighlight: '#e0f2fe',
    basePrice: 117,
    effectTag: 'Hòa Nhạc Cánh Tiên (5 vị)',
    description: 'Năm đôi cánh óng ánh tan chảy thành dòng thuốc cầu vồng nhẹ hơn không khí.',
  },
  ancient_herb_pentad: {
    id: 'ancient_herb_pentad',
    name: 'Ngũ Căn Rễ Cổ Ngàn Năm',
    ingredients: ['mandrake', 'sage_root', 'dried_sage', 'sweet_root', 'astral_root'],
    liquidColor: '#15803d',
    liquidHighlight: '#dcfce7',
    basePrice: 111,
    effectTag: 'Trường Thọ & Bền Bỉ (5 vị)',
    description: 'Năm loại rễ cây quý hiếm ngâm ủ kỹ giúp phục hồi nguyên khí tổn hao.',
  },
  winter_spice_caravan: {
    id: 'winter_spice_caravan',
    name: 'Ngũ Hương Đoàn Lữ Hành Đông',
    ingredients: ['star_anise', 'cinnamon_quill', 'cardamom_seed', 'ember_coal', 'honeycomb'],
    liquidColor: '#9a3412',
    liquidHighlight: '#fde68a',
    basePrice: 100,
    effectTag: 'Chống Băng Tuyết (5 vị)',
    description: 'Hương gia vị ấm nồng kết hợp mật ong giúp thương nhân vượt đèo tuyết an toàn.',
  },
  kelp_coral_marine_draught: {
    id: 'kelp_coral_marine_draught',
    name: 'Ngũ Hải Suối Ngọc Xanh Thẳm',
    ingredients: ['crimson_kelp', 'teal_seaweed', 'coral_moss', 'pearl_shell', 'sea_salt'],
    liquidColor: '#0d9488',
    liquidHighlight: '#ccfbf1',
    basePrice: 106,
    effectTag: 'Thủy Tức & Thanh Lọc (5 vị)',
    description: 'Cho phép lặn lâu dưới hồ sâu và giữ hơi thở mát lạnh không bị ngạt.',
  },
  luminescent_night_lantern: {
    id: 'luminescent_night_lantern',
    name: 'Ngũ Quang Đom Đóm Rừng Đêm',
    ingredients: ['glow_grub', 'magenta_grub', 'glow_spores', 'lantern_berry', 'glowfern'],
    liquidColor: '#d946ef',
    liquidHighlight: '#ecfccb',
    basePrice: 115,
    effectTag: 'Soi Sáng Bóng Tối (5 vị)',
    description: 'Lọ thuốc phát quang rực rỡ năm sắc ánh sáng dịu không thu hút quái vật.',
  },
  witch_robe_ward_brew: {
    id: 'witch_robe_ward_brew',
    name: 'Ngũ Thảo Áo Choàng Hộ Pháp',
    ingredients: ['thorn_crown', 'shadow_ivy', 'moon_garlic', 'briar', 'night_orchid'],
    liquidColor: '#6d28d9',
    liquidHighlight: '#bbf7d0',
    basePrice: 109,
    effectTag: 'Kết Giới Phù Thủy (5 vị)',
    description: 'Tạo vòng kết giới thảo mộc đẩy lùi lời nguyền và tà khí rừng sâu.',
  },
  sixfold_blossom_perfume: {
    id: 'sixfold_blossom_perfume',
    name: 'Lục Hoa Hương Phép Tuyệt Mỹ',
    ingredients: ['moonbloom', 'crimson_rose', 'lavender', 'chamomile', 'marigold', 'fairy_orchid'],
    liquidColor: '#db2777',
    liquidHighlight: '#fdf2f8',
    basePrice: 131,
    effectTag: 'Mị Lực & Hồi Tâm (6 vị)',
    description: 'Sáu loài hoa trân quý hòa chung mùi hương làm say đắm lòng người cả thị trấn.',
  },
  sixfold_amber_forge: {
    id: 'sixfold_amber_forge',
    name: 'Lục Luyện Hổ Phách Lò Rèn',
    ingredients: ['amber_resin', 'fossil_amber', 'amber_nymph', 'ember_caterpillar', 'copper_beetle', 'copper_curls'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef08a',
    basePrice: 136,
    effectTag: 'Sức Mạnh Lò Thép (6 vị)',
    description: 'Bài thuốc sáu vị đồng-hổ phách giúp thợ rèn và hiệp sĩ đánh không biết mệt.',
  },
  sixfold_frost_sanctuary: {
    id: 'sixfold_frost_sanctuary',
    name: 'Lục Băng Thánh Địa Tuyết Trắng',
    ingredients: ['frostberry', 'ice_crystal', 'glacial_lotus', 'frost_fern', 'frost_fang', 'moon_succulent'],
    liquidColor: '#0ea5e9',
    liquidHighlight: '#e0f2fe',
    basePrice: 142,
    effectTag: 'Đóng Băng Độc Tố (6 vị)',
    description: 'Sáu tinh túy băng giá giúp đóng băng mọi cơn sốt cao và chất độc mạnh.',
  },
  sixfold_shadow_assassin: {
    id: 'sixfold_shadow_assassin',
    name: 'Lục Ảnh Dạ Hành Vô Thanh',
    ingredients: ['shadow_leg', 'shadow_whisker', 'ghost_shroom', 'midnight_petal', 'night_berry', 'prism_soot'],
    liquidColor: '#1e293b',
    liquidHighlight: '#c7d2fe',
    basePrice: 139,
    effectTag: 'Ẩn Thân Cấp Cao (6 vị)',
    description: 'Giúp người dùng bước đi giữa màn đêm mà không để lại một vệt bóng.',
  },
  sixfold_scholar_clarity: {
    id: 'sixfold_scholar_clarity',
    name: 'Lục Tinh Tú Trí Tuệ Học Giả',
    ingredients: ['lotus_pod', 'opal_quartz', 'star_ash', 'nebula_powder', 'violet_stardust', 'white_ash'],
    liquidColor: '#6366f1',
    liquidHighlight: '#f3e8ff',
    basePrice: 145,
    effectTag: 'Siêu Hồi Ma Lực (6 vị)',
    description: 'Mở rộng dòng chảy trí nhớ và ma lực cho các pháp sư cấp cao.',
  },
  sixfold_harvest_blessing: {
    id: 'sixfold_harvest_blessing',
    name: 'Lục Lộc Mùa Màng Thịnh Vượng',
    ingredients: ['clover', 'golden_cocoon', 'golden_salt', 'speckled_bean', 'chestnut', 'hollow_comb'],
    liquidColor: '#ca8a04',
    liquidHighlight: '#fef9c3',
    basePrice: 134,
    effectTag: 'Đại Cát & Sung Túc (6 vị)',
    description: 'Sáu nguyên liệu may mắn kết hợp giúp công việc buôn bán và săn tìm thuận lợi.',
  },
  seven_stars_mana_surge: {
    id: 'seven_stars_mana_surge',
    name: 'Thất Tinh Ngân Hà Ma Dược',
    ingredients: ['moonbloom', 'moondust', 'star_ash', 'nebula_powder', 'violet_stardust', 'midnight_petal', 'opal_quartz'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#fdf4ff',
    basePrice: 168,
    effectTag: 'Thất Tinh Ma Lực (7 vị)',
    description: 'Bảy vị tinh tú xoay chuyển trong lọ pha lê tạo ánh sáng như chòm sao Bắc Đẩu.',
  },
  seven_forest_spirits_tea: {
    id: 'seven_forest_spirits_tea',
    name: 'Thất Linh Trà Thảo Rừng Sương',
    ingredients: ['dewmint', 'chamomile', 'marigold', 'dried_sage', 'sweet_root', 'wild_honey', 'clover'],
    liquidColor: '#22c55e',
    liquidHighlight: '#fef9c3',
    basePrice: 152,
    effectTag: 'Bồi Bổ Tinh Thần (7 vị)',
    description: 'Chén trà bảy vị thảo mộc tinh túy nhất Rừng Sương giúp phục hồi cả thân và tâm.',
  },
  eight_winds_messenger_oil: {
    id: 'eight_winds_messenger_oil',
    name: 'Bát Phong Lướt Sương Thần Tốc',
    ingredients: ['sky_feather', 'silver_plume', 'maple_wing', 'morpho_wing', 'dew_wing', 'cicada_green_wing', 'prism_wing', 'azure_weevil'],
    liquidColor: '#0284c7',
    liquidHighlight: '#f0f9ff',
    basePrice: 191,
    effectTag: 'Bát Phong Khinh Công (8 vị)',
    description: 'Tám loại cánh và lông vũ quý giúp tốc độ di chuyển nhanh như cơn gió tám hướng.',
  },
  eight_jewels_alchemist_stone: {
    id: 'eight_jewels_alchemist_stone',
    name: 'Bát Bảo Khoáng Thạch Giả Kim',
    ingredients: ['ruby_dust', 'emerald_shard', 'citrine_chunk', 'opal_quartz', 'ice_crystal', 'pearl_shell', 'golden_salt', 'rose_salt'],
    liquidColor: '#a855f7',
    liquidHighlight: '#fef08a',
    basePrice: 203,
    effectTag: 'Ngũ Hành Kết Tinh (8 vị)',
    description: 'Tám loại khoáng tinh thể hòa tan hoàn hảo tạo dòng nước lấp lánh như bảo ngọc.',
  },
  eight_brook_lotus_ceremony: {
    id: 'eight_brook_lotus_ceremony',
    name: 'Bát Liên Suối Ngọc Tẩy Trần',
    ingredients: ['glacial_lotus', 'lotus_pod', 'teal_seaweed', 'coral_moss', 'crystal_moss', 'silverleaf', 'bluebell', 'emerald_droplet'],
    liquidColor: '#06b6d4',
    liquidHighlight: '#d1fae5',
    basePrice: 195,
    effectTag: 'Giải Bách Độc Suối Thiêng (8 vị)',
    description: 'Tám thảo thủy sinh Suối Ngọc giúp hóa giải mọi loại độc tố hiếm gặp.',
  },
  eight_knight_bastion_tonic: {
    id: 'eight_knight_bastion_tonic',
    name: 'Bát Giáp Đại Kỵ Sĩ Bất Bại',
    ingredients: ['iron_pincer', 'copper_carapace', 'stag_horn', 'rhino_shell', 'jade_carapace', 'emerald_scarab', 'copper_beetle', 'mandrake'],
    liquidColor: '#b91c1c',
    liquidHighlight: '#fde68a',
    basePrice: 201,
    effectTag: 'Bát Giáp Hộ Thân (8 vị)',
    description: 'Tám món giáp sừng thiên nhiên tôi luyện thành thuốc tăng sức mạnh phi thường.',
  },
  nine_embers_dragon_hearth: {
    id: 'nine_embers_dragon_hearth',
    name: 'Cửu Hỏa Long Diễm Bất Diệt',
    ingredients: ['emberberry', 'ember_coal', 'cinder_ash', 'ember_caterpillar', 'lantern_berry', 'sun_tendril', 'cinnamon_quill', 'star_anise', 'crimson_cap'],
    liquidColor: '#dc2626',
    liquidHighlight: '#ffedd5',
    basePrice: 222,
    effectTag: 'Cửu Dương Hộ Thể (9 vị)',
    description: 'Chín nguyên liệu hệ Hỏa tạo luồng nhiệt thuần khiết xua tan giá lạnh ngàn năm.',
  },
  nine_moon_fairy_garland: {
    id: 'nine_moon_fairy_garland',
    name: 'Cửu Nguyệt Tiên Hoa Lộ',
    ingredients: ['fairy_orchid', 'night_orchid', 'moon_succulent', 'moon_eggshell', 'moon_garlic', 'moonbloom', 'silver_scale', 'silk_larva', 'fuzzy_pod'],
    liquidColor: '#c084fc',
    liquidHighlight: '#fdf2f8',
    basePrice: 226,
    effectTag: 'Cửu Nguyệt Huyền Diệu (9 vị)',
    description: 'Hương hoa dưới chín đêm trăng tròn hợp thành giọt tiên lộ đẹp tựa giấc mơ.',
  },
  ten_roots_earth_vitality: {
    id: 'ten_roots_earth_vitality',
    name: 'Thập Căn Đại Địa Hồi Xuân',
    ingredients: ['mandrake', 'sage_root', 'sweet_root', 'astral_root', 'speckled_bean', 'chestnut', 'pomegranate', 'golden_apple', 'honey_cane', 'herb_powder'],
    liquidColor: '#15803d',
    liquidHighlight: '#fef08a',
    basePrice: 250,
    effectTag: 'Thập Căn Cường Lực (10 vị)',
    description: 'Mười loại rễ, hạt và trái quý kết tụ sức sống bền bỉ của mẹ đất.',
  },
  ten_spores_whispering_mist: {
    id: 'ten_spores_whispering_mist',
    name: 'Thập Diệp Rừng Thì Thầm',
    ingredients: ['crimson_cap', 'ghost_shroom', 'glow_spores', 'glowfern', 'amber_fern', 'frost_fern', 'serpent_vine', 'shadow_ivy', 'thorn_crown', 'crimson_kelp'],
    liquidColor: '#10b981',
    liquidHighlight: '#ecfccb',
    basePrice: 257,
    effectTag: 'Ẩn Thân & Tái Tạo (10 vị)',
    description: 'Mười loài nấm, dương xỉ và dây leo cổ tạo nên tinh chất rừng rậm bất khả xâm phạm.',
  },
  ten_insect_chitin_sovereign: {
    id: 'ten_insect_chitin_sovereign',
    name: 'Thập Linh Trùng Bảo Vương Dược',
    ingredients: ['ladybug_shell', 'glow_grub', 'magenta_grub', 'ruby_isopod', 'amber_nymph', 'bronze_cicada', 'mantis_claw', 'amethyst_stinger', 'hollow_comb', 'golden_cocoon'],
    liquidColor: '#a855f7',
    liquidHighlight: '#fef9c3',
    basePrice: 269,
    effectTag: 'Thập Linh Biến Hóa (10 vị)',
    description: 'Mười bảo vật côn trùng rừng sâu mang lại năng lực phục hồi kỳ diệu.',
  },
  ten_spices_feast_cordial: {
    id: 'ten_spices_feast_cordial',
    name: 'Thập Vị Trà Hoàng Gia Rừng Sương',
    ingredients: ['wild_honey', 'honeycomb', 'cinnamon_quill', 'cinnamon_bark', 'cardamom_seed', 'star_anise', 'dried_petals', 'sea_salt', 'sun_pollen', 'cedar_chips'],
    liquidColor: '#b45309',
    liquidHighlight: '#ffedd5',
    basePrice: 246,
    effectTag: 'Thập Vị An Khang (10 vị)',
    description: 'Mười loại hương liệu cao quý làm nên bình rượu trà trứ danh mùa lễ hội.',
  },
  twelve_seasons_mistwood_panacea: {
    id: 'twelve_seasons_mistwood_panacea',
    name: 'Thập Nhị Tiết Khí Bách Bệnh Tiêu',
    ingredients: ['dewmint', 'crimson_cap', 'moonbloom', 'emberberry', 'crystal_moss', 'wild_honey', 'bluebell', 'sunflower', 'clover', 'silverleaf', 'chamomile', 'marigold'],
    liquidColor: '#16a34a',
    liquidHighlight: '#fef9c3',
    basePrice: 304,
    effectTag: 'Thập Nhị Hòa Hợp (12 vị)',
    description: 'Mười hai thảo mộc ứng với mười hai tháng trong năm, bồi bổ toàn diện.',
  },
  twelve_astral_constellation_draught: {
    id: 'twelve_astral_constellation_draught',
    name: 'Thập Nhị Tinh Tú Ngân Hà Đan',
    ingredients: ['moondust', 'star_ash', 'nebula_powder', 'violet_stardust', 'midnight_petal', 'fairy_orchid', 'night_orchid', 'astral_root', 'prism_soot', 'prism_wing', 'opal_quartz', 'lotus_pod'],
    liquidColor: '#4338ca',
    liquidHighlight: '#fdf4ff',
    basePrice: 328,
    effectTag: 'Thập Nhị Tinh Tú (12 vị)',
    description: 'Mười hai tinh hoa ánh sao tụ hội, chỉ bậc đại phù thủy mới đủ kiên nhẫn điều chế.',
  },
  twelve_crimson_phoenix_elixir: {
    id: 'twelve_crimson_phoenix_elixir',
    name: 'Thập Nhị Phượng Hoàng Niết Bàn',
    ingredients: ['crimson_rose', 'crimson_thistle', 'pomegranate', 'ruby_dust', 'ruby_isopod', 'ember_coal', 'cinder_ash', 'ember_caterpillar', 'lantern_berry', 'golden_cocoon', 'sun_pollen', 'amber_resin'],
    liquidColor: '#e11d48',
    liquidHighlight: '#fef08a',
    basePrice: 339,
    effectTag: 'Phượng Hoàng Tái Sinh (12 vị)',
    description: 'Mười hai sắc đỏ-vàng rực cháy như đôi cánh phượng hoàng hồi sinh từ tro tàn.',
  },
  twelve_sapphire_ocean_heart: {
    id: 'twelve_sapphire_ocean_heart',
    name: 'Thập Nhị Lam Hải Trái Tim Suối',
    ingredients: ['ice_crystal', 'glacial_lotus', 'frostberry', 'frost_fern', 'frost_leg', 'teal_seaweed', 'coral_moss', 'emerald_droplet', 'azure_weevil', 'pearl_shell', 'silver_scale', 'sea_salt'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 320,
    effectTag: 'Thập Nhị Thủy Tinh (12 vị)',
    description: 'Mười hai giọt tinh chất xanh ngọc mát lạnh tựa trái tim đại dương thu nhỏ.',
  },
  fourteen_grand_apothecary_symphony: {
    id: 'fourteen_grand_apothecary_symphony',
    name: 'Thập Tứ Đại Giao Hưởng Thảo Mộc',
    ingredients: ['dewmint', 'moonbloom', 'lavender', 'chamomile', 'marigold', 'crimson_rose', 'golden_apple', 'wild_honey', 'cinnamon_quill', 'star_anise', 'dried_sage', 'honey_cane', 'lotus_pod', 'opal_quartz'],
    liquidColor: '#eab308',
    liquidHighlight: '#d1fae5',
    basePrice: 386,
    effectTag: 'Thập Tứ Giao Hưởng (14 vị)',
    description: 'Mười bốn vị thảo dược và đá quý hòa quyện thành kiệt tác hương sắc khó quên.',
  },
  fourteen_ancient_witch_grimoire: {
    id: 'fourteen_ancient_witch_grimoire',
    name: 'Thập Tứ Cổ Thư Phù Thủy Rừng Sương',
    ingredients: ['mandrake', 'night_orchid', 'fairy_orchid', 'ghost_shroom', 'glow_spores', 'midnight_petal', 'glacial_lotus', 'emerald_scarab', 'prism_wing', 'copper_beetle', 'golden_cocoon', 'magenta_grub', 'cicada_green_wing', 'violet_stardust'],
    liquidColor: '#7e22ce',
    liquidHighlight: '#fef08a',
    basePrice: 421,
    effectTag: 'Thập Tứ Bí Thuật (14 vị)',
    description: 'Công thức cổ xưa ghi ở trang cuối Dược Thư với mười bốn bảo vật quý.',
  },
  sixteen_supreme_mistwood_immortal: {
    id: 'sixteen_supreme_mistwood_immortal',
    name: 'Thập Lục Thần Dược Rừng Sương Bất Tử',
    ingredients: ['dewmint', 'crimson_cap', 'moonbloom', 'mandrake', 'golden_apple', 'lantern_berry', 'chamomile', 'lotus_pod', 'moondust', 'ruby_dust', 'emerald_shard', 'opal_quartz', 'morpho_wing', 'glow_grub', 'glacial_lotus', 'golden_cocoon'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef9c3',
    basePrice: 530,
    effectTag: 'Thập Lục Tối Thượng (16 vị)',
    description: 'Đỉnh cao giả kim 16 vị: quy tụ đủ 4 hệ Thảo Mộc, Khoáng Thạch, Sinh Vật và Bí Thuật.',
  },
  sixteen_celestial_prism_genesis: {
    id: 'sixteen_celestial_prism_genesis',
    name: 'Thập Lục Tinh Cầu Thất Sắc Nguyên Sơ',
    ingredients: ['star_ash', 'nebula_powder', 'prism_soot', 'prism_flakes', 'prism_wing', 'violet_stardust', 'magenta_grub', 'cicada_green_wing', 'azure_weevil', 'emerald_droplet', 'fairy_orchid', 'moon_succulent', 'emerald_scarab', 'teal_seaweed', 'silver_plume', 'amber_nymph'],
    liquidColor: '#6366f1',
    liquidHighlight: '#fae8ff',
    basePrice: 562,
    effectTag: 'Thập Lục Nguyên Sơ (16 vị)',
    description: 'Mười sáu tinh chất rực rỡ bảy sắc cầu vồng kết tinh thành lọ thần dược huyền thoại.',
  },
  mystery_brew: {
    id: 'mystery_brew',
    name: 'Hợp Dược Phối Chế Tự Do',
    ingredients: [],
    liquidColor: '#14b8a6',
    liquidHighlight: '#99f6e4',
    basePrice: 22,
    effectTag: 'Phối Chế Tự Do (2–16 vị)',
    description: 'Công thức sáng tạo tự do kết hợp nhiều thảo mộc, khoáng chất và tinh hoa rừng sương.',
  },
  hunter_feather_wind: {
    id: 'hunter_feather_wind',
    name: 'Tinh Chất Lông Chim Lướt Gió',
    ingredients: ['bird_feather', 'dewmint', 'pine_cone'],
    liquidColor: '#0d9488',
    liquidHighlight: '#99f6e4',
    basePrice: 42,
    effectTag: 'Khinh Công · Tốc Độ',
    description: 'Chế từ lông chim mua tại Tiệm Thợ Săn Kael cùng bạc hà sương và quả thông khô, giúp bước chân nhẹ tênh.',
  },
  wool_hearth_salve: {
    id: 'wool_hearth_salve',
    name: 'Cao Lông Cừu Ấm Cốt',
    ingredients: ['sheep_wool', 'dried_cinnamon', 'wild_honey'],
    liquidColor: '#d97706',
    liquidHighlight: '#fde68a',
    basePrice: 44,
    effectTag: 'Giữ Ấm · Dưỡng Khớp',
    description: 'Ủ tinh chất lông cừu đồng cỏ cùng quế khô và mật ong rừng, làm ấm cơ thể trong những đêm sương giá.',
  },
  spiced_ginger_elixir: {
    id: 'spiced_ginger_elixir',
    name: 'Trà Gừng Cam Tiêu Đen',
    ingredients: ['dried_ginger', 'dried_orange', 'black_pepper'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fed7aa',
    basePrice: 45,
    effectTag: 'Giải Cảm · Tỉnh Táo',
    description: 'Hương gừng cay ấm hòa cam sấy và tiêu hạt rừng, xua tan mệt mỏi ngay ngụm đầu tiên.',
  },
  lunar_sulfur_tincture: {
    id: 'lunar_sulfur_tincture',
    name: 'Tinh Dược Nguyệt Quang Lưu Huỳnh',
    ingredients: ['moon_diamond', 'sulfur_chunk', 'amethyst_geode', 'vanilla_pod'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#c7d2fe',
    basePrice: 100,
    effectTag: 'Ma Lực Thượng Hạng',
    description: 'Kiệt tác giả kim dung hòa Tinh Thể Nguyệt Quang, lưu huỳnh vàng và hương vani đen quý giá.',
  },
  sakura_mist_tonic: {
    id: 'sakura_mist_tonic',
    name: 'Hương Xuân Anh Đào Sương',
    ingredients: ['sakura_blossom', 'white_jasmine', 'dewmint'],
    liquidColor: '#f472b6',
    liquidHighlight: '#fce7f3',
    basePrice: 42,
    effectTag: 'Thư Thái · Dưỡng Nhan',
    description: 'Lọ thuốc sắc hồng phớt tỏa hương anh đào và hoa nhài trắng, giúp tinh thần nhẹ bẫng giữa ngày dài.',
  },
  saffron_royal_elixir: {
    id: 'saffron_royal_elixir',
    name: 'Hoàng Kim Nghệ Tây Phỉ Thúy',
    ingredients: ['saffron_crocus', 'jade_lotus', 'golden_grapes', 'herbal_sap'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef3c7',
    basePrice: 106,
    effectTag: 'Đại Bổ · Phục Sinh Lực',
    description: 'Thứ linh dược màu vàng mật quý giá kết hợp nhụy nghệ tây, liên hoa phỉ thúy và nho ánh dương.',
  },
  starvine_healing_draught: {
    id: 'starvine_healing_draught',
    name: 'Tinh Dược Ngân Tinh Hồi Nguyên',
    ingredients: ['silver_starvine', 'frost_lotus', 'oak_bark'],
    liquidColor: '#6366f1',
    liquidHighlight: '#e0e7ff',
    basePrice: 76,
    effectTag: 'Hồi Phục · Hộ Thể',
    description: 'Lọ thuốc ánh bạc lam lành tính giúp liền vết thương nhanh và giữ ấm cơ thể nơi rừng lạnh.',
  },
  osmanthus_lilac_tea: {
    id: 'osmanthus_lilac_tea',
    name: 'Trà Hoa Quế Tử Đinh Hương',
    ingredients: ['yellow_osmanthus', 'purple_lilac', 'wild_honey'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef08a',
    basePrice: 44,
    effectTag: 'An Thần · Hương Ngọt',
    description: 'Hương hoa quế vàng dịu ngọt quyện cùng tử đinh hương tím giúp xoa dịu tâm hồn sau ngày dài.',
  },
  butterfly_pea_elixir: {
    id: 'butterfly_pea_elixir',
    name: 'Linh Dược Đậu Biếc Diên Vĩ',
    ingredients: ['butterfly_pea', 'violet_iris_petals', 'white_nerine'],
    liquidColor: '#6366f1',
    liquidHighlight: '#c7d2fe',
    basePrice: 58,
    effectTag: 'Minh Mẫn · Đổi Sắc',
    description: 'Chất thuốc lam tím huyền ảo từ đậu biếc và cánh diên vĩ, giữ cho đầu óc sáng suốt như trăng rằm.',
  },
  ice_orchid_champaca_serum: {
    id: 'ice_orchid_champaca_serum',
    name: 'Hoàng Lan Băng Tuyết Tuyệt Phẩm',
    ingredients: ['ice_orchid', 'golden_champaca', 'parchment_lotus', 'orange_peony'],
    liquidColor: '#f59e0b',
    liquidHighlight: '#fef3c7',
    basePrice: 103,
    effectTag: 'Thượng Phẩm · Tái Sinh',
    description: 'Tuyệt phẩm bốn loài hoa quý dung hòa băng tuyết và hoàng kim, tỏa hương thanh cao khó quên.',
  },
  peony_camellia_blush: {
    id: 'peony_camellia_blush',
    name: 'Hương Phấn Mẫu Đơn Sơn Trà',
    ingredients: ['pink_peony', 'red_camellia', 'wild_rosebuds'],
    liquidColor: '#ec4899',
    liquidHighlight: '#fbcfe8',
    basePrice: 45,
    effectTag: 'Dưỡng Nhan · Quyến Rũ',
    description: 'Chưng cất từ cánh mẫu đơn hồng, sơn trà đỏ và nụ tầm xuân, giúp da dẻ hồng hào tỏa hương dịu ngọt.',
  },
  hibiscus_safflower_rubies: {
    id: 'hibiscus_safflower_rubies',
    name: 'Hồng Trà Dâm Bụt Nhuộm Nắng',
    ingredients: ['red_hibiscus', 'orange_safflower', 'crimson_dried_petals'],
    liquidColor: '#dc2626',
    liquidHighlight: '#fecaca',
    basePrice: 44,
    effectTag: 'Hoạt Huyết · Ấm Lòng',
    description: 'Sắc đỏ rực như nắng chiều, làm lưu thông khí huyết và xua tan cảm giác tê lạnh đầu ngón tay.',
  },
  magnolia_ivory_calm: {
    id: 'magnolia_ivory_calm',
    name: 'Ngọc Lan Kim Ngân Thanh Tâm',
    ingredients: ['white_magnolia', 'ivory_petals', 'honeysuckle'],
    liquidColor: '#f5f0d6',
    liquidHighlight: '#ffffff',
    basePrice: 43,
    effectTag: 'Thanh Lọc · An Giấc',
    description: 'Làn hương thanh khiết của mộc lan trắng và kim ngân giúp tâm trí lắng dịu như mặt hồ yên ả.',
  },
  forget_me_not_wisteria_mist: {
    id: 'forget_me_not_wisteria_mist',
    name: 'Sương Lưu Ly Tử Đằng',
    ingredients: ['forget_me_not', 'wisteria_branch', 'pink_heather'],
    liquidColor: '#818cf8',
    liquidHighlight: '#e0e7ff',
    basePrice: 48,
    effectTag: 'Ký Ức · Dịu Nhẹ',
    description: 'Ánh tím xanh mơ màng từ lưu ly và cành tử đằng, gợi nhớ ký ức đẹp và xoa dịu nỗi muộn phiền.',
  },
  dandelion_primrose_breeze: {
    id: 'dandelion_primrose_breeze',
    name: 'Gió Đồng Cỏ Bồ Công Anh',
    ingredients: ['dandelion_pile', 'yellow_primrose', 'pink_primrose'],
    liquidColor: '#facc15',
    liquidHighlight: '#fef9c3',
    basePrice: 41,
    effectTag: 'Khinh Nhẹ · Giải Phiền',
    description: 'Tinh chất hoa đồng nội nhẹ bẫng như làn gió xuân, uống vào thấy bước chân thanh thoát lạ thường.',
  },
  carnation_blueberry_cordial: {
    id: 'carnation_blueberry_cordial',
    name: 'Rượu Ngọt Việt Quất Cẩm Chướng',
    ingredients: ['pink_carnation', 'wild_blueberry', 'wild_honey'],
    liquidColor: '#7c3aed',
    liquidHighlight: '#ddd6fe',
    basePrice: 42,
    effectTag: 'Bổ Mắt · Ngọt Dịu',
    description: 'Vị chua ngọt của việt quất rừng hòa mật ong và hương cẩm chướng, giúp đôi mắt tinh tường lúc chập tối.',
  },
  coffee_hazelnut_focus: {
    id: 'coffee_hazelnut_focus',
    name: 'Tinh Dược Cà Phê Hạnh Nhân',
    ingredients: ['roasted_coffee', 'hazelnut_seed', 'almond_nut'],
    liquidColor: '#78350f',
    liquidHighlight: '#fcd34d',
    basePrice: 47,
    effectTag: 'Tỉnh Táo · Tập Trung',
    description: 'Hương cà phê rang đậm quyện béo bùi của hạt phỉ và hạnh nhân, giữ đầu óc minh mẫn suốt đêm dài.',
  },
  pistachio_sesame_vigor: {
    id: 'pistachio_sesame_vigor',
    name: 'Bổ Dược Hạt Dẻ Mè Rừng',
    ingredients: ['pistachio_nut', 'sesame_mix', 'forest_acorn'],
    liquidColor: '#65a30d',
    liquidHighlight: '#d9f99d',
    basePrice: 45,
    effectTag: 'Bồi Bổ · Bền Sức',
    description: 'Lọc dầu tinh túy từ hạt dẻ cười, mè hai màu và hạt sồi rừng, giúp nông dân và lữ khách dẻo dai cả ngày.',
  },
  walnut_gourd_vital_broth: {
    id: 'walnut_gourd_vital_broth',
    name: 'Dược Hồ Lô Óc Chó Xanh',
    ingredients: ['wild_walnut', 'dried_gourd', 'green_peapod'],
    liquidColor: '#15803d',
    liquidHighlight: '#bbf7d0',
    basePrice: 44,
    effectTag: 'Khỏe Xương · Dưỡng Lực',
    description: 'Ninh chậm quả hồ lô khô cùng óc chó rừng và đậu non, bổ trợ gân cốt sau những chuyến băng rừng.',
  },
  conch_coral_tide_tonic: {
    id: 'conch_coral_tide_tonic',
    name: 'Hải Triều Ốc Suối San Hô',
    ingredients: ['conch_shell', 'red_coral', 'sea_salt'],
    liquidColor: '#0284c7',
    liquidHighlight: '#bae6fd',
    basePrice: 58,
    effectTag: 'Thủy Tức · Hô Hấp Dưới Nước',
    description: 'Nghiền mịn vỏ ốc suối và san hô đỏ trong muối biển, giúp người dùng giữ hơi thật lâu khi lặn sông hồ.',
  },
  ammonite_quartz_clarity: {
    id: 'ammonite_quartz_clarity',
    name: 'Tinh Thể Hóa Thạch Hoàng Kim',
    ingredients: ['ammonite_fossil', 'raw_quartz', 'pyrite_cluster'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef08a',
    basePrice: 67,
    effectTag: 'Minh Mẫn · Khai Nhãn',
    description: 'Kết tinh năng lượng cổ đại của hóa thạch ốc, thạch anh trắng và pyrite vàng giúp nhìn thấu sương dày.',
  },
  iron_coal_blacksmith_draught: {
    id: 'iron_coal_blacksmith_draught',
    name: 'Thiết Đan Lò Rèn Bất Khuất',
    ingredients: ['iron_ore', 'black_coal', 'ember_coal'],
    liquidColor: '#475569',
    liquidHighlight: '#cbd5e1',
    basePrice: 61,
    effectTag: 'Giáp Thép · Kháng Nhiệt',
    description: 'Liều thuốc yêu thích của thợ rèn và kỵ sĩ, tăng sức chịu nóng và độ cứng cáp cho cơ thể.',
  },
  silk_cocoon_egg_remedy: {
    id: 'silk_cocoon_egg_remedy',
    name: 'Cao Tơ Tằm Phục Nguyên',
    ingredients: ['silk_cocoon', 'speckled_egg', 'dewmint'],
    liquidColor: '#fef3c7',
    liquidHighlight: '#ffffff',
    basePrice: 56,
    effectTag: 'Liền Da · Dưỡng Thể',
    description: 'Tơ kén tằm rừng đánh bông cùng lòng trắng trứng đốm và bạc hà sương, làm dịu vết trầy xước tức thì.',
  },
  spider_lily_black_peony_veil: {
    id: 'spider_lily_black_peony_veil',
    name: 'Hắc Hoa Bỉ Ngạn Ẩn Thân',
    ingredients: ['spider_lily', 'black_peony', 'shadow_ivy'],
    liquidColor: '#581c87',
    liquidHighlight: '#d8b4fe',
    basePrice: 73,
    effectTag: 'Ẩn Bóng · Mê Hoặc',
    description: 'Lọ thuốc tím thẫm bí ẩn chiết xuất từ bỉ ngạn đỏ và hắc mẫu đơn, giúp bước đi lặng lẽ trong màn đêm.',
  },
  flame_tiger_lily_surge: {
    id: 'flame_tiger_lily_surge',
    name: 'Hỏa Diệm Bách Hợp Cuồng Nhiệt',
    ingredients: ['flame_petals', 'tiger_lily', 'dried_ginger'],
    liquidColor: '#ea580c',
    liquidHighlight: '#fed7aa',
    basePrice: 69,
    effectTag: 'Bùng Cháy · Kháng Băng',
    description: 'Ngọn lửa nhỏ nhảy múa bên trong lọ thủy tinh, bảo vệ mạo hiểm giả vượt qua Đỉnh Băng Tuyết.',
  },
  thorny_glow_vine_ward: {
    id: 'thorny_glow_vine_ward',
    name: 'Mộc Giáp Cổ Thụ Lam Quang',
    ingredients: ['thorny_vine', 'glow_vine', 'tangled_root', 'gnarled_root'],
    liquidColor: '#059669',
    liquidHighlight: '#6ee7b7',
    basePrice: 87,
    effectTag: 'Tứ Vị Hộ Thân (4 vị)',
    description: 'Kết hợp bốn loài dây leo và rễ cổ thụ tạo lớp khiên mộc nhẹ nhàng che chở trước thú dữ trong rừng sâu.',
  },
  spring_meadow_bouquet_elixir: {
    id: 'spring_meadow_bouquet_elixir',
    name: 'Ngũ Hoa Xuân Thảo Bách Hương',
    ingredients: ['pink_peony', 'white_magnolia', 'yellow_primrose', 'pink_carnation', 'dandelion_pile'],
    liquidColor: '#f472b6',
    liquidHighlight: '#fce7f3',
    basePrice: 115,
    effectTag: 'Ngũ Vị Dưỡng Sinh (5 vị)',
    description: 'Năm loài hoa mùa xuân bung nở trong một lọ dược thủy, hồi phục tinh thần và mang lại cảm giác an lành.',
  },
  roasted_nut_caravan_stamina: {
    id: 'roasted_nut_caravan_stamina',
    name: 'Ngũ Hạt Lữ Hành Bền Bỉ',
    ingredients: ['roasted_coffee', 'almond_nut', 'hazelnut_seed', 'pistachio_nut', 'wild_walnut'],
    liquidColor: '#92400e',
    liquidHighlight: '#fde68a',
    basePrice: 119,
    effectTag: 'Ngũ Vị Thể Lực (5 vị)',
    description: 'Bí phương của đoàn thương nhân đường dài từ năm loại hạt bổ dưỡng, xóa sạch cơn mệt mỏi khi hành quân.',
  },
  abyssal_reef_pearl_potion: {
    id: 'abyssal_reef_pearl_potion',
    name: 'Ngũ Hải San Hô Thủy Tinh',
    ingredients: ['conch_shell', 'red_coral', 'ammonite_fossil', 'teal_seaweed', 'silver_scale'],
    liquidColor: '#0891b2',
    liquidHighlight: '#a5f3fc',
    basePrice: 137,
    effectTag: 'Ngũ Vị Đại Dương (5 vị)',
    description: 'Lọ linh dược xanh biếc sóng sánh ánh xà cừ, hội tụ tinh hoa biển cả từ Cảng Sương Mù.',
  },
  volcanic_forge_sovereign_oil: {
    id: 'volcanic_forge_sovereign_oil',
    name: 'Ngũ Luyện Hỏa Thiết Thần Dầu',
    ingredients: ['iron_ore', 'black_coal', 'pyrite_cluster', 'flame_petals', 'sulfur_chunk'],
    liquidColor: '#b91c1c',
    liquidHighlight: '#fdba74',
    basePrice: 144,
    effectTag: 'Ngũ Vị Rèn Hồn (5 vị)',
    description: 'Thần dầu rực lửa tôi luyện từ năm khoáng chất và hỏa diệm, tăng uy lực vũ khí và thể chất phi thường.',
  },
  twilight_wisteria_orchid_dew: {
    id: 'twilight_wisteria_orchid_dew',
    name: 'Lục Ảnh Tử Đằng Nguyệt Lộ',
    ingredients: ['wisteria_branch', 'forget_me_not', 'spider_lily', 'black_peony', 'glow_vine', 'moonbloom'],
    liquidColor: '#6d28d9',
    liquidHighlight: '#ddd6fe',
    basePrice: 183,
    effectTag: 'Lục Vị Ảo Mộng (6 vị)',
    description: 'Sáu loài hoa đêm giao hòa dưới ánh trăng, hồi đầy ma lực và mở rộng linh cảm phép thuật.',
  },
  ancient_grove_seven_roots: {
    id: 'ancient_grove_seven_roots',
    name: 'Thất Mộc Cổ Thụ Trường Thọ',
    ingredients: ['tangled_root', 'gnarled_root', 'forest_acorn', 'dried_gourd', 'green_peapod', 'thorny_vine', 'oak_bark'],
    liquidColor: '#166534',
    liquidHighlight: '#86efac',
    basePrice: 222,
    effectTag: 'Thất Vị Sinh Mệnh (7 vị)',
    description: 'Bảy vị mộc tinh từ rừng già kết thành nhựa sống cổ thụ, phục hồi sinh lực mạnh mẽ như cây non gặp mưa.',
  },
  crimson_blossom_eight_nectar: {
    id: 'crimson_blossom_eight_nectar',
    name: 'Bát Hồng Hoa Ngọc Lộ',
    ingredients: ['red_hibiscus', 'red_camellia', 'tiger_lily', 'pink_peony', 'wild_rosebuds', 'orange_safflower', 'crimson_dried_petals', 'saffron_crocus'],
    liquidColor: '#be123c',
    liquidHighlight: '#fda4af',
    basePrice: 269,
    effectTag: 'Bát Vị Tuyệt Sắc (8 vị)',
    description: 'Tám loài hoa đỏ cam quý phái chưng cất suốt ba đêm trăng, được giới quý tộc kinh đô săn tìm ráo riết.',
  },
  crystal_fossil_nine_oracle: {
    id: 'crystal_fossil_nine_oracle',
    name: 'Cửu Khoáng Thiên Văn Chiêm Tinh',
    ingredients: ['raw_quartz', 'pyrite_cluster', 'ammonite_fossil', 'red_coral', 'conch_shell', 'iron_ore', 'moon_diamond', 'amethyst_geode', 'opal_quartz'],
    liquidColor: '#4338ca',
    liquidHighlight: '#c7d2fe',
    basePrice: 328,
    effectTag: 'Cửu Vị Tiên Tri (9 vị)',
    description: 'Chín loại khoáng thạch và hóa thạch cổ đại khuếch đại linh nhãn, giúp pháp sư nhìn thấu mạch tinh tú.',
  },
  twelve_blossom_forest_crown: {
    id: 'twelve_blossom_forest_crown',
    name: 'Thập Nhị Hoa Vương Quỳnh Tương',
    ingredients: ['pink_peony', 'red_hibiscus', 'tiger_lily', 'flame_petals', 'black_peony', 'red_camellia', 'spider_lily', 'white_magnolia', 'honeysuckle', 'forget_me_not', 'wisteria_branch', 'ivory_petals'],
    liquidColor: '#db2777',
    liquidHighlight: '#fbcfe8',
    basePrice: 437,
    effectTag: 'Thập Nhị Bách Hoa (12 vị)',
    description: 'Mười hai loài danh hoa khắp tám vùng đất hội tụ trong một bình quỳnh tương ngát hương bất tận.',
  },
  sixteen_grand_harvest_cosmos: {
    id: 'sixteen_grand_harvest_cosmos',
    name: 'Thập Lục Tinh Hoa Vạn Vật',
    ingredients: ['speckled_egg', 'silk_cocoon', 'conch_shell', 'red_coral', 'ammonite_fossil', 'iron_ore', 'black_coal', 'raw_quartz', 'pyrite_cluster', 'forest_acorn', 'wild_walnut', 'roasted_coffee', 'almond_nut', 'pistachio_nut', 'sesame_mix', 'wild_blueberry'],
    liquidColor: '#d97706',
    liquidHighlight: '#fef08a',
    basePrice: 593,
    effectTag: 'Thập Lục Chí Tôn (16 vị)',
    description: 'Mười sáu tinh hoa đất trời từ biển sâu, lòng núi đến rừng già hòa quyện thành tuyệt phẩm đại giả kim.',
  },
  volcanic_crystal_forge: {
    id: 'volcanic_crystal_forge',
    name: 'Huyết Ngọc Dung Nham Luyện Đan',
    ingredients: ['volcanic_ruby', 'amber_cube', 'desert_rose'],
    liquidColor: '#dc2626',
    liquidHighlight: '#fca5a5',
    basePrice: 92,
    effectTag: 'Cường Hóa Hỏa Lực',
    description: 'Tinh luyện hồng ngọc dung nham cùng hổ phách vuông, bùng phát nội lực ấm nóng khắp cơ thể.',
  },
  celestial_selenite_balm: {
    id: 'celestial_selenite_balm',
    name: 'Ngọc Lộ Thạch Cao Ánh Trăng',
    ingredients: ['silk_selenite', 'spiral_amethyst', 'twin_crystal'],
    liquidColor: '#a855f7',
    liquidHighlight: '#f3e8ff',
    basePrice: 103,
    effectTag: 'An Định Tinh Thần',
    description: 'Ba tinh thể cộng hưởng từ lòng hang sâu giúp hồi phục ma lực và xóa tan mọi ám ảnh mệt nhọc.',
  },
  seafoam_lotus_mist: {
    id: 'seafoam_lotus_mist',
    name: 'Sương Bọt Biển Sen Hồng',
    ingredients: ['seafoam_burst', 'pink_lotus', 'star_jasmine'],
    liquidColor: '#0d9488',
    liquidHighlight: '#99f6e4',
    basePrice: 72,
    effectTag: 'Thanh Lọc & Dưỡng Nhan',
    description: 'Sương muối biển hòa quyện sen hồng và hoa nhài sao, làm dịu làn da cháy nắng và thanh nhiệt.',
  },
  crimson_chili_spice_tonic: {
    id: 'crimson_chili_spice_tonic',
    name: 'Thang Ngũ Vị Xua Hàn Cốt',
    ingredients: ['crimson_chili', 'aromatic_clove', 'eight_star_anise', 'green_cardamom', 'whole_nutmeg'],
    liquidColor: '#b91c1c',
    liquidHighlight: '#fed7aa',
    basePrice: 129,
    effectTag: 'Ngũ Vị Đại Ấm (5 vị)',
    description: 'Năm vị gia vị cay nồng chưng cất cô đặc, xua tan khí lạnh thấu xương chỉ trong một ngụm nhỏ.',
  },
  forest_nut_energy_elixir: {
    id: 'forest_nut_energy_elixir',
    name: 'Sữa Thảo Mộc Lục Hạt Bồi Nguyên',
    ingredients: ['cashew_nut', 'macadamia_nut', 'shell_walnut', 'pine_nut', 'hazelnut_meal', 'pearl_barley'],
    liquidColor: '#ca8a04',
    liquidHighlight: '#fef9c3',
    basePrice: 168,
    effectTag: 'Lục Hạt Đại Bổ (6 vị)',
    description: 'Sáu loại hạt và bột hạt phỉ nghiền mịn nấu chín thành dịch bổ béo thơm, phục hồi sinh lực toàn diện.',
  },
  moon_lily_cosmic_tea: {
    id: 'moon_lily_cosmic_tea',
    name: 'Trà Bách Hợp Tinh Vân Đêm',
    ingredients: ['moon_lily', 'cosmic_petals', 'dried_indigo_petals'],
    liquidColor: '#4f46e5',
    liquidHighlight: '#c7d2fe',
    basePrice: 98,
    effectTag: 'Khai Mở Linh Cảm',
    description: 'Thức uống đêm huyền ảo từ bách hợp trăng và cánh hoa tinh vân, tăng độ chuẩn xác khi xem chiêm tinh.',
  },
  tiger_orchid_amber_draught: {
    id: 'tiger_orchid_amber_draught',
    name: 'Hổ Lan Rừng Sương Cường Thể',
    ingredients: ['tiger_orchid', 'twisted_wood', 'acorn_cap', 'green_tendril'],
    liquidColor: '#b45309',
    liquidHighlight: '#fde68a',
    basePrice: 115,
    effectTag: 'Tứ Vị Bền Bỉ (4 vị)',
    description: 'Bốn vị tinh hoa rừng cổ thụ giúp cơ bắp dẻo dai suốt nhiều ngày băng rừng vượt núi.',
  },
  jacaranda_cornflower_calm: {
    id: 'jacaranda_cornflower_calm',
    name: 'Sương Phượng Tím An Giấc',
    ingredients: ['jacaranda', 'purple_cornflower', 'dried_lavender', 'wild_chamomile'],
    liquidColor: '#7c3aed',
    liquidHighlight: '#e9d5ff',
    basePrice: 108,
    effectTag: 'An Thần Ngủ Ngon (4 vị)',
    description: 'Bốn loài hoa tím và cúc dại đồng nội hòa quyện thành mùi hương đưa vào giấc ngủ sâu không mộng mị.',
  },
  golden_chrysanthemum_dew: {
    id: 'golden_chrysanthemum_dew',
    name: 'Hoàng Kim Cúc Minh Nhãn Lộ',
    ingredients: ['gold_chrysanthemum', 'daffodil_bundle', 'amber_petals'],
    liquidColor: '#eab308',
    liquidHighlight: '#fef08a',
    basePrice: 75,
    effectTag: 'Thanh Nhiệt Sáng Mắt',
    description: 'Cúc đại đóa vàng rực nấu cùng thủy tiên và cánh hoa hổ phách, giải tỏa mỏi mắt khi đọc sách khuya.',
  },
  blackberry_rosehip_cordial: {
    id: 'blackberry_rosehip_cordial',
    name: 'Rượu Thuốc Mâm Xôi Tầm Xuân',
    ingredients: ['wild_blackberry', 'berry_branch', 'dried_rosehip'],
    liquidColor: '#9f1239',
    liquidHighlight: '#fda4af',
    basePrice: 69,
    effectTag: 'Bồi Bổ Sinh Lực',
    description: 'Ba loại quả mọng rừng và tầm xuân lên men nhẹ, vị chua ngọt dễ uống giúp da dẻ hồng hào.',
  },
  stalactite_ice_petal_serum: {
    id: 'stalactite_ice_petal_serum',
    name: 'Băng Tâm Nhũ Thạch Tuyết Hoa',
    ingredients: ['ice_stalactite', 'ice_petals', 'cedar_cone', 'azure_quartz'],
    liquidColor: '#0284c7',
    liquidHighlight: '#e0f2fe',
    basePrice: 126,
    effectTag: 'Hạ Nhiệt Tuyệt Đối (4 vị)',
    description: 'Nhũ băng pha lê kết hợp cánh hoa băng giá và thạch anh xanh, giải trừ cơn sốt cao trong tích tắc.',
  },
  twelve_gems_arcane_crown: {
    id: 'twelve_gems_arcane_crown',
    name: 'Thập Nhị Tinh Thể Vương Miện',
    ingredients: [
      'amber_cube',
      'azure_quartz',
      'desert_rose',
      'grape_agate',
      'ice_stalactite',
      'jade_step',
      'seafoam_burst',
      'silk_selenite',
      'spiral_amethyst',
      'twin_crystal',
      'volcanic_ruby',
      'rose_quartz_petals',
    ],
    liquidColor: '#7c3aed',
    liquidHighlight: '#f5d0fe',
    basePrice: 499,
    effectTag: 'Thập Nhị Bảo Thạch (12 vị)',
    description: 'Mười hai viên bảo thạch và tinh thể ma lực hội tụ thành kiệt tác giả kim lấp lánh ánh cầu vồng.',
  },
};

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'extra_shelf',
    name: 'Tủ Kính Trưng Bày Gỗ Sồi',
    cost: 75,
    iconImg: '/assets/sprites/decor_glass_cabinet.webp',
    description: 'Mở rộng quầy hàng thêm ô trưng bày lọ thuốc để thu hút nhiều khách hơn.',
    effectLabel: '+2 ô trưng bày tại quầy',
  },
  {
    id: 'copper_cauldron',
    name: 'Vạc Đồng Phù Phép',
    cost: 120,
    iconImg: '/assets/sprites/cauldron.webp',
    description: 'Vạc đồng chạm khắc cổ ngữ giúp pha chế nhanh hơn và tăng tỷ lệ ra thuốc phẩm chất cao.',
    effectLabel: '+18% tỷ lệ phẩm chất cao',
  },
  {
    id: 'star_vials',
    name: 'Bộ Lọ Pha Lê Trái Tim',
    cost: 110,
    iconImg: '/assets/sprites/vial_heart.webp',
    description: 'Mở khóa mẫu Lọ Trái Tim pha lê lấp lánh giúp tăng giá bán thêm 22%.',
    effectLabel: 'Mở khóa Lọ Trái Tim',
  },
  {
    id: 'forest_lanterns',
    name: 'Đèn Lồng Đom Đóm',
    cost: 90,
    iconImg: '/assets/sprites/lantern.webp',
    description: 'Treo thêm đèn lồng ấm áp quanh tiệm, tăng danh tiếng và tiền thưởng từ khách quý.',
    effectLabel: '+3 Vàng mỗi đơn hàng',
  },
  {
    id: 'herb_satchel',
    name: 'Giỏ Mây Phép Thuật',
    cost: 85,
    iconImg: '/assets/sprites/basket.webp',
    description: 'Đôi khi hái được 2 nhánh thảo mộc cùng lúc trong Rừng Sương.',
    effectLabel: '35% cơ hội hái x2 thảo mộc',
    vendorOnlyNpcId: 'lyra',
  },
  {
    id: 'mortar_pestle',
    name: 'Cối Đá Giã Thảo Mộc',
    cost: 95,
    iconImg: '/assets/sprites/mortar.webp',
    description: 'Nghiền nhuyễn thảo dược trước khi nấu, tăng giá trị mọi lọ thuốc thêm 10%.',
    effectLabel: '+10% giá bán mọi thuốc',
  },
  {
    id: 'brass_scale',
    name: 'Cân Tiểu Ly Đồng',
    cost: 105,
    iconImg: '/assets/sprites/scale.webp',
    description: 'Định lượng chuẩn xác từng gam bột hoa, nâng cao tỷ lệ pha ra thuốc phẩm chất cao.',
    effectLabel: '+15% tỷ lệ phẩm chất cao',
  },
  {
    id: 'harvest_sickle',
    name: 'Liềm Bạc Hái Thuốc',
    cost: 80,
    iconImg: '/assets/sprites/sickle.webp',
    description: 'Cắt gọn gàng giúp rễ cây không bị tổn thương, thảo mộc mọc lại nhanh gấp đôi.',
    effectLabel: 'Thảo mộc hồi nhanh x2',
  },
  {
    id: 'alchemy_hourglass',
    name: 'Đồng Hồ Cát Giả Kim',
    cost: 100,
    iconImg: '/assets/sprites/hourglass.webp',
    description: 'Canh lửa chuẩn từng nhịp cát rơi, rút ngắn thời gian khuấy vạc phép thuật.',
    effectLabel: 'Chế thuốc nhanh hơn 40%',
  },
  {
    id: 'enchanted_broom',
    name: 'Chổi Cỏ Dọn Tiệm',
    cost: 115,
    iconImg: '/assets/sprites/broom.webp',
    description: 'Giữ tiệm thuốc luôn sạch sẽ thơm tho, khách quý hào phóng thưởng thêm Vàng.',
    effectLabel: '+4 Vàng mỗi đơn hàng',
  },
  {
    id: 'divination_compass',
    name: 'La Bàn Thảo Mộc Chiêm Tinh',
    cost: 75,
    iconImg: '/assets/sprites/decor_brass_compass.webp',
    description: 'Bảo vật phép thuật từ Pháp Sư Lyra: khai mở tab Dự Báo Nguyên Liệu trong Dược Thư để xem nguyên liệu nào đang mọc và sắp xuất hiện hôm nay ở 9 bản đồ.',
    effectLabel: 'Mở khóa Dự Báo trong ngày',
    vendorOnlyNpcId: 'lyra',
  },
  {
    id: 'astrology_lens',
    name: 'Bản Đồ Tinh Tú Tiên Tri',
    cost: 145,
    iconImg: '/assets/sprites/decor_star_chart_scroll.webp',
    description: 'Cuộn tinh đồ cổ của Nhà Chiêm Tinh Lyra: nâng cấp Dược Thư xem trước lịch xuất hiện 3 ngày tới và định vị chính xác giờ mọc thảo mộc hiếm.',
    effectLabel: 'Tiên tri 3 ngày & Thảo mộc hiếm',
    vendorOnlyNpcId: 'lyra',
  },
  {
    id: 'star_chime',
    name: 'Chuông Gió Tinh Tú',
    cost: 110,
    iconImg: '/assets/sprites/decor_moon_windchime.webp',
    description: 'Chuông gió phù phép cộng hưởng mạch đất: tăng tỷ lệ bắt gặp nguyên liệu hiếm khi khám phá 9 bản đồ.',
    effectLabel: '+15% cơ hội gặp nguyên liệu hiếm',
    vendorOnlyNpcId: 'lyra',
  },
];

export const NPCS: Record<NpcId, NpcDef> = {
  rowan: {
    id: 'rowan',
    name: 'Rowan',
    role: 'Hiệp sĩ tuần tra cổng Bắc',
    spriteKey: 'npc_rowan',
    portraitImg: '/assets/sprites/npc_rowan.webp',
    emblemImg: '/assets/sprites/sword.webp',
    emblemName: 'Thanh Kiếm Bạc Tuần Tra',
    favoritePotions: ['ruby_vitality', 'lionheart_potion', 'sacred_panacea', 'scarlet_vital_wine'],
    greeting: 'Ê {ban}, mở cửa sớm thế? Sáng nay sương trên cầu mát rượi, đi dạo thích thật đấy.',
    homePos: { x: 10.5, z: 3.5 },
    stories: [
      [
        { speaker: 'Rowan', text: 'Hôm qua anh đi tuần qua bìa Rừng Sương. Nghe đồn có một vị tiên thảo dược sống sâu trong tán cây cổ thụ, cứ đêm xuống lại thấy ánh sáng xanh dịu.' },
        { speaker: 'Bạn', text: 'Ồ... chắc là ánh đom đóm thôi {goi} Rowan ạ! Ở đó cỏ cây tốt tươi lắm.' },
        { speaker: 'Rowan', text: 'Haha, dù sao thì thuốc của {ban} lúc nào cũng có mùi rừng y như truyền thuyết ấy. Nhờ nó mà lũ sói xám chưa từng làm khó được anh.' },
      ],
      [
        { speaker: 'Rowan', text: 'Phía bắc làng có Tàn Tích Tháp Cổ. Đêm qua anh nghe tiếng chuông gió ngân vang từ tầng cao nhất, dù tháp đã bỏ hoang cả trăm năm nay.' },
        { speaker: 'Rowan', text: 'Nếu có ngày anh leo lên đỉnh tháp ấy, nhất định phải mang theo Thuốc Dũng Khí hoặc Thuốc Tầm Nhìn Đêm của tiệm {ban}.' },
      ],
      [
        { speaker: 'Rowan', text: 'Hồi mới nhận nhiệm vụ giữ cổng Bắc, có một đêm tuyết rơi dày đến mức anh không thấy nổi đường mòn về làng.' },
        { speaker: 'Bạn', text: 'Rồi {goi} làm sao tìm được đường quay lại Quảng Trường?' },
        { speaker: 'Rowan', text: 'Anh nhìn thấy ánh đèn lồng vàng hắt ra từ khung cửa sổ tiệm thuốc cũ, rồi cứ thế men theo mùi quế ấm mà bước về. Từ dạo đó anh luôn coi tiệm thuốc như ngọn hải đăng của Làng Sương.' },
      ],
      [
        { speaker: 'Rowan', text: 'Mấy hôm trước lúc đi tuần qua Hang Đá Ngủ Quên, anh gặp một đàn đom đóm xanh bay thành vòng tròn quanh tảng thạch anh lớn.' },
        { speaker: 'Rowan', text: 'Người già trong làng bảo nơi nào tinh thể tụ linh thì đất đá cũng dịu lại. Nếu {ban} cần khoáng thạch hiếm, nhớ mang đèn sáng khi vào sâu nhé!' },
      ],
      [
        { speaker: 'Rowan', text: 'Sáng nay anh với Lancel thử leo lên tầng hai Tháp Cổ. Cầu thang đá mục mất một nửa, may mà Lancel nhẹ người nên trèo trước buộc dây cho anh.' },
        { speaker: 'Bạn', text: 'Thế hai người có tìm ra cái chuông gió không {goi}?' },
        { speaker: 'Rowan', text: 'Có! Nó treo ở khung cửa sổ vỡ, làm bằng mấy chiếc lọ thủy tinh nhỏ xâu thành chuỗi. Nhìn kỹ thì giống hệt kiểu lọ đựng thuốc trên kệ tiệm {ban} đấy.' },
        { speaker: 'Rowan', text: 'Anh không dám gỡ xuống. Cứ có cảm giác ai đó cố ý treo ở đấy để gió kể chuyện cho người đi qua nghe.' },
      ],
      [
        { speaker: 'Rowan', text: 'Anh mang chuyện chuông gió kể cho bà Mây. Bà im lặng một lúc lâu rồi bảo ngày bà còn trẻ, tiệm thuốc này có một bà chủ rất mê treo chuông gió.' },
        { speaker: 'Bạn', text: 'Vậy có khi những chiếc lọ trên tháp là của người giữ tiệm ngày xưa hả {goi}?' },
        { speaker: 'Rowan', text: 'Anh cũng nghĩ vậy. Bà Mây dặn chuyện ấy nên để {ban} tự tìm hiểu, vì "người giữ tiệm sẽ hiểu tiếng chuông". Nghe bí ẩn ghê!' },
      ],
      [
        { speaker: 'Rowan', text: 'Bố anh ngày trước cũng giữ cổng Bắc. Mỗi lần về nhà, ông hay giắt túi vài nhánh bạc hà dại hái dọc đường cho mẹ anh pha trà.' },
        { speaker: 'Rowan', text: 'Ông bảo người gác cổng không chỉ chặn sói, mà còn phải nhớ đường về cho cả làng. Giờ anh vẫn đi tuần đúng lối mòn ông từng đi.' },
        { speaker: 'Bạn', text: '{Xung} nghĩ bác ấy sẽ tự hào lắm khi thấy {goi} bây giờ.' },
        { speaker: 'Rowan', text: 'Mong là vậy. Hôm nào trời quang, anh dẫn {ban} ra gốc thông già cạnh cổng Bắc xem nhé. Chỗ đó bố anh khắc dấu từng mùa tuần tra.' },
      ],
      [
        { speaker: 'Rowan', text: 'Đêm qua có một cậu bé nhà buôn đi lạc ra bìa rừng. Anh với Phong Vũ chia nhau tìm đến tận nửa đêm.' },
        { speaker: 'Rowan', text: 'Cuối cùng thằng bé ngồi khóc dưới một gốc cây có bụi Hoa Ánh Trăng mọc quanh, cả vùng sáng dịu như ngọn đèn ngủ.' },
        { speaker: 'Bạn', text: 'May quá! Hoa ấy chỉ nở ở chỗ đất lành thôi.' },
        { speaker: 'Rowan', text: 'Thằng bé bảo nó cứ đi theo chỗ hoa sáng. Anh thấy như rừng cũng biết che chở người lạc vậy. Hay là có ai đó cố ý trồng hoa ở đấy nhỉ?' },
      ],
    ],
    orders: [
      {
        requestText: 'Anh vừa trượt chân khi đuổi bọn yêu tinh nhỏ ở bìa rừng. {Ban} có lọ Thuốc Hồi Máu, Cao Nhựa Ngọc Lục hay Thuốc Dũng Khí không?',
        acceptedPotions: ['ruby_vitality', 'lionheart_potion', 'sacred_panacea', 'scarlet_vital_wine', 'emerald_droplet_balm'],
        rewardBonus: 9,
        thankYouText: 'Tuyệt quá! Vết thương dịu hẳn rồi. Cảm ơn {ban} nhé!',
      },
      {
        requestText: 'Tối nay anh trực gác cổng Bắc, trời tối mịt lắm. {Ban} có thuốc gì giúp nhìn rõ ban đêm, soi sáng hay tăng sức bền không?',
        acceptedPotions: ['owleye_philter', 'lionheart_potion', 'hearthfire_tonic', 'mandrake_vigor', 'lantern_berry_glow', 'honey_cane_vigor'],
        rewardBonus: 11,
        thankYouText: 'Ánh thuốc này sáng trong thật! Đêm nay anh yên tâm canh gác rồi.',
      },
    ],
  },
  gorm: {
    id: 'gorm',
    name: 'Gorm',
    role: 'Thợ rèn Làng Sương',
    spriteKey: 'npc_gorm',
    portraitImg: '/assets/sprites/npc_gorm.webp',
    emblemImg: '/assets/sprites/dagger.webp',
    emblemName: 'Dao Găm Rèn Thủ Công',
    favoritePotions: ['hearthfire_tonic', 'ruby_vitality', 'sunburst_nectar', 'mandrake_vigor', 'honey_cane_vigor'],
    greeting: 'Khà khà, mới sáng sớm mà mùi thảo mộc từ tiệm cháu đã thơm sang tận lò rèn của bác!',
    homePos: { x: 16.5, z: -2.0 },
    stories: [
      [
        { speaker: 'Gorm', text: 'Bác rèn kiếm bạc cho đám mạo hiểm giả suốt ba mươi năm rồi. Thứ thép tốt nhất không phải thép cứng nhất, mà là thứ được tôi luyện chậm rãi với lửa ấm.' },
        { speaker: 'Gorm', text: 'Cháu chế thuốc cũng giống vậy đấy. Kiên nhẫn khuấy đều tay thì lọ thủy tinh nào ra lò cũng lấp lánh như ngọc.' },
      ],
      [
        { speaker: 'Gorm', text: 'Tuần trước có gã lữ khách mang tới mảnh quặng phát sáng từ Hang Rồng Ngủ Quên. Lạ là khi đặt cạnh bình Rêu Tinh Thể của cháu, mảnh quặng lại ngân lên khe khẽ!' },
        { speaker: 'Bạn', text: 'Lạ thật! {Goi} có giữ lại mảnh quặng ấy không ạ?' },
        { speaker: 'Gorm', text: 'Gã lữ khách mang đi mất rồi. Nhưng bác nhớ tiếng ngân ấy mãi, nghe như tiếng chuông gió từ xa vọng lại.' },
      ],
      [
        { speaker: 'Gorm', text: 'Cái búa rèn nặng nhất trong xưởng đã theo bác từ năm hai mươi tuổi, đầu búa mòn vẹt đi gần nửa tấc rồi đấy.' },
        { speaker: 'Bạn', text: 'Chắc nó đã rèn ra hàng trăm món đồ cho dân Làng Sương rồi {goi} nhỉ!' },
        { speaker: 'Gorm', text: 'Từ lưỡi liềm hái thảo mộc cho bà Mây, cái vạc đồng đầu tiên của tiệm cháu, đến thanh kiếm của cậu Rowan đều qua tay chiếc búa ấy cả. Già rồi nhưng nghe tiếng đe keng keng vẫn vui như thuở nào!' },
      ],
      [
        { speaker: 'Gorm', text: 'Có dạo bác thử nung một mảnh đá hổ phách nhặt từ Đỉnh Tuyết xem có tách được kim loại không. Ai dè nó tỏa mùi nhựa thông thơm ngào ngạt cả buổi chiều!' },
        { speaker: 'Gorm', text: 'Từ đó bác hiểu, có những thứ sinh ra không phải để rèn, mà để người ta giữ lại ngắm. Bác đặt nó trên bậu cửa lò rèn đến giờ.' },
      ],
      [
        { speaker: 'Gorm', text: 'Hồi bằng tuổi cháu, bác học việc ở một lò rèn lớn dưới kinh đô. Ngày nào cũng rèn giáo mác cho quân đội, búa gõ suốt đêm không nghỉ.' },
        { speaker: 'Bạn', text: 'Sao sau đó {goi} lại về Làng Sương ạ?' },
        { speaker: 'Gorm', text: 'Một mùa đông bác về thăm nhà, thấy bà con cầm cái liềm gãy mà vẫn cười hiền. Bác nghĩ thép tốt nên nằm trong tay người làm ruộng hơn là trong tay người đi đánh nhau.' },
        { speaker: 'Gorm', text: 'Thế là bác ở lại luôn. Ba mươi năm rồi, chưa ngày nào bác tiếc cả.' },
      ],
      [
        { speaker: 'Gorm', text: 'Bác đang rèn thử một cái muôi khuấy bằng đồng pha bạc. Kim loại ấy không ăn mùi, khuấy thuốc nào cũng giữ nguyên vị.' },
        { speaker: 'Bạn', text: 'Nghe hay quá! {Goi} rèn cho ai vậy ạ?' },
        { speaker: 'Gorm', text: 'Khà khà, cho ai thì cháu tự đoán xem. Có điều tay bác dạo này run hơn trước, phải làm chậm thôi. Xong bác sẽ mang sang tận tiệm.' },
      ],
      [
        { speaker: 'Gorm', text: 'Hồi bác còn bé tí, bà Mây hay dắt bác ra Suối Ngọc vớt cánh hoa trôi. Có lần bác trượt chân ngã toác đầu gối.' },
        { speaker: 'Gorm', text: 'Bà ấy giã lá ngải đắp cho bác, vừa đắp vừa mắng, mà ba hôm sau đã lành hẳn. Từ đó bác biết làng mình có người giỏi thuốc.' },
        { speaker: 'Bạn', text: 'Vậy là {goi} quen vị thảo mộc từ hồi bé rồi!' },
        { speaker: 'Gorm', text: 'Đúng thế. Nên giờ thấy tiệm thuốc sáng đèn trở lại, bác mừng như được trả lại một góc tuổi thơ.' },
      ],
      [
        { speaker: 'Gorm', text: 'Thằng bé Lancel cứ năn nỉ bác rèn cho nó một thanh kiếm thật. Bác bảo khi nào nó chạy đủ năm mươi vòng Quảng Trường không nghỉ thì bác rèn.' },
        { speaker: 'Gorm', text: 'Ai ngờ sáng nay nó chạy đủ thật, mặt đỏ như gấc mà vẫn cười toe. Bác đành giữ lời thôi.' },
        { speaker: 'Bạn', text: 'Chắc {goi} cũng vui lắm khi thấy em ấy cố gắng như vậy.' },
        { speaker: 'Gorm', text: 'Vui chứ! Lưỡi kiếm đầu tiên rèn cho người trẻ bao giờ cũng là thanh bác làm kỹ nhất.' },
      ],
    ],
    orders: [
      {
        requestText: 'Đêm qua trở gió, vai bác nhức mỏi quá cháu ạ. Cháu có lọ nào uống vào ấm người, Mật Mía Quế hay thứ gì bồi bổ gân cốt không?',
        acceptedPotions: ['hearthfire_tonic', 'ruby_vitality', 'sacred_panacea', 'mandrake_vigor', 'sunburst_nectar', 'honey_cane_vigor'],
        rewardBonus: 9,
        thankYouText: 'Ấm rân cả người! Khà khà, lát nữa bác gõ búa lại khỏe như voi.',
      },
      {
        requestText: 'Bác lỡ hít phải khói quặng lạ trong lò, cổ họng hơi rát. Cháu có thuốc giải độc, Lọ Rong Lam hay thứ gì thanh nhiệt mát lành không?',
        acceptedPotions: ['forest_antidote', 'azure_frost_draught', 'ruby_vitality', 'teal_kelp_breath', 'garlic_thorn_ward'],
        rewardBonus: 9,
        thankYouText: 'Mát rượi cổ họng! Tay nghề pha chế của cháu ngày càng đáng nể.',
      },
    ],
  },
  // Id kept as 'ti_na' so older saves keep this boy's hearts and story progress.
  ti_na: {
    id: 'ti_na',
    name: 'Leif',
    role: 'Cậu bé thích phiêu lưu',
    spriteKey: 'npc_kid_boy',
    portraitImg: '/assets/sprites/npc_ti.webp',
    emblemImg: '/assets/sprites/herb_bowl.webp',
    emblemName: 'Bát Quả Mọng Ngọt',
    favoritePotions: ['sunburst_nectar', 'hearthfire_tonic', 'lionheart_potion', 'clover_fortune_brew'],
    greeting: '{Ban} ơi! Em vừa đi tuần quanh làng về nè! Hôm nay {ban} có lọ thuốc nào lấp lánh như kho báu không ạ?',
    homePos: { x: 9.0, z: -5.5 },
    stories: [
      [
        { speaker: 'Leif', text: 'Ông nội em hồi trẻ là thủy thủ ở Vịnh Băng Phương Bắc đó {ban}. Tên em với tên em Linnea là ông đặt theo tiếng quê ông, ông bảo nghe như gió biển vậy!' },
        { speaker: 'Bạn', text: 'Leif nghe mạnh mẽ như một người đi biển thật đấy.' },
        { speaker: 'Leif', text: 'Dạ! Nên em tập làm thám hiểm mỗi ngày. Cây gậy này là kiếm của em, em đi tuần để không ai giẫm lên nấm đỏ trong rừng của {ban}!' },
      ],
      [
        { speaker: 'Leif', text: 'Ông nội kể ngày xưa làng mình từng bị sương mù phủ kín, chính một phù thủy đã trồng Hoa Ánh Trăng và Hoa Chuông Xanh để dẫn đường cho dân làng về nhà.' },
        { speaker: 'Leif', text: 'Lớn lên em sẽ làm hiệp sĩ giống anh Rowan, rồi em sẽ hộ tống {ban} đi hái thuốc ở những chỗ xa nhất!' },
      ],
      [
        { speaker: 'Leif', text: '{Ban} ơi, hôm qua em với em Linnea theo chị Mộc Lan ra đồng cỏ, em canh cho em ấy làm vương miện hoa để không con ong nào lại gần!' },
        { speaker: 'Leif', text: 'Tụi em để dành một chiếc đẹp nhất mang tặng {ban} treo trước quầy thuốc cho may mắn. Em là người cầm về đó nha!' },
        { speaker: 'Bạn', text: 'Cảm ơn hai anh em nhiều lắm, {xung} nhất định sẽ đặt chiếc vòng hoa ở chỗ sáng nhất trong tiệm!' },
      ],
      [
        { speaker: 'Leif', text: '{Ban} ơi, em vẽ được một tấm bản đồ kho báu nè! Dấu X đỏ này là gốc sồi rỗng sau Vườn Quả.' },
        { speaker: 'Bạn', text: 'Ồ, thế trong gốc sồi có gì vậy Leif?' },
        { speaker: 'Leif', text: 'Em chưa dám mở! Em nghe tiếng gì sột soạt bên trong. Anh Rowan bảo phải có người lớn đi cùng mới được thám hiểm chỗ lạ.' },
        { speaker: 'Leif', text: 'Hay hôm nào {ban} đi hái thuốc ngang đó thì cho em theo với nha? Em hứa đi sau {ban}, không chạy lung tung đâu!' },
      ],
      [
        { speaker: 'Leif', text: '{Ban} ơi, em mở gốc sồi rỗng rồi! Có chị Aria đi cùng đó, em giữ đúng lời hứa nha.' },
        { speaker: 'Bạn', text: 'Thế kho báu là gì vậy?' },
        { speaker: 'Leif', text: 'Là một ổ sóc con! Ba con bé xíu, lông xám mềm như len chị Mộc Lan chải. Chị Aria bảo không được chạm vào kẻo sóc mẹ bỏ ổ.' },
        { speaker: 'Leif', text: 'Nên em quyết định làm người canh ổ sóc. Hiệp sĩ thì phải bảo vệ kẻ yếu mà, đúng không {ban}?' },
      ],
      [
        { speaker: 'Leif', text: 'Hôm qua em cãi nhau với em Linnea. Em lỡ giẫm lên luống hoa em ấy trồng, em ấy khóc suốt buổi chiều.' },
        { speaker: 'Bạn', text: 'Thế Leif đã xin lỗi em ấy chưa?' },
        { speaker: 'Leif', text: 'Em xin lỗi rồi, mà em ấy vẫn giận. {Ban} chỉ em cách nào làm em ấy vui lại với!' },
        { speaker: 'Bạn', text: 'Hay Leif thử trồng lại cho em ấy một luống mới. {Xung} cho Leif ít hạt cúc nhé.' },
        { speaker: 'Leif', text: 'Dạ! Em sẽ tự tay trồng, sáng nào cũng tưới. Hiệp sĩ làm sai thì phải sửa sai!' },
      ],
      [
        { speaker: 'Leif', text: 'Ông nội em kể ở Vịnh Băng có loài cá bạc biết hát khi trăng tròn. Cả đời ông mới nghe được đúng một lần thôi.' },
        { speaker: 'Leif', text: 'Em muốn lớn lên đi biển như ông để nghe cá hát. Nhưng em cũng muốn làm hiệp sĩ giữ làng nữa...' },
        { speaker: 'Bạn', text: 'Leif còn nhỏ mà, cứ từ từ lớn lên rồi chọn cũng được.' },
        { speaker: 'Leif', text: 'Dạ. Mà {ban} có thuốc nào cho người đi biển khỏi say sóng không? Em hỏi trước để dành đó!' },
      ],
    ],
    orders: [
      {
        requestText: 'Em chạy nắng cả buổi đi tuần, mệt quá {ban} ơi. {Ban} có Mật Nắng Ban Mai hay thuốc xanh mát nào không ạ?',
        acceptedPotions: ['forest_antidote', 'sunburst_nectar', 'azure_frost_draught', 'teal_kelp_breath'],
        rewardBonus: 8,
        thankYouText: 'Mát lạnh ngọt dịu luôn! Giờ em đi tuần thêm ba vòng nữa cũng được!',
      },
      {
        requestText: 'Em trèo cây hái táo bị trầy đầu gối, mà em không khóc đâu nha! {Ban} có lọ nào bôi cho mau lành không ạ?',
        acceptedPotions: ['ruby_vitality', 'emerald_droplet_balm', 'sacred_panacea', 'starvine_healing_draught'],
        rewardBonus: 7,
        thankYouText: 'Hết rát rồi nè! {Ban} đúng là người pha thuốc giỏi nhất làng!',
      },
    ],
  },
  linnea: {
    id: 'linnea',
    name: 'Linnea',
    role: 'Cô bé yêu hoa',
    spriteKey: 'npc_kid_girl',
    portraitImg: '/assets/sprites/npc_na.webp',
    emblemImg: '/assets/sprites/herb_bowl.webp',
    emblemName: 'Giỏ Hoa Đồng Nội',
    favoritePotions: ['slumbermist_tea', 'chamomile_marigold_tea', 'lavender_calm_mist', 'forget_me_not_wisteria_mist'],
    greeting: '{Ban} ơi, em hái được hoa đẹp lắm nè! Hôm nay {ban} có lọ trà nào thơm như hoa không ạ?',
    homePos: { x: 9.5, z: -6.0 },
    stories: [
      [
        { speaker: 'Linnea', text: '{Ban} biết không, linnea là tên một loài hoa chuông nhỏ xíu mọc trong rừng thông ở quê ông nội em. Hoa nở từng cặp, cúi đầu như đang chào nhau đó!' },
        { speaker: 'Bạn', text: 'Một cái tên dễ thương hợp với một cô bé mê hoa như em.' },
        { speaker: 'Linnea', text: 'Em tìm khắp Đồi Hoa mà chưa thấy bông linnea nào. Nếu đi hái thuốc mà {ban} thấy thì chỉ em với nha!' },
      ],
      [
        { speaker: 'Linnea', text: 'Hôm qua em thấy một chú đom đóm to bằng nắm tay bay từ bên kia cầu gỗ sang đấy! Anh Leif đòi đuổi theo, em phải kéo anh ấy lại.' },
        { speaker: 'Linnea', text: 'Em ép hoa trong một cuốn sổ nhỏ, ghi tên từng loài. Sau này em muốn học pha trà thảo mộc giống {ban}!' },
      ],
      [
        { speaker: 'Linnea', text: '{Ban} ơi, ông nội em kể ở quê ông mùa đông dài lắm, người ta ép hoa mùa hè vào sổ để ngắm cho đỡ nhớ nắng.' },
        { speaker: 'Linnea', text: 'Nên em cũng làm một cuốn. Trang đầu tiên em để trống, dành cho bông linnea khi nào em tìm được!' },
        { speaker: 'Bạn', text: 'Lần tới đi hái thuốc, {xung} sẽ để ý tìm giúp em một bông nhé.' },
      ],
      [
        { speaker: 'Linnea', text: '{Ban} ơi, chị Dạ Hương bảo hoa linnea thích chỗ đất mát dưới tán thông, giống rừng quê ông nội em.' },
        { speaker: 'Linnea', text: 'Chị ấy hứa mùa sương tới sẽ dẫn em lên sườn thông phía Tây tìm thử. Em hồi hộp quá, đêm nào cũng mơ thấy hoa chuông nhỏ xíu!' },
        { speaker: 'Bạn', text: 'Nhớ đi theo sát chị Dạ Hương nhé, sườn thông buổi sáng trơn lắm.' },
        { speaker: 'Linnea', text: 'Dạ, em sẽ mang đôi giày cao cổ của anh Leif. Hơi rộng nhưng chắc chân lắm!' },
      ],
      [
        { speaker: 'Linnea', text: '{Ban} ơi! Em tìm thấy rồi! Một cặp hoa linnea hồng nhạt mọc dưới gốc thông già, cúi đầu chào nhau y như ông nội kể!' },
        { speaker: 'Bạn', text: 'Thật sao? Em có hái nó về không?' },
        { speaker: 'Linnea', text: 'Không ạ. Chị Dạ Hương bảo hoa hiếm thì để nó sống, mình chỉ vẽ lại thôi. Em vẽ vào trang đầu cuốn sổ rồi nè.' },
        { speaker: 'Linnea', text: 'Trang đầu không còn trống nữa. Em vui đến mức chạy một mạch về khoe ông nội luôn!' },
      ],
      [
        { speaker: 'Linnea', text: 'Mẹ em ngủ ngon hơn từ khi uống trà của {ban} đó. Sáng nay mẹ còn hát khe khẽ lúc chải tóc cho em.' },
        { speaker: 'Linnea', text: 'Em muốn cảm ơn {ban} nên tự tay làm một túi thơm nhỏ, bên trong có oải hương với cánh cúc em phơi.' },
        { speaker: 'Bạn', text: 'Ôi, {xung} cảm ơn em nhé. {Xung} sẽ treo nó cạnh chỗ pha thuốc.' },
        { speaker: 'Linnea', text: 'Hì hì, vậy mỗi lần pha thuốc là {ban} nhớ tới em nha!' },
      ],
      [
        { speaker: 'Linnea', text: 'Anh Leif trồng lại cho em một luống cúc mới đó {ban}. Sáng nào anh ấy cũng dậy sớm tưới nước, còn cắm cả tấm biển gỗ ghi "Vườn của Linnea".' },
        { speaker: 'Linnea', text: 'Chữ anh ấy viết xiêu vẹo lắm, nhưng em thích nhất trên đời luôn. Em hết giận anh ấy rồi.' },
        { speaker: 'Bạn', text: 'Hai anh em thương nhau thật đấy.' },
        { speaker: 'Linnea', text: 'Dạ! Nhưng {ban} đừng kể với anh Leif là em khen nha, anh ấy sẽ vênh mặt cả tuần mất!' },
      ],
    ],
    orders: [
      {
        requestText: 'Mẹ em dạo này khó ngủ lắm. {Ban} có Trà Cúc Vạn Thọ hay loại trà giúp ngủ ngon, bình an không ạ?',
        acceptedPotions: ['slumbermist_tea', 'hearthfire_tonic', 'clover_fortune_brew', 'chamomile_marigold_tea'],
        rewardBonus: 7,
        thankYouText: 'Oa! Lọ trà thơm mùi mật ong với hoa cúc quá! Em cảm ơn {ban} ạ!',
      },
      {
        requestText: 'Em hái hoa cả sáng nên bị phấn hoa làm hắt xì mãi. {Ban} có lọ nào dịu mũi, thơm mát không ạ?',
        acceptedPotions: ['lavender_calm_mist', 'forest_antidote', 'dandelion_primrose_breeze', 'skyfeather_breeze'],
        rewardBonus: 7,
        thankYouText: 'Hết hắt xì rồi! Em tặng {ban} bông hoa đẹp nhất trong giỏ nè!',
      },
    ],
  },
  ba_may: {
    id: 'ba_may',
    name: 'Mây',
    role: 'Cụ bà giữ vườn thảo mộc',
    spriteKey: 'npc_elder',
    portraitImg: '/assets/sprites/npc_ba_may.webp',
    emblemImg: '/assets/sprites/key.webp',
    emblemName: 'Chìa Khóa Vườn Cổ',
    favoritePotions: ['slumbermist_tea', 'sacred_panacea', 'forest_antidote', 'clover_fortune_brew', 'chamomile_marigold_tea', 'opal_lotus_elixir'],
    greeting: 'Cháu {gái|trai} dậy sớm thế? Nhìn tay dính đầy phấn Hoa Ánh Trăng là bà biết sáng nay cháu lại vào rừng rồi.',
    homePos: { x: 14.5, z: 6.0 },
    stories: [
      [
        { speaker: 'Mây', text: 'Đừng lo, bí mật của cháu bà giữ kín hơn cả hũ trà khô. Làng này cần phép thuật dịu dàng của cháu, chỉ là dân làng chưa quen gọi tên nó thôi.' },
        { speaker: 'Mây', text: 'Mách nhỏ nhé: nếu đem Nấm Đỏ Đốm, Hoa Ánh Trăng và Mật Ong Rừng nấu chung, cháu sẽ tạo ra Thần Dược Rừng Thiêng quý giá lắm đấy.' },
      ],
      [
        { speaker: 'Mây', text: 'Còn khi kết hợp Lan Đêm Tinh Tú, Dương Xỉ Phát Sáng và Lá Bạc Sương, cháu sẽ pha ra Tinh Chất Lan Đêm vô cùng quý hiếm.' },
        { speaker: 'Bạn', text: 'Sao bà biết nhiều công thức quý vậy ạ?' },
        { speaker: 'Mây', text: 'Người già thì nhớ lâu, cháu ạ. Có những công thức bà nghe từ hồi còn trẻ hơn cháu bây giờ.' },
      ],
      [
        { speaker: 'Mây', text: 'Hồi Làng Sương chưa có đường đá như bây giờ, bà còn là cô thiếu nữ, hay dắt thằng bé Gorm nhà bên ra Suối Ngọc vớt cánh hoa trôi.' },
        { speaker: 'Mây', text: 'Giờ nhìn lớp trẻ như cháu mở lại tiệm thuốc sáng đèn giữa làng, bà thấy bao nhiêu kỷ niệm ấm áp cứ như vừa mới hôm qua.' },
      ],
      [
        { speaker: 'Mây', text: 'Cháu biết không, cây bạc hà sương sau vườn bà hễ gặp đêm trăng tròn là đầu lá lại ánh lên lớp phấn trắng mỏng. Hãm trà thơm gấp đôi ngày thường đấy!' },
        { speaker: 'Bạn', text: 'Lần tới trăng tròn cháu xin bà vài nhánh được không ạ?' },
        { speaker: 'Mây', text: 'Được chứ. Nhớ hái lúc sương chưa tan, và chỉ ngắt phần ngọn thôi nhé.' },
      ],
      [
        { speaker: 'Mây', text: 'Thằng Rowan kể với bà chuyện chuông gió trên Tháp Cổ rồi. Bà nghĩ đã đến lúc kể cháu nghe về người giữ tiệm trước cháu.' },
        { speaker: 'Mây', text: 'Bà ấy tên là Sương. Làng mình mang tên Làng Sương một phần cũng vì bà ấy, người đã trồng Hoa Ánh Trăng dẫn dân làng về nhà năm sương mù phủ kín.' },
        { speaker: 'Bạn', text: 'Vậy chuyện ông nội của Leif kể là có thật sao bà?' },
        { speaker: 'Mây', text: 'Thật đấy cháu ạ. Chỉ là người ta quên tên bà ấy, chỉ nhớ những bông hoa. Phép thuật dịu dàng vốn hay bị lãng quên như vậy.' },
      ],
      [
        { speaker: 'Mây', text: 'Bà Sương có để lại cho bà một chiếc chìa khóa đồng nhỏ, dặn khi nào tiệm có người mới thì trao lại.' },
        { speaker: 'Mây', text: 'Bà chưa biết nó mở cái gì. Có thể là một ngăn kéo trong tiệm, cũng có thể là cánh cửa trên tầng cao Tháp Cổ.' },
        { speaker: 'Bạn', text: 'Bà định trao nó cho cháu sao ạ?' },
        { speaker: 'Mây', text: 'Khi nào cháu sẵn sàng. Bà muốn nhìn cháu đi qua trọn một mùa thảo mộc đã. Chìa khóa không chạy đi đâu mà sợ.' },
      ],
      [
        { speaker: 'Mây', text: 'Mắt bà dạo này kém rồi, nhặt hạt giống cứ lẫn hạt cúc với hạt bạc hà. Hôm qua thằng bé Leif sang ngồi nhặt giúp bà cả buổi.' },
        { speaker: 'Mây', text: 'Nó bảo hiệp sĩ thì phải giúp người già. Bà cười đến chảy cả nước mắt.' },
        { speaker: 'Bạn', text: 'Leif ngoan thật. Bà cần gì thì cháu cũng sang giúp bà nhé.' },
        { speaker: 'Mây', text: 'Cháu cứ lo tiệm đi. Có điều, nếu cháu pha được thứ thuốc sáng mắt thì để dành cho bà một lọ nhỏ nhé.' },
      ],
      [
        { speaker: 'Mây', text: 'Cháu biết vì sao bà không bao giờ hái hết một khóm thảo mộc không? Hồi trẻ bà học điều ấy từ bà Sương.' },
        { speaker: 'Mây', text: 'Bà ấy bảo: hái ba phần, để lại bảy phần cho rừng, cho ong, cho người đến sau. Rừng nhớ ai tham, cũng nhớ ai biết đủ.' },
        { speaker: 'Bạn', text: 'Cháu sẽ nhớ lời dặn ấy mỗi lần vào rừng ạ.' },
        { speaker: 'Mây', text: 'Bà thấy cháu vẫn làm vậy mà, nên Rừng Sương mới hào phóng với cháu thế.' },
      ],
    ],
    orders: [
      {
        requestText: 'Mùa mưa tới khiến khớp gối bà hơi ê ẩm. Cháu pha cho bà một lọ Trà Sương Ngủ Ngon, Trà Cúc Vạn Thọ hay Thạch Anh Đài Sen nhé?',
        acceptedPotions: ['slumbermist_tea', 'sacred_panacea', 'hearthfire_tonic', 'mandrake_vigor', 'amber_warmth_balm', 'cardamom_peace_tea', 'chamomile_marigold_tea', 'opal_lotus_elixir'],
        rewardBonus: 10,
        thankYouText: 'Cảm ơn cháu hiền. Uống ngụm trà của cháu mà lòng bà nhẹ bẫng.',
      },
    ],
  },
  lyra: {
    id: 'lyra',
    name: 'Lyra',
    role: 'Pháp sư chiêm tinh',
    spriteKey: 'npc_lyra',
    portraitImg: '/assets/sprites/npc_lyra.webp',
    emblemImg: '/assets/sprites/staff.webp',
    emblemName: 'Trượng Đá Hổ Phách',
    favoritePotions: ['moonlight_mana', 'owleye_philter', 'sacred_panacea', 'starlight_elixir', 'moondust_serenity', 'astral_nebula_philter', 'astral_mandrake_essence', 'midnight_prism_elixir', 'violet_stardust_draught', 'magenta_grub_luminescence'],
    greeting: 'Em ơi, nay sao trời sáng lắm! Chị có mang theo mấy món đồ chiêm tinh soi mùa hoa nở quanh vùng, em rảnh thì ngó qua thử xem.',
    homePos: { x: 7.0, z: 5.5 },
    shopTitle: 'Thư Quán Chiêm Tinh & Phép Thuật của Pháp Sư Lyra',
    shopIntro: 'Sở hữu các bảo vật chiêm tinh để khai mở tính năng Dự Báo Thảo Mộc trong Dược Thư — biết chính xác khi nào và ở đâu nguyên liệu quý xuất hiện!',
    shopGoods: [
      {
        id: 'lyra_divination_compass',
        title: 'La Bàn Thảo Mộc Chiêm Tinh',
        cost: 75,
        iconImg: '/assets/sprites/decor_brass_compass.webp',
        description: 'Mở khóa tab Dự Báo trong Dược Thư: xem tỷ lệ % xuất hiện và nguyên liệu đang mọc / sắp mọc trong ngày ở 9 bản đồ.',
        harvestNote: 'Mở khóa Dự Báo Nguyên Liệu (trong ngày)',
        rewards: [],
        upgradeUnlock: 'divination_compass',
      },
      {
        id: 'lyra_astrology_lens',
        title: 'Bản Đồ Tinh Tú Tiên Tri',
        cost: 145,
        iconImg: '/assets/sprites/decor_star_chart_scroll.webp',
        description: 'Nâng cấp Dự Báo trong Dược Thư lên cấp Tiên Tri: xem lịch mọc chính xác 3 ngày tới và khung giờ mọc thảo mộc hiếm.',
        harvestNote: 'Mở khóa Tiên Tri 3 ngày & Thảo mộc hiếm',
        rewards: [],
        upgradeUnlock: 'astrology_lens',
      },
      {
        id: 'lyra_star_chime',
        title: 'Chuông Gió Tinh Tú',
        cost: 110,
        iconImg: '/assets/sprites/decor_moon_windchime.webp',
        description: 'Chuông gió phép thuật thu hút linh khí, tăng cơ hội gặp nguyên liệu hiếm trên cả 9 bản đồ.',
        harvestNote: 'Tăng +15% tỷ lệ mọc nguyên liệu hiếm',
        rewards: [],
        upgradeUnlock: 'star_chime',
      },
      {
        id: 'lyra_herb_satchel',
        title: 'Giỏ Mây Phép Thuật',
        cost: 85,
        iconImg: '/assets/sprites/basket.webp',
        description: 'Chiếc giỏ mây đan bùa bảo quản giúp giữ tươi linh khí và đôi khi nhân đôi nhánh thảo mộc vừa hái.',
        harvestNote: '35% cơ hội hái x2 thảo mộc',
        rewards: [],
        upgradeUnlock: 'herb_satchel',
      },
      {
        id: 'lyra_heart_vials_3',
        title: 'Bộ 3 Lọ Trái Tim Pha Lê Rỗng',
        cost: 33,
        iconImg: '/assets/sprites/vial_empty_heart.webp',
        description: 'Lọ pha lê hình trái tim thổi phép giúp giữ hương tinh tú lâu hơn (+35% giá bán thuốc khi pha chế).',
        harvestNote: '+3 Lọ Trái Tim Pha Lê Rỗng (11 Vàng/lọ)',
        rewards: [],
        supplyRewards: { emptyVialsByType: { star: 3 } },
      },
      {
        id: 'lyra_stardust_vial',
        title: 'Túi Bụi Sao & Bụi Ánh Trăng',
        cost: 26,
        iconImg: '/assets/sprites/reagent_moondust.webp',
        description: 'Tinh chất chiêm tinh lọc từ sương đêm kinh đô, rất hợp pha thuốc Thượng Phẩm.',
        harvestNote: 'Thu được 2 Bụi Ánh Trăng + 1 Bụi Sao Tím',
        rewards: [
          { herbId: 'moondust', amount: 2 },
          { herbId: 'violet_stardust', amount: 1 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Lyra', text: 'Ở học viện hoàng gia, người ta dùng lò luyện kim khổng lồ để ép ma lực. Nhưng thuốc ở đây lại có hương vị tự nhiên thanh khiết đến lạ.' },
        { speaker: 'Lyra', text: 'Chị đang vẽ lại bản đồ các mạch ma lực quanh Làng Sương. Hình như trung tâm mạch ngầm nằm ngay dưới cây cầu gỗ dẫn vào rừng!' },
      ],
      [
        { speaker: 'Lyra', text: 'Lần tới chị định thám hiểm Đầm Lầy Sương Mù phía Nam. Nghe nói sương ở đó có độc nhẹ nhưng ẩn chứa nhiều loài hoa cổ như Lan Đêm Tinh Tú hay Lan Tiên Hồng.' },
        { speaker: 'Bạn', text: '{Goi} nhớ mang theo thuốc giải độc nhé, sương đầm lầy khó lường lắm.' },
        { speaker: 'Lyra', text: 'Chị biết mà. Có tiệm của em ở đây, chị thấy mình liều lĩnh hơn hẳn.' },
      ],
      [
        { speaker: 'Lyra', text: 'Ở Tháp Chiêm Tinh Hoàng Gia, người ta dùng kính thiên văn bằng đồng thau khổng lồ để đo vị trí tinh tú.' },
        { speaker: 'Bạn', text: 'Vậy sao {goi} lại chọn về Làng Sương bình dị này?' },
        { speaker: 'Lyra', text: 'Vì ở đây bầu trời đêm không bị khói lò luyện kim che khuất, lại có những người làm thuốc bằng cả tấm lòng như em. Dưới ánh trăng trong này, từng giọt sương trên lá cũng kể một câu chuyện về các vì sao.' },
      ],
      [
        { speaker: 'Lyra', text: 'Chị đo lại mạch ma lực dưới cây cầu gỗ rồi. Nó không phải mạch tự nhiên đâu em, mà giống một vòng phép được ai đó vẽ rất khéo, chìm dưới lòng suối.' },
        { speaker: 'Bạn', text: 'Ai lại vẽ vòng phép dưới suối hả {goi}?' },
        { speaker: 'Lyra', text: 'Chị đoán là người từng giữ tiệm thuốc này. Vòng phép ấy giữ cho sương mù quanh làng luôn dịu, không bao giờ đặc lại thành sương độc.' },
        { speaker: 'Lyra', text: 'Lạ nhất là mấy năm gần đây nó yếu dần, rồi từ khi tiệm em mở cửa lại sáng lên. Em có nghĩ hai chuyện đó liên quan không?' },
      ],
      [
        { speaker: 'Lyra', text: 'Hồi ở học viện, chị có một người thầy nghiêm khắc nhất đời. Ông bắt chị chép tay ba trăm bản tinh đồ trước khi được nhìn qua kính thiên văn.' },
        { speaker: 'Lyra', text: 'Chị từng giận ông lắm. Đến khi tự đi đo sao, chị mới hiểu chép tay nhiều thì mắt nhận ra sai lệch nhanh hơn ai hết.' },
        { speaker: 'Bạn', text: 'Giống {xung} học pha thuốc, cân sai một chút là vị khác ngay.' },
        { speaker: 'Lyra', text: 'Đúng vậy. Người giỏi không phải người không bao giờ sai, mà là người nhận ra mình sai sớm nhất.' },
      ],
      [
        { speaker: 'Lyra', text: 'Theo tính toán của chị, cuối mùa này sẽ có một sao chổi xanh bay qua bầu trời Làng Sương. Lần cuối nó xuất hiện là bảy mươi năm trước.' },
        { speaker: 'Lyra', text: 'Sách cổ ghi rằng đêm sao chổi qua, Lan Đêm Tinh Tú nở đồng loạt khắp Đầm Lầy Sương. Chị muốn được tận mắt thấy cảnh ấy một lần.' },
        { speaker: 'Bạn', text: 'Nếu {goi} đi, cho {xung} theo hái vài nhánh được không?' },
        { speaker: 'Lyra', text: 'Tất nhiên rồi! Em mang thuốc giải độc, chị mang bản đồ sao. Mình hẹn nhau như vậy nhé.' },
      ],
      [
        { speaker: 'Lyra', text: 'Hôm qua bé Linnea hỏi chị tại sao sao trên trời lại nhấp nháy. Chị giảng nửa canh giờ về tầng khí mà con bé chỉ gật gù.' },
        { speaker: 'Lyra', text: 'Cuối cùng con bé bảo: "Vậy là sao cũng biết thở như hoa hả chị?". Chị ngẩn người, thấy câu ấy đẹp hơn mọi trang sách chị từng viết.' },
        { speaker: 'Bạn', text: 'Trẻ con nhìn mọi thứ dịu dàng thật.' },
        { speaker: 'Lyra', text: 'Ừ. Chị chép câu ấy vào trang đầu sổ chiêm tinh rồi, ghi rõ tác giả là Linnea, bảy tuổi.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chị vừa dịch xong cuộn giấy cổ nên cạn sạch ma lực. Tiệm em còn Thuốc Ma Lực Ánh Trăng, Mộng Tím Bụi Sao hay Hào Quang Tím không?',
        acceptedPotions: ['moonlight_mana', 'owleye_philter', 'starlight_elixir', 'sacred_panacea', 'moondust_serenity', 'astral_nebula_philter', 'astral_mandrake_essence', 'midnight_prism_elixir', 'violet_stardust_draught', 'magenta_grub_luminescence'],
        rewardBonus: 12,
        thankYouText: 'Đúng chuẩn tinh chất ánh trăng! Dòng ma lực của chị hồi phục ngay lập tức.',
      },
      {
        requestText: 'Chị chuẩn bị xuống Đầm Lầy Sương Mù khảo sát, em bán cho chị một lọ Thuốc Giải Độc, Thạch Anh Đài Sen hoặc Liên Hoa Băng Giá nhé!',
        acceptedPotions: ['forest_antidote', 'azure_frost_draught', 'sacred_panacea', 'nacre_purifier', 'glacier_clarity_draft', 'glacial_lotus_serum', 'opal_lotus_elixir', 'garlic_thorn_ward'],
        rewardBonus: 10,
        thankYouText: 'Màu trong veo thế này thì chị an tâm lên đường rồi!',
      },
    ],
  },
  bram: {
    id: 'bram',
    name: 'Bram',
    role: 'Mạo hiểm giả săn hang cổ',
    spriteKey: 'npc_bram',
    portraitImg: '/assets/sprites/npc_bram.webp',
    emblemImg: '/assets/sprites/bow.webp',
    emblemName: 'Cung & Móc Neo Leo Núi',
    favoritePotions: ['owleye_philter', 'forest_antidote', 'lionheart_potion', 'mandrake_vigor', 'emberheart_forge_tonic', 'silverfin_mist_elixir', 'amber_fossil_vigor', 'garlic_thorn_ward'],
    greeting: 'Chà, cuối cùng cũng về tới làng! Anh mới từ vách đá Hang Rồng xuống, gió sương dưới này dễ thở hơn trên kia bao nhiêu.',
    homePos: { x: 6.0, z: -2.0 },
    stories: [
      [
        { speaker: 'Bram', text: 'Anh đeo đại kiếm và móc neo đi khắp các vách đá quanh Rừng Sương. Lạ là gần đây lũ hươu trắng hay tụ tập bên một bụi hoa phát sáng, chẳng hề sợ người.' },
        { speaker: 'Bram', text: 'Nếu trong rừng thật sự có người bảo hộ thầm lặng, anh chỉ muốn cảm ơn họ vì đã giữ cho khu rừng luôn bình yên.' },
      ],
      [
        { speaker: 'Bram', text: 'Lần sâu nhất anh từng leo vào Hang Tinh Thể là mùa đông ba năm trước. Vách hang đóng băng lấp lánh như gương phản chiếu cả trăm ngọn đuốc.' },
        { speaker: 'Bram', text: 'Hôm đó may nhờ mang theo bình thuốc giữ nhiệt của Làng Sương mà anh không bị cóng tay lúc quay ra. Lọ thuốc nhỏ xíu mà cứu nguy giữa rừng sâu thật sự!' },
      ],
      [
        { speaker: 'Bram', text: 'Có lần anh trượt chân rơi xuống một khe đá cạn ở phía Tây, cổ chân sưng vù không đứng dậy nổi.' },
        { speaker: 'Bram', text: 'Lúc trời sắp tối, một con hươu trắng đứng trên miệng khe nhìn anh rất lâu, rồi cứ đi vài bước lại ngoảnh đầu lại.' },
        { speaker: 'Bạn', text: 'Nó muốn dẫn đường cho {goi} sao?' },
        { speaker: 'Bram', text: 'Anh lết theo nó, tới một lối dốc thoai thoải lên được mặt đất. Từ đó anh không bao giờ săn hươu trắng nữa, gặp là cúi đầu chào.' },
      ],
      [
        { speaker: 'Bram', text: 'Sâu trong Hang Rồng Ngủ Quên có một khoang đá rộng như hội trường. Trên trần in những vết cào dài hơn cả sải tay anh.' },
        { speaker: 'Bạn', text: 'Vậy trong hang từng có rồng thật ạ?' },
        { speaker: 'Bram', text: 'Anh không biết. Nhưng dưới đất có một lớp vảy đá óng ánh, gõ vào kêu như chuông. Bác Gorm bảo đó là quặng kết tinh lâu năm, còn anh thì thích tin là vảy rồng hơn.' },
        { speaker: 'Bram', text: 'Hôm nào anh mang ra cho em một mảnh nhỏ. Biết đâu nghiền ra pha thuốc lại thành thứ gì hay ho.' },
      ],
      [
        { speaker: 'Bram', text: 'Hồi mới đến làng, anh với Rowan suýt cãi nhau to vì một con đường mòn. Anh bảo đường ấy ngắn hơn, cậu ta bảo đường kia an toàn hơn.' },
        { speaker: 'Bram', text: 'Cuối cùng đi đường của anh thì gặp sạt lở, phải nhờ Rowan kéo lên. Từ đó tụi anh thành bạn, nhưng anh vẫn chưa chịu nhận thua đâu.' },
        { speaker: 'Bạn', text: '{Xung} thấy hai {goi} hợp nhau lắm đấy.' },
        { speaker: 'Bram', text: 'Ha ha, đừng nói với Rowan nhé, cậu ta lại được đà.' },
      ],
      [
        { speaker: 'Bram', text: 'Mẹ anh ngày trước nấu một nồi canh rễ cây đắng ngắt mỗi khi anh ốm. Anh ghét nó đến mức trốn ra bìa rừng ngủ.' },
        { speaker: 'Bram', text: 'Giờ mẹ không còn nữa, anh lại nhớ đúng cái vị đắng ấy. Em có biết loại rễ nào đắng mà ấm bụng không?' },
        { speaker: 'Bạn', text: 'Có lẽ là rễ cam thảo rừng phơi khô. Lần tới {xung} pha thử cho {goi} một ấm nhé.' },
        { speaker: 'Bram', text: 'Ừ, cảm ơn em. Đắng một chút cũng được, miễn là ấm.' },
      ],
    ],
    orders: [
      {
        requestText: 'Đêm nay anh phải leo vách đá theo dấu đàn sói bạc trong rừng sâu. Em có Thuốc Tầm Nhìn Đêm, Đèn Lồng Rừng Sáng hay Thuốc Tỏi Tím Trừ Chướng Khí không?',
        acceptedPotions: ['owleye_philter', 'lionheart_potion', 'mandrake_vigor', 'ruby_vitality', 'emberheart_forge_tonic', 'silverfin_mist_elixir', 'ancient_root_infusion', 'glow_grub_beacon', 'amber_fossil_vigor', 'lantern_berry_glow', 'garlic_thorn_ward'],
        rewardBonus: 11,
        thankYouText: 'Cảm ơn em nhiều! Có lọ thuốc này thì đường xa mấy anh cũng thấy nhẹ tênh.',
      },
    ],
  },
  aria: {
    id: 'aria',
    name: 'Aria',
    role: 'Cung thủ gác rừng Sương Mù',
    spriteKey: 'npc_aria',
    portraitImg: '/assets/sprites/npc_aria.webp',
    emblemImg: '/assets/sprites/bow.webp',
    emblemName: 'Cung Gỗ Sồi Sương Mai',
    favoritePotions: ['skyfeather_breeze', 'ghost_shroom_veil', 'silverfin_mist_elixir', 'ruby_elixir_dust', 'emerald_warden_draught', 'serpent_kelp_vitality', 'azure_weevil_swiftness', 'emerald_droplet_balm'],
    greeting: 'Em đang bận pha thuốc à? Sáng nay gió trên đồi thông êm quá, tiện đường tuần tra chị ghé tiệm chơi một lát.',
    homePos: { x: 8.5, z: 2.0 },
    stories: [
      [
        { speaker: 'Aria', text: 'Mỗi sớm mai chị đều leo lên chòi gỗ phía Đông để canh chừng bầy hươu trắng và những lùm hoa hiếm. Đôi khi chị thấy một bóng áo choàng sao lướt nhẹ qua cầu Suối Ngọc.' },
        { speaker: 'Bạn', text: 'À... chắc là sương sớm bay qua cầu khiến {goi} nhìn nhầm đấy thôi!' },
        { speaker: 'Aria', text: 'Ừ, thế cũng tốt. Chỉ cần khu rừng còn bình yên và tiệm thuốc nhỏ này vẫn sáng đèn mỗi tối là dân làng vui rồi.' },
      ],
      [
        { speaker: 'Aria', text: 'Mũi tên của chị bay chuẩn nhất khi uống một ngụm Tinh Chất Lông Vũ Khinh Công. Đôi tay giữ cung nhẹ bẫng mà chẳng hề run khi trời trở gió.' },
        { speaker: 'Aria', text: 'Nên mỗi lần đi tuần xa, trong túi chị bao giờ cũng có một lọ của tiệm em.' },
      ],
      [
        { speaker: 'Aria', text: 'Từ đỉnh chòi canh phía Đông nhìn xuống lúc bình minh, cả Làng Sương giống như một con thuyền gỗ nhỏ trôi giữa biển mây trắng.' },
        { speaker: 'Aria', text: 'Mỗi lần thấy cột khói mỏng bay lên từ ống khói tiệm em, tụi chị trên chòi canh đều biết ngày mới của làng đã bắt đầu bình yên rồi.' },
      ],
      [
        { speaker: 'Aria', text: 'Hôm qua bé Leif kéo chị đi mở "kho báu" trong gốc sồi rỗng. Thằng bé nghiêm túc lắm, còn bắt chị đi sau để nó mở đường.' },
        { speaker: 'Aria', text: 'Hóa ra là ổ sóc con. Lúc nó tự nhận làm người canh gác, chị suýt bật cười, nhưng nhìn mắt nó sáng rỡ thì chị lại thấy cảm động.' },
        { speaker: 'Bạn', text: 'Leif muốn làm hiệp sĩ lắm mà {goi}.' },
        { speaker: 'Aria', text: 'Ừ. Chị đã dạy nó cách đọc dấu chân sóc mẹ. Biết đâu sau này nó thành người gác rừng giỏi hơn cả chị.' },
      ],
      [
        { speaker: 'Aria', text: 'Năm mười hai tuổi, chị bắn mũi tên đầu tiên trúng một con nai non. Chị đứng nhìn nó ngã xuống mà khóc nấc.' },
        { speaker: 'Aria', text: 'Bố chị bảo người gác rừng cầm cung để giữ cân bằng cho rừng, không phải để thắng nó. Từ đó chị chỉ bắn khi thật cần.' },
        { speaker: 'Bạn', text: 'Vậy nên {goi} chọn làm người gác rừng chứ không làm thợ săn ạ?' },
        { speaker: 'Aria', text: 'Đúng vậy. Kael săn để nuôi làng, chị canh để rừng còn sống mãi. Hai việc khác nhau nhưng cần nhau lắm.' },
      ],
      [
        { speaker: 'Aria', text: 'Đàn sói xám phía Bắc dạo này gầy trơ xương. Chị theo dõi mấy hôm thì thấy chúng uống nước ở một vũng đọng gần Đầm Lầy Sương.' },
        { speaker: 'Aria', text: 'Nước ở đó đục màu lạ lắm. Chị đã rào tạm lại, nhưng sợ còn những vũng khác chị chưa tìm ra.' },
        { speaker: 'Bạn', text: 'Nếu {goi} lấy được ít nước mẫu, {xung} thử pha thuốc giải xem có làm trong lại được không.' },
        { speaker: 'Aria', text: 'Chị sẽ mang về. Cứu được đàn sói thì lũ hươu cũng không bị dồn khỏi rừng nữa. Mọi thứ trong rừng nối với nhau cả, em ạ.' },
      ],
      [
        { speaker: 'Aria', text: 'Thuốc giải em pha hôm trước chị đổ vào vũng nước đục rồi. Ba ngày sau nước trong hẳn, rêu xanh mọc lại quanh mép.' },
        { speaker: 'Aria', text: 'Sáng nay đàn sói đã ra uống nước, con đầu đàn nhìn về phía chòi canh của chị rất lâu.' },
        { speaker: 'Bạn', text: 'Mừng quá! May là kịp thời.' },
        { speaker: 'Aria', text: 'Cảm ơn em. Chị không nói với ai thuốc ấy từ đâu ra đâu, cứ để dân làng nghĩ là rừng tự lành. Như vậy cũng hay.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chiều nay chị phải theo dấu đàn hươu lạc vào vùng sương dày. Em có Tinh Chất Lông Vũ, Thuốc Lam Ngọc Lướt Gió hay Thuốc Vảy Bạc không?',
        acceptedPotions: ['skyfeather_breeze', 'ghost_shroom_veil', 'silverfin_mist_elixir', 'owleye_philter', 'emerald_warden_draught', 'azure_weevil_swiftness'],
        rewardBonus: 11,
        thankYouText: 'Nhẹ bẫng như làn gió rừng! Cảm ơn em nhiều lắm nhé!',
      },
      {
        requestText: 'Mấy nhánh gai tầm xuân làm xước cánh tay chị lúc kéo cung. Cho chị xin một lọ Hồng Ngọc Phấn Dược hoặc Cao Nhựa Ngọc Lục nhé!',
        acceptedPotions: ['ruby_elixir_dust', 'ruby_vitality', 'serpent_kelp_vitality', 'golden_cocoon_blessing', 'emerald_droplet_balm'],
        rewardBonus: 10,
        thankYouText: 'Hương hoa hồng dịu nhẹ thật, vết trầy đỡ rát ngay!',
      },
    ],
  },
  kael: {
    id: 'kael',
    name: 'Kael',
    role: 'Thợ săn Rừng Sương',
    spriteKey: 'npc_hunter',
    portraitImg: '/assets/sprites/npc_hunter.webp',
    emblemImg: '/assets/sprites/bow.webp',
    emblemName: 'Cung & Giáo Săn Rừng Sâu',
    favoritePotions: ['hunter_feather_wind', 'owleye_philter', 'ruby_vitality', 'lionheart_potion'],
    greeting: 'Tiệm mở cửa rồi à em? Sáng nay anh mới gom được ít lông chim rừng với tổ kén trên cành cao, cần đồ gì cứ qua sạp anh chọn nhé!',
    homePos: { x: 4.5, z: 3.0 },
    shopTitle: 'Tiệm Săn Bắn của Thợ Săn Kael',
    shopIntro: 'Mua chim săn & sản vật rừng sâu để thu ngay Lông Chim Rừng, Trứng Chim Đốm và Kén Tằm Rừng.',
    shopGoods: [
      {
        id: 'kael_pheasant',
        title: 'Chim Trĩ Rừng (Thu Lông Vũ)',
        cost: 14,
        iconImg: '/assets/sprites/mat_bird_feather.webp',
        description: 'Chú chim trĩ bộ lông mượt óng mới bẫy ở bìa rừng, nhổ lọc được ngay lông cánh chuẩn.',
        harvestNote: 'Thu được 2 Lông Chim Rừng',
        rewards: [{ herbId: 'bird_feather', amount: 2 }],
      },
      {
        id: 'kael_falcon_nest',
        title: 'Cặp Chim Đốm & Trứng Rừng',
        cost: 18,
        iconImg: '/assets/sprites/mat_speckled_egg.webp',
        description: 'Gói hàng gồm chim rừng nhỏ và ổ trứng đốm tươi vừa tìm thấy gần vách đá.',
        harvestNote: 'Thu được 1 Lông Chim Rừng + 2 Trứng Chim Đốm',
        rewards: [
          { herbId: 'bird_feather', amount: 1 },
          { herbId: 'speckled_egg', amount: 2 },
        ],
      },
      {
        id: 'kael_silk_branch',
        title: 'Cành Kén Tằm Rừng Sâu',
        cost: 22,
        iconImg: '/assets/sprites/mat_silk_cocoon.webp',
        description: 'Cành sồi có tổ kén tằm rừng vàng óng mà Kael phải trèo tít ngọn cây mới cắt được.',
        harvestNote: 'Thu được 2 Kén Tằm Rừng',
        rewards: [{ herbId: 'silk_cocoon', amount: 2 }],
      },
      {
        id: 'kael_sky_bird',
        title: 'Chim Xanh Tầng Mây (Thu Lông Xanh)',
        cost: 20,
        iconImg: '/assets/sprites/reagent_sky_feather.webp',
        description: 'Loài chim lam hiếm gặp bay ngang sườn núi, mang lại lông vũ xanh ánh gió.',
        harvestNote: 'Thu được 2 Lông Chim Xanh',
        rewards: [{ herbId: 'sky_feather', amount: 2 }],
      },
    ],
    stories: [
      [
        { speaker: 'Kael', text: 'Nghề săn ở Rừng Sương không chỉ cần mũi tên chuẩn mà còn phải biết tôn trọng quy luật của rừng. Anh chỉ bẫy vừa đủ dùng, lông chim với kén tằm thì để dành cho tiệm thuốc trong làng.' },
        { speaker: 'Kael', text: 'Muốn có Lông Chim Rừng tốt để pha thuốc khinh công thì em cứ ghé sạp anh chọn, chứ đi nhặt ngoài đất khó mà được lông nguyên vẹn đâu!' },
      ],
      [
        { speaker: 'Kael', text: 'Trên ngọn thông cao nhất phía Tây Rừng Sương có một gia đình chim ưng lông xanh đã làm tổ suốt năm mùa thu rồi.' },
        { speaker: 'Kael', text: 'Anh chỉ nhặt những chiếc lông rơi quanh gốc cây lúc chúng thay cánh, chẳng bao giờ quấy rầy tổ. Giữ chữ tín với rừng thì rừng mới hào phóng với mình.' },
      ],
      [
        { speaker: 'Kael', text: 'Tuần trước anh nhặt được một con chim ưng non rơi khỏi tổ sau trận gió lớn. Cánh nó gãy một bên.' },
        { speaker: 'Kael', text: 'Anh nẹp cánh bằng que tre, ngày nào cũng băm thịt cho nó ăn. Nó cắn anh chảy máu mấy lần rồi đấy.' },
        { speaker: 'Bạn', text: '{Goi} đặt tên cho nó chưa?' },
        { speaker: 'Kael', text: 'Anh gọi nó là Gió. Mong là đến cuối mùa nó bay lại được, về đúng ngọn thông nhà nó.' },
      ],
      [
        { speaker: 'Kael', text: 'Em còn nhớ con chim ưng Gió không? Sáng nay anh tháo nẹp, nó vỗ cánh thử ba lần rồi bay thẳng lên ngọn thông phía Tây.' },
        { speaker: 'Kael', text: 'Anh đứng dưới gốc gọi mãi, nó chỉ kêu lại một tiếng rồi biến vào mây. Thế là đúng rồi, chim rừng thì phải về rừng.' },
        { speaker: 'Bạn', text: 'Chắc {goi} buồn một chút nhỉ.' },
        { speaker: 'Kael', text: 'Một chút thôi. Mà chiều nay anh thấy dưới gốc thông có một chiếc lông cánh xanh rất đẹp, như nó để lại lời chào vậy.' },
      ],
      [
        { speaker: 'Kael', text: 'Anh với Phong Vũ có một luật riêng: không bao giờ đặt bẫy trong vòng trăm bước quanh suối nước, để thú nào khát cũng được uống yên.' },
        { speaker: 'Kael', text: 'Có gã thợ săn lạ từ thị trấn khác tới, đặt bẫy sát bờ suối. Hai anh em gỡ hết rồi để lại một mẩu giấy giải thích.' },
        { speaker: 'Bạn', text: 'Người ấy có nghe không ạ?' },
        { speaker: 'Kael', text: 'Hôm sau gã tìm tới sạp anh, xin lỗi rồi hỏi cách đặt bẫy cho đúng. Rừng dạy người ta nhanh lắm, miễn là có ai chịu nói cho họ nghe.' },
      ],
      [
        { speaker: 'Kael', text: 'Hồi nhỏ nhà anh nghèo lắm, mùa đông có khi cả nhà chỉ có nồi cháo loãng. Bố anh vào rừng săn từ lúc trời còn tối.' },
        { speaker: 'Kael', text: 'Ông dạy anh: mỗi con thú mang về là một bữa no cho người khác, nên phải biết ơn nó. Giờ anh vẫn giữ thói quen cúi đầu trước khi gỡ bẫy.' },
        { speaker: 'Bạn', text: '{Xung} hiểu vì sao người trong làng tin {goi} rồi.' },
        { speaker: 'Kael', text: 'Ha, em quá khen. Anh chỉ làm đúng điều bố dạy thôi.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chiều nay anh lên dốc đá săn bầy chim ưng. Em có lọ Tinh Chất Lông Chim Lướt Gió hay Thuốc Tầm Nhìn Đêm nào không?',
        acceptedPotions: ['hunter_feather_wind', 'owleye_philter', 'ruby_vitality', 'lionheart_potion'],
        rewardBonus: 12,
        thankYouText: 'Chuẩn vị! Uống vào mắt sáng hẳn, bước chân cũng nhẹ như gió.',
      },
    ],
  },
  moc_lan: {
    id: 'moc_lan',
    name: 'Mộc Lan',
    role: 'Cô bé chăn cừu Đồng Cỏ',
    spriteKey: 'npc_shepherdess',
    portraitImg: '/assets/sprites/npc_shepherdess.webp',
    emblemImg: '/assets/sprites/mat_sheep_wool.webp',
    emblemName: 'Búi Lông Cừu Đồng Cỏ',
    favoritePotions: ['wool_hearth_salve', 'slumbermist_tea', 'chamomile_marigold_tea', 'sunburst_nectar'],
    greeting: 'Em chào {ban} ạ! Đàn cừu nhà em mới xén lông sáng nay xong, trong giỏ em còn để dành ít cam khô với hạt hạnh nhân ngon lắm nè!',
    homePos: { x: 11.5, z: -4.0 },
    shopTitle: 'Sạp Chăn Nuôi & Vườn Đồi Mộc Lan',
    shopIntro: 'Đổi trực tiếp Búi Lông Cừu, Trứng Chim Đốm, Hạnh Nhân và Cam Khô Thái Lát tươi mới.',
    shopGoods: [
      {
        id: 'moclan_wool',
        title: 'Bó Len Cừu Mới Xén',
        cost: 12,
        iconImg: '/assets/sprites/mat_sheep_wool.webp',
        description: 'Lông cừu trắng bông mới chải sạch từ đàn cừu đồng cỏ phía Đông.',
        harvestNote: 'Thu được 2 Búi Lông Cừu',
        rewards: [{ herbId: 'sheep_wool', amount: 2 }],
      },
      {
        id: 'moclan_eggs',
        title: 'Giỏ Trứng Chim Vườn Đồi',
        cost: 14,
        iconImg: '/assets/sprites/mat_speckled_egg.webp',
        description: 'Trứng chim đốm nhặt trong bụi cỏ quanh chuồng cừu lúc sớm mai.',
        harvestNote: 'Thu được 2 Trứng Chim Đốm',
        rewards: [{ herbId: 'speckled_egg', amount: 2 }],
      },
      {
        id: 'moclan_orchard',
        title: 'Túi Hạnh Nhân & Cam Khô',
        cost: 15,
        iconImg: '/assets/sprites/spice_orange_slice.webp',
        description: 'Hạt hạnh nhân phơi giòn kèm lát cam sấy thơm dịu mùi nắng.',
        harvestNote: 'Thu được 2 Hạt Hạnh Nhân + 2 Cam Khô Thái Lát',
        rewards: [
          { herbId: 'almond_nut', amount: 2 },
          { herbId: 'dried_orange', amount: 2 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Mộc Lan', text: 'Đàn cừu thích nhất là gặm cỏ gần Suối Ngọc. Mỗi lần gió thổi từ tiệm {ban} sang thơm mùi bạc hà, mấy chú cừu con lại nhảy cẫng lên vui lắm!' },
        { speaker: 'Mộc Lan', text: 'Có hôm em ngồi bên suối ngửi theo, tự nhiên thấy hết mệt luôn.' },
      ],
      [
        { speaker: 'Mộc Lan', text: '{Ban} biết không, con cừu đầu đàn nhà em hễ nghe tiếng chuông gió gỗ trong tiệm {ban} là tự đứng yên gặm cỏ, không chạy lung tung nữa luôn!' },
        { speaker: 'Bạn', text: 'Chắc nó cũng thích mùi thảo mộc thoảng ra ngoài sân đấy!' },
      ],
      [
        { speaker: 'Mộc Lan', text: 'Đêm qua cừu mẹ Bông sinh được hai con cừu non. Em thức trắng cả đêm ngoài chuồng, tay cầm đèn dầu run run.' },
        { speaker: 'Mộc Lan', text: 'Con thứ hai yếu lắm, mãi không chịu đứng lên. Em phải ủ nó trong áo len, xoa lưng nó đến tận lúc gà gáy.' },
        { speaker: 'Bạn', text: 'Thế bây giờ nó ổn chưa em?' },
        { speaker: 'Mộc Lan', text: 'Ổn rồi ạ! Sáng nay nó đã chạy lon ton theo mẹ. Em đặt tên nó là Sương, vì nó ra đời đúng lúc sương dày nhất.' },
      ],
      [
        { speaker: 'Mộc Lan', text: 'Em đang tập dệt len với chị Linh Lan. Mấy tấm đầu tiên của em lỗ chỗ như lưới đánh cá, chị ấy cười nắc nẻ.' },
        { speaker: 'Mộc Lan', text: 'Nhưng chị ấy bảo tấm vụng nhất là tấm đáng giữ nhất, vì nó cho mình thấy mình đã đi xa tới đâu.' },
        { speaker: 'Bạn', text: 'Khi nào em dệt xong một tấm đẹp, nhớ cho {xung} xem với nhé.' },
        { speaker: 'Mộc Lan', text: 'Dạ! Em định dệt một chiếc khăn quàng màu cam khô tặng {ban}, để mùa đông {ban} đi hái thuốc đỡ lạnh.' },
      ],
      [
        { speaker: 'Mộc Lan', text: 'Chiều qua con cừu đầu đàn của em chạy mất về phía rìa rừng Bắc. Em sợ phát khóc vì nghe nói ở đó có sói.' },
        { speaker: 'Mộc Lan', text: 'Chị Aria tìm thấy nó đang đứng ăn cỏ ngon lành cạnh một vũng nước trong, chẳng con sói nào động tới.' },
        { speaker: 'Bạn', text: 'May quá! Chắc đàn sói giờ đã khỏe, không còn đói mà đi kiếm mồi gần làng nữa.' },
        { speaker: 'Mộc Lan', text: 'Chị Aria cũng bảo vậy. Em cột thêm cái chuông nhỏ vào cổ nó rồi, lần sau nó đi đâu em cũng nghe thấy!' },
      ],
      [
        { speaker: 'Mộc Lan', text: 'Bố mẹ em đi buôn len xuống tận miền xuôi, mỗi năm chỉ về hai lần. Em ở nhà trông đàn cừu với bà ngoại.' },
        { speaker: 'Mộc Lan', text: 'Có hôm nhớ nhà quá em lại ra đồi ngồi đếm cừu, đếm đến con cuối cùng là thấy đỡ buồn.' },
        { speaker: 'Bạn', text: 'Em giỏi lắm. Lúc nào buồn cứ ghé tiệm, {xung} pha trà cho em uống.' },
        { speaker: 'Mộc Lan', text: 'Dạ, em cảm ơn {ban}. Có {ban} với mọi người ở làng, em thấy nhà mình rộng ra nhiều lắm.' },
      ],
    ],
    orders: [
      {
        requestText: 'Gió đồng cỏ tối nay hơi lạnh, {ban} có Cao Lông Cừu Ấm Cốt hay Trà Sương Ngủ Ngon không ạ?',
        acceptedPotions: ['wool_hearth_salve', 'slumbermist_tea', 'chamomile_marigold_tea', 'hearthfire_tonic'],
        rewardBonus: 10,
        thankYouText: 'Thơm ấm dễ chịu quá! Em cảm ơn {ban} nhiều lắm!',
      },
    ],
  },
  luc_dien: {
    id: 'luc_dien',
    name: 'Lục Điền',
    role: 'Nông dân trồng gia vị',
    spriteKey: 'npc_farmer',
    portraitImg: '/assets/sprites/npc_farmer.webp',
    emblemImg: '/assets/sprites/spice_ginger.webp',
    emblemName: 'Gừng Quế Nông Trại',
    favoritePotions: ['spiced_ginger_elixir', 'hearthfire_tonic', 'ruby_vitality', 'honey_cane_vigor'],
    greeting: 'Cháu ơi, vụ này trời thương được nắng nên gừng, quế, tiêu rừng với cà phê thơm lừng cả góc chợ! Cần gia vị nấu thuốc cứ chạy qua sạp bác nhé.',
    homePos: { x: 15.0, z: 1.5 },
    shopTitle: 'Sạp Nông Sản & Gia Vị Lục Điền',
    shopIntro: 'Chuyên cung cấp các loại hạt rang và gia vị phơi khô chuẩn vị cho vạc giả kim.',
    shopGoods: [
      {
        id: 'lucdien_warm_spice',
        title: 'Bó Quế Khô & Gừng Thái Lát',
        cost: 14,
        iconImg: '/assets/sprites/spice_cinnamon.webp',
        description: 'Quế thanh nghiền mịn và gừng già phơi nắng, thơm cay rất hợp pha trà trừ hàn.',
        harvestNote: 'Thu được 2 Quế Khô Nghiền + 2 Gừng Khô Thái Lát',
        rewards: [
          { herbId: 'dried_cinnamon', amount: 2 },
          { herbId: 'dried_ginger', amount: 2 },
        ],
      },
      {
        id: 'lucdien_pepper_coffee',
        title: 'Hũ Tiêu Rừng & Cà Phê Rang',
        cost: 16,
        iconImg: '/assets/sprites/spice_peppercorn.webp',
        description: 'Tiêu hạt đen đỏ phơi giòn kèm hạt cà phê rang mộc giúp tăng độ tỉnh táo.',
        harvestNote: 'Thu được 2 Tiêu Hạt Rừng + 2 Hạt Cà Phê Rang',
        rewards: [
          { herbId: 'black_pepper', amount: 2 },
          { herbId: 'roasted_coffee', amount: 2 },
        ],
      },
      {
        id: 'lucdien_nuts',
        title: 'Túi Hạt Dẻ Cười & Mè Đen Trắng',
        cost: 14,
        iconImg: '/assets/sprites/seed_pistachio.webp',
        description: 'Hạt dẻ cười tuyển chọn và mè đen trắng phơi khô sạch sẽ.',
        harvestNote: 'Thu được 2 Hạt Dẻ Cười + 2 Mè Đen Trắng',
        rewards: [
          { herbId: 'pistachio_nut', amount: 2 },
          { herbId: 'sesame_mix', amount: 2 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Lục Điền', text: 'Đất quanh Làng Sương màu mỡ nhờ phù sa từ Suối Ngọc. Gừng và tiêu trồng ở đây cay ấm hơn hẳn vùng khác, đem nấu thuốc thì hết sẩy!' },
        { speaker: 'Lục Điền', text: 'Có người buôn từ kinh đô trả giá gấp đôi để mua cả vụ, bác không bán. Gia vị làng mình thì để người làng mình dùng trước đã.' },
      ],
      [
        { speaker: 'Lục Điền', text: 'Hồi xưa bác thử trồng quế ở góc ruộng nhiều sương mà cây cứ còi cọc mãi. Sau dời sang triền đồi đón nắng sớm thì lớn nhanh như thổi.' },
        { speaker: 'Lục Điền', text: 'Làm nông cũng giống cháu phối thuốc vậy. Đặt đúng vị, đúng chỗ thì mọi thứ đều phát huy hết tinh túy!' },
      ],
      [
        { speaker: 'Lục Điền', text: 'Năm nào bác với lão Hữu Điền cũng thi xem ai trồng được củ gừng to nhất. Năm ngoái lão thắng bác đúng một đốt ngón tay.' },
        { speaker: 'Lục Điền', text: 'Năm nay bác bí mật tưới gừng bằng nước vo gạo pha chút tro bếp. Đừng nói với lão ấy nhé cháu!' },
        { speaker: 'Bạn', text: 'Cháu giữ bí mật mà. Bác nhớ cho cháu xem củ gừng vô địch nhé!' },
        { speaker: 'Lục Điền', text: 'Khà khà, nhất định rồi. Thắng xong bác mang cả củ sang cho cháu pha thuốc!' },
      ],
      [
        { speaker: 'Lục Điền', text: 'Cuộc thi gừng năm nay hòa cháu ạ! Hai củ nặng bằng nhau như đúc, bà Mây cân đi cân lại ba lần.' },
        { speaker: 'Lục Điền', text: 'Lão Hữu Điền cười to quá, bảo hay là năm sau hai lão già góp chung một luống cho đỡ mệt.' },
        { speaker: 'Bạn', text: 'Nghe hay đấy chứ bác!' },
        { speaker: 'Lục Điền', text: 'Ừ, già rồi mới thấy có người cùng thi với mình mấy chục năm cũng là một cái phúc.' },
      ],
      [
        { speaker: 'Lục Điền', text: 'Có một năm hạn nặng lắm, ruộng nứt nẻ như mai rùa. Bác ngồi bờ ruộng mà muốn khóc.' },
        { speaker: 'Lục Điền', text: 'Đêm ấy có một bà cụ lạ mặt đi ngang, chỉ bác đào giếng ở chỗ có khóm cỏ bạc mọc. Đào xuống ba sải tay là gặp mạch nước.' },
        { speaker: 'Bạn', text: 'Bà cụ ấy là ai vậy bác?' },
        { speaker: 'Lục Điền', text: 'Bác không biết. Sáng ra hỏi khắp làng không ai thấy. Bà Mây nghe kể chỉ mỉm cười, bảo cái giếng ấy là quà của rừng.' },
      ],
      [
        { speaker: 'Lục Điền', text: 'Hạt cà phê bác trồng là giống một thương nhân phương Nam đổi cho bác lấy ba bao gừng, từ hồi bác còn trẻ măng.' },
        { speaker: 'Lục Điền', text: 'Hồi đầu cây chết gần hết vì sương lạnh. Bác giữ lại được đúng hai gốc, giờ thành cả một triền đồi.' },
        { speaker: 'Bạn', text: 'Vậy mỗi hạt cà phê bác rang đều là con cháu của hai gốc ấy ạ?' },
        { speaker: 'Lục Điền', text: 'Đúng đấy! Nên bác rang kỹ lắm, không dám để cháy hạt nào.' },
      ],
    ],
    orders: [
      {
        requestText: 'Sáng nay bác gặt đồng dính mưa phùn hơi lạnh bụng. Cháu có Trà Gừng Cam Tiêu Đen hay Thuốc Ấm Lòng không?',
        acceptedPotions: ['spiced_ginger_elixir', 'hearthfire_tonic', 'honey_cane_vigor', 'ruby_vitality'],
        rewardBonus: 10,
        thankYouText: 'Khà! Cay ấm xuống tận bụng, khỏe ngay tức khắc!',
      },
    ],
  },
  lao_thao: {
    id: 'lao_thao',
    name: 'Thảo Nguyên',
    role: 'Thương nhân lữ hành bán dược liệu',
    spriteKey: 'npc_herbalist_elder',
    portraitImg: '/assets/sprites/npc_herbalist_elder.webp',
    emblemImg: '/assets/sprites/crys_moon_diamond.webp',
    emblemName: 'Tinh Thể Nguyệt Quang',
    favoritePotions: ['lunar_sulfur_tincture', 'sacred_panacea', 'moonlight_mana', 'astral_nebula_philter'],
    greeting: 'Khụ khụ... chủ tiệm trẻ đây rồi! Xe hàng của lão hôm nay chất đầy Lọ Thủy Tinh Rỗng, Giấy Dán Nhãn với ít dược liệu hiếm từ núi xa, cháu xem lấy gì không?',
    homePos: { x: 12.5, z: 5.5 },
    shopTitle: 'Xe Hàng Thương Nhân Lữ Hành Thảo Nguyên',
    shopIntro: 'Chuyên cung cấp Lọ Thủy Tinh Rỗng để đóng thuốc, Giấy Dán Nhãn và các dược liệu cổ phương từ phương xa.',
    shopGoods: [
      {
        id: 'laothao_vials_round_3',
        title: 'Bộ 3 Lọ Tròn Cổ Điển Rỗng',
        cost: 12,
        iconImg: '/assets/sprites/vial_empty_round.webp',
        description: 'Thủy tinh tròn thổi tay mộc mạc (4 Vàng/lọ · Giá gốc 1.0x), bền bỉ và dễ đóng thuốc hằng ngày.',
        harvestNote: '+3 Lọ Tròn Cổ Điển Rỗng',
        rewards: [],
        supplyRewards: { emptyVialsByType: { round: 3 } },
      },
      {
        id: 'laothao_vials_round_10',
        title: 'Thùng 10 Lọ Tròn Lữ Hành (Giá Sỉ)',
        cost: 34,
        iconImg: '/assets/sprites/vial_empty_round.webp',
        description: 'Mua sỉ 10 Lọ Tròn Cổ Điển tiết kiệm vàng — đủ dùng dài ngày cho tiệm thuốc bận rộn.',
        harvestNote: '+10 Lọ Tròn Cổ Điển Rỗng',
        rewards: [],
        supplyRewards: { emptyVialsByType: { round: 10 } },
      },
      {
        id: 'laothao_vials_flask_3',
        title: 'Bộ 3 Lọ Bình Tam Giác Rỗng',
        cost: 18,
        iconImg: '/assets/sprites/vial_empty_flask.webp',
        description: 'Bình chóp nón cổ điển (6 Vàng/lọ) giúp tinh chất cô đọng, tăng +15% giá trị lọ thuốc.',
        harvestNote: '+3 Lọ Bình Tam Giác Rỗng',
        rewards: [],
        supplyRewards: { emptyVialsByType: { teardrop: 3 } },
      },
      {
        id: 'laothao_vials_tube_3',
        title: 'Bộ 3 Lọ Ống Thử Thuốc Rỗng',
        cost: 24,
        iconImg: '/assets/sprites/vial_empty_tube.webp',
        description: 'Ống thủy tinh gọn nhẹ chuẩn mạo hiểm giả (8 Vàng/lọ), tăng +25% giá trị lọ thuốc.',
        harvestNote: '+3 Lọ Ống Thử Thuốc Rỗng',
        rewards: [],
        supplyRewards: { emptyVialsByType: { gourd: 3 } },
      },
      {
        id: 'laothao_vials_heart_3',
        title: 'Bộ 3 Lọ Trái Tim Pha Lê Rỗng',
        cost: 33,
        iconImg: '/assets/sprites/vial_empty_heart.webp',
        description: 'Lọ pha lê trái tim thượng hạng (11 Vàng/lọ), lưu giữ ma lực dịu dàng và tăng +35% giá trị lọ thuốc!',
        harvestNote: '+3 Lọ Trái Tim Pha Lê Rỗng',
        rewards: [],
        supplyRewards: { emptyVialsByType: { star: 3 } },
      },
      {
        id: 'laothao_paper_5',
        title: 'Cuộn Giấy Dán Nhãn (5 tờ)',
        cost: 10,
        iconImg: '/assets/sprites/scroll.webp',
        description: 'Giấy dó dai nhẹ để viết tên công thức và dán niêm phong lên từng lọ thuốc.',
        harvestNote: '+5 Giấy Làm Nhãn Dán',
        rewards: [],
        supplyRewards: { labelPaper: 5 },
      },
      {
        id: 'laothao_sulfur',
        title: 'Túi Đá Lưu Huỳnh Tinh Khiết',
        cost: 18,
        iconImg: '/assets/sprites/mat_sulfur_chunk.webp',
        description: 'Tinh thể lưu huỳnh vàng đào từ khe suối nóng trên núi cao.',
        harvestNote: 'Thu được 2 Đá Lưu Huỳnh',
        rewards: [{ herbId: 'sulfur_chunk', amount: 2 }],
      },
      {
        id: 'laothao_vanilla',
        title: 'Hộp Quả Vani Đen Ủ Sương',
        cost: 20,
        iconImg: '/assets/sprites/spice_vanilla.webp',
        description: 'Những trái vani đen bóng ủ kỹ suốt nửa năm, thơm ngào ngạt.',
        harvestNote: 'Thu được 2 Quả Vani Đen',
        rewards: [{ herbId: 'vanilla_pod', amount: 2 }],
      },
      {
        id: 'laothao_moon_crystal',
        title: 'Cặp Khoáng Thạch Ánh Trăng',
        cost: 30,
        iconImg: '/assets/sprites/crys_moon_diamond.webp',
        description: 'Báu vật sưu tầm gồm Tinh Thể Nguyệt Quang và Hốc Thạch Anh Tím.',
        harvestNote: 'Thu được 1 Tinh Thể Nguyệt Quang + 1 Hốc Thạch Anh Tím',
        rewards: [
          { herbId: 'moon_diamond', amount: 1 },
          { herbId: 'amethyst_geode', amount: 1 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Thảo Nguyên', text: 'Muốn làm bậc thầy giả kim thì phải hiểu nguồn gốc từng vị thuốc. Cỏ dại thì dễ hái ngoài rừng, nhưng lưu huỳnh, lông chim hay tinh thể quý thì phải biết giao du với dân làng và thợ săn.' },
        { speaker: 'Thảo Nguyên', text: 'Một mình không làm nên lọ thuốc nào cả, cháu ạ. Mỗi lọ thuốc là công của cả một vùng đất.' },
      ],
      [
        { speaker: 'Thảo Nguyên', text: 'Suốt bốn mươi năm đánh xe ngựa qua hàng chục thung lũng, thứ quý nhất lão từng mang về không phải vàng bạc, mà là cuốn sổ tay ghi công thức cổ của người vùng biển.' },
        { speaker: 'Thảo Nguyên', text: 'Thấy cháu biết trân trọng từng lọ thủy tinh, từng tờ giấy nhãn thủ công thế này, lão tin Làng Sương sắp thành điểm hẹn của giới giả kim rồi.' },
      ],
      [
        { speaker: 'Thảo Nguyên', text: 'Cuốn sổ công thức của người vùng biển lão kể hôm trước, lão mang theo đây. Trang giấy ngả màu trà nhưng chữ vẫn rõ.' },
        { speaker: 'Thảo Nguyên', text: 'Họ pha thuốc bằng rong biển và muối hồng, thứ ở Làng Sương chẳng ai biết tới. Lão giữ mấy chục năm mà chưa gặp ai đáng truyền lại.' },
        { speaker: 'Bạn', text: 'Ông cho cháu xem thử một trang được không ạ?' },
        { speaker: 'Thảo Nguyên', text: 'Khụ khụ, xem một trang thì được. Còn cả cuốn thì đợi khi nào cháu pha thành Thuốc Rong Lam mà không cần nhìn công thức đã.' },
      ],
      [
        { speaker: 'Thảo Nguyên', text: 'Cháu có biết vì sao xe hàng của lão lúc nào cũng treo một chùm chuông nhỏ không?' },
        { speaker: 'Thảo Nguyên', text: 'Bà nhà lão ngày trước đi theo xe hàng suốt hai mươi năm. Bà bảo tiếng chuông giúp người ở làng xa biết xe đến mà ra đón.' },
        { speaker: 'Bạn', text: 'Bà ấy giờ ở đâu ạ?' },
        { speaker: 'Thảo Nguyên', text: 'Bà đi trước lão mười mấy năm rồi. Lão vẫn treo chuông như cũ, đi tới đâu cũng như có bà ngồi bên cạnh.' },
      ],
      [
        { speaker: 'Thảo Nguyên', text: 'Hồi trẻ lão buôn bán ranh lắm, mua rẻ bán đắt, ai hỏi gì cũng nói tránh. Cho đến một lần lão bán nhầm thứ rễ cây độc cho một người mẹ.' },
        { speaker: 'Thảo Nguyên', text: 'Lão phi ngựa suốt đêm đuổi theo đổi lại. May mà kịp. Từ đó lão thề không bán thứ gì mà lão không hiểu rõ.' },
        { speaker: 'Bạn', text: 'Nên ông mới hiểu sâu về dược liệu như vậy.' },
        { speaker: 'Thảo Nguyên', text: 'Ừ. Biết mình sai thì học cho đến nơi, cháu ạ. Cái nghề này nặng lắm, một lọ thuốc là một mạng người.' },
      ],
      [
        { speaker: 'Thảo Nguyên', text: 'Lão già rồi, chân không còn vững để đánh xe qua đèo nữa. Có khi vài năm nữa lão sẽ dừng hẳn ở Làng Sương.' },
        { speaker: 'Thảo Nguyên', text: 'Lão tính mở một sạp nhỏ ngoài Quảng Trường, ngày ngày ngồi uống trà, kể chuyện đường xa cho lũ trẻ nghe.' },
        { speaker: 'Bạn', text: 'Vậy cháu sắp có thêm một người hàng xóm hay chuyện rồi!' },
        { speaker: 'Thảo Nguyên', text: 'Khụ khụ, hay chuyện thì có đấy. Nhưng lão sẽ mua trà ở tiệm cháu, tính rẻ cho lão nhé!' },
      ],
    ],
    orders: [
      {
        requestText: 'Lão đang thử nghiệm cổ phương mới. Cháu có Tinh Dược Nguyệt Quang Lưu Huỳnh hay Thần Dược Rừng Thiêng không?',
        acceptedPotions: ['lunar_sulfur_tincture', 'sacred_panacea', 'moonlight_mana', 'starlight_elixir'],
        rewardBonus: 16,
        thankYouText: 'Hảo dược! Tay nghề của cháu quả thật có thiên phú!',
      },
    ],
  },
  lancel: {
    id: 'lancel',
    name: 'Lancel',
    role: 'Kỵ sĩ tập sự cổng Nam',
    spriteKey: 'npc_young_knight',
    portraitImg: '/assets/sprites/npc_young_knight.webp',
    emblemImg: '/assets/sprites/sword.webp',
    emblemName: 'Khiên Điểu Sư Tập Sự',
    favoritePotions: ['ruby_vitality', 'lionheart_potion', 'hunter_feather_wind', 'sunburst_nectar'],
    greeting: 'Em chào {ban} ạ! Em vừa tập kiếm ngoài bãi xong, tiện đường chạy ngang ghé thăm {ban} một lát!',
    homePos: { x: 9.5, z: 4.5 },
    stories: [
      [
        { speaker: 'Lancel', text: 'Đội trưởng Garen nghiêm khắc lắm nhưng rất thương lính mới. Hồi mới nhận giáp, em chỉ được phân đi tuần quanh làng chứ chưa dám vào rừng sâu đâu ạ!' },
        { speaker: 'Lancel', text: 'Hồi đó em hay ghé qua làm quen với {ban} trước, nghĩ bụng sau này đi xa sẽ biết tìm ai pha thuốc.' },
      ],
      [
        { speaker: 'Lancel', text: 'Hôm đầu tiên đeo kiếm gỗ đi tuần thử, em hồi hộp đến mức đi nhầm luôn vào đường mòn ra Đầm Lầy Sương!' },
        { speaker: 'Lancel', text: 'May mà gặp anh Phong Vũ đang đi trinh sát dẫn em quay lại Quảng Trường, lại còn chỉ cho em cách phân biệt rêu phát sáng với nấm độc nữa chứ!' },
      ],
      [
        { speaker: 'Lancel', text: 'Hôm trước em được theo anh Rowan leo Tháp Cổ đó {ban}! Em trèo trước buộc dây, tim đập thình thịch như trống hội.' },
        { speaker: 'Lancel', text: 'Lên tới tầng hai em thấy chuỗi chuông gió bằng lọ thủy tinh, gió thổi qua nghe như ai đang hát ru.' },
        { speaker: 'Bạn', text: 'Em có sợ không?' },
        { speaker: 'Lancel', text: 'Có ạ, nhưng em không dám nói với anh Rowan. Kỵ sĩ thì phải giữ bình tĩnh mà! Giờ nghĩ lại chân em vẫn còn run.' },
      ],
      [
        { speaker: 'Lancel', text: '{Ban} ơi, em chạy đủ năm mươi vòng Quảng Trường rồi! Bác Gorm giữ lời, đang rèn cho em một thanh kiếm thật.' },
        { speaker: 'Lancel', text: 'Bác bảo kiếm thật nặng gấp ba kiếm gỗ, nên từ mai em phải tập nâng đá mỗi sáng.' },
        { speaker: 'Bạn', text: 'Chúc mừng em! Nhớ đừng tập quá sức đấy nhé.' },
        { speaker: 'Lancel', text: 'Dạ! Nếu bị đau cơ thì em sẽ ghé mua thuốc của {ban}. Em để dành tiền rồi!' },
      ],
      [
        { speaker: 'Lancel', text: 'Mẹ em ở thị trấn bên kia sông vừa gửi thư. Mẹ dặn em ăn uống đầy đủ, đừng có thức khuya đánh bóng giáp.' },
        { speaker: 'Lancel', text: 'Em đọc mà sống mũi cay cay. Em chưa kể với mẹ là hôm đầu tiên em suýt lạc vào Đầm Lầy Sương đâu.' },
        { speaker: 'Bạn', text: 'Em nhớ viết thư cho mẹ thường xuyên nhé. Chắc mẹ em tự hào lắm.' },
        { speaker: 'Lancel', text: 'Dạ. Em sẽ kể với mẹ là ở làng có một tiệm thuốc rất ấm áp, để mẹ yên tâm.' },
      ],
      [
        { speaker: 'Lancel', text: 'Đêm qua là ca gác đêm đầu tiên của em ở cổng Nam. Em cứ tưởng sẽ có quái thú, ai dè chỉ có một con nhím lạc đường.' },
        { speaker: 'Lancel', text: 'Em ngồi canh nó tới sáng cho nó khỏi lăn xuống mương. Đội trưởng Garen bảo đó cũng là nhiệm vụ của vệ binh.' },
        { speaker: 'Bạn', text: 'Một ca gác bình yên mà vẫn ý nghĩa ghê.' },
        { speaker: 'Lancel', text: 'Dạ! Em còn ghi vào sổ trực là "đã hộ tống một công dân nhím về rừng an toàn". Đội trưởng đọc xong cười mãi.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chiều nay em có buổi kiểm tra chạy bền với Đội trưởng Garen. {Ban} có Thuốc Hồi Máu hay Tinh Chất Lông Chim Lướt Gió không ạ?',
        acceptedPotions: ['ruby_vitality', 'lionheart_potion', 'hunter_feather_wind', 'sunburst_nectar'],
        rewardBonus: 9,
        thankYouText: 'Tuyệt quá! Em chắc chắn vượt qua bài kiểm tra chiều nay!',
      },
    ],
  },
  garen: {
    id: 'garen',
    name: 'Garen',
    role: 'Đội trưởng vệ binh Làng Sương',
    spriteKey: 'npc_guard_captain',
    portraitImg: '/assets/sprites/npc_guard_captain.webp',
    emblemImg: '/assets/sprites/mat_iron_ore.webp',
    emblemName: 'Quặng Sắt & Kích Tuần Tra',
    favoritePotions: ['lionheart_potion', 'ruby_vitality', 'spiced_ginger_elixir', 'iron_carapace_fortifier'],
    greeting: 'Cháu vẫn khỏe chứ? Sáng nay đội tuần tra mới dọn xong bãi đá phía Bắc, gom được ít quặng sắt, than đá với khối pyrite — tiệm cần thì chú để lại cho.',
    homePos: { x: 13.5, z: -1.5 },
    shopTitle: 'Kho Khoáng Thạch của Đội Trưởng Garen',
    shopIntro: 'Đổi các loại quặng sắt, than đá và khối pyrite vàng thu được khi tuần tra hang đá.',
    shopGoods: [
      {
        id: 'garen_iron_coal',
        title: 'Kiện Quặng Sắt & Than Đá',
        cost: 16,
        iconImg: '/assets/sprites/mat_iron_ore.webp',
        description: 'Quặng sắt thô và than đá đen khai thác từ mỏ đá gần cổng Bắc.',
        harvestNote: 'Thu được 2 Quặng Sắt Thô + 2 Than Đá Đen',
        rewards: [
          { herbId: 'iron_ore', amount: 2 },
          { herbId: 'black_coal', amount: 2 },
        ],
      },
      {
        id: 'garen_pyrite',
        title: 'Khối Pyrite Vàng Nguyên Khối',
        cost: 24,
        iconImg: '/assets/sprites/crys_pyrite_cluster.webp',
        description: 'Khối tinh thể pyrite lập phương vàng óng rất được các nhà giả kim ưa chuộng.',
        harvestNote: 'Thu được 2 Khối Pyrite Vàng',
        rewards: [{ herbId: 'pyrite_cluster', amount: 2 }],
      },
    ],
    stories: [
      [
        { speaker: 'Garen', text: 'Dạo này Làng Sương yên bình lắm. Không phải hôm nào đội tuần tra cũng cần mua thuốc, nhưng biết tiệm thuốc luôn sáng đèn là anh em vệ binh yên tâm rồi.' },
        { speaker: 'Garen', text: 'Cháu cứ giữ ngọn đèn ấy, phần giữ cổng làng để chú lo.' },
      ],
      [
        { speaker: 'Garen', text: 'Mười lăm năm trước khi chú mới nhận chức đội trưởng, tiệm thuốc này là nơi đầu tiên mở cửa suốt đêm nấu thuốc giải cảm cho cả đội gác sau trận bão tuyết.' },
        { speaker: 'Garen', text: 'Bà chủ tiệm hồi ấy đã già lắm rồi, vậy mà vẫn thức trắng khuấy thuốc cho tụi chú. Nên với đội vệ binh, giữ bình yên cho tiệm thuốc nhỏ này luôn là trách nhiệm hàng đầu.' },
      ],
      [
        { speaker: 'Garen', text: 'Cháu có thấy vết sẹo dài trên tay chú không? Đó là năm chú bị sói dữ cắn khi đuổi nó khỏi chuồng cừu ngoài Đồng Cỏ.' },
        { speaker: 'Garen', text: 'Bà Sương giữ tiệm hồi ấy đắp cho chú một thứ cao màu xanh ngọc, ba ngày là liền da. Đến giờ chú vẫn chưa gặp lại loại thuốc nào như thế.' },
        { speaker: 'Bạn', text: 'Cao màu xanh ngọc... có phải Cao Nhựa Ngọc Lục không chú?' },
        { speaker: 'Garen', text: 'Có thể lắm. Nếu cháu pha được, chú muốn đặt một ít cho đội. Lính trẻ bây giờ hay bị trầy xước lắm.' },
      ],
      [
        { speaker: 'Garen', text: 'Hôm qua thằng Lancel ngủ gật trong ca gác chiều. Theo luật thì chú phải phạt nó chạy hai mươi vòng.' },
        { speaker: 'Garen', text: 'Nhưng chú biết nó thức cả đêm trước để trông con nhím lạc. Chú vẫn phạt, có điều chú chạy cùng nó.' },
        { speaker: 'Bạn', text: 'Chắc em ấy sẽ nhớ mãi bài học ấy.' },
        { speaker: 'Garen', text: 'Ừ. Luật là để giữ người, không phải để bẻ gãy người. Chú cũng học điều ấy từ đội trưởng cũ của chú.' },
      ],
      [
        { speaker: 'Garen', text: 'Sắp tới lễ hội đèn lồng mùa thu, đội vệ binh phải treo năm trăm chiếc đèn dọc các ngõ. Năm nào cũng có chiếc rơi trúng đầu lính trẻ.' },
        { speaker: 'Garen', text: 'Năm nay chú nhờ lão Bá Tùng đóng thêm móc gỗ chắc hơn, còn cô Linh Lan may chụp đèn bằng giấy ép hoa.' },
        { speaker: 'Bạn', text: 'Lễ hội năm nay chắc đẹp lắm chú nhỉ!' },
        { speaker: 'Garen', text: 'Chắc chắn rồi. Cháu nhớ treo một chiếc trước tiệm nhé, đèn sáng tới đâu thì vệ binh yên tâm tới đó.' },
      ],
      [
        { speaker: 'Garen', text: 'Chú có một đứa con gái đang học nghề y ở kinh đô. Năm nay nó tròn hai mươi, chắc cũng tầm tuổi cháu.' },
        { speaker: 'Garen', text: 'Nó viết thư bảo muốn về làng mở trạm xá nhỏ. Chú vừa mừng vừa lo, sợ làng mình nghèo quá nó vất vả.' },
        { speaker: 'Bạn', text: 'Nếu chị ấy về, cháu sẵn lòng gửi thuốc cho trạm xá ạ.' },
        { speaker: 'Garen', text: 'Thế thì chú yên tâm rồi. Có tiệm của cháu với trạm xá của nó, Làng Sương sẽ ít người phải chịu đau hơn.' },
      ],
    ],
    orders: [
      {
        requestText: 'Ca trực đêm nay sương dày và lạnh. Cháu có Thuốc Dũng Khí, Trà Gừng Cam Tiêu Đen hay Thuốc Thiết Giáp không?',
        acceptedPotions: ['lionheart_potion', 'spiced_ginger_elixir', 'iron_carapace_fortifier', 'ruby_vitality'],
        rewardBonus: 12,
        thankYouText: 'Tốt lắm! Uống vào người cứng cáp hẳn lên.',
      },
    ],
  },
  linh_lan: {
    id: 'linh_lan',
    name: 'Linh Lan',
    role: 'Thợ thủ công giấy và may mặc',
    spriteKey: 'npc_tailor',
    emblemImg: '/assets/sprites/flower_saffron_crocus.webp',
    emblemName: 'Chỉ Tơ & Giấy Thủ Công',
    portraitImg: '/assets/sprites/npc_tailor.webp',
    favoritePotions: ['sakura_mist_tonic', 'lavender_calm_mist', 'owleye_philter'],
    greeting: 'Hôm nay tiệm thơm mùi hoa quá em ơi! Xưởng chị mới ép xong mẻ giấy hoa làm nhãn thuốc xinh lắm, có cả tơ lụa với nghệ tây nhuộm nữa đó.',
    homePos: { x: 10.5, z: -2.0 },
    shopTitle: 'Tiệm Đồ Thủ Công & Giấy Nhãn của Linh Lan',
    shopIntro: 'Chuyên làm Giấy Dán Nhãn thủ công cho lọ thuốc (giá rẻ hơn thương nhân!), kèm kén tằm, len mềm và hoa nhuộm.',
    shopGoods: [
      {
        id: 'linh_lan_paper_5',
        title: 'Tập Giấy Nhãn Thủ Công (5 tờ)',
        cost: 8,
        iconImg: '/assets/sprites/scroll.webp',
        description: 'Giấy thủ công ép từ vỏ cây dâu mềm mịn — cần 1 tờ để ghi nhãn mỗi lọ thuốc.',
        harvestNote: '+5 Giấy Làm Nhãn Dán',
        rewards: [],
        supplyRewards: { labelPaper: 5 },
      },
      {
        id: 'linh_lan_paper_15',
        title: 'Xấp Giấy Nhãn Thảo Mộc (15 tờ)',
        cost: 21,
        iconImg: '/assets/sprites/decor_notice_board.webp',
        description: 'Xấp giấy dày dặn giá xưởng dành riêng cho tiệm thuốc Rừng Sương.',
        harvestNote: '+15 Giấy Làm Nhãn Dán',
        rewards: [],
        supplyRewards: { labelPaper: 15 },
      },
      {
        id: 'linh_lan_silk_wool',
        title: 'Cuộn Kén Tằm & Bông Len Nhuộm',
        cost: 16,
        iconImg: '/assets/sprites/mat_silk_cocoon.webp',
        description: 'Tơ kén óng ánh và búi len cừu chải kỹ từ xưởng may trong làng.',
        harvestNote: 'Thu được 2 Kén Tằm Rừng + 2 Búi Lông Cừu',
        rewards: [
          { herbId: 'silk_cocoon', amount: 2 },
          { herbId: 'sheep_wool', amount: 2 },
        ],
      },
      {
        id: 'linh_lan_saffron_pack',
        title: 'Gói Nhụy Nghệ Tây & Hoa Anh Đào',
        cost: 24,
        iconImg: '/assets/sprites/flower_saffron_crocus.webp',
        description: 'Nhụy nghệ tây nhuộm màu vàng hoàng gia cùng cánh hoa anh đào ướp hương vải.',
        harvestNote: 'Thu được 2 Nhụy Hoa Nghệ Tây + 2 Hoa Anh Đào Rừng',
        rewards: [
          { herbId: 'saffron_crocus', amount: 2 },
          { herbId: 'sakura_blossom', amount: 2 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Linh Lan', text: 'Thức khuya thêu áo choàng hay ép giấy làm nhãn thuốc hay bị mỏi mắt lắm, may mà có hương thảo mộc từ tiệm em thoang thoảng sang tận đầu phố.' },
        { speaker: 'Linh Lan', text: 'Hôm nào rảnh chị sẽ may tặng tiệm một tấm rèm cửa thêu hoa lưu ly nhé!' },
      ],
      [
        { speaker: 'Linh Lan', text: 'Mỗi tờ giấy nhãn chị giao cho tiệm em đều được ép thêm một chút xơ lanh và cánh hoa cúc dại nghiền mịn cho bền mùi hương.' },
        { speaker: 'Linh Lan', text: 'Nhìn mấy lọ thuốc dán nhãn chỉn chu xếp trên kệ gỗ trong tiệm em, chị thấy tự hào thay cho cả xưởng giấy nhỏ của mình luôn!' },
      ],
      [
        { speaker: 'Linh Lan', text: 'Mộc Lan đang học dệt với chị đó em. Con bé vụng lắm nhưng chăm, ngồi bên khung cửi từ sáng tới chiều không than một câu.' },
        { speaker: 'Linh Lan', text: 'Chị kể với nó hồi mới học, tấm vải đầu tiên của chị rách đến mức bà chị đem lót ổ cho mèo.' },
        { speaker: 'Bạn', text: 'Thế mà giờ {goi} thành thợ giỏi nhất làng rồi.' },
        { speaker: 'Linh Lan', text: 'Ha ha, giỏi đâu mà giỏi. Chỉ là chị chưa bỏ cuộc lần nào thôi em ạ.' },
      ],
      [
        { speaker: 'Linh Lan', text: 'Tấm rèm thêu hoa lưu ly chị hứa tặng tiệm em xong rồi đây! Chị thêu mất mười bảy đêm đấy.' },
        { speaker: 'Linh Lan', text: 'Mỗi bông hoa chị thêu một sợi chỉ bạc ở nhụy, để buổi tối có ánh đèn thì cả tấm rèm lấp lánh như sương đọng.' },
        { speaker: 'Bạn', text: 'Đẹp quá {goi} ơi! {Xung} biết lấy gì cảm ơn {goi} đây.' },
        { speaker: 'Linh Lan', text: 'Cứ pha cho chị một lọ thuốc mắt nữa là được rồi. Mười bảy đêm thêu chứ ít gì!' },
      ],
      [
        { speaker: 'Linh Lan', text: 'Bà chị ngày trước là thợ dệt giỏi nhất vùng. Bà có một quyển mẫu hoa văn, trong đó có hình một chiếc chuông gió kết bằng lọ thủy tinh.' },
        { speaker: 'Linh Lan', text: 'Bên cạnh hình vẽ, bà ghi: "Mẫu theo yêu cầu của bà Sương ở tiệm thuốc". Chị đọc mà nổi da gà, vì Rowan vừa kể chuyện chuông gió trên Tháp Cổ.' },
        { speaker: 'Bạn', text: 'Vậy chuông gió trên tháp có khi là do bà của {goi} kết giúp bà Sương?' },
        { speaker: 'Linh Lan', text: 'Chị cũng nghĩ thế. Hai bà ngày ấy chắc từng là bạn thân. Chị sẽ tìm thêm trong quyển mẫu, có gì chị báo em ngay.' },
      ],
      [
        { speaker: 'Linh Lan', text: 'Năm nay chị nhận may áo lễ hội cho gần nửa làng. Ai cũng muốn thêu một hình riêng: cừu, kiếm, hoa, có người còn đòi thêu cả cái vạc.' },
        { speaker: 'Linh Lan', text: 'Người đòi thêu cái vạc là bé Linnea đấy. Con bé bảo vạc thuốc là thứ đẹp nhất nó từng thấy.' },
        { speaker: 'Bạn', text: 'Dễ thương quá! {Xung} muốn xem chiếc áo ấy khi xong.' },
        { speaker: 'Linh Lan', text: 'Chị sẽ bảo Linnea mặc sang khoe em đầu tiên. Con bé chắc chắn đồng ý ngay.' },
      ],
    ],
    orders: [
      {
        requestText: 'Dạo này chị may áo lễ hội tới khuya nên hơi mỏi mắt. Em có Hương Xuân Anh Đào Sương hay Thuốc Mắt Cú không?',
        acceptedPotions: ['sakura_mist_tonic', 'owleye_philter', 'lavender_calm_mist', 'chamomile_marigold_tea'],
        rewardBonus: 12,
        thankYouText: 'Ôi mùi thơm dễ chịu quá! Cảm ơn em nhiều nhé.',
      },
    ],
  },
  ba_tung: {
    id: 'ba_tung',
    name: 'Bá Tùng',
    role: 'Thợ mộc chạm khắc gỗ',
    spriteKey: 'npc_carpenter',
    emblemImg: '/assets/sprites/bark_rolled_oak.webp',
    emblemName: 'Đục Gỗ Cổ Thụ',
    portraitImg: '/assets/sprites/npc_carpenter.webp',
    favoritePotions: ['wool_hearth_salve', 'ancient_root_infusion', 'chestnut_cedar_balm'],
    greeting: 'Cháu sang chơi đấy à? Bác vừa bào xong mấy mẫu tủ kệ, bàn ghế với đồ trang trí tiệm mới tinh, cháu muốn tân trang lại quán hay lấy ít gỗ nhựa cứ bảo bác!',
    homePos: { x: 11.5, z: -2.5 },
    sellsFurniture: true,
    shopTitle: 'Tiệm Mộc Nội Thất & Gỗ Quý của Bác Bá Tùng',
    shopIntro: 'Đặt mua toàn bộ đồ nội thất, tủ kệ, đèn treo và đồ trang trí để bài trí Tiệm Thuốc theo ý thích, kèm nhựa cây & vỏ gỗ quý.',
    shopGoods: [
      {
        id: 'ba_tung_sap_bark',
        title: 'Bình Nhựa Thảo Mộc & Vỏ Sồi Khô',
        cost: 17,
        iconImg: '/assets/sprites/essence_herbal_sap.webp',
        description: 'Nhựa cây xanh mát hứng lúc sáng sớm cùng vỏ sồi phơi gió tự nhiên.',
        harvestNote: 'Thu được 2 Lọ Nhựa Thảo Mộc + 2 Vỏ Cây Sồi Khô',
        rewards: [
          { herbId: 'herbal_sap', amount: 2 },
          { herbId: 'oak_bark', amount: 2 },
        ],
      },
      {
        id: 'ba_tung_roots_cedar',
        title: 'Bó Rễ Cổ Thụ & Phoi Gỗ Tuyết Tùng',
        cost: 15,
        iconImg: '/assets/sprites/root_gnarled_tree.webp',
        description: 'Rễ cây già đào quanh gốc cổ thụ và phoi gỗ tuyết tùng bào mỏng.',
        harvestNote: 'Thu được 2 Rễ Cổ Thụ Xoắn + 2 Phoi Gỗ Tuyết Tùng',
        rewards: [
          { herbId: 'gnarled_root', amount: 2 },
          { herbId: 'cedar_chips', amount: 2 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Bá Tùng', text: 'Mấy chiếc kệ thuốc trong tiệm của cháu đều là gỗ sồi Rừng Sương cả đấy. Gỗ tốt càng dùng lâu càng thấm mùi thảo dược.' },
        { speaker: 'Bá Tùng', text: 'Bác đang tạc một chú chim sẻ gỗ nhỏ cho bé Linnea, tay già rồi nên làm chậm rãi cho đẹp.' },
      ],
      [
        { speaker: 'Bá Tùng', text: 'Cây gỗ sồi dùng đóng chiếc quầy pha chế trong tiệm cháu là từ thân cây đổ tự nhiên sau cơn giông năm xưa ngoài Rừng Sương đấy.' },
        { speaker: 'Bá Tùng', text: 'Gỗ già thớ mịn lắm, càng lau chùi bằng tinh dầu thảo mộc thì mặt bàn lại càng lên màu nâu mật ong óng ả.' },
      ],
      [
        { speaker: 'Bá Tùng', text: 'Chú chim sẻ gỗ bác tạc cho bé Linnea xong rồi, mỏ nhọn, cánh xòe như sắp bay. Con bé ôm khư khư cả buổi.' },
        { speaker: 'Bá Tùng', text: 'Thằng Leif đứng cạnh nhìn mà mắt cứ dán vào. Bác đành hứa đẽo cho nó thanh kiếm gỗ tuyết tùng, thế là tay bác lại có việc.' },
        { speaker: 'Bạn', text: 'Bác chiều tụi nhỏ quá!' },
        { speaker: 'Bá Tùng', text: 'Ha ha, già rồi còn ai cho mà chiều nữa đâu. Lũ trẻ cười là bác thấy đáng công rồi.' },
      ],
      [
        { speaker: 'Bá Tùng', text: 'Hôm qua bác sang tiệm cháu sửa cái chân bàn lung lay, tình cờ thấy dưới đáy quầy cũ có một ngăn kéo bị đóng kín bằng đinh đồng.' },
        { speaker: 'Bá Tùng', text: 'Gỗ ngăn kéo là gỗ hồ đào, kiểu đóng mộng của thợ đời trước. Trên mặt có một lỗ khóa nhỏ xíu, nhỏ hơn mọi chìa bác từng thấy.' },
        { speaker: 'Bạn', text: 'Có khi bà Mây biết chiếc chìa ấy đấy ạ.' },
        { speaker: 'Bá Tùng', text: 'Thế thì cháu hỏi bà xem. Bác không dám cạy, đồ của người xưa thì nên mở bằng đúng chìa của nó.' },
      ],
      [
        { speaker: 'Bá Tùng', text: 'Sư phụ dạy nghề mộc cho bác ngày xưa bảo: gỗ cũng có tính khí, cưa ngược thớ là nó cong vênh cả đời.' },
        { speaker: 'Bá Tùng', text: 'Bác mất mười năm mới hiểu câu ấy. Giờ cầm thanh gỗ lên là bác biết nó muốn thành cái gì.' },
        { speaker: 'Bạn', text: 'Giống {xung} nhìn thảo mộc là đoán được nó hợp với vị thuốc nào.' },
        { speaker: 'Bá Tùng', text: 'Đúng vậy. Người làm nghề lâu thì tay biết nghĩ trước cả đầu, cháu ạ.' },
      ],
      [
        { speaker: 'Bá Tùng', text: 'Trận gió đêm qua làm bay mất mấy tấm ván mái nhà bà Mây. Bác với cậu Rowan trèo lên vá từ sáng sớm.' },
        { speaker: 'Bá Tùng', text: 'Bà Mây đứng dưới cứ bắt bác uống hết ấm trà gừng mới cho trèo tiếp. Bác bảo bà cứ như mẹ bác ngày xưa.' },
        { speaker: 'Bạn', text: 'Bà Mây thương mọi người trong làng thật đấy.' },
        { speaker: 'Bá Tùng', text: 'Ừ. Làng nhỏ thì nhà ai dột, cả làng cùng lợp. Thế mới là Làng Sương.' },
      ],
    ],
    orders: [
      {
        requestText: 'Trời trở ẩm làm khớp tay bác hơi nhức khi cầm đục. Cháu có Cao Lông Cừu Ấm Cốt hay Cao Hạt Dẻ Tuyết Tùng không?',
        acceptedPotions: ['wool_hearth_salve', 'chestnut_cedar_balm', 'ancient_root_infusion', 'hearthfire_tonic'],
        rewardBonus: 12,
        thankYouText: 'Thoa vào thấy ấm tay hẳn lên! Cảm ơn cháu nhé.',
      },
    ],
  },
  da_huong: {
    id: 'da_huong',
    name: 'Dạ Hương',
    role: 'Cô gái hái hoa rừng',
    spriteKey: 'npc_florist',
    emblemImg: '/assets/sprites/flower_pink_peony.webp',
    emblemName: 'Giỏ Hoa Bốn Mùa',
    portraitImg: '/assets/sprites/npc_florist.webp',
    favoritePotions: ['sakura_mist_tonic', 'saffron_royal_elixir', 'sixfold_blossom_perfume'],
    greeting: 'Nhìn giỏ hoa sáng nay của chị này em ơi! Sương vừa tan là chị hái được cả Hắc Mẫu Đơn, Hoa Bỉ Ngạn với Liên Hoa Phỉ Thúy tươi rói luôn!',
    homePos: { x: 9.0, z: 2.0 },
    shopTitle: 'Giỏ Hoa Quý của Cô Gái Dạ Hương',
    shopIntro: 'Chuyên các loài hoa hiếm nở theo sương đêm và nhụy hoa quý khó tự hái ngoài bìa rừng.',
    shopGoods: [
      {
        id: 'da_huong_dark_blooms',
        title: 'Giỏ Hắc Mẫu Đơn & Hoa Bỉ Ngạn',
        cost: 22,
        iconImg: '/assets/sprites/flower_black_peony.webp',
        description: 'Hai loài hoa bí ẩn chỉ nở ở thung lũng khuất nắng cuối rừng.',
        harvestNote: 'Thu được 2 Hắc Mẫu Đơn + 2 Hoa Bỉ Ngạn Đỏ',
        rewards: [
          { herbId: 'black_peony', amount: 2 },
          { herbId: 'spider_lily', amount: 2 },
        ],
      },
      {
        id: 'da_huong_royal_saffron',
        title: 'Hộp Nhụy Nghệ Tây & Liên Hoa Phỉ Thúy',
        cost: 28,
        iconImg: '/assets/sprites/flower_jade_lotus.webp',
        description: 'Nhụy nghệ tây phơi nắng chuẩn độ cùng đóa liên hoa phỉ thúy hái ở hồ sương.',
        harvestNote: 'Thu được 2 Nhụy Hoa Nghệ Tây + 1 Liên Hoa Phỉ Thúy',
        rewards: [
          { herbId: 'saffron_crocus', amount: 2 },
          { herbId: 'jade_lotus', amount: 1 },
        ],
      },
      {
        id: 'da_huong_spring_basket',
        title: 'Bó Hoa Anh Đào, Mẫu Đơn & Tử Đằng',
        cost: 15,
        iconImg: '/assets/sprites/flower_sakura_blossom.webp',
        description: 'Ba loài hoa thơm dịu phổ biến cho các loại trà dưỡng nhan và an thần.',
        harvestNote: 'Thu được 2 Hoa Anh Đào + 2 Mẫu Đơn Hồng + 2 Hoa Tử Đằng',
        rewards: [
          { herbId: 'sakura_blossom', amount: 2 },
          { herbId: 'pink_peony', amount: 2 },
          { herbId: 'wisteria_branch', amount: 2 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Dạ Hương', text: 'Mỗi loài hoa đều có giờ nở riêng đấy! Hoa nhài thơm nhất lúc chập tối, còn liên hoa phỉ thúy chỉ hé cánh khi sương sớm chưa tan.' },
        { speaker: 'Dạ Hương', text: 'Khi nào tiệm cần hoa hiếm mà em chưa kịp vào rừng sâu, cứ ra Quảng Trường tìm chị nhé!' },
      ],
      [
        { speaker: 'Dạ Hương', text: 'Hồi nhỏ chị cứ thắc mắc tại sao hoa dại ngoài Đồi Hoa Nắng Sớm lại nở rực rỡ nhất sau những đêm nhiều sương.' },
        { speaker: 'Dạ Hương', text: 'Sau này trồng hoa mới hiểu, chính màn sương mát giữ ẩm cho rễ cây suốt đêm để sáng ra cánh hoa bung nở căng tràn hương sắc.' },
      ],
      [
        { speaker: 'Dạ Hương', text: 'Chị hứa với bé Linnea sẽ dẫn con bé đi tìm hoa linnea trên sườn thông phía Tây. Chị cũng chưa thấy loài ấy bao giờ.' },
        { speaker: 'Dạ Hương', text: 'Chị đã hỏi ông Thảo Nguyên. Ông bảo ở phương Bắc người ta gọi nó là "hoa đôi chuông", chỉ mọc ở nơi đất thông chưa ai đào xới.' },
        { speaker: 'Bạn', text: 'Mong là hai chị em tìm được. Linnea mong lắm đấy.' },
        { speaker: 'Dạ Hương', text: 'Chị biết. Nên dù không thấy, chị cũng sẽ dẫn con bé đi hết sườn đồi. Đôi khi chuyến đi quan trọng hơn bông hoa.' },
      ],
      [
        { speaker: 'Dạ Hương', text: 'Em nghe tin chưa? Bé Linnea tìm thấy hoa linnea rồi! Con bé ngồi thụp xuống, chẳng nói gì, chỉ nhìn hoa rồi khóc.' },
        { speaker: 'Dạ Hương', text: 'Chị cũng suýt khóc theo. Ba năm hái hoa, chưa bao giờ chị thấy ai yêu một bông hoa thuần khiết như thế.' },
        { speaker: 'Bạn', text: 'Chắc cả đời Linnea sẽ nhớ buổi sáng ấy.' },
        { speaker: 'Dạ Hương', text: 'Ừ. Còn chị thì học được một điều: có những bông hoa không phải để hái, mà để giữ lại chỗ của nó trên đời.' },
      ],
      [
        { speaker: 'Dạ Hương', text: 'Mẹ chị ngày trước bán hoa ở chợ kinh đô. Hoa ở đó toàn trồng trong nhà kính, đẹp nhưng chẳng có mùi.' },
        { speaker: 'Dạ Hương', text: 'Lần đầu theo mẹ về Làng Sương, chị ngửi thấy hương hoa dại ngoài đồi mà đứng ngẩn ra cả buổi. Từ đó chị xin ở lại luôn.' },
        { speaker: 'Bạn', text: 'Vậy là {goi} chọn làng vì mùi hoa ạ?' },
        { speaker: 'Dạ Hương', text: 'Vì mùi hoa, vì sương sớm, và vì ở đây người ta không vội. Hoa cần người không vội, em ạ.' },
      ],
      [
        { speaker: 'Dạ Hương', text: 'Hắc Mẫu Đơn đẹp nhưng nhựa có độc nhẹ. Hồi mới hái, chị không đeo găng nên tay sưng đỏ mất mấy ngày.' },
        { speaker: 'Dạ Hương', text: 'Bà Mây đắp cho chị lá bạc hà nghiền với mật ong, vừa đắp vừa mắng chị ẩu. Giờ chị luôn mang đôi găng da Kael làm cho.' },
        { speaker: 'Bạn', text: '{Goi} nhớ cẩn thận nhé. Cần thì {xung} pha sẵn một lọ cao giải độc cho {goi}.' },
        { speaker: 'Dạ Hương', text: 'Em chu đáo quá. Vậy chị đặt trước một lọ, mùa hoa đen năm nay chị yên tâm hơn hẳn.' },
      ],
    ],
    orders: [
      {
        requestText: 'Sáng nay leo đồi hoa chị hơi mệt. Em có Hương Xuân Anh Đào Sương hay Hoàng Kim Nghệ Tây không?',
        acceptedPotions: ['sakura_mist_tonic', 'saffron_royal_elixir', 'crimson_petal_cordial', 'slumbermist_tea'],
        rewardBonus: 13,
        thankYouText: 'Hương hoa trong lọ thuốc giữ nguyên như mới hái vậy! Chị thích quá!',
      },
    ],
  },
  huu_dien: {
    id: 'huu_dien',
    name: 'Hữu Điền',
    role: 'Chủ vườn nho và nông trại',
    spriteKey: 'npc_harvester',
    emblemImg: '/assets/sprites/fruit_golden_grapes.webp',
    emblemName: 'Giỏ Mùa Vụ Vàng',
    portraitImg: '/assets/sprites/npc_harvester.webp',
    favoritePotions: ['hearthfire_tonic', 'honey_cane_vigor', 'spiced_ginger_elixir'],
    greeting: 'Ha ha, chào cháu! Vụ mùa năm nay được nắng, nho ánh dương chín ngọt lịm, hồ lô khô và đậu xanh đầy ắp giỏ đây!',
    homePos: { x: 8.5, z: -3.0 },
    shopTitle: 'Sạp Nông Sản Mùa Vụ của Bác Hữu Điền',
    shopIntro: 'Cung cấp quả hồ lô khô, chùm nho ánh dương chín mọng và đậu rừng xanh mới thu hoạch.',
    shopGoods: [
      {
        id: 'huu_dien_gourd_pea',
        title: 'Giỏ Quả Hồ Lô Khô & Đậu Rừng Xanh',
        cost: 14,
        iconImg: '/assets/sprites/fruit_dried_gourd.webp',
        description: 'Hồ lô phơi giàn nắng gắt và đậu xanh non mẩy hạt hái ngoài đồng.',
        harvestNote: 'Thu được 2 Quả Hồ Lô Khô + 3 Quả Đậu Rừng Xanh',
        rewards: [
          { herbId: 'dried_gourd', amount: 2 },
          { herbId: 'green_peapod', amount: 3 },
        ],
      },
      {
        id: 'huu_dien_golden_grapes',
        title: 'Chùm Nho Ánh Dương Tuyển Chọn',
        cost: 19,
        iconImg: '/assets/sprites/fruit_golden_grapes.webp',
        description: 'Nho vàng trồng trên sườn đồi đón nắng sớm, giàu mật ngọt tự nhiên.',
        harvestNote: 'Thu được 3 Chùm Nho Ánh Dương',
        rewards: [{ herbId: 'golden_grapes', amount: 3 }],
      },
    ],
    stories: [
      [
        { speaker: 'Hữu Điền', text: 'Làm ruộng trông trời trông đất, nhưng có tiệm thuốc của cháu ở đây thì bà con khỏi lo cảm nắng cảm sương nữa.' },
        { speaker: 'Hữu Điền', text: 'Mùa gặt này bác dặn tá điền ai mệt thì cứ ghé tiệm cháu, tiền thuốc bác trả.' },
      ],
      [
        { speaker: 'Hữu Điền', text: 'Chùm nho ánh dương đầu mùa bao giờ bác cũng treo thử một buồng trước mái hiên. Hễ lũ chim sẻ ghé rỉa mà không chê là biết năm đó nho ngọt xuất sắc!' },
        { speaker: 'Hữu Điền', text: 'Năm nay chúng rỉa sạch buồng nho trong một buổi sáng. Bác vừa tiếc vừa mừng, cháu ạ.' },
      ],
      [
        { speaker: 'Hữu Điền', text: 'Lão Lục Điền tưởng bác không biết lão tưới gừng bằng nước vo gạo đâu. Cả làng ngửi thấy mùi tro bếp từ ruộng lão!' },
        { speaker: 'Hữu Điền', text: 'Bác thì bí mật vùi vỏ nho ủ dưới gốc. Thế là hai lão già cùng ăn gian như nhau, hòa là phải rồi.' },
        { speaker: 'Bạn', text: 'Ha ha, hóa ra hai bác đều có bí kíp riêng!' },
        { speaker: 'Hữu Điền', text: 'Cháu đừng kể với lão nhé. Để năm sau bác còn có cái mà trêu lão.' },
      ],
      [
        { speaker: 'Hữu Điền', text: 'Năm nay bác ủ một vò rượu nho ánh dương thật lớn để dành cho lễ hội đèn lồng. Cả làng ai cũng được một chén.' },
        { speaker: 'Hữu Điền', text: 'Bác muốn nhờ cháu pha thêm chút hương thảo mộc cho rượu dịu đi, để cả các cụ già cũng uống được.' },
        { speaker: 'Bạn', text: 'Cháu thử với lá bạc hà sương và chút mật ong rừng nhé bác.' },
        { speaker: 'Hữu Điền', text: 'Hay đấy! Lễ hội năm nay chắc chắn rượu của bác sẽ thơm nhất từ trước đến giờ.' },
      ],
      [
        { speaker: 'Hữu Điền', text: 'Thằng con trai bác lên kinh đô làm thợ in sách mấy năm rồi. Nó bảo đồng ruộng vất vả quá, nó không theo nổi.' },
        { speaker: 'Hữu Điền', text: 'Bác không trách nó đâu. Nhưng mỗi mùa nho chín, bác vẫn để phần nó một buồng đẹp nhất, treo trước hiên.' },
        { speaker: 'Bạn', text: 'Chắc anh ấy cũng nhớ quê lắm bác ạ.' },
        { speaker: 'Hữu Điền', text: 'Ừ. Năm ngoái nó gửi về một cuốn sách in hình cây nho, ghi "tặng bố". Bác chẳng biết chữ mấy, nhưng đêm nào cũng lật ra xem.' },
      ],
      [
        { speaker: 'Hữu Điền', text: 'Mấy hôm trước mưa đá rơi xuống vườn nho, bác tưởng mất trắng vụ này rồi.' },
        { speaker: 'Hữu Điền', text: 'May mà bác vẫn lấy bã thảo mộc ở tiệm cháu về ủ gốc từ tháng trước. Lá rách hết mà rễ vẫn khỏe, cành mới đã nhú lên.' },
        { speaker: 'Bạn', text: 'Mừng quá bác ơi! Bã thảo mộc ở tiệm còn nhiều, bác cứ lấy thêm nhé.' },
        { speaker: 'Hữu Điền', text: 'Cảm ơn cháu. Nông dân sợ nhất là trời, mà có cháu ở đây bác thấy trời cũng hiền đi một chút.' },
      ],
    ],
    orders: [
      {
        requestText: 'Gặt lúa ngoài đồng cả buổi trưa bác hơi đuối sức. Cháu có Thuốc Mía Mật Lực hay Trà Gừng Cam Tiêu Đen không?',
        acceptedPotions: ['honey_cane_vigor', 'spiced_ginger_elixir', 'ruby_vitality', 'sunburst_nectar'],
        rewardBonus: 11,
        thankYouText: 'Khỏe khoắn hẳn ra! Cảm ơn cháu nhiều nhé!',
      },
    ],
  },
  phong_vu: {
    id: 'phong_vu',
    name: 'Phong Vũ',
    role: 'Trinh sát rừng sâu',
    spriteKey: 'npc_ranger',
    emblemImg: '/assets/sprites/plant_glow_vine.webp',
    emblemName: 'Cung Tên Trinh Sát',
    portraitImg: '/assets/sprites/npc_ranger.webp',
    favoritePotions: ['hunter_feather_wind', 'starvine_healing_draught', 'forest_antidote'],
    greeting: 'Vừa về tới làng là anh ghé qua luôn. Hôm nay đi trinh sát sâu trong Rừng Sương, anh nhặt được ít dây gai, dây leo lam quang với việt quất dại — em xem có dùng được không.',
    homePos: { x: 14.0, z: 1.5 },
    shopTitle: 'Túi Rừng Sâu của Cung Thủ Phong Vũ',
    shopIntro: 'Đổi các loại dây leo rừng sâu, quả việt quất dại và lông chim trinh sát nhặt dọc đường mòn.',
    shopGoods: [
      {
        id: 'phong_vu_vines',
        title: 'Cuộn Dây Gai & Dây Leo Lam Quang',
        cost: 21,
        iconImg: '/assets/sprites/plant_glow_vine.webp',
        description: 'Dây leo lam quang chỉ mọc quanh khe đá sâu nơi ánh mặt trời ít chiếu tới.',
        harvestNote: 'Thu được 2 Dây Gai Rừng Sâu + 2 Dây Leo Lam Quang',
        rewards: [
          { herbId: 'thorny_vine', amount: 2 },
          { herbId: 'glow_vine', amount: 2 },
        ],
      },
      {
        id: 'phong_vu_berry_feather',
        title: 'Túi Việt Quất Rừng & Lông Chim',
        cost: 16,
        iconImg: '/assets/sprites/fruit_wild_blueberry.webp',
        description: 'Chùm việt quất tươi cùng lông chim rụng trên tán thông cao.',
        harvestNote: 'Thu được 3 Chùm Việt Quất Rừng + 2 Lông Chim Rừng',
        rewards: [
          { herbId: 'wild_blueberry', amount: 3 },
          { herbId: 'bird_feather', amount: 2 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Phong Vũ', text: 'Phía sau Suối Ngọc còn có hang tinh thể và đầm sương mù, nhiều loại cây quý lắm.' },
        { speaker: 'Phong Vũ', text: 'Khi nào đường quang anh sẽ chỉ lối cho em. Đi rừng sâu một mình thì phải có người biết đường đi cùng.' },
      ],
      [
        { speaker: 'Phong Vũ', text: 'Có lần anh đi lạc vào một khu trũng toàn đom đóm xanh giữa Đầm Lầy Sương. Cả mặt nước phản chiếu ánh sáng dịu chẳng khác nào bầu trời sao lộn ngược.' },
        { speaker: 'Phong Vũ', text: 'Chính nơi đó mọc rất nhiều dây leo lam quang và rêu phát sáng. Chỉ ai bước đi nhẹ nhàng không làm đục mặt nước mới hái được nguyên vẹn.' },
      ],
      [
        { speaker: 'Phong Vũ', text: 'Em còn nhớ hôm Lancel suýt lạc vào Đầm Lầy Sương không? Lúc anh gặp, thằng bé đang cầm kiếm gỗ chĩa vào một cây nấm phát sáng.' },
        { speaker: 'Phong Vũ', text: 'Nó tưởng đó là mắt quái thú. Anh phải nhịn cười mãi mới nói được là nấm ấy chỉ để làm đèn thôi.' },
        { speaker: 'Bạn', text: 'Ha ha, Lancel dũng cảm ghê.' },
        { speaker: 'Phong Vũ', text: 'Ừ, dũng cảm thật. Sợ mà vẫn đứng chắn trước làng, đó mới là điều anh quý nhất ở một người lính.' },
      ],
      [
        { speaker: 'Phong Vũ', text: 'Anh vừa tìm ra một lối mòn cũ chạy vòng ra phía sau Tháp Cổ. Hai bên lối trồng toàn Hoa Chuông Xanh, thẳng hàng như ai đó cố ý trồng.' },
        { speaker: 'Phong Vũ', text: 'Lối ấy dẫn tới một khoảng đất trống có nền đá tròn, giữa nền khắc hình một chiếc lá và một giọt sương.' },
        { speaker: 'Bạn', text: 'Hình chiếc lá và giọt sương... nghe quen lắm.' },
        { speaker: 'Phong Vũ', text: 'Anh cũng thấy quen. Hình như trên cửa tiệm em có khắc dấu y hệt đấy. Lần tới anh dẫn em đi xem tận mắt.' },
      ],
      [
        { speaker: 'Phong Vũ', text: 'Anh có một đứa em gái nhỏ ở làng bên kia núi. Hồi bé nó bị sốt cao suốt ba ngày, cả nhà tưởng không qua khỏi.' },
        { speaker: 'Phong Vũ', text: 'Một người hái thuốc đi ngang để lại một lọ nước màu xanh lá, uống xong là hạ sốt. Từ đó anh luôn quý những người làm thuốc.' },
        { speaker: 'Bạn', text: 'Em ấy giờ khỏe chứ {goi}?' },
        { speaker: 'Phong Vũ', text: 'Khỏe re, còn đòi lên làng mình học nghề nữa. Nếu nó tới, anh gửi nó qua tiệm em học vài ngày nhé.' },
      ],
      [
        { speaker: 'Phong Vũ', text: 'Mùa việt quất dại năm nay sai lắm. Anh hái một giỏ đầy mà mới được nửa bụi.' },
        { speaker: 'Phong Vũ', text: 'Anh định chia cho lũ trẻ trong làng, còn để dành một ít cho em. Việt quất ngâm mật ong pha vào trà là ngon nhất.' },
        { speaker: 'Bạn', text: 'Cảm ơn {goi} nhé! Lần tới {xung} pha một ấm mời {goi}.' },
        { speaker: 'Phong Vũ', text: 'Hẹn vậy nhé. Đi trinh sát về anh sẽ ghé uống trà việt quất của em.' },
      ],
    ],
    orders: [
      {
        requestText: 'Sắp tới anh phải đi tuần đường mòn phía Bắc. Em có Phong Linh Vũ Dược hay Thuốc Giải Độc Rừng không?',
        acceptedPotions: ['hunter_feather_wind', 'forest_antidote', 'starvine_healing_draught', 'owleye_philter'],
        rewardBonus: 13,
        thankYouText: 'Đúng thứ anh cần! Đi rừng yên tâm hơn hẳn.',
      },
    ],
  },
  tuyet_lan: {
    id: 'tuyet_lan',
    name: 'Tuyết Lan',
    role: 'Nữ kiếm sĩ phương Bắc',
    spriteKey: 'npc_swordswoman',
    emblemImg: '/assets/sprites/plant_silver_starvine.webp',
    emblemName: 'Thanh Kiếm Bạc',
    portraitImg: '/assets/sprites/npc_swordswoman.webp',
    favoritePotions: ['starvine_healing_draught', 'saffron_royal_elixir', 'sacred_panacea'],
    greeting: 'Lâu rồi mới lại thấy khói bếp từ tiệm em đấy. Chị mới từ rặng núi băng phương Bắc về, trong hành trang có giữ ít Hoa Hỏa Diệm, Liên Hoa Băng Tuyết với Dây Leo Ngân Tinh khá hiếm.',
    homePos: { x: 14.5, z: -2.5 },
    shopTitle: 'Kỳ Trân Viễn Chinh của Tuyết Lan',
    shopIntro: 'Chia sẻ những kỳ hoa và dây leo quý hiếm thu thập được từ vùng núi tuyết và hẻm núi lửa.',
    shopGoods: [
      {
        id: 'tuyet_lan_frost_star',
        title: 'Hộp Liên Hoa Băng & Dây Leo Ngân Tinh',
        cost: 30,
        iconImg: '/assets/sprites/plant_silver_starvine.webp',
        description: 'Hai nguyên liệu thượng hạng hái trên đỉnh núi băng giá phương Bắc.',
        harvestNote: 'Thu được 2 Dây Leo Ngân Tinh + 1 Liên Hoa Băng Tuyết',
        rewards: [
          { herbId: 'silver_starvine', amount: 2 },
          { herbId: 'frost_lotus', amount: 1 },
        ],
      },
      {
        id: 'tuyet_lan_flame_petals',
        title: 'Lọ Cánh Hoa Hỏa Diệm',
        cost: 26,
        iconImg: '/assets/sprites/flower_flame_petals.webp',
        description: 'Cánh hoa ấm rực hái ven khe suối nước nóng, cực quý cho các bài thuốc hỏa hệ.',
        harvestNote: 'Thu được 2 Cánh Hoa Hỏa Diệm',
        rewards: [{ herbId: 'flame_petals', amount: 2 }],
      },
    ],
    stories: [
      [
        { speaker: 'Tuyết Lan', text: 'Chị đã đi qua nhiều thị trấn lớn, nhưng hiếm có tiệm thuốc nào ấm cúng và giữ trọn hương thảo mộc tự nhiên như tiệm của em.' },
        { speaker: 'Tuyết Lan', text: 'Mỗi khi đi xa trở về, chị sẽ ghé mang thêm kỳ thảo lạ để em thử pha công thức mới.' },
      ],
      [
        { speaker: 'Tuyết Lan', text: 'Trên sườn Đỉnh Tuyết, ở độ cao mây phủ quanh năm, gió thổi sắc như dao nhưng lại nuôi dưỡng loài Liên Hoa Băng Giá kiên cường bậc nhất.' },
        { speaker: 'Tuyết Lan', text: 'Chị từng gặp một vị hiền triết kể rằng chỉ người giữ được trái tim ấm áp mới nấu được trọn vẹn tinh chất của đóa sen băng ấy.' },
      ],
      [
        { speaker: 'Tuyết Lan', text: 'Vị hiền triết chị gặp trên Đỉnh Tuyết sống một mình trong hang băng, nuôi một con cáo trắng.' },
        { speaker: 'Tuyết Lan', text: 'Ông nấu sen băng bằng lửa rất nhỏ suốt bảy ngày, vừa nấu vừa hát. Ông bảo thuốc nghe được tâm trạng của người nấu.' },
        { speaker: 'Bạn', text: '{Xung} cũng từng nghe bà Mây nói người làm thuốc phải giữ tâm tĩnh.' },
        { speaker: 'Tuyết Lan', text: 'Vậy là hai người già ở hai đầu núi lại nói cùng một điều. Chị nghĩ đó là sự thật rồi.' },
      ],
      [
        { speaker: 'Tuyết Lan', text: 'Lần đầu chị thua một trận là năm mười bảy tuổi, trước một nữ kiếm sĩ già ở biên ải. Bà ấy chỉ dùng một cành cây khô.' },
        { speaker: 'Tuyết Lan', text: 'Bà bảo chị đánh như người đang giận cả thế giới. Muốn mạnh thì phải biết mình cầm kiếm để bảo vệ ai.' },
        { speaker: 'Bạn', text: 'Vậy giờ {goi} cầm kiếm để bảo vệ ai ạ?' },
        { speaker: 'Tuyết Lan', text: 'Những người như em, những ngôi làng như Làng Sương. Những nơi mà chị muốn quay về.' },
      ],
      [
        { speaker: 'Tuyết Lan', text: 'Chị nghe tin ở hẻm núi lửa phía Đông vừa mở ra một khe nứt mới, hơi nóng phả lên làm tuyết hai bên tan thành suối.' },
        { speaker: 'Tuyết Lan', text: 'Nơi băng gặp lửa thường mọc ra những loài hoa kỳ lạ nhất. Chị định đi một chuyến trước mùa đông.' },
        { speaker: 'Bạn', text: '{Goi} nhớ cẩn thận nhé. {Xung} sẽ pha sẵn thuốc chống bỏng và giữ nhiệt cho {goi}.' },
        { speaker: 'Tuyết Lan', text: 'Cảm ơn em. Nếu tìm được loài hoa nào lạ, chị sẽ mang về cho em đầu tiên.' },
      ],
      [
        { speaker: 'Tuyết Lan', text: 'Chị đi viễn chinh đã mười năm, chưa nơi nào chị ở quá một mùa. Vậy mà lần này chị lại muốn thuê hẳn một căn phòng ở Làng Sương.' },
        { speaker: 'Tuyết Lan', text: 'Đội trưởng Garen còn ngỏ ý mời chị dạy kiếm cho lính trẻ. Chị đang nghĩ xem có nên nhận không.' },
        { speaker: 'Bạn', text: 'Lancel chắc sẽ mừng lắm nếu có {goi} dạy.' },
        { speaker: 'Tuyết Lan', text: 'Thằng bé hăng hái quá, chị sợ nó tập đến sái tay. Nhưng có tiệm thuốc của em ở đây thì chị cũng yên tâm phần nào.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chuyến viễn chinh sắp tới rất dài. Em có Tinh Dược Ngân Tinh Hồi Nguyên hay Hoàng Kim Nghệ Tây không?',
        acceptedPotions: ['starvine_healing_draught', 'saffron_royal_elixir', 'sacred_panacea', 'lionheart_potion'],
        rewardBonus: 16,
        thankYouText: 'Phẩm chất tuyệt vời! Tiệm của em quả thật danh bất hư truyền.',
      },
    ],
  },
  thao_chi: {
    id: 'thao_chi',
    name: 'Thảo Chi',
    role: 'Lễ tân Hội Mạo Hiểm Giả',
    spriteKey: 'npc_guild_receptionist',
    emblemImg: '/assets/sprites/decor_book_red_moon.webp',
    emblemName: 'Sổ Ủy Thác & Ấn Triện Hội',
    portraitImg: '/assets/sprites/npc_guild_receptionist.webp',
    favoritePotions: ['chamomile_marigold_tea', 'lavender_calm_mist', 'moondust_serenity', 'cardamom_peace_tea'],
    greeting: 'Chào mừng {ban} đến Hội Mạo Hiểm Giả Làng Sương! Hôm nay {ban} ghé quầy lễ tân có việc gì cần chị hỗ trợ nào — muốn xem tình trạng ủy thác của mình, treo ủy thác mới hay ngó qua bảng ủy thác của bà con trong làng?',
    homePos: { x: 11.5, z: 1.0 },
    homeScene: 'guild',
    stories: [
      [
        { speaker: 'Thảo Chi', text: 'Trước khi Hội Mạo Hiểm Giả Làng Sương dựng lại bảng gỗ, mấy anh em đánh thuê toàn tự nhận việc ngoài quán trọ, thiếu người hỗ trợ là gặp rắc rối ngay.' },
        { speaker: 'Thảo Chi', text: 'Từ ngày chị nhận giữ sổ lễ tân, cứ hễ có ủy thác mới là chị phân loại độ khó rõ ràng rồi đề xuất đủ số người cùng đi.' },
        { speaker: 'Bạn', text: 'Nhờ {goi} mà người treo ủy thác như {xung} cũng yên tâm hẳn{ạ}.' },
        { speaker: 'Thảo Chi', text: 'Hi hi, giữ bình an cho cả người giao việc lẫn mạo hiểm giả chính là niềm vui mỗi ngày của chị đấy!' },
      ],
      [
        { speaker: 'Thảo Chi', text: 'Trước kia chị từng làm thư ký hậu cần cho đồn biên ải phía Tây. Ở đó chị học được rằng một bình thuốc chuẩn công dụng còn quý hơn cả thanh kiếm sắc.' },
        { speaker: 'Thảo Chi', text: 'Thế nên khi duyệt tờ ủy thác nào, chị luôn bắt buộc ghi rõ loại thuốc đi kèm để anh em ra trận không bị bất ngờ.' },
      ],
      [
        { speaker: 'Thảo Chi', text: 'Hôm qua chú Thiết Hùng với em Tố Tâm tranh nhau xem ai chạy đi giao báo cáo nhanh hơn, kết quả làm rơi cả hũ mực lên bàn gỗ.' },
        { speaker: 'Bạn', text: 'Rồi {goi} xử lý hai người họ sao ạ?' },
        { speaker: 'Thảo Chi', text: 'Chị bắt cả hai đứng lau sạch sàn sảnh Hội rồi mới cho nhận trà hoa cúc! Mấy người cứng đầu thế mà lại nghe lời lễ tân răm rắp đấy.' },
      ],
      [
        { speaker: 'Thảo Chi', text: 'Cuốn sổ da dày cộp trên tay chị ghi tên gần trăm tuyến đường quanh Làng Sương, từ Rừng Sương đến tận Đỉnh Tuyết.' },
        { speaker: 'Thảo Chi', text: 'Chị luôn chừa sẵn mấy trang cuối ghi công thức thuốc gợi ý từ tiệm {ban}, phòng khi có người mới đến hỏi đường.' },
      ],
      [
        { speaker: 'Thảo Chi', text: 'Đêm mưa gió ở sảnh Hội ấm lắm nhé — bếp lò đốt củi thông kêu lách tách, Nguyệt Linh ngồi lau dây cung còn Minh Khôi thì lúi húi vẽ bản đồ.' },
        { speaker: 'Thảo Chi', text: 'Nếu lúc nào pha thuốc mệt mỏi, {ban} cứ ghé Hội ngồi bên bếp lửa uống trà cùng mọi người cho khuây khỏa.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chị ngồi đối chiếu sổ sách ủy thác từ sáng đến giờ hơi nhức mắt. {Ban} có Trà Hoa Cúc Kim Tiền hay Sương Oải Hương Tĩnh Tâm không?',
        acceptedPotions: ['chamomile_marigold_tea', 'lavender_calm_mist', 'moondust_serenity', 'cardamom_peace_tea', 'slumbermist_tea'],
        rewardBonus: 12,
        thankYouText: 'Thơm dịu quá! Uống xong đầu óc chị nhẹ bẫng để tiếp tục duyệt ủy thác ngay!',
      },
    ],
  },
  nguyet_linh: {
    id: 'nguyet_linh',
    name: 'Nguyệt Linh',
    role: 'Cung thủ Elf Rừng Bạc',
    spriteKey: 'npc_elf_archer',
    emblemImg: '/assets/sprites/bow.webp',
    emblemName: 'Cung Gỗ Bạch Dương Rừng Bạc',
    portraitImg: '/assets/sprites/npc_elf_archer.webp',
    favoritePotions: ['hunter_feather_wind', 'owleye_philter', 'forest_antidote', 'skyfeather_breeze'],
    greeting: 'Gió từ Rừng Sương đưa hương thảo mộc sang thơm thật đấy, làm chị nhớ khu rừng bạc ở quê nhà quá. Nay tiệm {ban} có pha mẻ thuốc mới nào không?',
    homePos: { x: 13.0, z: 2.0 },
    homeScene: 'guild',
    stories: [
      [
        { speaker: 'Nguyệt Linh', text: 'Người Elf quê chị tin rằng mỗi tán cây đều ghi nhớ bước chân của những người biết nâng niu cỏ dại.' },
        { speaker: 'Nguyệt Linh', text: 'Khi mới đến Làng Sương, chị ngạc nhiên lắm khi thấy một {nữ|nam} phù thủy trẻ chỉ hái vừa đủ lá cho mẻ thuốc rồi tưới nước lại gốc cây.' },
        { speaker: 'Bạn', text: 'Vì rừng khỏe thì thuốc mới có linh khí tốt mà {goi}.' },
        { speaker: 'Nguyệt Linh', text: 'Đúng vậy. Cũng vì câu nói đó mà chị quyết định ở lại đầu quân cho Hội Mạo Hiểm Giả ở đây lâu hơn một mùa trăng.' },
      ],
      [
        { speaker: 'Nguyệt Linh', text: 'Đôi mắt Elf giúp chị nhìn xuyên màn sương dày ở cự ly hàng trăm bước, nhưng đối mặt với bào tử độc thì mắt tinh đến mấy cũng phải nhờ thuốc giải độc.' },
        { speaker: 'Nguyệt Linh', text: 'Chị từng phối hợp cùng Phong Vũ đánh dấu các bụi cây gai quanh Hốc Sồi Cổ — cậu ấy đọc hướng gió dưới đất, còn chị canh từ cành cao.' },
      ],
      [
        { speaker: 'Nguyệt Linh', text: 'Sợi dây cung của chị bện từ tơ kén rừng ngâm tinh dầu bạc hà sương để không bị ẩm mốc trong Đầm Lầy.' },
        { speaker: 'Bạn', text: 'Hèn gì tiếng dây cung nghe thanh và gọn đến thế!' },
        { speaker: 'Nguyệt Linh', text: 'Lần sau nếu {ban} thu được lá bạc hà tươi phẩm chất tốt, chia cho chị vài nhánh làm sáp bôi cung nhé.' },
      ],
      [
        { speaker: 'Nguyệt Linh', text: 'Mỗi buổi chiều yên ả, chị hay ngồi gần cửa sổ vòm của Hội nghe tiếng chim gọi đàn ngoài quảng trường.' },
        { speaker: 'Nguyệt Linh', text: 'Ở thành thị ồn ào chẳng ai nghe nổi tiếng gió, nhưng Làng Sương lại giữ được sự bình yên hiếm có ấy.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chị sắp nhận chuyến trinh sát ban đêm xuyên tán rừng rậm. {Ban} có Phong Linh Vũ Dược hay Thuốc Tầm Nhìn Đêm không?',
        acceptedPotions: ['hunter_feather_wind', 'owleye_philter', 'forest_antidote', 'skyfeather_breeze', 'lantern_berry_glow'],
        rewardBonus: 13,
        thankYouText: 'Dược lực trong trẻo lắm! Mũi tên của chị sẽ không bao giờ trượt giữa màn sương nữa.',
      },
    ],
  },
  thiet_hung: {
    id: 'thiet_hung',
    name: 'Thiết Hùng',
    role: 'Chiến binh Khiên & Rìu',
    spriteKey: 'npc_axe_warrior',
    emblemImg: '/assets/sprites/sword.webp',
    emblemName: 'Khiên Sồi & Rìu Chiến Biên Ải',
    portraitImg: '/assets/sprites/npc_axe_warrior.webp',
    favoritePotions: ['lionheart_potion', 'iron_coal_blacksmith_draught', 'hearthfire_tonic', 'amber_warmth_balm'],
    greeting: 'Khà khà, chào cháu! Nhìn dáng đứng vững chãi thế này là biết không ngại lội rừng vào hang tìm thảo dược rồi.',
    homePos: { x: 14.2, z: -1.5 },
    homeScene: 'guild',
    stories: [
      [
        { speaker: 'Thiết Hùng', text: 'Hồi trẻ chú cầm rìu đứng tuyến đầu suốt hai mươi mùa đông trên đèo Tuyết. Vết sẹo trên cầu vai sắt này là kỷ niệm trận chặn bầy bọ giáp đá ở mỏ cổ.' },
        { speaker: 'Bạn', text: 'Bọ giáp đá hung dữ thế mà chú vẫn giữ vững đội hình được ạ?' },
        { speaker: 'Thiết Hùng', text: 'Một mình thì khó, nhưng có đồng đội giữ sườn và vài ngụm thuốc hồi sức kịp lúc thì tường thành nào cũng đứng vững!' },
      ],
      [
        { speaker: 'Thiết Hùng', text: 'Dạo này chú hay ghé lò rèn của lão Gorm mài lại lưỡi rìu chiến. Hai ông già vừa gõ thép vừa cãi nhau xem than đá hay củi sồi đượm lửa hơn.' },
        { speaker: 'Thiết Hùng', text: 'Lão Gorm bảo thuốc Luyện Kim Hắc Thạch của tiệm cháu uống vào đánh búa khỏe gấp đôi, làm chú cũng phải ghé mua thử cho biết.' },
      ],
      [
        { speaker: 'Thiết Hùng', text: 'Nhiều lính mới vào Hội hay hăm hở đòi nhận ủy thác khó một mình để lấy tiếng. Chú toàn kéo cổ tụi nhỏ lại bắt ngồi nghe Thảo Chi đọc lại bảng độ khó.' },
        { speaker: 'Thiết Hùng', text: 'Làm mạo hiểm giả không phải để tỏ ra liều mạng, mà là để cả tổ đội mang chiến lợi phẩm về nguyên vẹn.' },
      ],
      [
        { speaker: 'Thiết Hùng', text: 'Chiếc tù và sừng treo bên thắt lưng chú chỉ thổi khi gặp ma vật hạng nặng trong khe núi. Âm thanh trầm lắm, vang xa cả ba dặm rừng.' },
        { speaker: 'Thiết Hùng', text: 'Nếu có chuyến ủy thác khó cần người đứng mũi chịu sào che chắn cho mọi người, cứ ghi tên chú vào đội hình đầu tiên nhé!' },
      ],
    ],
    orders: [
      {
        requestText: 'Sắp tới chú đi dọn đường hang sâu đầy quái giáp cứng. Cháu có Thuốc Dũng Khí hay Thuốc Luyện Kim Hắc Thạch không?',
        acceptedPotions: ['lionheart_potion', 'iron_coal_blacksmith_draught', 'hearthfire_tonic', 'amber_warmth_balm', 'mandrake_vigor'],
        rewardBonus: 14,
        thankYouText: 'Khà khà, uống vào gân cốt nóng rần rần! Đủ sức bổ đôi cả tảng đá rồi!',
      },
    ],
  },
  to_tam: {
    id: 'to_tam',
    name: 'Tố Tâm',
    role: 'Nữ thích khách Song Kiếm',
    spriteKey: 'npc_rogue_twinblade',
    emblemImg: '/assets/sprites/dagger.webp',
    emblemName: 'Song Kiếm Tản Sương',
    portraitImg: '/assets/sprites/npc_rogue_twinblade.webp',
    favoritePotions: ['shadow_whisker_stealth', 'azure_weevil_swiftness', 'ruby_vitality', 'forest_antidote'],
    greeting: 'Ê {ban}, dạo này khỏe không? Hôm nào cần người mở đường nhanh, luồn qua bẫy gai hay dò điểm yếu ma vật thì cứ ới chị một tiếng nhé!',
    homePos: { x: 15.0, z: 1.5 },
    homeScene: 'guild',
    stories: [
      [
        { speaker: 'Tố Tâm', text: 'Trước khi vào Hội, chị làm người đưa thư đêm vượt qua mấy khe núi sương mù. Đường tắt nào quanh Hang Tinh Thể chị cũng thuộc lòng như lòng bàn tay.' },
        { speaker: 'Bạn', text: 'Thảo nào trên thắt lưng {goi} lúc nào cũng giắt sẵn hai ống thủy tinh nhỏ!' },
        { speaker: 'Tố Tâm', text: 'Một ống đựng dầu sáng, ống kia dự phòng thuốc hồi máu đấy. Dân đi đêm không bao giờ được phép chủ quan dù chỉ nửa bước.' },
      ],
      [
        { speaker: 'Tố Tâm', text: 'Cặp song đoản kiếm này rèn nhẹ hơn kiếm kỵ sĩ nhiều, để khi cần có thể leo vách đá hoặc cắt dây tầm xuân trong chớp mắt.' },
        { speaker: 'Tố Tâm', text: 'Có lần đi chung đội với chú Thiết Hùng: chú ấy đứng làm bia thu hút bọ đá, còn chị vòng ra sau lưng tìm khe hở giáp — phối hợp ăn ý cực kỳ!' },
      ],
      [
        { speaker: 'Tố Tâm', text: 'Chiếc khăn choàng xanh lam cũ kỹ này là món quà cô thợ may Linh Lan vá lại giúp chị sau một chuyến trượt chân xuống suối đá.' },
        { speaker: 'Tố Tâm', text: 'Bình thường chị ít ở yên một chỗ, nhưng ở Làng Sương ai cũng tử tế quá làm chị cứ lấn cấn chẳng nỡ dời đi.' },
      ],
      [
        { speaker: 'Tố Tâm', text: 'Nếu cậu Minh Khôi mà lại lỡ làm rơi cuộn giấy da giữa đường trinh sát, chắc chắn lại là chị phải chạy quay lại nhặt giùm cậu nhóc đó.' },
        { speaker: 'Tố Tâm', text: 'Nhưng công nhận lúc cậu ta niệm chú soi sáng lõi ma vật thì cực kỳ chuẩn xác — tổ đội mà có đủ cả công lẫn phép là yên tâm nhất.' },
      ],
    ],
    orders: [
      {
        requestText: 'Chị sắp nhận kèo bám theo dấu vết ma vật ban đêm. {Ban} có Thuốc Ẩn Thân Râu Bóng Đêm hay Thuốc Nhanh Nhẹn Không?',
        acceptedPotions: ['shadow_whisker_stealth', 'azure_weevil_swiftness', 'ruby_vitality', 'forest_antidote', 'skyfeather_breeze'],
        rewardBonus: 13,
        thankYouText: 'Chuẩn bài luôn! Nhẹ tênh như gió thế này thì ma vật nào cũng không phát hiện nổi bước chân chị.',
      },
    ],
  },
  minh_khoi: {
    id: 'minh_khoi',
    name: 'Minh Khôi',
    role: 'Pháp sư Tập Sự Hổ Phách',
    spriteKey: 'npc_young_mage',
    emblemImg: '/assets/sprites/staff.webp',
    emblemName: 'Quyền Trượng Hổ Phách Cổ',
    portraitImg: '/assets/sprites/npc_young_mage.webp',
    favoritePotions: ['moonlight_mana', 'starlight_elixir', 'astral_nebula_philter', 'moondust_serenity'],
    greeting: 'Ơ {ban} này, nãy anh đi ngang cửa mà cây trượng hổ phách cứ rung khẽ — chắc trong tiệm đang cất nhiều dược liệu linh khí mạnh lắm nhỉ?',
    homePos: { x: 16.0, z: -2.0 },
    homeScene: 'guild',
    stories: [
      [
        { speaker: 'Minh Khôi', text: 'Anh rời học viện phép thuật để đi thực địa tìm hiểu cách các trường năng lượng cổ ảnh hưởng lên thực vật và khoáng thạch tự nhiên.' },
        { speaker: 'Minh Khôi', text: 'Đá hổ phách trên đầu quyền trượng sẽ sáng vàng rực lên mỗi khi ở gần khe nứt không gian hoặc cổ vật giả kim.' },
        { speaker: 'Bạn', text: 'Vậy lúc gặp hiện tượng kỳ lạ ngoài bản đồ, anh có thể đọc được quy luật của nó đúng không ạ?' },
        { speaker: 'Minh Khôi', text: 'Chuẩn luôn! Anh còn hay trao đổi ghi chép cùng chị Lyra ở quảng trường — hai chị em toàn thức khuya vẽ bản đồ linh khí.' },
      ],
      [
        { speaker: 'Minh Khôi', text: 'Hồi mới tới Hội, anh xung phong đi hang quặng một mình rồi hết mana giữa đường, phải nhờ chị Tố Tâm dìu ra.' },
        { speaker: 'Minh Khôi', text: 'Từ đó chị Thảo Chi bắt anh luôn mang theo Thuốc Ánh Trăng và chỉ nhận ủy thác khó khi đã có đủ người bọc lót.' },
      ],
      [
        { speaker: 'Minh Khôi', text: 'Chiếc túi da đeo chéo này nặng trĩu nào là đá rune, la bàn đồng, phấn vẽ trận đồ và bản phác thảo cơ chế của Hỗn Thiên Nghi.' },
        { speaker: 'Minh Khôi', text: 'Anh tin rằng đồ giả kim và phép thuật không hề đối lập — nếu kết hợp đúng cách, tiệm thuốc của {ban} có thể làm ra những điều kỳ diệu thật sự!' },
      ],
      [
        { speaker: 'Minh Khôi', text: 'Thỉnh thoảng buổi tối rảnh rỗi, anh lại mượn vạc đồng trong đầu suy nghĩ công thức tinh chế từ bụi sao và rêu phát sáng.' },
        { speaker: 'Minh Khôi', text: 'Khi nào {ban} mở ủy thác thám hiểm khu vực có trường lực lạ, nhất định cho anh góp một chân cùng đội nhé!' },
      ],
    ],
    orders: [
      {
        requestText: 'Anh vừa vẽ xong trận pháp dò linh khí nên cạn sạch tinh lực. {Ban} có Thuốc Ánh Trăng Mana hay Tinh Chất Ánh Sao không?',
        acceptedPotions: ['moonlight_mana', 'starlight_elixir', 'astral_nebula_philter', 'moondust_serenity', 'glacier_clarity_draft'],
        rewardBonus: 14,
        thankYouText: 'Tuyệt vời! Tinh thể trên quyền trượng sáng rực trở lại ngay lập tức luôn!',
      },
    ],
  },
  ayinviel: {
    id: 'ayinviel',
    name: 'Ayinviel',
    role: 'Thiếu Niên Tiefling Bí Ẩn',
    spriteKey: 'npc_ayinviel',
    emblemImg: '/assets/sprites/crys_twin_crystal.webp',
    emblemName: 'Mảnh Tinh Thể Bóng Đêm',
    portraitImg: '/assets/sprites/npc_ayinviel.webp',
    favoritePotions: ['astral_nebula_philter', 'moonlight_mana', 'starlight_elixir', 'midnight_prism_elixir'],
    greeting: 'À… đừng nhìn cặp sừng trên đầu {ta} lâu quá. Ngửi thấy mùi tinh dầu đêm từ vạc đồng của {ban}, {ta} mới tiện đường tạt qua đây một lát thôi.',
    homePos: { x: 19.5, z: -3.5 },
    homeScene: 'plaza',
    isUltraRare: true,
    stories: [
      [
        { speaker: 'Ayinviel', text: 'Dân ở các thành lớn hay gọi dòng máu như {ta} là hậu duệ bóng đêm, nhưng thật ra phần lớn thời gian {ta} chỉ lang thang tìm những khe nứt tinh tú sót lại.' },
        { speaker: 'Ayinviel', text: 'Ngôi làng sương mù này có lớp màn linh khí kỳ lạ lắm — nó che giấu tiệm của {ban} khỏi mắt mấy kẻ săn cổ vật ở phương Nam.' },
        { speaker: 'Bạn', text: 'Cậu đến từ một nơi rất xa sao? Trông bộ áo choàng đó không giống trang phục vùng này.' },
        { speaker: 'Ayinviel', text: 'Càng ít người biết {ta} đi qua đâu thì càng tốt. Nhưng nếu {ban} cần hỏi về bột tinh vân hay hoa đêm, {ta} sẽ nhớ mặt {ban}.' },
      ],
      [
        { speaker: 'Ayinviel', text: 'Đừng tưởng mấy mỏm pha lê trong hang sâu chỉ là đá vô tri. Có những mảnh giữ lại tiếng vọng ký ức từ hàng trăm năm trước.' },
        { speaker: 'Ayinviel', text: '{Ta} mang theo chiếc đèn tinh thể xanh này để đo độ lệch của bóng đêm — hễ nó đổi sang sắc tím là {ta} phải lên đường ngay trước bình minh.' },
      ],
      [
        { speaker: 'Ayinviel', text: 'Lạ thật… bình thường các lò giả kim luôn có mùi khét lưu huỳnh rất gắt, nhưng vạc nhà {ban} lại ấm mùi bạc hà và hoa cúc.' },
        { speaker: 'Ayinviel', text: 'Có lẽ vì thế mà linh hồn của cánh rừng quanh đây mới chịu mở đường cho tiệm thuốc nhỏ này.' },
      ],
      [
        { speaker: 'Ayinviel', text: 'Hẹn ngày khác khi sương đêm phủ dày trở lại, biết đâu {ta} lại ghé qua xem {ban} đã pha được lọ thuốc màu tinh tú nào chưa.' },
        { speaker: 'Ayinviel', text: 'Nếu ngoài ngõ nghe tiếng chuông gió khẽ rung lúc không có gió, cứ coi như {ta} vừa đi ngang chào {ban} vậy.' },
      ],
    ],
    orders: [
      {
        requestText: 'Dòng ma lực đêm nay hơi nhiễu loạn, {ta} cần một lọ Tinh Chất Tinh Vân hoặc Thuốc Ánh Trăng để ổn định ấn ký. {Ban} có sẵn chứ?',
        acceptedPotions: ['astral_nebula_philter', 'moonlight_mana', 'starlight_elixir', 'midnight_prism_elixir'],
        rewardBonus: 30,
        thankYouText: 'Thuần khiết đến bất ngờ… Tay nghề của {ban} không tầm thường chút nào. Cầm lấy chút lộ phí này đi.',
      },
    ],
  },
  illiasviel: {
    id: 'illiasviel',
    name: 'Illiasviel',
    role: 'Nữ Hiệp Sĩ Vô Danh',
    spriteKey: 'npc_illiasviel',
    emblemImg: '/assets/sprites/sword.webp',
    emblemName: 'Trường Kiếm Bạc Thầm Lặng',
    portraitImg: '/assets/sprites/npc_illiasviel.webp',
    favoritePotions: ['sacred_panacea', 'lionheart_potion', 'starvine_healing_draught', 'eight_knight_bastion_tonic'],
    greeting: '…Chào nhà giả kim. Đừng hỏi tên quân đoàn trên tấm giáp bạc này — {ta} chỉ dừng chân nghỉ ngựa bên bìa làng một khắc rồi lại đi.',
    homePos: { x: 17.5, z: -2.5 },
    homeScene: 'guild',
    isUltraRare: true,
    stories: [
      [
        { speaker: 'Illiasviel', text: 'Bộ giáp này từng theo {ta} qua ba mùa đông trên rặng núi tuyết phía Bắc. Vết chém ở vai trái là kỷ niệm của một lời thề chưa kịp hoàn thành.' },
        { speaker: 'Illiasviel', text: '{Ta} không còn phụng sự lâu đài nào nữa, chỉ đi tìm dấu vết của người bạn đồng hành cũ mất tích gần vùng sương cổ.' },
        { speaker: 'Bạn', text: 'Chị có muốn nghỉ lại quán trọ vài hôm không? Đi đường dài một mình nặng giáp thế này vất vả lắm.' },
        { speaker: 'Illiasviel', text: 'Cảm ơn ý tốt của {ban}. Người mang giáp quen ngủ dưới tán thông hơn nệm êm… nhưng mùi thảo dược trong tiệm {ban} khiến lòng nhẹ đi đôi chút.' },
      ],
      [
        { speaker: 'Illiasviel', text: 'Đội trưởng Garen ở cổng làng có ánh mắt rất giống một sĩ quan tiền tuyến năm xưa. Ông ấy giữ bình yên cho nơi này rất tốt.' },
        { speaker: 'Illiasviel', text: 'Mong rằng lưỡi kiếm của {ta} sẽ không bao giờ phải kéo những người dân hiền hòa ở Làng Sương vào sóng gió ngoài kia.' },
      ],
      [
        { speaker: 'Illiasviel', text: 'Trên Đỉnh Tuyết Sương, gió rét cắt da nhưng lại có những đóa sen băng nở nguyên vẹn dưới lớp tuyết dày.' },
        { speaker: 'Illiasviel', text: 'Cũng giống như lời hứa — càng lạnh lẽo và cô độc, người giữ lời càng không được phép gục ngã.' },
      ],
      [
        { speaker: 'Illiasviel', text: 'Rất hiếm khi {ta} quay lại cùng một thị trấn hai lần. Nếu gặp lại giữa màn sương, nghĩa là con đường của {ban} và {ta} vẫn còn duyên giao nhau.' },
        { speaker: 'Illiasviel', text: 'Hãy bảo trọng, nhà giả kim trẻ. Có một tiệm thuốc sáng đèn thế này là phước lành của cả thung lũng.' },
      ],
    ],
    orders: [
      {
        requestText: 'Vết thương cũ từ rặng băng giá lại nhức khi trời trở gió. Tiệm {ban} có Thánh Dược Thần Kỳ hay Thuốc Sư Tử Tâm không?',
        acceptedPotions: ['sacred_panacea', 'lionheart_potion', 'starvine_healing_draught', 'eight_knight_bastion_tonic'],
        rewardBonus: 32,
        thankYouText: 'Dược lực rất ấm và vững… Đa tạ {ban}. Ơn này {ta} xin ghi nhớ.',
      },
    ],
  },
  ba_loc: {
    id: 'ba_loc',
    name: 'Bá Lộc',
    role: 'Thương Nhân Du Hành Phương Xa',
    spriteKey: 'npc_travel_merchant',
    emblemImg: '/assets/sprites/pouch.webp',
    emblemName: 'Túi Gia Vị Lạc Đà',
    portraitImg: '/assets/sprites/npc_travel_merchant.webp',
    favoritePotions: ['winter_spice_caravan', 'roasted_nut_caravan_stamina', 'crimson_chili_spice_tonic', 'cinnamon_honey_cordial'],
    greeting: 'Haha! Nghe mùi quế hồi thơm lừng bay ra tận cổng làng là {ta} biết ngay tiệm thuốc trứ danh đây rồi! Đoàn xe hàng phương xa của {ta} mới về nhiều gia vị lạ lắm!',
    homePos: { x: 14.5, z: -2.0 },
    homeScene: 'plaza',
    shopTitle: 'Xe Hàng Gia Vị & Đặc Sản Phương Xa',
    shopIntro: 'Bá Lộc dong xe ngựa qua sa mạc, cảng biển và cao nguyên để gom về những loại hạt bùi, gia vị cay nồng và tinh thể sa mạc hiếm gặp!',
    shopGoods: [
      {
        id: 'baloc_chili',
        title: 'Ớt Đỏ Khô Cao Nguyên (×2)',
        cost: 34,
        iconImg: '/assets/sprites/spice_chili.webp',
        description: 'Những trái ớt đỏ rực phơi nắng giòn thơm, giữ nhiệt cực tốt cho thuốc sưởi ấm.',
        harvestNote: 'Hàng đoàn buôn phương Nam — không mọc ở rừng lạnh quanh làng.',
        rewards: [{ herbId: 'crimson_chili', amount: 2 }],
      },
      {
        id: 'baloc_clove_nutmeg',
        title: 'Gói Đinh Hương & Nhục Đậu Khấu (×2)',
        cost: 38,
        iconImg: '/assets/sprites/spice_clove.webp',
        description: 'Hai thứ gia vị cổ điển của các đoàn buôn biển, dậy mùi thơm nồng quyến rũ.',
        harvestNote: 'Thu mua trực tiếp từ tàu hàng viễn dương ngoài cảng xa.',
        rewards: [
          { herbId: 'aromatic_clove', amount: 1 },
          { herbId: 'whole_nutmeg', amount: 1 },
        ],
      },
      {
        id: 'baloc_vanilla',
        title: 'Quả Vani Đen Ướp Hương (×2)',
        cost: 42,
        iconImg: '/assets/sprites/spice_vanilla.webp',
        description: 'Vani chín mọng phơi ủ kỹ trong hộp gỗ tuyết tùng, mùi ngọt thanh sang trọng.',
        harvestNote: 'Đặc sản rừng mưa nhiệt đới do đoàn thương nhân chở về.',
        rewards: [{ herbId: 'vanilla_pod', amount: 2 }],
      },
      {
        id: 'baloc_exotic_nuts',
        title: 'Hộp Hạt Bùi Viễn Xứ (Macadamia, Điều, Dẻ Cười)',
        cost: 46,
        iconImg: '/assets/sprites/seed_macadamia.webp',
        description: 'Tuyển chọn hạt béo giòn từ những ốc đảo nắng ấm, rất hợp nấu thuốc hồi thể lực.',
        harvestNote: 'Đặc sản chỉ bán trên xe hàng du hành của Bá Lộc.',
        rewards: [
          { herbId: 'macadamia_nut', amount: 1 },
          { herbId: 'cashew_nut', amount: 1 },
          { herbId: 'pistachio_nut', amount: 1 },
        ],
      },
      {
        id: 'baloc_desert_crystal',
        title: 'Đá Hoa Hồng Sa Mạc & Hổ Phách Khối',
        cost: 58,
        iconImg: '/assets/sprites/crys_desert_rose.webp',
        description: 'Khoáng thạch kết tinh từ cát nóng sa mạc và nhựa cây hóa thạch lâu năm.',
        harvestNote: 'Kỳ vật hiếm mà đoàn lữ hành trao đổi được qua đèo cát.',
        rewards: [
          { herbId: 'desert_rose', amount: 1 },
          { herbId: 'amber_cube', amount: 1 },
        ],
      },
    ],
    stories: [
      [
        { speaker: 'Bá Lộc', text: 'Chiếc áo choàng nâu này đã đi qua bảy vương quốc, còn cái bụng tròn của {ta} là minh chứng cho việc thử sạch đặc sản mọi vùng đất!' },
        { speaker: 'Bá Lộc', text: 'Dù đi tới cảng lớn hay kinh đô tráng lệ, {ta} vẫn mê nhất những mẻ thuốc gia vị ấm nồng của Làng Sương.' },
        { speaker: 'Bạn', text: 'Đoàn xe của chú chở nhiều hạt và gia vị lạ thật đấy, bảo quản đường dài chắc kỳ công lắm?' },
        { speaker: 'Bá Lộc', text: 'Bí quyết nằm ở mấy hũ gốm kín hơi và gói hút ẩm thảo mộc đó cháu! Hễ cần thứ gì từ phương xa, cứ chạy ra Quảng Trường tìm xe hàng của {ta}!' },
      ],
      [
        { speaker: 'Bá Lộc', text: 'Một lần qua đèo gió tuyết, xe hàng suýt lật xuống hố sâu. May sao có chú lùn Brorin đang khảo sát đá gần đó vác xà beng ra đỡ bánh xe giúp.' },
        { speaker: 'Bá Lộc', text: 'Sau bữa đó hai chú cháu kết nghĩa bạn đường luôn, tới giờ gặp ở Làng Sương vẫn chia nhau bình trà gừng nóng!' },
      ],
      [
        { speaker: 'Bá Lộc', text: 'Đừng coi thường mấy hạt điều hay hạt dẻ cười nhỏ xíu! Trong những chuyến đi xuyên sa mạc, nắm hạt rang và ngụm thuốc ấm giữ mạng cho cả đoàn đấy.' },
        { speaker: 'Bá Lộc', text: '{Ta} đang đặt lão Bá Tùng đóng thêm một ngăn tủ kéo hương liệu ngay trên thùng xe để hàng lúc nào cũng thơm nức.' },
      ],
      [
        { speaker: 'Bá Lộc', text: 'Khách quen ở kinh đô dặn {ta} lần sau quay lại phải mang theo mấy lọ Mật Quế Mật Ong từ Làng Sương. Cháu làm khéo tay thế này, {ta} tin sớm muộn tiệm cháu nổi tiếng khắp cõi!' },
        { speaker: 'Bá Lộc', text: 'Làm ăn là phải vui vẻ xởi lởi mới có lộc, đúng không cháu haha!' },
      ],
    ],
    orders: [
      {
        requestText: 'Chiều nay gió đèo thổi lạnh quá, {ta} thèm một lọ thuốc cay ấm giữ sức chạy xe hàng. Cháu có Trà Gia Vị Mùa Đông hay Thuốc Hạt Rang Hồi Sức không?',
        acceptedPotions: ['winter_spice_caravan', 'roasted_nut_caravan_stamina', 'crimson_chili_spice_tonic', 'cinnamon_honey_cordial'],
        rewardBonus: 17,
        thankYouText: 'Khà khà, uống vào ấm từ đầu tới gót chân luôn! Cháu đúng là tay pha chế vàng của Làng Sương!',
      },
    ],
  },
  brorin: {
    id: 'brorin',
    name: 'Brorin',
    role: 'Mạo Hiểm Giả Người Lùn',
    spriteKey: 'npc_dwarf_adventurer',
    emblemImg: '/assets/sprites/lantern.webp',
    emblemName: 'Đèn Lồng Khảo Khoáng Cổ',
    portraitImg: '/assets/sprites/npc_dwarf_adventurer.webp',
    favoritePotions: ['deep_cave_mineral_brew', 'hearthfire_tonic', 'spiced_ginger_elixir', 'iron_coal_blacksmith_draught'],
    greeting: 'Hừm! Chiếc đèn lồng cổ trên tay {ta} không nói dối đâu — trong tiệm nhỏ này cất đầy khoáng thạch xịn đúng không, nhà giả kim?',
    homePos: { x: 18.0, z: -3.0 },
    homeScene: 'guild',
    stories: [
      [
        { speaker: 'Brorin', text: '{Ta} xuất thân từ gia tộc thợ mỏ Thiết Căn ở dãy núi cực Bắc, nhưng chán cảnh suốt ngày cãi cọ chia vàng trong cung điện đá nên vác ba lô đi lang thang.' },
        { speaker: 'Brorin', text: 'Từ khi ghé Hội Mạo Hiểm Giả Làng Sương, {ta} mê tít hệ thống Hang Quặng Cổ và Hang Tinh Thể ở đây — mạch đá còn nguyên sơ lắm!' },
        { speaker: 'Bạn', text: 'Chiếc ba lô sau lưng chú nặng thế mà chú đi xuyên hang núi suốt ngày không mệt ạ?' },
        { speaker: 'Brorin', text: 'Haha! Xương cốt Người Lùn đúc bằng đá hoa cương mà! Chỉ cần tối về có ngụm thuốc gừng nóng với ánh lửa lò sưởi là sáng mai lại khỏe như vâm!' },
      ],
      [
        { speaker: 'Brorin', text: 'Ông thợ rèn Gorm ngoài làng nhìn vậy mà hiểu cực sâu về thép nguội. Hai ông cháu {ta} hay ngồi bàn chuyện luyện quặng tới khuya mới chịu về.' },
        { speaker: 'Brorin', text: 'Còn anh chàng Bram thì leo dây giỏi thật, nhưng đọc vân đá cổ để tránh sập hầm thì vẫn phải hỏi kinh nghiệm của {ta}!' },
      ],
      [
        { speaker: 'Brorin', text: 'Trong túi áo khoác dày này {ta} luôn giữ vài viên đá mài, bản đồ vẽ bằng phấn trắng và một mảnh hóa thạch ốc ammonite làm bùa may mắn.' },
        { speaker: 'Brorin', text: 'Ở dưới lòng đất tối đen, chỉ cần ngọn đèn lồng trên tay còn cháy đều và đồng đội không bỏ nhau, đường nào rồi cũng thông ra ánh sáng.' },
      ],
      [
        { speaker: 'Brorin', text: 'Lúc nào {ban} treo ủy thác vào Hang Quặng hoặc Đỉnh Tuyết mà thiếu người dò đường, cứ gọi tên {ta} ở sảnh Hội!' },
        { speaker: 'Brorin', text: 'Người Lùn có thể chân ngắn hơn người ta một chút, nhưng bước chân trên vách đá trơn chưa bao giờ trượt một phân nào đâu!' },
      ],
    ],
    orders: [
      {
        requestText: 'Sáng giờ chui sâu trong mạch quặng ẩm lạnh quá. Cháu có Dược Hang Sâu Khoáng Thạch hay Thuốc Lửa Ấm không, bán cho {ta} một lọ ấm bụng nào!',
        acceptedPotions: ['deep_cave_mineral_brew', 'hearthfire_tonic', 'spiced_ginger_elixir', 'iron_coal_blacksmith_draught'],
        rewardBonus: 17,
        thankYouText: 'Khà! Ngon và ấm hơn cả rượu lúa mạch quê nhà nữa! Đa tạ cháu nhé!',
      },
    ],
  },
};

type AddressWord = string | [string, string];

/** How each NPC addresses the player and is addressed back.
 *  ta = NPC tự xưng, ban = NPC gọi người chơi,
 *  xung = người chơi tự xưng, goi = người chơi gọi NPC.
 *  A pair is [người chơi nữ, người chơi nam]. */
export const NPC_ADDRESS: Record<NpcId, { ta: AddressWord; ban: AddressWord; xung: AddressWord; goi: AddressWord }> = {
  rowan: { ta: 'anh', ban: 'em', xung: 'em', goi: 'anh' },
  gorm: { ta: 'bác', ban: 'cháu', xung: 'cháu', goi: 'bác' },
  ti_na: { ta: 'em', ban: ['chị', 'anh'], xung: ['chị', 'anh'], goi: 'em' },
  linnea: { ta: 'em', ban: ['chị', 'anh'], xung: ['chị', 'anh'], goi: 'em' },
  ba_may: { ta: 'bà', ban: 'cháu', xung: 'cháu', goi: 'bà' },
  lyra: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  bram: { ta: 'anh', ban: 'em', xung: 'em', goi: 'anh' },
  aria: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  kael: { ta: 'anh', ban: 'em', xung: 'em', goi: 'anh' },
  moc_lan: { ta: 'em', ban: ['chị', 'anh'], xung: ['chị', 'anh'], goi: 'em' },
  luc_dien: { ta: 'bác', ban: 'cháu', xung: 'cháu', goi: 'bác' },
  lao_thao: { ta: 'lão', ban: 'cháu', xung: 'cháu', goi: 'ông' },
  lancel: { ta: 'em', ban: ['chị', 'anh'], xung: ['chị', 'anh'], goi: 'em' },
  garen: { ta: 'chú', ban: 'cháu', xung: 'cháu', goi: 'chú' },
  linh_lan: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  ba_tung: { ta: 'bác', ban: 'cháu', xung: 'cháu', goi: 'bác' },
  da_huong: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  huu_dien: { ta: 'bác', ban: 'cháu', xung: 'cháu', goi: 'bác' },
  phong_vu: { ta: 'anh', ban: 'em', xung: 'em', goi: 'anh' },
  tuyet_lan: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  thao_chi: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  nguyet_linh: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  thiet_hung: { ta: 'chú', ban: 'cháu', xung: 'cháu', goi: 'chú' },
  to_tam: { ta: 'chị', ban: 'em', xung: 'em', goi: 'chị' },
  minh_khoi: { ta: 'anh', ban: 'em', xung: 'em', goi: 'anh' },
  ayinviel: { ta: 'tôi', ban: 'bạn', xung: 'mình', goi: 'cậu' },
  illiasviel: { ta: 'ta', ban: 'bạn', xung: 'tôi', goi: 'cô' },
  ba_loc: { ta: 'bác', ban: 'cháu', xung: 'cháu', goi: 'bác' },
  brorin: { ta: 'ta', ban: 'cháu', xung: 'cháu', goi: 'chú' },
};

const DEFAULT_ADDRESS = { ta: 'tôi', ban: 'bạn', xung: 'mình', goi: 'bạn' } as const;

/** An NPC's name as notices should show it: with the word the player calls them
 *  when they are older than the player ("Bà Mây", "Bác Gorm"), plain otherwise ("Leif").
 *  Pass capital=false mid-sentence ("gặp bà Mây"). */
export function npcTitle(id: NpcId, capital = true): string {
  const npc = NPCS[id];
  if (!npc) return String(id);
  const a = NPC_ADDRESS[id];
  const goi = a?.goi;
  if (!a || typeof goi !== 'string' || goi === 'em' || a.ban === 'bạn') return npc.name;
  return `${capital ? goi.charAt(0).toUpperCase() + goi.slice(1) : goi} ${npc.name}`;
}

/** Fills address tokens in a line of dialogue:
 *  {nữ|nam} picks by the player's gender, and {ta} {ban} {xung} {goi}
 *  (capitalised form gives a capitalised word) use NPC_ADDRESS for that NPC.
 *  {ạ} adds a polite "ạ" when the NPC is older than the player. */
export function formatNpcDialogue(text: string, gender: PlayerGender, npcId?: NpcId): string {
  if (!text) return text;
  const pick = (w: AddressWord) => (Array.isArray(w) ? (gender === 'female' ? w[0] : w[1]) : w);
  const table = npcId ? NPC_ADDRESS[npcId] : undefined;
  return text
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_m, f: string, m: string) => (gender === 'female' ? f : m))
    .replace(/\{(ta|Ta|ban|Ban|xung|Xung|goi|Goi)\}/g, (_m, key: string) => {
      const k = key.toLowerCase() as keyof typeof DEFAULT_ADDRESS;
      const word = table ? pick(table[k]) : DEFAULT_ADDRESS[k];
      return key[0] === key[0].toUpperCase() ? word.charAt(0).toUpperCase() + word.slice(1) : word;
    })
    // {ạ}: a polite "ạ" when the player speaks to someone older.
    .replace(/\{ạ\}/g, () => {
      if (!table) return '';
      const goi = pick(table.goi);
      return goi === 'em' || goi === 'bạn' ? '' : ' ạ';
    });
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
  POTIONS.hunter_feather_wind,
  POTIONS.wool_hearth_salve,
  POTIONS.spiced_ginger_elixir,
  POTIONS.lunar_sulfur_tincture,
  POTIONS.sakura_mist_tonic,
  POTIONS.saffron_royal_elixir,
  POTIONS.starvine_healing_draught,
  POTIONS.osmanthus_lilac_tea,
  POTIONS.butterfly_pea_elixir,
  POTIONS.ice_orchid_champaca_serum,
  POTIONS.peony_camellia_blush,
  POTIONS.hibiscus_safflower_rubies,
  POTIONS.magnolia_ivory_calm,
  POTIONS.forget_me_not_wisteria_mist,
  POTIONS.dandelion_primrose_breeze,
  POTIONS.carnation_blueberry_cordial,
  POTIONS.coffee_hazelnut_focus,
  POTIONS.pistachio_sesame_vigor,
  POTIONS.walnut_gourd_vital_broth,
  POTIONS.conch_coral_tide_tonic,
  POTIONS.ammonite_quartz_clarity,
  POTIONS.iron_coal_blacksmith_draught,
  POTIONS.silk_cocoon_egg_remedy,
  POTIONS.spider_lily_black_peony_veil,
  POTIONS.flame_tiger_lily_surge,
  POTIONS.thorny_glow_vine_ward,
  POTIONS.spring_meadow_bouquet_elixir,
  POTIONS.roasted_nut_caravan_stamina,
  POTIONS.abyssal_reef_pearl_potion,
  POTIONS.volcanic_forge_sovereign_oil,
  POTIONS.twilight_wisteria_orchid_dew,
  POTIONS.ancient_grove_seven_roots,
  POTIONS.crimson_blossom_eight_nectar,
  POTIONS.crystal_fossil_nine_oracle,
  POTIONS.twelve_blossom_forest_crown,
  POTIONS.sixteen_grand_harvest_cosmos,
  POTIONS.volcanic_crystal_forge,
  POTIONS.celestial_selenite_balm,
  POTIONS.seafoam_lotus_mist,
  POTIONS.crimson_chili_spice_tonic,
  POTIONS.forest_nut_energy_elixir,
  POTIONS.moon_lily_cosmic_tea,
  POTIONS.tiger_orchid_amber_draught,
  POTIONS.jacaranda_cornflower_calm,
  POTIONS.golden_chrysanthemum_dew,
  POTIONS.blackberry_rosehip_cordial,
  POTIONS.stalactite_ice_petal_serum,
  POTIONS.twelve_gems_arcane_crown,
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
    14 + count * 11 + uniqueCount * 5 + catCounts.arcane * 9 + catCounts.curio * 4,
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

/** One wooden bed with two angles: front view and angled view. The angle button switches between them. */
export const BED_DECOR_IDS = ['wood_bed_front', 'wood_bed_angled'] as const;
export const isBedDecorId = (decorId: string): boolean =>
  (BED_DECOR_IDS as readonly string[]).includes(decorId);

export const STARTER_DECOR_IDS = ['witch_hat', 'cloak'] as const;
export function getDecorVendorNpcId(def: ShopDecorDef): NpcId | null {
  if (def.collectibleOnly || def.relicOnly || def.starterOwned) return null;
  return def.vendorNpcId ?? 'ba_tung';
}

export const SHOP_DECOR_CATALOG: ShopDecorDef[] = [
  { id: 'arched_door', name: 'Cửa Gỗ Vòm Dây Leo', img: '/assets/sprites/decor_arched_door.webp', category: 'furniture', defaultSizePx: 210, price: 85 },
  { id: 'wood_window', name: 'Cửa Sổ Gỗ Dây Leo', img: '/assets/sprites/decor_wood_window.webp', category: 'furniture', defaultSizePx: 145, price: 60 },
  { id: 'wall_clock', name: 'Đồng Hồ Quả Lắc Gỗ', img: '/assets/sprites/decor_wall_clock.webp', category: 'furniture', defaultSizePx: 108, price: 48 },
  { id: 'glass_cabinet', name: 'Tủ Kính Trưng Bày Cổ', img: '/assets/sprites/decor_glass_cabinet.webp', category: 'furniture', defaultSizePx: 178, price: 95, altImg: '/assets/sprites/decor_glass_cabinet_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'linen_chest', name: 'Tủ Gỗ Khăn Trải Thêu', img: '/assets/sprites/decor_linen_chest.webp', category: 'furniture', defaultSizePx: 132, price: 62, altImg: '/assets/sprites/decor_linen_chest_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'wood_bed_front', name: 'Giường Gỗ Chính Diện', img: '/assets/sprites/decor_wood_bed_front.webp', category: 'furniture', defaultSizePx: 215, price: 85 },
  { id: 'wood_bed_angled', name: 'Giường Gỗ Góc Nghiêng', img: '/assets/sprites/decor_wood_bed_angled.webp', category: 'furniture', defaultSizePx: 230, price: 88 },
  { id: 'wood_bench', name: 'Ghế Băng Gỗ Đắp Chăn', img: '/assets/sprites/decor_wood_bench.webp', category: 'furniture', defaultSizePx: 136, price: 58, altImg: '/assets/sprites/decor_wood_bench_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'coat_rack', name: 'Giá Treo Áo Choàng Gỗ', img: '/assets/sprites/decor_coat_rack.webp', category: 'furniture', defaultSizePx: 152, price: 46 },
  { id: 'iron_stove', name: 'Lò Sưởi Gang Đỏ Lửa', img: '/assets/sprites/decor_iron_stove.webp', category: 'furniture', defaultSizePx: 144, price: 90 },
  { id: 'wood_cart', name: 'Xe Đẩy Gỗ Chở Hàng', img: '/assets/sprites/decor_wood_cart.webp', category: 'furniture', defaultSizePx: 126, price: 64 },
  { id: 'leather_trunks', name: 'Chồng Vali Da Du Hành', img: '/assets/sprites/decor_leather_trunks.webp', category: 'furniture', defaultSizePx: 112, price: 52, altImg: '/assets/sprites/decor_leather_trunks_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'wicker_basket', name: 'Giỏ Mây Nắp Đậy Khóa Da', img: '/assets/sprites/decor_wicker_basket.webp', category: 'furniture', defaultSizePx: 94, price: 32 },
  { id: 'candle_chandelier', name: 'Đèn Chùm Nến Dây Leo', img: '/assets/sprites/decor_candle_chandelier.webp', category: 'decor', defaultSizePx: 128, price: 72 },
  { id: 'ornate_mirror', name: 'Gương Bầu Dục Khung Cổ', img: '/assets/sprites/decor_ornate_mirror.webp', category: 'decor', defaultSizePx: 110, price: 54 },
  { id: 'key_rack', name: 'Giá Treo Chìa Khóa & Túi Thơm', img: '/assets/sprites/decor_key_rack.webp', category: 'decor', defaultSizePx: 92, price: 28 },
  { id: 'hanging_plant', name: 'Chậu Cây Treo Dây Đan', img: '/assets/sprites/decor_hanging_plant.webp', category: 'decor', defaultSizePx: 102, price: 34 },
  { id: 'notice_board', name: 'Bảng Ghim Ghi Chú Gỗ', img: '/assets/sprites/decor_notice_board.webp', category: 'decor', defaultSizePx: 104, price: 38 },
  { id: 'fern_cloche', name: 'Lồng Kính Dương Xỉ Cổ', img: '/assets/sprites/decor_fern_cloche.webp', category: 'decor', defaultSizePx: 88, price: 42 },
  { id: 'drying_tray', name: 'Khay Lưới Phơi Thảo Mộc', img: '/assets/sprites/decor_drying_tray.webp', category: 'tool', defaultSizePx: 98, price: 36 },
  { id: 'staff_crock', name: 'Bình Gốm Cắm Gậy Gỗ', img: '/assets/sprites/decor_staff_crock.webp', category: 'decor', defaultSizePx: 98, price: 34 },
  { id: 'wall_tapestry', name: 'Thảm Treo Tường Dệt', img: '/assets/sprites/decor_wall_tapestry.webp', category: 'decor', defaultSizePx: 112, price: 44 },
  { id: 'leaf_frame', name: 'Tranh Lá Ép Khung Gỗ', img: '/assets/sprites/decor_leaf_frame.webp', category: 'decor', defaultSizePx: 88, price: 30 },
  { id: 'potted_herb', name: 'Chậu Cây Thảo Mộc', img: '/assets/sprites/decor_potted_herb.webp', category: 'decor', defaultSizePx: 86, price: 26 },
  { id: 'wall_sconce', name: 'Giá Nến Gắn Tường', img: '/assets/sprites/decor_wall_sconce.webp', category: 'decor', defaultSizePx: 68, price: 22 },
  { id: 'hanging_herbs', name: 'Bó Lá Thơm Treo Khô', img: '/assets/sprites/decor_hanging_herbs.webp', category: 'decor', defaultSizePx: 86, price: 24 },
  { id: 'hanging_heather', name: 'Bó Thạch Nam Tím', img: '/assets/sprites/decor_hanging_heather.webp', category: 'decor', defaultSizePx: 86, price: 26, altImg: '/assets/sprites/decor_hanging_heather_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_myrtle', name: 'Bó Lá Sim Xanh', img: '/assets/sprites/decor_hanging_myrtle.webp', category: 'decor', defaultSizePx: 86, price: 22, altImg: '/assets/sprites/decor_hanging_myrtle_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_wormwood', name: 'Bó Ngải Cứu Gắn Thẻ', img: '/assets/sprites/decor_hanging_wormwood.webp', category: 'decor', defaultSizePx: 86, price: 22, altImg: '/assets/sprites/decor_hanging_wormwood_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_jasmine', name: 'Bó Hoa Nhài Trắng', img: '/assets/sprites/decor_hanging_jasmine.webp', category: 'decor', defaultSizePx: 86, price: 28, altImg: '/assets/sprites/decor_hanging_jasmine_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_spice_sage', name: 'Bó Xô Thơm Quế Hồi', img: '/assets/sprites/decor_hanging_spice_sage.webp', category: 'decor', defaultSizePx: 86, price: 30, altImg: '/assets/sprites/decor_hanging_spice_sage_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_cornflower', name: 'Bó Hoa Thanh Cúc', img: '/assets/sprites/decor_hanging_cornflower.webp', category: 'decor', defaultSizePx: 86, price: 26, altImg: '/assets/sprites/decor_hanging_cornflower_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_bay_laurel', name: 'Bó Nguyệt Quế Khô', img: '/assets/sprites/decor_hanging_bay_laurel.webp', category: 'decor', defaultSizePx: 86, price: 24, altImg: '/assets/sprites/decor_hanging_bay_laurel_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_calendula', name: 'Bó Cúc Kim Tiền', img: '/assets/sprites/decor_hanging_calendula.webp', category: 'decor', defaultSizePx: 86, price: 26, altImg: '/assets/sprites/decor_hanging_calendula_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_thyme', name: 'Bó Cỏ Xạ Hương', img: '/assets/sprites/decor_hanging_thyme.webp', category: 'decor', defaultSizePx: 86, price: 22, altImg: '/assets/sprites/decor_hanging_thyme_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_eucalyptus', name: 'Bó Lá Bạch Đàn', img: '/assets/sprites/decor_hanging_eucalyptus.webp', category: 'decor', defaultSizePx: 86, price: 24, altImg: '/assets/sprites/decor_hanging_eucalyptus_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_dried_roses', name: 'Bó Hồng Khô', img: '/assets/sprites/decor_hanging_dried_roses.webp', category: 'decor', defaultSizePx: 86, price: 32, altImg: '/assets/sprites/decor_hanging_dried_roses_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_mint', name: 'Bó Bạc Hà Tươi', img: '/assets/sprites/decor_hanging_mint.webp', category: 'decor', defaultSizePx: 86, price: 20, altImg: '/assets/sprites/decor_hanging_mint_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_sage', name: 'Bó Lá Xô Thơm', img: '/assets/sprites/decor_hanging_sage.webp', category: 'decor', defaultSizePx: 86, price: 22, altImg: '/assets/sprites/decor_hanging_sage_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_rosemary', name: 'Bó Hương Thảo', img: '/assets/sprites/decor_hanging_rosemary.webp', category: 'decor', defaultSizePx: 86, price: 22, altImg: '/assets/sprites/decor_hanging_rosemary_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_chamomile', name: 'Bó Hoa Cúc La Mã', img: '/assets/sprites/decor_hanging_chamomile.webp', category: 'decor', defaultSizePx: 86, price: 26, altImg: '/assets/sprites/decor_hanging_chamomile_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'hanging_lavender', name: 'Bó Oải Hương', img: '/assets/sprites/decor_hanging_lavender.webp', category: 'decor', defaultSizePx: 86, price: 28, altImg: '/assets/sprites/decor_hanging_lavender_nohook.webp', altLabels: ['Bỏ móc treo', 'Gắn móc treo'] },
  { id: 'herb_line_plain', name: 'Dây Thừng Căng Hai Cọc', img: '/assets/sprites/decor_herb_line_plain.webp', category: 'decor', defaultSizePx: 260, price: 22 },
  { id: 'herb_line_plain_double', name: 'Đôi Dây Thừng Căng Cọc', img: '/assets/sprites/decor_herb_line_plain_double.webp', category: 'decor', defaultSizePx: 260, price: 40 },
  { id: 'herb_line_clip_tie', name: 'Dây Kẹp Gỗ Buộc Tua', img: '/assets/sprites/decor_herb_line_clip_tie.webp', category: 'decor', defaultSizePx: 300, price: 30 },
  { id: 'herb_line_clip_loop', name: 'Dây Kẹp Gỗ Móc Vòng', img: '/assets/sprites/decor_herb_line_clip_loop.webp', category: 'decor', defaultSizePx: 300, price: 34 },
  { id: 'herb_line_clip_loop_double', name: 'Đôi Dây Kẹp Gỗ Móc Vòng', img: '/assets/sprites/decor_herb_line_clip_loop_double.webp', category: 'decor', defaultSizePx: 300, price: 62 },
  { id: 'herb_line_vertical', name: 'Dây Treo Dọc Ba Nút Vòng', img: '/assets/sprites/decor_herb_line_vertical.webp', category: 'decor', defaultSizePx: 200, price: 26 },
  { id: 'terracotta_jar', name: 'Bình Đất Nung Hai Quai', img: '/assets/sprites/decor_terracotta_jar.webp', category: 'decor', defaultSizePx: 96, price: 32 },
  { id: 'ceramic_bowls', name: 'Chồng Bát Gốm Mộc', img: '/assets/sprites/decor_ceramic_bowls.webp', category: 'tool', defaultSizePx: 70, price: 20 },
  { id: 'burlap_sack', name: 'Bao Tải Thảo Mộc', img: '/assets/sprites/decor_burlap_sack.webp', category: 'tool', defaultSizePx: 92, price: 24 },
  { id: 'wood_bucket', name: 'Xô Gỗ Đai Sắt', img: '/assets/sprites/decor_wood_bucket.webp', category: 'tool', defaultSizePx: 78, price: 22 },
  { id: 'brass_watering_can', name: 'Bình Tưới Cây Đồng', img: '/assets/sprites/decor_brass_watering_can.webp', category: 'tool', defaultSizePx: 80, price: 32 },
  { id: 'straw_broom', name: 'Chổi Rơm Trăng Khuyết', img: '/assets/sprites/decor_straw_broom.webp', category: 'tool', defaultSizePx: 96, price: 26 },
  { id: 'iron_kettle', name: 'Ấm Sắt Đun Thảo Dược', img: '/assets/sprites/decor_iron_kettle.webp', category: 'tool', defaultSizePx: 74, price: 34 },
  { id: 'tall_bookcase', name: 'Tủ Sách Gỗ Cao', img: '/assets/sprites/decor_tall_bookcase.webp', category: 'furniture', defaultSizePx: 176, price: 88, altImg: '/assets/sprites/decor_tall_bookcase_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'wood_cabinet', name: 'Tủ Gỗ Hai Cánh', img: '/assets/sprites/decor_wood_cabinet.webp', category: 'furniture', defaultSizePx: 162, price: 78, altImg: '/assets/sprites/decor_wood_cabinet_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'wood_table', name: 'Bàn Gỗ Bốn Chân', img: '/assets/sprites/decor_wood_table.webp', category: 'furniture', defaultSizePx: 130, price: 54 },
  { id: 'herb_drawer_chest', name: 'Tủ Ngăn Kéo Thảo Mộc', img: '/assets/sprites/decor_herb_drawer_chest.webp', category: 'furniture', defaultSizePx: 104, price: 56, altImg: '/assets/sprites/decor_herb_drawer_chest_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'wall_plank', name: 'Thanh Kệ Gỗ Dây Leo', img: '/assets/sprites/decor_wall_plank.webp', category: 'furniture', defaultSizePx: 118, price: 32 },
  { id: 'wood_chair', name: 'Ghế Tựa Gỗ Ấm', img: '/assets/sprites/decor_wood_chair.webp', category: 'furniture', defaultSizePx: 104, price: 36, altImg: '/assets/sprites/decor_wood_chair_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'wood_stool', name: 'Ghế Đẩu Gỗ Dây Leo', img: '/assets/sprites/decor_wood_stool.webp', category: 'furniture', defaultSizePx: 76, price: 24 },
  { id: 'step_stool', name: 'Ghế Bậc Gỗ Nhỏ', img: '/assets/sprites/decor_step_stool.webp', category: 'furniture', defaultSizePx: 78, price: 26, altImg: '/assets/sprites/decor_step_stool_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'oak_barrel', name: 'Thùng Gỗ Sồi Ủ Rượu', img: '/assets/sprites/decor_oak_barrel.webp', category: 'furniture', defaultSizePx: 94, price: 40 },
  { id: 'wood_crate', name: 'Thùng Gỗ Đựng Hàng', img: '/assets/sprites/decor_wood_crate.webp', category: 'furniture', defaultSizePx: 88, price: 28 },
  { id: 'iron_lantern', name: 'Đèn Lồng Sắt Treo', img: '/assets/sprites/decor_iron_lantern.webp', category: 'decor', defaultSizePx: 70, price: 28 },
  { id: 'hanging_sign', name: 'Biển Hiệu Gỗ Cổ Ngữ', img: '/assets/sprites/decor_hanging_sign.webp', category: 'decor', defaultSizePx: 88, price: 32 },
  { id: 'peg_rack', name: 'Giá Móc Gỗ Dây Thừng', img: '/assets/sprites/decor_peg_rack.webp', category: 'decor', defaultSizePx: 90, price: 24 },
  { id: 'hemp_rope', name: 'Cuộn Dây Thừng Gai', img: '/assets/sprites/decor_hemp_rope.webp', category: 'gear', defaultSizePx: 64, price: 16 },
  { id: 'herb_bundle', name: 'Bó Thảo Mộc Phơi Khô', img: '/assets/sprites/herb_bundle.webp', category: 'decor', defaultSizePx: 68, price: 18 },
  { id: 'lantern', name: 'Đèn Lồng Ấm Áp', img: '/assets/sprites/lantern.webp', category: 'decor', defaultSizePx: 66, price: 26 },
  { id: 'candle', name: 'Chân Nến Đồng', img: '/assets/sprites/candle.webp', category: 'decor', defaultSizePx: 56, price: 18 },
  { id: 'grimoire', name: 'Sách Phép Trăng Khuyết', img: '/assets/sprites/grimoire.webp', category: 'tool', defaultSizePx: 58, price: 34, isMagical: true },
  { id: 'mortar', name: 'Cối Đá Giã Thảo Mộc', img: '/assets/sprites/mortar.webp', category: 'tool', defaultSizePx: 58, price: 26 },
  { id: 'scale', name: 'Cân Tiểu Ly Đồng', img: '/assets/sprites/scale.webp', category: 'tool', defaultSizePx: 64, price: 36 },
  { id: 'hourglass', name: 'Đồng Hồ Cát Giả Kim', img: '/assets/sprites/hourglass.webp', category: 'tool', defaultSizePx: 56, price: 32 },
  { id: 'amethyst', name: 'Cụm Thạch Anh Tím', img: '/assets/sprites/amethyst.webp', category: 'decor', defaultSizePx: 58, price: 38, isMagical: true },
  { id: 'seed_jar', name: 'Lọ Hạt Giống Phát Sáng', img: '/assets/sprites/seed_jar.webp', category: 'decor', defaultSizePx: 54, price: 24, isMagical: true },
  { id: 'clay_jug', name: 'Bình Gốm Nước Suối', img: '/assets/sprites/clay_jug.webp', category: 'tool', defaultSizePx: 60, price: 20 },
  { id: 'herb_bowl', name: 'Bát Gỗ Quả Mọng', img: '/assets/sprites/herb_bowl.webp', category: 'decor', defaultSizePx: 58, price: 22 },
  { id: 'basket', name: 'Giỏ Mây Phép Thuật', img: '/assets/sprites/basket.webp', category: 'gear', defaultSizePx: 68, price: 24, vendorNpcId: 'lyra' },
  { id: 'pouch', name: 'Túi Vải Thảo Dược', img: '/assets/sprites/pouch.webp', category: 'gear', defaultSizePx: 54, price: 18, vendorNpcId: 'lao_thao' },
  { id: 'broom', name: 'Chổi Cỏ Phù Thủy', img: '/assets/sprites/broom.webp', category: 'tool', defaultSizePx: 82, price: 28 },
  { id: 'mirror', name: 'Gương Bạc Cổ Điển', img: '/assets/sprites/mirror.webp', category: 'decor', defaultSizePx: 56, price: 32, isMagical: true },
  { id: 'scroll', name: 'Cuộn Giấy Công Thức', img: '/assets/sprites/scroll.webp', category: 'tool', defaultSizePx: 56, price: 20 },
  { id: 'witch_hat', name: 'Mũ Phù Thủy Bạc', img: '/assets/sprites/witch_hat.webp', category: 'gear', defaultSizePx: 68, price: 0, starterOwned: true },
  { id: 'satchel', name: 'Túi Da Đeo Hông', img: '/assets/sprites/satchel.webp', category: 'gear', defaultSizePx: 62, price: 30, vendorNpcId: 'lao_thao' },
  { id: 'boots', name: 'Ủng Da Đi Rừng', img: '/assets/sprites/boots.webp', category: 'gear', defaultSizePx: 62, price: 28, vendorNpcId: 'lao_thao' },
  { id: 'cloak', name: 'Áo Choàng Sao Gấp Gọn', img: '/assets/sprites/cloak.webp', category: 'gear', defaultSizePx: 64, price: 0, starterOwned: true },
  { id: 'gloves', name: 'Găng Tay Hái Thảo Mộc', img: '/assets/sprites/gloves.webp', category: 'gear', defaultSizePx: 54, price: 22, vendorNpcId: 'lao_thao' },
  { id: 'bracers', name: 'Bọc Cổ Tay Da Nâu', img: '/assets/sprites/bracers.webp', category: 'gear', defaultSizePx: 54, price: 24, vendorNpcId: 'lao_thao' },
  { id: 'wood_bowl_scoops', name: 'Bát Gỗ & Muỗng Xúc Thảo Dược', img: '/assets/sprites/decor_wood_bowl_scoops.webp', category: 'tool', defaultSizePx: 76, price: 26 },
  { id: 'brass_grinder', name: 'Cối Xay Đồng Cổ Điển', img: '/assets/sprites/decor_brass_grinder.webp', category: 'tool', defaultSizePx: 70, price: 42 },
  { id: 'ceramic_pot', name: 'Nồi Gốm Hầm Dược Liệu', img: '/assets/sprites/decor_ceramic_pot.webp', category: 'tool', defaultSizePx: 78, price: 36 },
  { id: 'dried_corn_garland', name: 'Dây Treo Bắp & Thảo Mộc Khô', img: '/assets/sprites/decor_dried_corn_garland.webp', category: 'decor', defaultSizePx: 98, price: 28 },
  { id: 'copper_samovar', name: 'Bình Samovar Đồng Đun Nước', img: '/assets/sprites/decor_copper_samovar.webp', category: 'tool', defaultSizePx: 96, price: 66 },
  { id: 'tiered_stand', name: 'Khay Gỗ Hai Tầng Trưng Bày', img: '/assets/sprites/decor_tiered_stand.webp', category: 'decor', defaultSizePx: 96, price: 48 },
  { id: 'cleaver_rack', name: 'Giá Treo Dao Thái Thảo Dược', img: '/assets/sprites/decor_cleaver_rack.webp', category: 'tool', defaultSizePx: 84, price: 38 },
  { id: 'brass_compass', name: 'La Bàn Đồng Cổ', img: '/assets/sprites/decor_brass_compass.webp', category: 'gear', defaultSizePx: 66, price: 44 },
  { id: 'bookends_row', name: 'Kệ Sách Chặn Gỗ Cổ Thư', img: '/assets/sprites/decor_bookends_row.webp', category: 'decor', defaultSizePx: 88, price: 40 },
  { id: 'vial_stamp_tray', name: 'Khay Lọ & Con Dấu Niêm Phong', img: '/assets/sprites/decor_vial_stamp_tray.webp', category: 'tool', defaultSizePx: 80, price: 42 },
  { id: 'star_chart_scroll', name: 'Cuộn Bản Đồ Tinh Tú Treo Tường', img: '/assets/sprites/decor_star_chart_scroll.webp', category: 'decor', defaultSizePx: 98, price: 54 },
  { id: 'moon_chalice', name: 'Chén Bạc Trăng Khuyết', img: '/assets/sprites/decor_moon_chalice.webp', category: 'decor', defaultSizePx: 70, price: 50, isMagical: true },
  { id: 'moon_windchime', name: 'Chuông Gió Trăng Sao Thảo Mộc', img: '/assets/sprites/decor_moon_windchime.webp', category: 'decor', defaultSizePx: 96, price: 46 },
  { id: 'book_lectern', name: 'Giá Đỡ Sổ Tay Bào Chế', img: '/assets/sprites/decor_book_lectern.webp', category: 'decor', defaultSizePx: 88, price: 44 },
  { id: 'crystal_pendulum', name: 'Con Lắc Pha Lê Cảm Xạ', img: '/assets/sprites/decor_crystal_pendulum.webp', category: 'tool', defaultSizePx: 82, price: 58, isMagical: true },
  { id: 'double_rack', name: 'Kệ Gỗ Hai Tầng Treo Tường', img: '/assets/sprites/decor_double_rack.webp', category: 'furniture', defaultSizePx: 112, price: 46, altImg: '/assets/sprites/decor_double_rack_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  { id: 'butter_churn', name: 'Thùng Gỗ Khuấy Bơ & Thảo Mộc', img: '/assets/sprites/decor_butter_churn.webp', category: 'tool', defaultSizePx: 86, price: 38 },
  { id: 'book_red_moon', name: 'Sách Phép Bìa Đỏ', img: '/assets/sprites/decor_book_red_moon.webp', category: 'decor', defaultSizePx: 64, price: 22, isMagical: true },
  { id: 'book_green_leaf', name: 'Sách Thảo Mộc Bìa Xanh', img: '/assets/sprites/decor_book_green_leaf.webp', category: 'decor', defaultSizePx: 64, price: 22 },
  { id: 'book_rune_pair', name: 'Cặp Sách Cổ Ngữ', img: '/assets/sprites/decor_book_rune_pair.webp', category: 'decor', defaultSizePx: 68, price: 30, isMagical: true },
  { id: 'book_stack_flat', name: 'Chồng Sách Cổ Nằm', img: '/assets/sprites/decor_book_stack_flat.webp', category: 'decor', defaultSizePx: 68, price: 26 },
  { id: 'ivy_wreath', name: 'Vòng Dây Leo Quả Đỏ', img: '/assets/sprites/decor_ivy_wreath.webp', category: 'decor', defaultSizePx: 84, price: 34 },
  { id: 'parchment_notes', name: 'Xấp Giấy Công Thức', img: '/assets/sprites/decor_parchment_notes.webp', category: 'tool', defaultSizePx: 68, price: 20 },
  { id: 'wood_mortar', name: 'Cối Gỗ Giã Thảo Dược', img: '/assets/sprites/decor_wood_mortar.webp', category: 'tool', defaultSizePx: 60, price: 28 },
  { id: 'honey_jar', name: 'Hũ Mật Ong Rừng', img: '/assets/sprites/decor_honey_jar.webp', category: 'decor', defaultSizePx: 62, price: 26 },
  { id: 'vintage_scale', name: 'Cân Tiểu Ly Cổ Điển', img: '/assets/sprites/decor_vintage_scale.webp', category: 'tool', defaultSizePx: 68, price: 38 },
  { id: 'ribbon_scroll', name: 'Cuộn Giấy Buộc Nơ', img: '/assets/sprites/decor_ribbon_scroll.webp', category: 'tool', defaultSizePx: 62, price: 22 },
  { id: 'brass_censer', name: 'Lư Xông Thảo Dược Đồng', img: '/assets/sprites/decor_brass_censer.webp', category: 'tool', defaultSizePx: 68, price: 44, isMagical: true },
  { id: 'mushroom_terrarium', name: 'Lồng Kính Nấm Rừng', img: '/assets/sprites/decor_mushroom_terrarium.webp', category: 'decor', defaultSizePx: 76, price: 46 },
  { id: 'wood_hourglass', name: 'Đồng Hồ Cát Gỗ Cổ', img: '/assets/sprites/decor_wood_hourglass.webp', category: 'tool', defaultSizePx: 64, price: 34 },
  { id: 'round_wood_table', name: 'Bàn Tròn Gỗ Cổ Điển', img: '/assets/sprites/decor_round_wood_table.webp', category: 'furniture', defaultSizePx: 132, price: 58 },
  { id: 'open_wood_shelf', name: 'Kệ Gỗ Bốn Tầng', img: '/assets/sprites/decor_open_wood_shelf.webp', category: 'furniture', defaultSizePx: 176, price: 82 },
  { id: 'herbal_tea_tin', name: 'Hộp Thiếc Đựng Trà Lá', img: '/assets/sprites/decor_herbal_tea_tin.webp', category: 'decor', defaultSizePx: 62, price: 28 },
  { id: 'scone_stand', name: 'Đĩa Gỗ Bánh Mật Ong', img: '/assets/sprites/decor_scone_stand.webp', category: 'decor', defaultSizePx: 76, price: 34 },
  { id: 'flower_apothecary_jar', name: 'Hũ Thủy Tinh Oải Hương & Cúc', img: '/assets/sprites/decor_flower_apothecary_jar.webp', category: 'decor', defaultSizePx: 66, price: 30 },
  { id: 'leaf_teacup', name: 'Tách Trà Sứ Hoa Lá', img: '/assets/sprites/decor_leaf_teacup.webp', category: 'decor', defaultSizePx: 54, price: 22 },
  { id: 'rosemary_mint_pot', name: 'Chậu Hương Thảo & Bạc Hà', img: '/assets/sprites/decor_rosemary_mint_pot.webp', category: 'decor', defaultSizePx: 88, price: 28 },
  { id: 'fresh_herb_basket', name: 'Giỏ Mây Đầy Thảo Mộc', img: '/assets/sprites/decor_fresh_herb_basket.webp', category: 'decor', defaultSizePx: 90, price: 34 },
  { id: 'labeled_herb_jar', name: 'Hũ Thủy Tinh Thảo Mộc Nhãn Giấy', img: '/assets/sprites/decor_labeled_herb_jar.webp', category: 'decor', defaultSizePx: 64, price: 28 },
  { id: 'brass_herb_scale', name: 'Cân Đĩa Đồng Đế Gỗ', img: '/assets/sprites/decor_brass_herb_scale.webp', category: 'tool', defaultSizePx: 72, price: 42 },
  { id: 'stone_herb_mortar', name: 'Cối Đá Rêu Giã Thảo Mộc', img: '/assets/sprites/decor_stone_herb_mortar.webp', category: 'tool', defaultSizePx: 64, price: 32 },
  { id: 'vial_rack_empty', name: 'Giá Gỗ Ống Nghiệm Trống', img: '/assets/sprites/decor_vial_rack_empty.webp', category: 'tool', defaultSizePx: 82, price: 26 },
  { id: 'vial_rack_herbs', name: 'Giá Ống Nghiệm Thảo Mộc', img: '/assets/sprites/decor_vial_rack_herbs.webp', category: 'tool', defaultSizePx: 82, price: 40 },
  { id: 'leaf_teapot', name: 'Ấm Trà Gốm Tay Cầm Gỗ', img: '/assets/sprites/decor_leaf_teapot.webp', category: 'tool', defaultSizePx: 76, price: 36 },
  { id: 'copper_kettle', name: 'Ấm Đồng Tay Cầm Gỗ', img: '/assets/sprites/decor_copper_kettle.webp', category: 'tool', defaultSizePx: 78, price: 40 },
  { id: 'tea_tray', name: 'Khay Gỗ Pha Trà', img: '/assets/sprites/decor_tea_tray.webp', category: 'tool', defaultSizePx: 112, price: 46, altImg: '/assets/sprites/decor_tea_tray_angled.webp', altLabels: ['Góc nghiêng', 'Chính diện'] },
  // Free-foraged botanical shop decor (not potion ingredients, not sold at carpenter)
  { id: 'branch_dry_slender', name: 'Cành Cây Khô Mảnh', img: '/assets/sprites/decor_branch_dry_slender.webp', category: 'decor', defaultSizePx: 78, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'mine', 'marsh'] },
  { id: 'branch_birch', name: 'Cành Gỗ Bạch Dương', img: '/assets/sprites/decor_branch_birch.webp', category: 'decor', defaultSizePx: 80, price: 0, collectibleOnly: true, forageBiomes: ['frost_peak', 'forest', 'brook'] },
  { id: 'branch_gnarled_oak', name: 'Cành Gỗ Sồi Cong', img: '/assets/sprites/decor_branch_gnarled_oak.webp', category: 'decor', defaultSizePx: 80, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'orchard', 'mine'] },
  { id: 'branch_knotty_wood', name: 'Cành Gỗ Mộc Mắt', img: '/assets/sprites/decor_branch_knotty_wood.webp', category: 'decor', defaultSizePx: 78, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'marsh', 'cavern'] },
  { id: 'twig_single_leaf', name: 'Cành Lá Xanh Đơn', img: '/assets/sprites/decor_twig_single_leaf.webp', category: 'decor', defaultSizePx: 72, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'meadow', 'brook'] },
  { id: 'twig_spring_buds', name: 'Cành Chồi Non', img: '/assets/sprites/decor_twig_spring_buds.webp', category: 'decor', defaultSizePx: 72, price: 0, collectibleOnly: true, forageBiomes: ['orchard', 'meadow', 'forest'] },
  { id: 'twig_serrated_leaf', name: 'Cành Lá Răng Cưa', img: '/assets/sprites/decor_twig_serrated_leaf.webp', category: 'decor', defaultSizePx: 72, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'brook', 'marsh'] },
  { id: 'twig_four_sprouts', name: 'Cành Non Bốn Lá', img: '/assets/sprites/decor_twig_four_sprouts.webp', category: 'decor', defaultSizePx: 72, price: 0, collectibleOnly: true, forageBiomes: ['meadow', 'orchard', 'brook'] },
  { id: 'twig_triple_leaf', name: 'Cành Ba Lá Xanh', img: '/assets/sprites/decor_twig_triple_leaf.webp', category: 'decor', defaultSizePx: 74, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'brook', 'orchard'] },
  { id: 'twig_lush_buds', name: 'Cành Lộc Biếc', img: '/assets/sprites/decor_twig_lush_buds.webp', category: 'decor', defaultSizePx: 74, price: 0, collectibleOnly: true, forageBiomes: ['orchard', 'meadow', 'forest'] },
  { id: 'twig_wild_hazelnut', name: 'Cành Quả Phỉ Rừng', img: '/assets/sprites/decor_twig_wild_hazelnut.webp', category: 'decor', defaultSizePx: 78, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'orchard', 'frost_peak'] },
  { id: 'twig_round_leaves', name: 'Cành Lá Tròn Dịu', img: '/assets/sprites/decor_twig_round_leaves.webp', category: 'decor', defaultSizePx: 74, price: 0, collectibleOnly: true, forageBiomes: ['brook', 'meadow', 'harbor'] },
  { id: 'vine_ivy_curls', name: 'Dây Thường Xuân Mảnh', img: '/assets/sprites/decor_vine_ivy_curls.webp', category: 'decor', defaultSizePx: 80, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'cavern', 'marsh'] },
  { id: 'vine_spiral_tendril', name: 'Dây Leo Tua Xoắn', img: '/assets/sprites/decor_vine_spiral_tendril.webp', category: 'decor', defaultSizePx: 76, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'orchard', 'brook'] },
  { id: 'vine_woody_tendril', name: 'Dây Leo Nâu Mảnh', img: '/assets/sprites/decor_vine_woody_tendril.webp', category: 'decor', defaultSizePx: 78, price: 0, collectibleOnly: true, forageBiomes: ['mine', 'cavern', 'marsh'] },
  { id: 'vine_arched_shoot', name: 'Dây Leo Xanh Cong', img: '/assets/sprites/decor_vine_arched_shoot.webp', category: 'decor', defaultSizePx: 76, price: 0, collectibleOnly: true, forageBiomes: ['brook', 'meadow', 'harbor'] },
  { id: 'vine_lush_ivy', name: 'Dây Thường Xuân Rậm', img: '/assets/sprites/decor_vine_lush_ivy.webp', category: 'decor', defaultSizePx: 82, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'marsh', 'cavern'] },
  { id: 'vine_twin_ivy', name: 'Dây Leo Xoắn Hai Lá', img: '/assets/sprites/decor_vine_twin_ivy.webp', category: 'decor', defaultSizePx: 78, price: 0, collectibleOnly: true, forageBiomes: ['brook', 'forest', 'orchard'] },
  { id: 'vine_forest_bramble', name: 'Dây Leo Lá Chẻ', img: '/assets/sprites/decor_vine_forest_bramble.webp', category: 'decor', defaultSizePx: 80, price: 0, collectibleOnly: true, forageBiomes: ['marsh', 'mine', 'forest'] },
  { id: 'vine_sprouting_green', name: 'Dây Leo Mầm Biếc', img: '/assets/sprites/decor_vine_sprouting_green.webp', category: 'decor', defaultSizePx: 78, price: 0, collectibleOnly: true, forageBiomes: ['harbor', 'brook', 'meadow'] },
  { id: 'vine_ivy_branch', name: 'Dây Thường Xuân Bò Ngang', img: '/assets/sprites/decor_vine_ivy_branch.webp', category: 'decor', defaultSizePx: 80, price: 0, collectibleOnly: true, forageBiomes: ['forest', 'brook', 'orchard', 'meadow'] },
  { id: 'blossom_white_twig', name: 'Cành Hoa Trắng Nhỏ', img: '/assets/sprites/decor_blossom_white_twig.webp', category: 'decor', defaultSizePx: 74, price: 0, collectibleOnly: true, forageBiomes: ['orchard', 'frost_peak', 'meadow'] },
  { id: 'blossom_pink_twig', name: 'Cành Hoa Đào Hồng', img: '/assets/sprites/decor_blossom_pink_twig.webp', category: 'decor', defaultSizePx: 76, price: 0, collectibleOnly: true, forageBiomes: ['orchard', 'meadow', 'brook'] },
  { id: 'blossom_violet_twig', name: 'Cành Hoa Tím Biếc', img: '/assets/sprites/decor_blossom_violet_twig.webp', category: 'decor', defaultSizePx: 74, price: 0, collectibleOnly: true, forageBiomes: ['meadow', 'cavern', 'frost_peak'] },
  { id: 'blossom_amber_twig', name: 'Cành Hoa Vàng Dịu', img: '/assets/sprites/decor_blossom_amber_twig.webp', category: 'decor', defaultSizePx: 74, price: 0, collectibleOnly: true, forageBiomes: ['harbor', 'meadow', 'orchard'] },
  { id: 'blossom_white_cluster', name: 'Chùm Hoa Mai Trắng', img: '/assets/sprites/decor_blossom_white_cluster.webp', category: 'decor', defaultSizePx: 82, price: 0, collectibleOnly: true, forageBiomes: ['frost_peak', 'orchard', 'brook'] },
  { id: 'blossom_sakura_cluster', name: 'Chùm Hoa Anh Đào', img: '/assets/sprites/decor_blossom_sakura_cluster.webp', category: 'decor', defaultSizePx: 84, price: 0, collectibleOnly: true, forageBiomes: ['orchard', 'meadow', 'harbor'] },
  { id: 'blossom_lavender_cluster', name: 'Chùm Hoa Lam Tím', img: '/assets/sprites/decor_blossom_lavender_cluster.webp', category: 'decor', defaultSizePx: 82, price: 0, collectibleOnly: true, forageBiomes: ['meadow', 'frost_peak', 'cavern'] },
  { id: 'blossom_golden_cluster', name: 'Chùm Hoa Mai Vàng', img: '/assets/sprites/decor_blossom_golden_cluster.webp', category: 'decor', defaultSizePx: 84, price: 0, collectibleOnly: true, forageBiomes: ['harbor', 'orchard', 'meadow'] },
  // Unique magical artifacts unlocked through Guild House expeditions
  { id: 'hat_cauldron', name: 'Vạc Đội Mũ Rừng Sương', img: '/assets/sprites/decor_hat_cauldron.webp', category: 'tool', defaultSizePx: 112, price: 0, relicOnly: true, isMagical: true },
  { id: 'levitation_sphere', name: 'Hỗn Thiên Nghi Trọng Lực', img: '/assets/sprites/decor_levitation_sphere.webp', category: 'decor', defaultSizePx: 112, price: 0, relicOnly: true, isMagical: true },
];

export const SHOP_LAYOUT_VERSION = 2;
/** The shop room grew from 1280 to 1680px wide, with the old room in the middle (200px added each side). */
export const wideShopX = (x: number) => Math.round(((x * 1280 + 20000) / 1680) * 10) / 10;

export const DEFAULT_PLAYER_PLACEMENT: ShopEntityPlacement = {
  xPercent: wideShopX(18),
  yPercent: 64,
  scale: 1.0,
  flipped: false,
};

export const DEFAULT_CAULDRON_PLACEMENT: ShopEntityPlacement = {
  xPercent: wideShopX(32),
  yPercent: 72,
  scale: 1.0,
  flipped: false,
};

export const DEFAULT_SHOP_DECOR: PlacedShopItem[] = [
  { uid: 'd_bookcase_1', decorId: 'tall_bookcase', xPercent: wideShopX(14), yPercent: 42, scale: 1.05 },
  { uid: 'd_plank_1', decorId: 'wall_plank', xPercent: wideShopX(52), yPercent: 26, scale: 1.05 },
  { uid: 'd_counter_1', decorId: 'wood_table', xPercent: wideShopX(54), yPercent: 68, scale: 1.25 },
  { uid: 'd_bundle_1', decorId: 'hanging_herbs', xPercent: wideShopX(74), yPercent: 22, scale: 1.0 },
  { uid: 'd_candle_1', decorId: 'candle', xPercent: wideShopX(57), yPercent: 58, scale: 0.95 },
  { uid: 'd_mortar_1', decorId: 'mortar', xPercent: wideShopX(46), yPercent: 60, scale: 0.95 },
  { uid: 'd_stool_1', decorId: 'wood_stool', xPercent: wideShopX(67), yPercent: 72, scale: 0.95 },
  { uid: 'd_bed_1', decorId: 'wood_bed_front', xPercent: wideShopX(84), yPercent: 72, scale: 1.15 },
];

export function buildOwnedDecorFromPlaced(items: PlacedShopItem[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const it of items) {
    counts[it.decorId] = (counts[it.decorId] || 0) + 1;
  }
  return counts;
}

export const INITIAL_SAVE: SaveData = {
  shopLayoutVersion: SHOP_LAYOUT_VERSION,
  gender: 'female',
  day: 1,
  gold: 75,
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
    sheep_wool: 0,
    bird_feather: 0,
    speckled_egg: 0,
    conch_shell: 0,
    iron_ore: 0,
    sulfur_chunk: 0,
    black_coal: 0,
    raw_quartz: 0,
    pine_cone: 2,
    forest_acorn: 2,
    tangled_root: 0,
    wild_walnut: 1,
    silk_cocoon: 0,
    almond_nut: 0,
    hazelnut_seed: 1,
    roasted_coffee: 0,
    pistachio_nut: 0,
    sesame_mix: 0,
    dried_cinnamon: 0,
    vanilla_pod: 0,
    dried_orange: 0,
    dried_ginger: 0,
    black_pepper: 0,
    amethyst_geode: 0,
    pyrite_cluster: 0,
    red_coral: 0,
    moon_diamond: 0,
    ammonite_fossil: 0,
    sakura_blossom: 1,
    frost_lotus: 0,
    pink_peony: 1,
    red_hibiscus: 1,
    tiger_lily: 0,
    flame_petals: 0,
    white_jasmine: 1,
    black_peony: 0,
    red_camellia: 0,
    spider_lily: 0,
    white_magnolia: 0,
    honeysuckle: 1,
    forget_me_not: 1,
    saffron_crocus: 0,
    jade_lotus: 0,
    wisteria_branch: 0,
    wild_rosebuds: 1,
    dandelion_pile: 1,
    thorny_vine: 0,
    glow_vine: 0,
    gnarled_root: 0,
    wild_blueberry: 1,
    dried_gourd: 0,
    green_peapod: 1,
    golden_grapes: 0,
    herbal_sap: 0,
    oak_bark: 1,
    silver_starvine: 0,
    yellow_primrose: 1,
    purple_lilac: 1,
    white_nerine: 0,
    orange_peony: 0,
    pink_heather: 1,
    yellow_osmanthus: 1,
    violet_iris_petals: 0,
    pink_primrose: 1,
    orange_safflower: 0,
    parchment_lotus: 0,
    ice_orchid: 0,
    crimson_dried_petals: 0,
    pink_carnation: 1,
    ivory_petals: 0,
    butterfly_pea: 1,
    golden_champaca: 0,
    amber_cube: 0,
    azure_quartz: 0,
    desert_rose: 0,
    grape_agate: 0,
    ice_stalactite: 0,
    jade_step: 0,
    seafoam_burst: 0,
    silk_selenite: 0,
    spiral_amethyst: 0,
    twin_crystal: 0,
    volcanic_ruby: 0,
    amber_petals: 1,
    bauhinia: 1,
    buttercup: 1,
    cosmic_petals: 0,
    cream_petals: 1,
    crimson_rose_petals: 0,
    daffodil_bundle: 1,
    dried_indigo_petals: 0,
    dried_lavender: 1,
    flamboyant: 0,
    forest_bluebell: 1,
    gold_chrysanthemum: 0,
    golden_petals: 1,
    ice_petals: 0,
    jacaranda: 0,
    magenta_geranium: 1,
    marigold_pile: 1,
    moon_lily: 0,
    pink_azalea: 0,
    pink_camellia: 0,
    pink_lotus: 0,
    purple_cornflower: 1,
    purple_cosmos: 1,
    red_daylily: 0,
    roasted_petals: 0,
    rose_quartz_petals: 0,
    star_jasmine: 1,
    sunset_tulip: 0,
    tiger_orchid: 0,
    violet_petals: 1,
    violet_thistle: 0,
    wild_chamomile: 1,
    berry_branch: 1,
    dried_straw: 1,
    green_tendril: 1,
    twisted_wood: 0,
    acorn_cap: 1,
    cashew_nut: 0,
    sweet_chestnut: 1,
    flax_seed: 1,
    macadamia_nut: 0,
    mustard_seed: 0,
    roasted_peanut: 1,
    pine_nut: 0,
    pumpkin_seed: 1,
    sunflower_seed: 1,
    shell_walnut: 0,
    pearl_barley: 1,
    wild_blackberry: 1,
    green_cardamom: 0,
    cedar_cone: 0,
    crimson_chili: 0,
    aromatic_clove: 0,
    red_garlic: 1,
    hazelnut_meal: 0,
    whole_nutmeg: 0,
    dried_rosehip: 1,
    eight_star_anise: 0,
  },
  potions: [],
  shelfPotionIds: [null, null],
  placedPotions: [],
  discoveredPotions: RECIPE_LIST.map((r) => r.id),
  npcHearts: {
    rowan: 0,
    gorm: 0,
    ti_na: 0,
    linnea: 0,
    ba_may: 20,
    lyra: 0,
    bram: 0,
    aria: 0,
    kael: 0,
    moc_lan: 0,
    luc_dien: 0,
    lao_thao: 0,
    lancel: 0,
    garen: 0,
    linh_lan: 0,
    ba_tung: 0,
    da_huong: 0,
    huu_dien: 0,
    phong_vu: 0,
    tuyet_lan: 0,
    thao_chi: 0,
    nguyet_linh: 0,
    thiet_hung: 0,
    to_tam: 0,
    minh_khoi: 0,
    ayinviel: 0,
    illiasviel: 0,
    ba_loc: 0,
    brorin: 0,
  },
  affectionScale: 1000,
  npcStoryDay: {},
  npcStoryIndex: {
    rowan: 0,
    gorm: 0,
    ti_na: 0,
    linnea: 0,
    ba_may: 0,
    lyra: 0,
    bram: 0,
    aria: 0,
    kael: 0,
    moc_lan: 0,
    luc_dien: 0,
    lao_thao: 0,
    lancel: 0,
    garen: 0,
    linh_lan: 0,
    ba_tung: 0,
    da_huong: 0,
    huu_dien: 0,
    phong_vu: 0,
    tuyet_lan: 0,
    thao_chi: 0,
    nguyet_linh: 0,
    thiet_hung: 0,
    to_tam: 0,
    minh_khoi: 0,
    ayinviel: 0,
    illiasviel: 0,
    ba_loc: 0,
    brorin: 0,
  },
  upgrades: [],
  shopDecor: DEFAULT_SHOP_DECOR,
  ownedDecor: {
    ...buildOwnedDecorFromPlaced(DEFAULT_SHOP_DECOR),
    wood_bed_front: 1,
    wood_bed_angled: 1,
    witch_hat: 1,
    cloak: 1,
  },
  playerPlacement: DEFAULT_PLAYER_PLACEMENT,
  cauldronPlacement: DEFAULT_CAULDRON_PLACEMENT,
  emptyVials: 7,
  emptyVialsByType: {
    round: 4,
    teardrop: 2,
    gourd: 1,
    star: 0,
  },
  labelPaper: 6,
  totalSold: 0,
  totalBrewed: 0,
  notebookChecks: {},
  unlockedRelics: [],
  guildQuests: {},
  completedNightEmergencies: [],
  completedVillagePostings: {},
  npcGatheringCommissions: [],
  musicEnabled: false,
};
