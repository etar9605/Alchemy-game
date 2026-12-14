import { WallSide, wallFootprintFor } from './wallDecor';

// Generated from the sprite files: where each piece's opaque pixels sit inside its square
// box (object-contain), as [left, top, right, bottom] fractions of the box side.
export const DECOR_FOOTPRINT: Record<string, [number, number, number, number]> = {
  arched_door: [0.129, 0.018, 0.876, 0.977],
  wood_window: [0.123, 0.173, 0.873, 0.984],
  wall_clock: [0.205, 0.028, 0.8, 0.976],
  glass_cabinet: [0.18, 0.024, 0.82, 0.976],
  linen_chest: [0.03, 0.167, 0.97, 0.828],
  wood_bench: [0.036, 0.145, 0.969, 0.86],
  coat_rack: [0.335, 0.051, 0.593, 0.992],
  iron_stove: [0.25, 0.026, 0.75, 0.974],
  wood_cart: [0.03, 0.16, 0.97, 0.845],
  leather_trunks: [0.038, 0.067, 0.962, 0.933],
  wicker_basket: [0.033, 0.169, 0.967, 0.831],
  candle_chandelier: [0.125, 0.025, 0.875, 0.971],
  ornate_mirror: [0.186, 0.025, 0.814, 0.971],
  key_rack: [0.034, 0.165, 0.966, 0.83],
  hanging_plant: [0.242, 0.002, 0.758, 0.998],
  notice_board: [0.032, 0.118, 0.957, 0.893],
  fern_cloche: [0.176, 0.027, 0.829, 0.991],
  drying_tray: [0.036, 0.184, 0.969, 0.821],
  staff_crock: [0.283, 0.029, 0.713, 0.975],
  wall_tapestry: [0.171, 0.017, 0.833, 0.983],
  leaf_frame: [0.08, 0.033, 0.926, 0.967],
  potted_herb: [0.15, 0.021, 0.85, 0.974],
  wall_sconce: [0.285, 0.028, 0.71, 0.967],
  hanging_herbs: [0.245, 0.004, 0.755, 0.998],
  hanging_heather: [0.237, 0.002, 0.765, 0.998],
  hanging_myrtle: [0.239, 0.002, 0.761, 0.998],
  hanging_wormwood: [0.229, 0.002, 0.769, 0.998],
  hanging_jasmine: [0.24, 0.002, 0.76, 0.996],
  hanging_spice_sage: [0.234, 0.002, 0.764, 0.996],
  hanging_cornflower: [0.245, 0.002, 0.755, 0.998],
  hanging_bay_laurel: [0.23, 0.002, 0.77, 0.998],
  hanging_calendula: [0.246, 0.002, 0.754, 0.998],
  hanging_thyme: [0.235, 0.002, 0.765, 0.998],
  hanging_eucalyptus: [0.233, 0.004, 0.765, 0.998],
  hanging_dried_roses: [0.258, 0.004, 0.744, 0.996],
  hanging_mint: [0.227, 0.002, 0.773, 0.996],
  hanging_sage: [0.244, 0.002, 0.756, 0.998],
  hanging_rosemary: [0.235, 0.004, 0.765, 0.996],
  hanging_chamomile: [0.244, 0.002, 0.756, 0.998],
  hanging_lavender: [0.249, 0.002, 0.749, 0.998],
  herb_line_plain: [0.0, 0.449, 1.0, 0.551],
  herb_line_plain_double: [0.0, 0.288, 1.0, 0.712],
  herb_line_clip_tie: [0.0, 0.426, 1.0, 0.574],
  herb_line_clip_loop: [0.0, 0.395, 1.0, 0.605],
  herb_line_clip_loop_double: [0.0, 0.277, 1.0, 0.723],
  herb_line_vertical: [0.421, 0.0, 0.579, 1.0],
  terracotta_jar: [0.184, 0.025, 0.811, 0.975],
  ceramic_bowls: [0.072, 0.052, 0.935, 0.974],
  burlap_sack: [0.117, 0.0, 0.883, 1.0],
  wood_bucket: [0.151, 0.02, 0.849, 0.965],
  brass_watering_can: [0.026, 0.088, 0.969, 0.912],
  straw_broom: [0.356, 0.016, 0.663, 0.972],
  iron_kettle: [0.055, 0.029, 0.934, 0.96],
  tall_bookcase: [0.184, 0.021, 0.816, 0.983],
  wood_cabinet: [0.172, 0.017, 0.833, 0.983],
  wood_table: [0.005, 0.14, 0.99, 0.87],
  herb_drawer_chest: [0.027, 0.049, 0.973, 0.956],
  wall_plank: [0.026, 0.358, 0.979, 0.647],
  wood_chair: [0.233, 0.018, 0.744, 0.982],
  wood_stool: [0.158, 0.025, 0.873, 0.975],
  step_stool: [0.095, 0.029, 0.899, 0.971],
  oak_barrel: [0.15, 0.021, 0.839, 0.964],
  wood_crate: [0.061, 0.031, 0.939, 0.975],
  iron_lantern: [0.281, 0.024, 0.714, 0.976],
  hanging_sign: [0.023, 0.023, 0.971, 0.971],
  peg_rack: [0.026, 0.214, 0.968, 0.786],
  hemp_rope: [0.058, 0.023, 0.942, 0.971],
  herb_bundle: [0.159, 0.0, 0.841, 1.0],
  lantern: [0.247, 0.011, 0.753, 0.989],
  candle: [0.089, 0.033, 0.906, 0.967],
  grimoire: [0.076, 0.028, 0.924, 0.972],
  mortar: [0.092, 0.031, 0.908, 0.964],
  scale: [0.102, 0.028, 0.902, 0.972],
  hourglass: [0.241, 0.028, 0.759, 0.967],
  amethyst: [0.144, 0.031, 0.856, 0.969],
  seed_jar: [0.278, 0.034, 0.722, 0.966],
  clay_jug: [0.195, 0.028, 0.8, 0.972],
  herb_bowl: [0.033, 0.106, 0.967, 0.889],
  basket: [0.096, 0.045, 0.897, 0.952],
  pouch: [0.106, 0.03, 0.884, 0.97],
  broom: [0.108, 0.026, 0.887, 0.97],
  mirror: [0.211, 0.031, 0.789, 0.974],
  scroll: [0.083, 0.034, 0.912, 0.971],
  witch_hat: [0.017, 0.117, 0.983, 0.883],
  satchel: [0.053, 0.188, 0.951, 0.812],
  boots: [0.064, 0.073, 0.941, 0.927],
  cloak: [0.006, 0.174, 0.996, 0.825],
  gloves: [0.079, 0.033, 0.916, 0.972],
  wood_bowl_scoops: [0.027, 0.083, 0.979, 0.922],
  brass_grinder: [0.245, 0.023, 0.75, 0.977],
  ceramic_pot: [0.026, 0.122, 0.974, 0.884],
  dried_corn_garland: [0.005, 0.047, 0.979, 0.953],
  copper_samovar: [0.186, 0.017, 0.818, 0.979],
  tiered_stand: [0.149, 0.022, 0.851, 0.974],
  cleaver_rack: [0.233, 0.017, 0.772, 0.983],
  brass_compass: [0.151, 0.02, 0.849, 0.975],
  bookends_row: [0.021, 0.124, 0.974, 0.881],
  vial_stamp_tray: [0.026, 0.192, 0.974, 0.808],
  star_chart_scroll: [0.154, 0.021, 0.85, 0.983],
  moon_chalice: [0.221, 0.02, 0.784, 0.97],
  moon_windchime: [0.292, 0.017, 0.708, 0.983],
  book_lectern: [0.057, 0.026, 0.943, 0.974],
  crystal_pendulum: [0.203, 0.018, 0.797, 0.982],
  double_rack: [0.028, 0.066, 0.978, 0.934],
  butter_churn: [0.318, 0.02, 0.686, 0.98],
  branch_dry_slender: [0.0, 0.069, 1.0, 0.931],
  branch_birch: [0.0, 0.058, 1.0, 0.942],
  branch_gnarled_oak: [0.0, 0.075, 1.0, 0.925],
  branch_knotty_wood: [0.0, 0.045, 1.0, 0.955],
  twig_single_leaf: [0.0, 0.016, 1.0, 0.984],
  twig_spring_buds: [0.0, 0.01, 1.0, 0.99],
  twig_serrated_leaf: [0.021, 0.0, 0.979, 1.0],
  twig_four_sprouts: [0.0, 0.113, 1.0, 0.887],
  twig_triple_leaf: [0.0, 0.046, 1.0, 0.954],
  twig_lush_buds: [0.0, 0.016, 1.0, 0.984],
  twig_wild_hazelnut: [0.017, 0.0, 0.983, 1.0],
  twig_round_leaves: [0.0, 0.053, 1.0, 0.947],
  vine_ivy_curls: [0.0, 0.048, 1.0, 0.952],
  vine_spiral_tendril: [0.0, 0.049, 1.0, 0.951],
  vine_woody_tendril: [0.0, 0.108, 1.0, 0.892],
  vine_arched_shoot: [0.0, 0.047, 1.0, 0.953],
  vine_lush_ivy: [0.0, 0.048, 1.0, 0.952],
  vine_twin_ivy: [0.0, 0.046, 1.0, 0.954],
  vine_forest_bramble: [0.0, 0.102, 1.0, 0.898],
  vine_sprouting_green: [0.0, 0.056, 1.0, 0.944],
  blossom_white_twig: [0.057, 0.0, 0.943, 1.0],
  blossom_pink_twig: [0.017, 0.0, 0.983, 1.0],
  blossom_violet_twig: [0.041, 0.0, 0.959, 1.0],
  blossom_amber_twig: [0.066, 0.0, 0.934, 1.0],
  blossom_white_cluster: [0.003, 0.0, 0.997, 1.0],
  blossom_sakura_cluster: [0.013, 0.007, 0.987, 0.987],
  blossom_lavender_cluster: [0.072, 0.0, 0.941, 0.987],
  blossom_golden_cluster: [0.061, 0.007, 0.939, 0.986],
  book_red_moon: [0.355, 0.0, 0.645, 1.0],
  book_green_leaf: [0.352, 0.0, 0.648, 1.0],
  book_rune_pair: [0.13, 0.0, 0.87, 1.0],
  book_stack_flat: [0.0, 0.173, 1.0, 0.827],
  ivy_wreath: [0.0, 0.017, 1.0, 0.983],
  parchment_notes: [0.0, 0.229, 1.0, 0.771],
  wood_mortar: [0.04, 0.0, 0.96, 1.0],
  honey_jar: [0.0, 0.054, 1.0, 0.946],
  vintage_scale: [0.0, 0.041, 1.0, 0.959],
  ribbon_scroll: [0.0, 0.235, 1.0, 0.765],
  brass_censer: [0.0, 0.036, 1.0, 0.964],
  vine_ivy_branch: [0.0, 0.217, 1.0, 0.783],
  mushroom_terrarium: [0.217, 0.0, 0.783, 1.0],
  wood_hourglass: [0.192, 0.0, 0.808, 1.0],
  hat_cauldron: [0.123, 0.0, 0.877, 1.0],
  levitation_sphere: [0.131, 0.0, 0.869, 1.0],
  wood_bed: [0.005, 0.085, 0.995, 0.92],
  wood_bed_front: [0.006, 0.085, 0.994, 0.914],
  wood_bed_angled: [0.0, 0.167, 1.0, 0.833],
};
// Footprints of the alternate look (ShopDecorDef.altImg), used when a placed piece has altStyle on.
export const DECOR_FOOTPRINT_ALT: Record<string, [number, number, number, number]> = {
  hanging_heather: [0.237, 0.139, 0.765, 0.998],
  hanging_myrtle: [0.239, 0.134, 0.761, 0.998],
  hanging_wormwood: [0.229, 0.13, 0.769, 0.998],
  hanging_jasmine: [0.24, 0.132, 0.76, 0.996],
  hanging_spice_sage: [0.234, 0.141, 0.764, 0.996],
  hanging_cornflower: [0.245, 0.148, 0.755, 0.998],
  hanging_bay_laurel: [0.23, 0.138, 0.77, 0.998],
  hanging_calendula: [0.246, 0.127, 0.754, 0.998],
  hanging_thyme: [0.235, 0.146, 0.765, 0.998],
  hanging_eucalyptus: [0.233, 0.138, 0.765, 0.998],
  hanging_dried_roses: [0.258, 0.138, 0.744, 0.996],
  hanging_mint: [0.227, 0.148, 0.773, 0.996],
  hanging_sage: [0.244, 0.13, 0.756, 0.998],
  hanging_rosemary: [0.235, 0.139, 0.765, 0.996],
  hanging_chamomile: [0.244, 0.145, 0.756, 0.998],
  hanging_lavender: [0.249, 0.136, 0.749, 0.998],
};

