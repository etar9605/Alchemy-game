import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlayerGender } from '../types/game';
import {
  KEEPER_FEET_EXTENT,
  SeatAnchorPoint,
  SeatStyle,
  WALL_BED_SIT_BOX,
  getFloorOccupyTopFrac,
  wallBedSitSrc,
} from '../game/floorFootprints';
import { PlayerRestState } from '../game/timeSystem';

/**
 * The shop keeper going about their day: either standing on a verified obstacle-free patch
 * of the wooden floor or sitting on a placed chair, bench, stool, or bed edge at physically
 * accurate proportions.
 *
 * Nighttime progression:
 * - awake (07:00–22:00): standing work poses + sitting poses (reading, sorting herbs, resting)
 * - sleepy_cloak (22:00 until undressing, or pre-bed when no bed is placed): sleepy standing + sitting dozing (wearing cloak & hat)
 * - sleepy_undressed (45m before bedtime, only if a bed is placed): standing in home clothes (cloak & hat hung/folded nearby)
 * - sleeping (bedtime–07:00): hides here when a bed is placed; otherwise stays in cloak & hat and sleeps seated on any placed chair
 */
const AWAKE_STAND_POSES = ['broom', 'book', 'open', 'wave', 'potion', 'spell', 'herbs', 'read'] as const;
const SIT_POSES = ['sit_read', 'sit_herbs', 'sit_rest', 'sit_idle'] as const;
const STANDARD_SIT_POSES = ['sit_read', 'sit_herbs', 'sit_rest'] as const;
const SLEEPY_STAND_POSES = ['sleepy_home', 'sleepy_cloak'] as const;

type StandPose = (typeof AWAKE_STAND_POSES)[number] | (typeof SLEEPY_STAND_POSES)[number];
type SitPose = (typeof SIT_POSES)[number];
type Pose = StandPose | SitPose;

const isSitPose = (pose: Pose): pose is SitPose =>
  (SIT_POSES as readonly string[]).includes(pose);

// Dense 2D grid spanning the entire walkable wooden floor planks (both back aisle & foreground)
const FLOOR_SPOTS: { x: number; y: number }[] = (() => {
  const spots: { x: number; y: number }[] = [];
  for (let y = 79; y <= 95.1; y += 1.5) {
    const ry = Math.round(y * 10) / 10;
    for (let x = 10; x <= 90; x += 2) {
      spots.push({ x, y: ry });
    }
  }
  return spots;
})();

export const floorDepthZ = (bottomPercent: number) => 100 + Math.round(bottomPercent * 10);

export interface FloorObstacle {
  uid: string;
  decorId?: string;
  xPercent: number;
  yPercent: number;
  sizePx: number;
  footprint?: [number, number, number, number];
}

export interface FloorSeat {
  uid: string;
  decorId: string;
  xPercent: number;
  yPercent: number;
  sizePx: number;
  scale: number;
  flipped?: boolean;
  zIndex: number;
  anchors: SeatAnchorPoint[];
  floorY: number;
  seatStyle?: SeatStyle;
  isBed?: boolean;
}

export const FLOOR_LINE = 0.62;
const FEET_DEPTH_RATIO = 0.045;
const FEET_MARGIN_X = 12;
const FEET_MARGIN_Y = 6;
const OBSTACLE_PAD_X = 8;
const OBSTACLE_PAD_Y = 6;
const DEFAULT_FOOTPRINT: [number, number, number, number] = [0.08, 0.08, 0.92, 0.92];

const FULL_HEIGHT_MAX_PX = 391; // keep in step with PLAYER_BASE_HEIGHT_PX
const FULL_HEIGHT_PCT = 0.48;
const SWAP_MIN_MS = 9500;
const SWAP_RANGE_MS = 5000;

// Pixel-verified hip-to-seat underside contact points inside the trimmed sitting sprites
const SIT_HIP_ANCHOR: Record<'female' | 'male', { x: number; y: number }> = {
  female: { x: 0.5, y: 0.645 },
  male: { x: 0.52, y: 0.66 },
};
const STOOL_HIP_ANCHOR: Record<'female' | 'male', { x: number; y: number }> = {
  female: { x: 0.44, y: 0.65 },
  male: { x: 0.57, y: 0.64 },
};
const BED_HIP_ANCHOR: Record<'female' | 'male', { x: number; y: number }> = {
  female: { x: 0.47, y: 0.665 },
  male: { x: 0.49, y: 0.675 },
};
const BED_FRONT_HIP_ANCHOR: Record<'female' | 'male', { x: number; y: number }> = {
  female: { x: 0.5, y: 0.665 },
  male: { x: 0.5, y: 0.675 },
};
const BED_HOME_HIP_ANCHOR: Record<'female' | 'male', { x: number; y: number }> = {
  female: { x: 0.47, y: 0.635 },
  male: { x: 0.47, y: 0.635 },
};
const BED_FRONT_HOME_HIP_ANCHOR: Record<'female' | 'male', { x: number; y: number }> = {
  female: { x: 0.5, y: 0.635 },
  male: { x: 0.5, y: 0.645 },
};

