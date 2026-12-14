// At bedtime (when no coat rack is placed) the keeper's folded cloak and witch hat rest on a
// small stool that appears on an empty patch of floor right beside the bed. While arranging the
// shop the player can drag it elsewhere; that spot is saved on the bed (PlacedShopItem.nightStool).

export const NIGHT_STOOL_SRC = '/assets/sprites/decor_stool_night_clothes.webp';
/** Width / height of the stool sprite (250x349). */
export const NIGHT_STOOL_ASPECT = 250 / 349;
/**
 * Sprite height (stool + folded cloak + hat) as a share of the keeper's standing height at the
 * same floor depth: the seat then comes up to about the keeper's knee.
 */
export const NIGHT_STOOL_KEEPER_RATIO = 0.5;
/** Limits for the player's own size tweak while arranging. */
export const NIGHT_STOOL_MIN_SCALE = 0.6;
export const NIGHT_STOOL_MAX_SCALE = 1.5;

// Keep in step with FULL_HEIGHT_MAX_PX / FULL_HEIGHT_PCT / spotDepth in PlayerFloorActivity.
const KEEPER_MAX_PX = 391;
const KEEPER_STAGE_PCT = 0.48;
const keeperDepth = (yPct: number) => 0.86 + Math.min(1, Math.max(0, (yPct - 79) / 16)) * 0.14;

/** The keeper's standing height (px) when their feet are at `floorY` px on a stage `stageH` px tall. */
export function keeperStandingHeightPx(stageH: number, floorY: number): number {
  if (stageH <= 0) return 0;
  return Math.min(KEEPER_MAX_PX, stageH * KEEPER_STAGE_PCT) * keeperDepth((floorY / stageH) * 100);
}

/** Stool sprite height (px) for legs standing at `floorY`, sized against the keeper rather than the bed. */
export function nightStoolHeightPx(stageH: number, floorY: number, scale = 1): number {
  const s = Math.min(NIGHT_STOOL_MAX_SCALE, Math.max(NIGHT_STOOL_MIN_SCALE, scale || 1));
  return keeperStandingHeightPx(stageH, floorY) * NIGHT_STOOL_KEEPER_RATIO * s;
}
/** Bottom share of the sprite that is the legs standing on the floor. */
const STOOL_FLOOR_BAND = 0.22;
const PAD = 6;

export interface FloorRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface NightStoolSpot {
  /** Stool centre x, in stage px. */
  cx: number;
  /** Where the stool legs touch the floor, in stage px. */
  bottom: number;
  /** True when the stool stands left of the bed. */
  leftOfBed: boolean;
}

/**
 * Picks an empty floor spot next to the bed for the clothes stool.
 * `bed` is the bed's opaque area; `obstacles` are the floor bands other pieces stand on
 * (the bed's own band may be included). All values are stage px.
 * Tries spots beside the bed first (closest first, right then left), then the bed's front corners.
 * Returns null when nothing near the bed is free.
 */
export function pickNightStoolSpot(opts: {
  bed: FloorRect;
  obstacles: FloorRect[];
  stoolW: number;
  stoolH: number;
  stageW: number;
  stageH: number;
  floorLineY: number;
}): NightStoolSpot | null {
  const { bed, obstacles, stoolW: w, stoolH: h, stageW, stageH, floorLineY } = opts;
  if (stageW <= 0 || stageH <= 0 || w <= 0 || h <= 0) return null;
  const bedH = bed.bottom - bed.top;
  const band = STOOL_FLOOR_BAND * h;

  const fits = (cx: number, bottom: number) => {
    const l = cx - w / 2;
    const r = cx + w / 2;
    if (l < 4 || r > stageW - 4) return false;
    if (bottom > stageH - 2 || bottom - h < 0) return false;
    if (bottom - band < floorLineY) return false;
    return obstacles.every(
      (o) => r + PAD <= o.left || l - PAD >= o.right || bottom + PAD <= o.top || bottom - band - PAD >= o.bottom,
    );
  };

  const candidates: NightStoolSpot[] = [];
  for (const gap of [8, 24, 48, 80]) {
    for (const dy of [-0.08 * bedH, 0, -0.18 * bedH, 0.05 * stageH]) {
      candidates.push({ cx: bed.right + gap + w / 2, bottom: bed.bottom + dy, leftOfBed: false });
      candidates.push({ cx: bed.left - gap - w / 2, bottom: bed.bottom + dy, leftOfBed: true });
    }
  }
  // In front of the bed's foot corners.
  for (const ahead of [band + PAD + 4, band + PAD + 30]) {
    candidates.push({ cx: bed.right - w / 2, bottom: bed.bottom + ahead, leftOfBed: false });
    candidates.push({ cx: bed.left + w / 2, bottom: bed.bottom + ahead, leftOfBed: true });
  }
  return candidates.find((c) => fits(c.cx, c.bottom)) ?? null;
}
