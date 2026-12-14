/**
 * Side-wall looks of furniture: the same piece repainted so it stands (or hangs) flat against the
 * room's left wall, in the rooms' one-point perspective. The right wall uses the mirrored sprite.
 *
 * Numbers are in background pixels (the 1493x640 room art): where the left-wall sprite sits when
 * its near end is at depth zNear (1 = the back wall), and how deep its far end reaches (zFar).
 * Sliding a piece along a wall is a scale about the vanishing point, so its edges keep
 * converging to the vanishing point and it never leaves the wall plane.
 */
export type WallSide = 'left' | 'right';

interface WallLook {
  x: number;
  y: number;
  w: number;
  h: number;
  zNear: number;
  zFar: number;
}

const BG_W = 1493;
const BG_H = 640;
const STAGE_W = 1680;
const VP_X = 746;
const VP_Y = 257;
/** Nearest depth a piece's near end may reach (a little past the frame edge is fine). */
const Z_MIN = 0.6;

const WALL_LOOKS: Record<string, WallLook> = {
  tall_bookcase: { x: 62.7, y: 196.7, w: 177.0, h: 326.7, zNear: 0.74, zFar: 0.894 },
  glass_cabinet: { x: 60.0, y: 202.3, w: 211.7, h: 320.7, zNear: 0.74, zFar: 0.900 },
  wood_cabinet: { x: 61.3, y: 229.0, w: 193.3, h: 293.7, zNear: 0.74, zFar: 0.889 },
  herb_drawer_chest: { x: 63.3, y: 328.0, w: 182.3, h: 194.7, zNear: 0.74, zFar: 0.877 },
  linen_chest: { x: 58.7, y: 330.7, w: 230.0, h: 190.3, zNear: 0.74, zFar: 0.913 },
  wood_crate: { x: 62.3, y: 369.7, w: 212.7, h: 154.0, zNear: 0.74, zFar: 0.848 },
  leather_trunks: { x: 65.0, y: 320.7, w: 211.0, h: 202.3, zNear: 0.74, zFar: 0.887 },
  wicker_basket: { x: 66.3, y: 376.7, w: 190.0, h: 145.3, zNear: 0.74, zFar: 0.863 },
  wood_bench: { x: 65.7, y: 315.7, w: 214.0, h: 206.7, zNear: 0.74, zFar: 0.918 },
  wood_table: { x: 65.7, y: 323.3, w: 238.0, h: 196.3, zNear: 0.74, zFar: 0.910 },
  wood_chair: { x: 66.7, y: 327.0, w: 162.3, h: 194.3, zNear: 0.74, zFar: 0.818 },
  step_stool: { x: 70.0, y: 368.3, w: 165.3, h: 151.0, zNear: 0.74, zFar: 0.828 },
  wood_cart: { x: 83.0, y: 358.0, w: 194.7, h: 142.0, zNear: 0.74, zFar: 0.905 },
  double_rack: { x: 63.0, y: 242.7, w: 160.7, h: 202.3, zNear: 0.74, zFar: 0.887 },
  wall_plank: { x: 66.3, y: 260.7, w: 151.3, h: 48.3, zNear: 0.74, zFar: 0.895 },
  wall_clock: { x: 117.6, y: 140.5, w: 62.7, h: 170.7, zNear: 0.8, zFar: 0.890 },
  arched_door: { x: 66.6, y: 155.6, w: 153.0, h: 359.3, zNear: 0.74, zFar: 0.957 },
  wood_window: { x: 66.3, y: 108.2, w: 130.7, h: 244.7, zNear: 0.74, zFar: 0.890 },
  wood_bed: { x: 5.0, y: 288.0, w: 488.3, h: 258.3, zNear: 0.68, zFar: 1.000 },
  wood_bed_front: { x: 5.7, y: 287.3, w: 498.0, h: 259.3, zNear: 0.68, zFar: 1.000 },
  wood_bed_angled: { x: 4.0, y: 287.3, w: 390.3, h: 260.0, zNear: 0.68, zFar: 1.000 },
};

export const hasWallLook = (decorId: string): boolean => decorId in WALL_LOOKS;

export const wallImgFor = (decorId: string): string => `/assets/sprites/decor_${decorId}_wall.webp`;

/** Where the wall sprite's opaque pixels sit inside its square box (object-contain), as fractions. */
export function wallFootprintFor(decorId: string): [number, number, number, number] | undefined {
  const L = WALL_LOOKS[decorId];
  if (!L) return undefined;
  const side = Math.max(L.w, L.h);
  const mx = (side - L.w) / 2 / side;
  const my = (side - L.h) / 2 / side;
  return [mx, my, 1 - mx, 1 - my];
}

const clampK = (L: WallLook, k: number) => Math.min(L.zNear / Z_MIN, Math.max(L.zFar, k));

/** The scale the piece has at its reference spot on the wall (k = 1). */
function baseScale(L: WallLook, defaultSizePx: number, sizeMult: number): number {
  return (Math.max(L.w, L.h) * (STAGE_W / BG_W)) / (defaultSizePx * sizeMult);
}

/** Placement (stage %, scale) of a piece slid along the wall by factor k (k = 1: reference spot). */
export function wallPlacement(
  decorId: string,
  side: WallSide,
  k: number,
  defaultSizePx: number,
  sizeMult: number,
): { xPercent: number; yPercent: number; scale: number } | null {
  const L = WALL_LOOKS[decorId];
  if (!L) return null;
  const kk = clampK(L, k);
  const cx0 = L.x + L.w / 2;
  const cy0 = L.y + L.h / 2;
  let cx = VP_X + (cx0 - VP_X) * kk;
  const cy = VP_Y + (cy0 - VP_Y) * kk;
  if (side === 'right') cx = BG_W - cx;
  const r = (v: number) => Math.round(v * 100) / 100;
  return {
    xPercent: r((cx / BG_W) * 100),
    yPercent: r((cy / BG_H) * 100),
    scale: Math.round(baseScale(L, defaultSizePx, sizeMult) * kk * 1000) / 1000,
  };
}

/** Slide factor that puts the piece's centre at the given stage x (%), on the given wall. */
export function wallKFromX(decorId: string, side: WallSide, xPercent: number): number {
  const L = WALL_LOOKS[decorId];
  if (!L) return 1;
  let cx = (xPercent / 100) * BG_W;
  if (side === 'right') cx = BG_W - cx;
  const cx0 = L.x + L.w / 2;
  return clampK(L, (cx - VP_X) / (cx0 - VP_X));
}

/** Slide factor matching a requested scale (resizing a wall piece slides it along the wall). */
export function wallKFromScale(
  decorId: string,
  scale: number,
  defaultSizePx: number,
  sizeMult: number,
): number {
  const L = WALL_LOOKS[decorId];
  if (!L) return 1;
  return clampK(L, scale / baseScale(L, defaultSizePx, sizeMult));
}