// Sitting character is ~80% of standing height (bent thighs shorten vertical height while keeping head/torso 1:1)
const SIT_HEIGHT_RATIO = 0.8;
// Hatless home-clothes sprites are trimmed at the hair top (no tall witch hat), so scale by ~0.89 to match body size 1:1
const HOME_SIT_HEIGHT_MULT = 0.89;

type PoseStage = 'awake' | 'sleepy_cloak' | 'sleepy_home' | 'sleeping_chair';

type Activity =
  | {
      id: number;
      mode: 'stand';
      pose: StandPose;
      spot: number;
      flipped: boolean;
    }
  | {
      id: number;
      mode: 'sit';
      pose: SitPose;
      seatUid: string;
      anchorIdx: number;
      flipped: boolean;
    };

interface FloorContext {
  obstacles: FloorObstacle[];
  seats: FloorSeat[];
  w: number;
  h: number;
  gender: 'female' | 'male';
  poseStage: PoseStage;
  /** How much of the room is cut off at each side by the screen (stage px). */
  insetX: number;
  insetY: number;
}

// Generated from the keeper sprite files: [opaque left, opaque right, image width, opaque top],
// each as a fraction of the sprite height. Used to keep the whole keeper inside the visible screen.
const SPRITE_BOUNDS: Record<string, [number, number, number, number]> = {
  female_broom: [0.0, 0.724, 0.724, 0.0],
  female_book: [0.0, 0.55, 0.55, 0.0],
  female_open: [0.001, 0.651, 0.651, 0.0],
  female_wave: [0.0, 0.583, 0.583, 0.0],
  female_potion: [0.004, 0.447, 0.451, 0.004],
  female_spell: [0.0, 0.712, 0.715, 0.004],
  female_herbs: [0.004, 0.696, 0.698, 0.004],
  female_read: [0.004, 0.502, 0.506, 0.004],
  female_sleepy_home: [0.006, 0.36, 0.366, 0.117],
  female_sleepy_cloak: [0.012, 0.424, 0.43, 0.053],
  female_sit: [0.0, 0.58, 0.58, 0.0],
  female_stool: [0.0, 0.503, 0.503, 0.0],
  female_bed: [0.005, 0.598, 0.671, 0.005],
  female_bed_front: [0.0, 0.6, 0.6, 0.0],
  female_bed_home: [0.0, 0.471, 0.471, 0.0],
  female_bed_front_home: [0.0, 0.449, 0.449, 0.0],
  male_broom: [0.0, 0.586, 0.587, 0.0],
  male_book: [0.0, 0.552, 0.552, 0.001],
  male_open: [0.0, 0.668, 0.668, 0.0],
  male_wave: [0.0, 0.622, 0.622, 0.0],
  male_potion: [0.004, 0.402, 0.405, 0.003],
  male_spell: [0.004, 0.731, 0.735, 0.004],
  male_herbs: [0.003, 0.676, 0.68, 0.003],
  male_read: [0.004, 0.489, 0.493, 0.004],
  male_sleepy_home: [0.005, 0.302, 0.308, 0.005],
  male_sleepy_cloak: [0.006, 0.459, 0.464, 0.005],
  male_sit: [0.0, 0.502, 0.502, 0.0],
  male_stool: [0.0, 0.439, 0.439, 0.0],
  male_bed: [0.005, 0.669, 0.709, 0.004],
  male_bed_front: [0.0, 0.602, 0.602, 0.0],
  male_bed_front_home: [0.0, 0.418, 0.418, 0.0],
};
const SCREEN_MARGIN = 6;

/**
 * Where the keeper's opaque pixels land, given where the sprite's left edge is drawn.
 * The keeper is a person, not furniture: unlike decor (which may hang 2/3 outside the frame),
 * the whole body has to stay inside the part of the room the player can actually see.
 */
const keeperFitsScreen = (
  ctx: FloorContext,
  key: string,
  imgLeft: number,
  imgTop: number,
  spriteH: number,
  flipped: boolean,
): boolean => {
  const b = SPRITE_BOUNDS[key];
  if (!b) return true;
  const [x0, x1, wFrac, y0] = b;
  const imgW = wFrac * spriteH;
  const opaqueL = imgLeft + (flipped ? imgW - x1 * spriteH : x0 * spriteH);
  const opaqueR = imgLeft + (flipped ? imgW - x0 * spriteH : x1 * spriteH);
  const opaqueT = imgTop + y0 * spriteH;
  const opaqueB = imgTop + spriteH;
  return (
    opaqueL >= ctx.insetX + SCREEN_MARGIN &&
    opaqueR <= ctx.w - ctx.insetX - SCREEN_MARGIN &&
    opaqueT >= ctx.insetY + SCREEN_MARGIN &&
    opaqueB <= ctx.h - ctx.insetY - 2
  );
};

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