export function decorFootprintFor(
  decorId: string,
  altStyle?: boolean,
  wallSide?: WallSide,
): [number, number, number, number] | undefined {
  if (wallSide) return wallFootprintFor(decorId);
  return (altStyle && DECOR_FOOTPRINT_ALT[decorId]) || DECOR_FOOTPRINT[decorId];
}

export const CAULDRON_FOOTPRINT: [number, number, number, number] = [0.061, 0.079, 0.943, 0.921];

// Wall-mounted, ceiling-hanging, or botanical wall-clinging pieces never block floor walking space.
export const NON_FLOOR_DECOR_IDS = new Set<string>([
  'arched_door',
  'wood_window',
  'wall_clock',
  'candle_chandelier',
  'ornate_mirror',
  'key_rack',
  'hanging_plant',
  'notice_board',
  'wall_tapestry',
  'leaf_frame',
  'wall_sconce',
  'hanging_herbs',
  'hanging_heather',
  'hanging_myrtle',
  'hanging_wormwood',
  'hanging_jasmine',
  'hanging_spice_sage',
  'hanging_cornflower',
  'hanging_bay_laurel',
  'hanging_calendula',
  'hanging_thyme',
  'hanging_eucalyptus',
  'hanging_dried_roses',
  'hanging_mint',
  'hanging_sage',
  'hanging_rosemary',
  'hanging_chamomile',
  'hanging_lavender',
  'herb_line_plain',
  'herb_line_plain_double',
  'herb_line_clip_tie',
  'herb_line_clip_loop',
  'herb_line_clip_loop_double',
  'herb_line_vertical',
  'wall_plank',
  'iron_lantern',
  'hanging_sign',
  'peg_rack',
  'dried_corn_garland',
  'star_chart_scroll',
  'moon_windchime',
  'double_rack',
  'ivy_wreath',
  'branch_dry_slender',
  'branch_birch',
  'branch_gnarled_oak',
  'branch_knotty_wood',
  'twig_single_leaf',
  'twig_spring_buds',
  'twig_serrated_leaf',
  'twig_four_sprouts',
  'twig_triple_leaf',
  'twig_lush_buds',
  'twig_wild_hazelnut',
  'twig_round_leaves',
  'vine_ivy_curls',
  'vine_spiral_tendril',
  'vine_woody_tendril',
  'vine_arched_shoot',
  'vine_lush_ivy',
  'vine_twin_ivy',
  'vine_forest_bramble',
  'vine_sprouting_green',
  'vine_ivy_branch',
  'blossom_white_twig',
  'blossom_pink_twig',
  'blossom_violet_twig',
  'blossom_amber_twig',
  'blossom_white_cluster',
  'blossom_sakura_cluster',
  'blossom_lavender_cluster',
  'blossom_golden_cluster',
]);