const spotDepth = (yPct: number) => 0.86 + clamp((yPct - 79) / 16, 0, 1) * 0.14;

const getObstacleBox = (o: FloorObstacle, w: number, h: number) => {
  const [fl, ft, fr, fb] = o.footprint ?? DEFAULT_FOOTPRINT;
  const boxL = (o.xPercent / 100) * w - o.sizePx / 2;
  const boxT = (o.yPercent / 100) * h - o.sizePx / 2;
  const oL = boxL + fl * o.sizePx;
  const oR = boxL + fr * o.sizePx;
  const oT = boxT + ft * o.sizePx;
  const oB = boxT + fb * o.sizePx;
  const occTop = oT + getFloorOccupyTopFrac(o.decorId) * (oB - oT);
  return { oL, oT, oR, oB, occTop };
};

/**
 * Returns 0 if the standing spot is 100% clear of all floor furniture footprints and
 * foreground visual occlusion; returns a positive penalty otherwise.
 */
const standCollisionCost = (
  ctx: FloorContext,
  spotIdx: number,
  pose: StandPose,
  flipped: boolean,
): number => {
  const { obstacles, w, h, gender } = ctx;
  if (w <= 0 || h <= 0) return 0;

  const spot = FLOOR_SPOTS[spotIdx];
  const fx = (spot.x / 100) * w;
  const fy = (spot.y / 100) * h;
  const keeperH = Math.min(FULL_HEIGHT_MAX_PX, h * FULL_HEIGHT_PCT) * spotDepth(spot.y);

  // Keep the whole keeper (broom, book and hat included) inside the visible screen
  const imgW = (SPRITE_BOUNDS[`${gender}_${pose}`]?.[2] ?? 0.5) * keeperH;
  if (!keeperFitsScreen(ctx, `${gender}_${pose}`, fx - imgW / 2, fy - keeperH, keeperH, flipped)) {
    return 100_000;
  }

  const [el, er] = KEEPER_FEET_EXTENT[`${gender}_${pose}`] ?? [-0.12, 0.12];
  const footL = fx + (flipped ? -er : el) * keeperH - FEET_MARGIN_X;
  const footR = fx + (flipped ? -el : er) * keeperH + FEET_MARGIN_X;
  const footT = fy - FEET_DEPTH_RATIO * keeperH - FEET_MARGIN_Y;
  const footB = fy + FEET_MARGIN_Y;

  const bodyL = fx - 0.14 * keeperH;
  const bodyR = fx + 0.14 * keeperH;

  let total = 0;

  for (const o of obstacles) {
    const { oL, oT, oR, oB, occTop } = getObstacleBox(o, w, h);
    if (oB < h * FLOOR_LINE) continue;

    // 1. Solid occupied floor footprint check — NEVER stand inside any object's floor area
    const xOv = Math.min(footR, oR + OBSTACLE_PAD_X) - Math.max(footL, oL - OBSTACLE_PAD_X);
    const yOv = Math.min(footB, oB + OBSTACLE_PAD_Y) - Math.max(footT, occTop - OBSTACLE_PAD_Y);
    if (xOv > 0 && yOv > 0) {
      total += 5000 + xOv * yOv;
      continue;
    }

    // 2. Foreground occlusion guard — don't hide clipped behind a large foreground bed/cauldron/bench
    if (oB > fy + 4 && oT < fy - 0.14 * keeperH) {
      const bodyOv = Math.min(bodyR, oR) - Math.max(bodyL, oL);
      if (bodyOv > 0) {
        total += 1200 + bodyOv * 25;
      }
    }
  }

  return total;
};

interface ComputedSeatPlacement {
  seat: FloorSeat;
  seatPxX: number;
  seatPxY: number;
  sitH: number;
  bootBottomPxY: number;
  hipXFrac: number;
  hipYFrac: number;
}