const TALL_WALL_FURNITURE_IDS = new Set<string>([
  'tall_bookcase',
  'wood_cabinet',
  'glass_cabinet',
  'iron_stove',
  'coat_rack',
  'book_lectern',
  'staff_crock',
  'tiered_stand',
  'copper_samovar',
]);

/**
 * Fraction [0..1] from top (oT) to bottom (oB) of a floor-standing piece's opaque box
 * where its solid floor-projected footprint begins. Characters can NEVER stand inside [occTop, oB].
 */
export function getFloorOccupyTopFrac(decorId?: string): number {
  if (!decorId) return 0.24;
  if (decorId === 'wood_bed' || decorId === 'wood_bed_front' || decorId === 'wood_bed_angled') {
    return 0.16;
  }
  if (TALL_WALL_FURNITURE_IDS.has(decorId)) {
    return 0.5;
  }
  return 0.24;
}

export interface SeatAnchorPoint {
  /** Horizontal hip center inside the item's square box [0..1] when unflipped */
  x: number;
  /** Vertical seat surface plane inside the item's square box [0..1] where hips rest */
  y: number;
  /**
   * Optional forced horizontal flip for the seated character (relative to unflipped furniture;
   * automatically inverted when the furniture piece itself is flipped) so the flat cloak tail
   * always rests inward on the mattress/bench rather than sticking out into empty air.
   */
  forceFlip?: boolean;
}

export type SeatStyle = 'stool' | 'wide' | 'bed' | 'bed_front' | 'bed_wall';

export interface SeatLayoutSpec {
  /** One or more valid sitting spots on this piece (e.g. left/center/right cushion on a bench or bed) */
  anchors: SeatAnchorPoint[];
  /** Vertical floor line of the seat's front legs inside the item's square box [0..1] */
  floorY: number;
  /** Narrow seats use downward-draping cloak sprites; benches use wide sprites; angled beds use 'bed'; front-facing beds use 'bed_front' */
  seatStyle?: SeatStyle;
  /** True for beds (sitting on the mattress edge rather than a chair/bench/stool) */
  isBed?: boolean;
}

export const SEAT_LAYOUT: Record<string, SeatLayoutSpec> = {
  wood_chair: {
    anchors: [{ x: 0.49, y: 0.54 }],
    floorY: 0.97,
    seatStyle: 'stool',
  },
  wood_bench: {
    anchors: [
      { x: 0.36, y: 0.53, forceFlip: true },
      { x: 0.51, y: 0.53 },
      { x: 0.65, y: 0.53, forceFlip: false },
    ],
    floorY: 0.85,
    seatStyle: 'wide',
  },
  wood_stool: {
    anchors: [{ x: 0.5, y: 0.15 }],
    floorY: 0.96,
    seatStyle: 'stool',
  },
  step_stool: {
    anchors: [{ x: 0.5, y: 0.15 }],
    floorY: 0.96,
    seatStyle: 'stool',
  },
  wood_bed: {
    anchors: [
      { x: 0.33, y: 0.625 },
      { x: 0.5, y: 0.625 },
      { x: 0.67, y: 0.625 },
    ],
    floorY: 0.92,
    seatStyle: 'bed_front',
    isBed: true,
  },
  wood_bed_front: {
    anchors: [
      { x: 0.35, y: 0.585 },
      { x: 0.52, y: 0.585 },
      { x: 0.69, y: 0.585 },
    ],
    floorY: 0.91,
    seatStyle: 'bed_front',
    isBed: true,
  },
  wood_bed_angled: {
    anchors: [
      { x: 0.78, y: 0.43, forceFlip: false },
      { x: 0.33, y: 0.54, forceFlip: true },
    ],
    floorY: 0.82,
    seatStyle: 'bed',
    isBed: true,
  },
};