const computeSeatPlacement = (
  seat: FloorSeat,
  anchorIdx: number,
  ctx: FloorContext,
  flipped: boolean,
): ComputedSeatPlacement | null => {
  const { w, h, gender, obstacles } = ctx;
  if (w <= 0 || h <= 0) return null;
  const anchor = seat.anchors[anchorIdx];
  if (!anchor) return null;

  // Reject seats scaled to unrealistic tiny or giant extremes
  if (seat.scale < 0.55 || seat.scale > 2.4) return null;

  const boxL = (seat.xPercent / 100) * w - seat.sizePx / 2;
  const boxT = (seat.yPercent / 100) * h - seat.sizePx / 2;
  const ax = seat.flipped ? 1 - anchor.x : anchor.x;
  const seatPxX = boxL + ax * seat.sizePx;
  const seatPxY = boxT + anchor.y * seat.sizePx;
  const seatFloorPxY = boxT + seat.floorY * seat.sizePx;

  // Must actually rest on the floor zone and have the seat cushion clearly inside the visible room
  if (seatFloorPxY < h * FLOOR_LINE) return null;
  if (seatPxX < w * 0.06 || seatPxX > w * 0.94) return null;
  if (seatPxY < h * 0.3 || seatPxY > h * 0.89) return null;

  if (seat.seatStyle === 'bed_wall') {
    // A wall-look bed swaps in a whole picture of itself with the MC on it: the body's place is fixed in the box.
    const kind = ctx.poseStage === 'sleepy_home' ? 'home' : 'read';
    const body = WALL_BED_SIT_BOX[seat.decorId]?.[kind];
    if (!body) return null;
    const [bx0, bx1, by0, by1] = body;
    const left = boxL + (seat.flipped ? 1 - bx1 : bx0) * seat.sizePx;
    const right = boxL + (seat.flipped ? 1 - bx0 : bx1) * seat.sizePx;
    const top = boxT + by0 * seat.sizePx;
    const bottom = boxT + by1 * seat.sizePx;
    if (
      left < ctx.insetX + SCREEN_MARGIN ||
      right > w - ctx.insetX - SCREEN_MARGIN ||
      top < ctx.insetY + SCREEN_MARGIN ||
      bottom > h - ctx.insetY - 2
    ) {
      return null;
    }
    const sitH = bottom - top;
    return { seat, seatPxX, seatPxY, sitH, bootBottomPxY: bottom, hipXFrac: 0.5, hipYFrac: (seatPxY - top) / Math.max(sitH, 1) };
  }

  const seatFloorPct = clamp((seatFloorPxY / h) * 100, 74, 96);
  const standingH = Math.min(FULL_HEIGHT_MAX_PX, h * FULL_HEIGHT_PCT) * spotDepth(seatFloorPct);
  const isHomeBedSit = ctx.poseStage === 'sleepy_home' && Boolean(seat.isBed);
  const sitH = standingH * SIT_HEIGHT_RATIO * (isHomeBedSit ? HOME_SIT_HEIGHT_MULT : 1);

  const hip = isHomeBedSit
    ? seat.seatStyle === 'bed_front'
      ? BED_FRONT_HOME_HIP_ANCHOR[gender]
      : BED_HOME_HIP_ANCHOR[gender]
    : seat.seatStyle === 'bed_front'
      ? BED_FRONT_HIP_ANCHOR[gender]
      : seat.seatStyle === 'bed'
        ? BED_HIP_ANCHOR[gender]
        : seat.seatStyle === 'stool'
          ? STOOL_HIP_ANCHOR[gender]
          : SIT_HIP_ANCHOR[gender];
  const hipXFrac = flipped ? 1 - hip.x : hip.x;
  const hipYFrac = hip.y;

  const headTopPxY = seatPxY - hipYFrac * sitH;
  const bootBottomPxY = seatPxY + (1 - hipYFrac) * sitH;

  // The whole seated keeper must stay inside the visible screen
  const sitStylePrefix = isHomeBedSit
    ? seat.seatStyle === 'bed_front'
      ? 'bed_front_home'
      : 'bed_home'
    : seat.seatStyle === 'bed_front'
      ? 'bed_front'
      : seat.seatStyle === 'bed'
        ? 'bed'
        : seat.seatStyle === 'stool'
          ? 'stool'
          : 'sit';
  const sitKey = `${gender}_${sitStylePrefix}`;
  const sitImgW = (SPRITE_BOUNDS[sitKey]?.[2] ?? 0.55) * sitH;
  if (!keeperFitsScreen(ctx, sitKey, seatPxX - hipXFrac * sitImgW, headTopPxY, sitH, flipped)) return null;

  // Ensure no OTHER floor furniture sits directly on top of this cushion or blocks the seated legs
  const legL = seatPxX - 0.11 * sitH;
  const legR = seatPxX + 0.11 * sitH;
  for (const o of obstacles) {
    if (o.uid === seat.uid) continue;
    const { oL, oT, oR, oB, occTop } = getObstacleBox(o, w, h);
    if (oB < h * FLOOR_LINE) continue;

    // Obstacle covering the exact cushion spot itself
    const cushionHitX = seatPxX >= oL - 4 && seatPxX <= oR + 4;
    const cushionHitY = seatPxY >= oT && seatPxY <= oB;
    if (cushionHitX && cushionHitY && oB >= seatFloorPxY - 12) {
      return null;
    }

    // Foreground obstacle heavily overlapping the seated legs/boots directly in front of this cushion
    if (oB > seatFloorPxY - 4) {
      const legOvX = Math.min(legR, oR) - Math.max(legL, oL);
      const legOvY = Math.min(bootBottomPxY, oB) - Math.max(seatPxY + 10, occTop);
      if (legOvX > 18 && legOvY > 18) {
        return null;
      }
    }
  }

  return { seat, seatPxX, seatPxY, sitH, bootBottomPxY, hipXFrac, hipYFrac };
};