/**
 * Sitting spots on the side-view ("wall") look of a piece, inside its square box, measured on the
 * wall sprites. Beds seat the MC facing out on the near edge of the mattress.
 */
export const WALL_SEAT_LAYOUT: Record<string, SeatLayoutSpec> = {
  wood_chair: { anchors: [{ x: 0.49, y: 0.53 }], floorY: 0.98, seatStyle: 'stool' },
  wood_bench: {
    anchors: [
      { x: 0.3, y: 0.46, forceFlip: true },
      { x: 0.51, y: 0.425 },
      { x: 0.72, y: 0.395, forceFlip: false },
    ],
    floorY: 0.93,
    seatStyle: 'wide',
  },
  step_stool: { anchors: [{ x: 0.464, y: 0.124 }], floorY: 0.94, seatStyle: 'stool' },
  // One spot per bed: the MC sits where the bed-with-MC pictures were drawn (hip on the near mattress edge).
  wood_bed: { anchors: [{ x: 0.41, y: 0.534 }], floorY: 0.76, seatStyle: 'bed_wall', isBed: true },
  wood_bed_front: { anchors: [{ x: 0.402, y: 0.531 }], floorY: 0.76, seatStyle: 'bed_wall', isBed: true },
  wood_bed_angled: { anchors: [{ x: 0.4, y: 0.58 }], floorY: 0.83, seatStyle: 'bed_wall', isBed: true },
};

/** The side-view bed with the MC sitting on it ('home' clothes before bed, or reading in the witch outfit), drawn over the bed in the same box. */
export const wallBedSitSrc = (decorId: string, gender: 'female' | 'male', kind: 'home' | 'read') =>
  `/assets/sprites/decor_${decorId}_wall_sit_${kind}_${gender}.webp`;

/** Where the sitting MC's opaque body lies inside the bed's square box (unflipped): [left, right, top, bottom]. */
export const WALL_BED_SIT_BOX: Record<string, Record<'home' | 'read', [number, number, number, number]>> = {
  wood_bed: { home: [0.29, 0.53, 0.126, 0.77], read: [0.21, 0.64, 0.063, 0.777] },
  wood_bed_front: { home: [0.28, 0.51, 0.121, 0.765], read: [0.2, 0.63, 0.058, 0.772] },
  wood_bed_angled: { home: [0.28, 0.5, 0.172, 0.815], read: [0.19, 0.62, 0.109, 0.822] },
};

/** The side-view bed with the MC asleep in it, drawn over the bed sprite in the same box. */
export const wallBedSleepSrc = (decorId: string, gender: 'female' | 'male', poseIdx = 0) =>
  `/assets/sprites/decor_${decorId}_wall_sleep${poseIdx % 2 === 1 ? '2' : ''}_${gender}.webp`;

/** Where the Zzz bubble sits on a side-view bed (near the pillow, before mirroring). */
export const WALL_BED_ZZZ: Record<string, { topPct: number; rightPct: number }> = {
  wood_bed: { topPct: 22, rightPct: 24 },
  wood_bed_front: { topPct: 24, rightPct: 24 },
  wood_bed_angled: { topPct: 21, rightPct: 20 },
};

export type BedSleepPoseStyle = 'straight' | 'side' | 'angled_side' | 'angled_back';

export const getBedSleepSpriteSrc = (
  gender: 'female' | 'male',
  style: BedSleepPoseStyle,
): string => {
  if (style === 'angled_side') return `/assets/sprites/player_${gender}_sleep_angled_side.webp`;
  if (style === 'angled_back') return `/assets/sprites/player_${gender}_sleep_angled_back.webp`;
  if (style === 'side') return `/assets/sprites/player_${gender}_sleep_side.webp`;
  return `/assets/sprites/player_${gender}_sleeping.webp`;
};

export interface BedSleepPoseSpec {
  style: BedSleepPoseStyle;
  topPct: number;
  leftPct: number;
  heightPct: number;
  /** Clockwise rotation in degrees to align body cleanly along the pillow-to-footboard mattress axis */
  rotateDeg?: number;
  /** Whether sprite artwork is natively aligned with the unflipped bed angle */
  flipWithBed?: boolean;
  /** Optional bottom clip line (% of the square bed wrapper) so the blanket tucks behind the wooden footboard rail */
  clipBottomPct?: number;
}

export interface BedSleepLayout {
  poses: Record<'female' | 'male', BedSleepPoseSpec[]>;
  zzzTopPct: number;
  zzzRightPct: number;
}

/**
 * Pixel-verified sleeping placements inside each bed's square `object-contain` wrapper.
 * Heads rest centered in the pillow indent, bodies follow each bed's perspective axis,
 * and front-facing blankets tuck cleanly behind the horizontal wooden footboard rail.
 */