const shuffled = <T,>(list: readonly T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

const getEligibleSitPoses = (
  gender: 'female' | 'male',
  poseStage: PoseStage,
  seat: FloorSeat,
): readonly SitPose[] => {
  if (seat.seatStyle === 'bed_wall') {
    // Wall-look beds have two pictures: resting in home clothes before bed, and reading in the witch outfit by day.
    if (poseStage === 'sleepy_home') return ['sit_rest'];
    if (poseStage === 'awake') return ['sit_read'];
    return [];
  }
  if (poseStage === 'sleepy_home') {
    if (!seat.isBed) return [];
    if (seat.seatStyle === 'bed_front') {
      return gender === 'female' ? ['sit_rest'] : ['sit_rest', 'sit_herbs', 'sit_read'];
    }
    if (seat.seatStyle === 'bed') {
      return gender === 'female' ? ['sit_read', 'sit_herbs'] : [];
    }
    return [];
  }
  if (poseStage === 'sleepy_cloak' || poseStage === 'sleeping_chair') {
    return ['sit_rest'];
  }
  return seat.seatStyle === 'bed' ? SIT_POSES : STANDARD_SIT_POSES;
};

const pickSeatActivity = (
  id: number,
  prev: Activity | null,
  ctx: FloorContext,
): Activity | null => {
  if (ctx.seats.length === 0 || ctx.w <= 0 || ctx.h <= 0) return null;

  // Group valid cushion options per seat piece so EVERY eligible seat gets an equal fair chance!
  const perSeatOptions: { seat: FloorSeat; anchorIdx: number; flipped: boolean; poses: readonly SitPose[] }[][] = [];
  for (const seat of ctx.seats) {
    const poses = getEligibleSitPoses(ctx.gender, ctx.poseStage, seat);
    if (poses.length === 0) continue;
    const optionsForThisSeat: { seat: FloorSeat; anchorIdx: number; flipped: boolean; poses: readonly SitPose[] }[] = [];
    const anchorIndices = shuffled(seat.anchors.map((_, idx) => idx));
    for (const anchorIdx of anchorIndices) {
      const anchor = seat.anchors[anchorIdx];
      const flipOrder =
        anchor.forceFlip !== undefined
          ? [anchor.forceFlip !== Boolean(seat.flipped)]
          : shuffled([false, true]);
      for (const flipped of flipOrder) {
        if (computeSeatPlacement(seat, anchorIdx, ctx, flipped)) {
          optionsForThisSeat.push({ seat, anchorIdx, flipped, poses });
          break;
        }
      }
    }
    if (optionsForThisSeat.length > 0) {
      perSeatOptions.push(optionsForThisSeat);
    }
  }

  if (perSeatOptions.length === 0) return null;

  // Prefer switching to a different seat piece if multiple seats are available
  const prevSeatUid = prev?.mode === 'sit' ? prev.seatUid : null;
  const freshSeats =
    prevSeatUid && perSeatOptions.length > 1
      ? perSeatOptions.filter((opts) => opts[0].seat.uid !== prevSeatUid)
      : perSeatOptions;
  const seatGroup = freshSeats[Math.floor(Math.random() * freshSeats.length)];
  const chosenOption = seatGroup[Math.floor(Math.random() * seatGroup.length)];

  const pool = chosenOption.poses;
  const prevSitPose = prev?.mode === 'sit' ? prev.pose : null;
  const poseChoices = pool.filter((p) => p !== prevSitPose);
  const chosenPose =
    poseChoices.length > 0
      ? poseChoices[Math.floor(Math.random() * poseChoices.length)]
      : pool[0];

  return {
    id,
    mode: 'sit',
    pose: chosenPose,
    seatUid: chosenOption.seat.uid,
    anchorIdx: chosenOption.anchorIdx,
    flipped: chosenOption.flipped,
  };
};

const nextActivity = (prev: Activity | null, ctx: FloorContext): Activity => {
  const id = (prev?.id ?? 0) + 1;

  const canAttemptSit =
    ctx.seats.length > 0 &&
    ctx.seats.some((s) => getEligibleSitPoses(ctx.gender, ctx.poseStage, s).length > 0);

  const sitChance =
    ctx.poseStage === 'sleeping_chair'
      ? 1
      : ctx.poseStage === 'sleepy_home'
        ? 0.58
        : ctx.poseStage === 'sleepy_cloak'
          ? 0.5
          : 0.42;

  if (canAttemptSit && Math.random() < sitChance) {
    const sat = pickSeatActivity(id, prev, ctx);
    if (sat) return sat;
  }

  // Search for a 100% obstacle-free standing spot (stay dressed in hat & cloak when no bed is placed)
  const standPool: readonly StandPose[] =
    ctx.poseStage === 'sleepy_cloak' || ctx.poseStage === 'sleeping_chair'
      ? ['sleepy_cloak']
      : ctx.poseStage === 'sleepy_home'
        ? ['sleepy_home']
        : AWAKE_STAND_POSES;

  const prevStandPose = prev?.mode === 'stand' ? prev.pose : null;
  const candidates = standPool.filter((p) => p !== prevStandPose);
  const poses = shuffled(candidates.length > 0 ? candidates : standPool);

  let best: { pose: StandPose; spot: number; flipped: boolean; cost: number } | null = null;
  for (const pose of poses) {
    for (const flipped of shuffled([false, true])) {
      const clear: number[] = [];
      FLOOR_SPOTS.forEach((_, i) => {
        const cost = standCollisionCost(ctx, i, pose, flipped);
        if (cost === 0) clear.push(i);
        else if (!best || cost < best.cost) best = { pose, spot: i, flipped, cost };
      });
      if (clear.length > 0) {
        const far =
          prev?.mode === 'stand'
            ? clear.filter((i) => Math.abs(FLOOR_SPOTS[i].x - FLOOR_SPOTS[prev.spot].x) >= 12)
            : clear;
        const choices = far.length > 0 ? far : clear;
        return {
          id,
          mode: 'stand',
          pose,
          flipped,
          spot: choices[Math.floor(Math.random() * choices.length)],
        };
      }
    }
  }

  // If the entire floor is packed with furniture and no standing spot is completely clear,
  // prefer sitting on an available unblocked seat before falling back to minimum-cost standing!
  if (canAttemptSit) {
    const sat = pickSeatActivity(id, prev, ctx);
    if (sat) return sat;
  }

  const fallback = best as { pose: StandPose; spot: number; flipped: boolean } | null;
  return fallback
    ? { id, mode: 'stand', pose: fallback.pose, spot: fallback.spot, flipped: fallback.flipped }
    : { id, mode: 'stand', pose: standPool[0], spot: FLOOR_SPOTS.length - 1, flipped: false };
};

export const PlayerFloorActivity: React.FC<{
  playerGender: PlayerGender;
  obstacles?: FloorObstacle[];
  seats?: FloorSeat[];
  restState?: PlayerRestState;
  hasPlacedBed?: boolean;
  sleepsInOtherRoom?: boolean;
  /** Stage px cut off by the screen on each side (left/right and top/bottom). */
  visibleInset?: { x: number; y: number };
}> = ({
  playerGender,
  obstacles = [],
  seats = [],
  restState = 'awake',
  hasPlacedBed = false,
  sleepsInOtherRoom = false,
  visibleInset,
}) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const gender: 'female' | 'male' = playerGender === 'male' ? 'male' : 'female';
  const sleepsInBed = hasPlacedBed || sleepsInOtherRoom;
  const poseStage: PoseStage =
    restState === 'sleeping' && !sleepsInBed
      ? 'sleeping_chair'
      : restState === 'sleepy_cloak' || (restState === 'sleepy_undressed' && !hasPlacedBed)
        ? 'sleepy_cloak'
        : restState === 'sleepy_undressed'
          ? 'sleepy_home'
          : 'awake';

  const insetX = Math.max(0, visibleInset?.x ?? 0);
  const insetY = Math.max(0, visibleInset?.y ?? 0);
  const ctx: FloorContext = { obstacles, seats, w: box.w, h: box.h, gender, poseStage, insetX, insetY };
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;

  const layoutKey = [
    obstacles
      .map((o) => `${o.uid}:${o.xPercent.toFixed(1)},${o.yPercent.toFixed(1)},${Math.round(o.sizePx)}`)
      .join('|'),
    seats
      .map(
        (s) =>
          `${s.uid}:${s.xPercent.toFixed(1)},${s.yPercent.toFixed(1)},${Math.round(s.sizePx)},${s.flipped ? 1 : 0}`,
      )
      .join('|'),
  ].join('::');

  const [activity, setActivity] = useState<Activity>(() => nextActivity(null, ctx));

  // Transition immediately whenever rest stage changes (or when box becomes measured so a chair can be picked)
  useEffect(() => {
    const hasAnySeat = seats.length > 0 && box.w > 0 && box.h > 0;
    const currentSitSeat =
      activity.mode === 'sit' ? seats.find((s) => s.uid === activity.seatUid) : undefined;
    const matchesStage =
      poseStage === 'sleeping_chair'
        ? (activity.mode === 'sit' && activity.pose === 'sit_rest') ||
          (!hasAnySeat && activity.mode === 'stand' && activity.pose === 'sleepy_cloak')
        : poseStage === 'sleepy_cloak'
          ? (activity.mode === 'stand' && activity.pose === 'sleepy_cloak') ||
            (activity.mode === 'sit' && activity.pose === 'sit_rest')
          : poseStage === 'sleepy_home'
            ? (activity.mode === 'stand' && activity.pose === 'sleepy_home') ||
              (activity.mode === 'sit' &&
                Boolean(currentSitSeat) &&
                getEligibleSitPoses(gender, 'sleepy_home', currentSitSeat!).includes(activity.pose))
            : (activity.mode === 'stand' &&
                (AWAKE_STAND_POSES as readonly string[]).includes(activity.pose)) ||
              (activity.mode === 'sit' && isSitPose(activity.pose));
    if (!matchesStage) {
      setActivity((prev) => nextActivity(prev, ctxRef.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poseStage, gender, seats.length, box.w > 0, box.h > 0]);

  // Swap pose & location periodically (stay peacefully seated while sleeping on a chair)
  useEffect(() => {
    if (poseStage === 'sleeping_chair' && activity.mode === 'sit') return;
    if (restState === 'sleeping' && sleepsInBed) return;
    const timer = window.setTimeout(
      () => setActivity((prev) => nextActivity(prev, ctxRef.current)),
      SWAP_MIN_MS + Math.random() * SWAP_RANGE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [activity.id, activity.mode, poseStage, restState, sleepsInBed]);

  // Re-validate current spot/seat whenever furniture layout or viewport size changes
  useEffect(() => {
    if (box.w <= 0 || box.h <= 0) return;
    if (activity.mode === 'stand') {
      if (standCollisionCost(ctxRef.current, activity.spot, activity.pose, activity.flipped) > 0) {
        setActivity((prev) => nextActivity(prev, ctxRef.current));
      }
    } else {
      const targetSeat = seats.find((s) => s.uid === activity.seatUid);
      if (
        !targetSeat ||
        !getEligibleSitPoses(gender, poseStage, targetSeat).includes(activity.pose) ||
        !computeSeatPlacement(targetSeat, activity.anchorIdx, ctxRef.current, activity.flipped)
      ) {
        setActivity((prev) => nextActivity(prev, ctxRef.current));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layoutKey, box.w, box.h, gender, Math.round(insetX), Math.round(insetY)]);

  const hideForBedSleep = restState === 'sleeping' && sleepsInBed;

  const poseAlt = (() => {
    const who = gender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy';
    if (activity.mode === 'sit') {
      if (poseStage === 'sleeping_chair') return `${who} đang ngủ gật trên ghế trong trang phục phù thủy`;
      if (poseStage === 'sleepy_home') {
        if (activity.pose === 'sit_read') return `${who} đang ngồi đọc sách trên giường trước giờ ngủ`;
        if (activity.pose === 'sit_herbs') return `${who} đang ngồi nhặt thảo dược trên giường trước giờ ngủ`;
        return `${who} đang ngồi nghỉ trên mép giường chuẩn bị đi ngủ`;
      }
      if (activity.pose === 'sit_idle') return `${who} đang ngồi thư giãn trên mép giường`;
      if (activity.pose === 'sit_read') return `${who} đang ngồi đọc sách chờ khách`;
      if (activity.pose === 'sit_herbs') return `${who} đang ngồi nhặt thảo dược`;
      return `${who} đang ngồi nhắm mắt nghỉ ngơi`;
    }
    if (poseStage === 'sleeping_chair') return `${who} đang ngủ gật lúc đêm khuya`;
    if (poseStage === 'sleepy_home') return `${who} đã cởi mũ và áo choàng, chuẩn bị đi ngủ`;
    if (poseStage === 'sleepy_cloak') return `${who} đang ngái ngủ lúc đêm khuya`;
    return `${who} đang làm việc trong tiệm`;
  })();

  let renderContent: React.ReactNode = null;

  if (!hideForBedSleep && box.w > 0 && box.h > 0) {
    if (activity.mode === 'sit') {
      const targetSeat = seats.find((s) => s.uid === activity.seatUid);
      const placed = targetSeat
        ? computeSeatPlacement(targetSeat, activity.anchorIdx, ctx, activity.flipped)
        : null;
      if (placed && placed.seat.seatStyle === 'bed_wall') {
        // The whole bed with the MC on it, drawn over the bed in the same square box so they line up exactly
        const s = placed.seat;
        renderContent = (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
            style={{
              left: `${(s.xPercent / 100) * box.w - s.sizePx / 2}px`,
              top: `${(s.yPercent / 100) * box.h - s.sizePx / 2}px`,
              width: `${s.sizePx}px`,
              height: `${s.sizePx}px`,
              zIndex: s.zIndex + 2,
            }}
            className="pointer-events-none absolute"
          >
            <img
              src={wallBedSitSrc(s.decorId, gender, poseStage === 'sleepy_home' ? 'home' : 'read')}
              alt={poseAlt}
              draggable={false}
              className="h-full w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
              style={{ transform: s.flipped ? 'scaleX(-1)' : undefined }}
            />
          </motion.div>
        );
      } else if (placed) {
        renderContent = (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeInOut' }}
            style={{
              left: `${placed.seatPxX}px`,
              top: `${placed.seatPxY}px`,
              height: `${placed.sitH}px`,
              transform: `translate(${(-placed.hipXFrac * 100).toFixed(2)}%, ${(-placed.hipYFrac * 100).toFixed(2)}%)`,
              zIndex: placed.seat.zIndex + 2,
            }}
            className="pointer-events-none absolute w-max inline-flex items-end justify-center"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 w-[50%] h-3.5 rounded-[50%] blur-[3px]"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(40,28,18,0.28) 0%, rgba(40,28,18,0) 70%)',
              }}
            />
            <img
              src={`/assets/sprites/player_${gender}_${activity.pose.replace(
                /^sit_/,
                poseStage === 'sleepy_home' && placed.seat.isBed
                  ? placed.seat.seatStyle === 'bed_front'
                    ? 'bed_front_home_'
                    : 'bed_home_'
                  : placed.seat.seatStyle === 'bed_front'
                    ? 'bed_front_'
                    : placed.seat.seatStyle === 'bed'
                      ? 'bed_'
                      : placed.seat.seatStyle === 'stool'
                        ? 'stool_'
                        : 'sit_',
              )}.webp`}
              alt={poseAlt}
              draggable={false}
              className="relative h-full w-auto max-w-none object-contain"
              style={{
                transform: activity.flipped ? 'scaleX(-1)' : undefined,
                filter:
                  'drop-shadow(0 0 6px rgba(232, 236, 240, 0.4)) drop-shadow(0 3px 5px rgba(40, 28, 18, 0.25))',
              }}
            />
            {poseStage === 'sleeping_chair' && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-[6%] right-[8%] rounded-full bg-[#1e1b4b]/80 border border-[#c4b5fd]/50 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#e9d5ff] shadow animate-pulse"
              >
                Zzz
              </span>
            )}
          </motion.div>
        );
      }
    } else {
      const spot = FLOOR_SPOTS[activity.spot] ?? FLOOR_SPOTS[0];
      const depth = spotDepth(spot.y);
      const keeperH = Math.min(FULL_HEIGHT_MAX_PX, box.h * FULL_HEIGHT_PCT) * depth;

      renderContent = (
        <motion.div
          key={activity.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
          style={{
            left: `${spot.x}%`,
            top: `${spot.y}%`,
            height: `${keeperH}px`,
            zIndex: floorDepthZ(spot.y),
          }}
          className="pointer-events-none absolute w-max -translate-x-1/2 -translate-y-full inline-flex items-end justify-center"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-[60%] h-4 rounded-[50%] blur-[3px]"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(40,28,18,0.34) 0%, rgba(40,28,18,0) 70%)',
            }}
          />
          <img
            src={`/assets/sprites/player_${gender}_${activity.pose}.webp`}
            alt={poseAlt}
            draggable={false}
            className="relative h-full w-auto max-w-none object-contain"
            style={{
              transform: activity.flipped ? 'scaleX(-1)' : undefined,
              filter:
                'drop-shadow(0 0 6px rgba(232, 236, 240, 0.42)) drop-shadow(0 0 2px rgba(205, 212, 220, 0.32))',
            }}
          />
        </motion.div>
      );
    }
  }

  return (
    <div ref={boxRef} className="pointer-events-none absolute inset-0">
      {/* Cross-fade: the new pose fades in while the old one fades out, so the keeper never blinks out. */}
      <AnimatePresence>{renderContent}</AnimatePresence>
    </div>
  );
};