export const BED_SLEEP_LAYOUT: Record<string, BedSleepLayout> = {
  // wood_bed (992x1001, same layout as the old 634x640 art): symmetric front-facing bed, pillow centered (~49%, 25.5%), footboard top ~71.2%
  // Two poses per gender: on the back, or curled on the side. The MC turns over between them while asleep.
  // Every pose puts the head in the middle of the pillow and keeps the feet on the mattress top (above ~60%).
  // On-the-back poses are not rotated here: the bed is symmetric, and a tilt makes the blanket look crooked.
  wood_bed: {
    poses: {
      female: [
        { style: 'straight', topPct: 19.2, leftPct: 43.2, heightPct: 41.4, rotateDeg: 0, flipWithBed: true, clipBottomPct: 71.2 },
        { style: 'side', topPct: 21.8, leftPct: 39.5, heightPct: 38.6, rotateDeg: -4.0, flipWithBed: true, clipBottomPct: 71.2 },
      ],
      male: [
        { style: 'straight', topPct: 18.2, leftPct: 41.8, heightPct: 42.5, rotateDeg: 0, flipWithBed: true, clipBottomPct: 71.2 },
        { style: 'side', topPct: 20.4, leftPct: 39.4, heightPct: 40.0, rotateDeg: -4.0, flipWithBed: true, clipBottomPct: 71.2 },
      ],
    },
    zzzTopPct: 6,
    zzzRightPct: 16,
  },
  // wood_bed_front (1035x870): front-facing bed seen a little from above, pillow (~60%, 25%),
  // mattress narrows toward the headboard and leans right, mattress top ends ~57%, footboard top ~65.5%.
  // Feet stop at ~56% so they never hang over the mattress edge.
  wood_bed_front: {
    poses: {
      female: [
        { style: 'straight', topPct: 19.3, leftPct: 56.4, heightPct: 36.8, rotateDeg: -5.1, flipWithBed: true, clipBottomPct: 65.5 },
        { style: 'side', topPct: 21.2, leftPct: 51.8, heightPct: 35.2, rotateDeg: -4.0, flipWithBed: true, clipBottomPct: 65.5 },
      ],
      male: [
        { style: 'straight', topPct: 18.1, leftPct: 54.2, heightPct: 38.5, rotateDeg: -1.4, flipWithBed: true, clipBottomPct: 65.5 },
        { style: 'side', topPct: 19.9, leftPct: 51.7, heightPct: 36.5, rotateDeg: -4.0, flipWithBed: true, clipBottomPct: 65.5 },
      ],
    },
    zzzTopPct: 8,
    zzzRightPct: 14,
  },
  // wood_bed_angled (967x644): diagonal bed, pillow upper-right (~70%, 26%), mattress top is the quad
  // (52,32.5) (95,34.5) (66,52) (8,52.5) inside the square box. Each pose was composited pixel by pixel:
  // the head rests on the pillow and every part of the body and blanket stays on the mattress top.
  // The new art already lies along the bed's diagonal, so the poses barely need any tilt.
  // All four poses show the MC at the same size (matched by the face).
  wood_bed_angled: {
    poses: {
      female: [
        { style: 'angled_side', topPct: 25.3, leftPct: 56.7, heightPct: 28.0, rotateDeg: -3, flipWithBed: true },
        { style: 'angled_back', topPct: 25.5, leftPct: 51.1, heightPct: 27.5, rotateDeg: 0, flipWithBed: true },
      ],
      male: [
        { style: 'angled_side', topPct: 23.0, leftPct: 55.3, heightPct: 28.0, rotateDeg: 0, flipWithBed: true },
        { style: 'angled_back', topPct: 22.1, leftPct: 55.0, heightPct: 30.8, rotateDeg: 6, flipWithBed: true },
      ],
    },
    zzzTopPct: 12,
    zzzRightPct: 14,
  },
};

// Generated from the keeper sprites: how far the feet (and a broom resting on the floor) reach
// left and right of the sprite's centre line, as fractions of the sprite height. Taken from the
// bottom 3% of each sprite, which is what touches the floor.
export const KEEPER_FEET_EXTENT: Record<string, [number, number]> = {
  female_broom: [-0.339, 0.208],
  female_book: [-0.081, 0.099],
  female_open: [-0.082, 0.148],
  female_wave: [-0.102, 0.127],
  female_potion: [-0.052, 0.102],
  female_spell: [-0.151, 0.184],
  female_herbs: [-0.052, 0.179],
  female_read: [-0.097, 0.133],
  female_sleepy_home: [-0.11, 0.11],
  female_sleepy_cloak: [-0.12, 0.12],
  male_broom: [-0.248, 0.148],
  male_book: [-0.09, 0.167],
  male_open: [-0.178, 0.117],
  male_wave: [-0.134, 0.139],
  male_potion: [-0.105, 0.152],
  male_spell: [-0.196, 0.154],
  male_herbs: [-0.064, 0.203],
  male_read: [-0.14, 0.124],
  male_sleepy_home: [-0.12, 0.12],
  male_sleepy_cloak: [-0.12, 0.12],
};

