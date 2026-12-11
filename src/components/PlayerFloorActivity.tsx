import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlayerGender } from '../types/game';
import { KEEPER_FEET_EXTENT } from '../game/floorFootprints';

/**
 * The shop keeper going about their day: one pose at a time, shown at a random spot on the
 * shop floor and swapped every few seconds. Only the chosen gender's poses are used.
 * The keeper may stand anywhere on the open floor as long as their feet stay off the floor that
 * furniture stands on. The body may cover furniture behind it, or be covered by furniture in
 * front of it: whatever stands lower on the floor is drawn on top (see floorDepthZ).
 */
const POSES = ['broom', 'book', 'open', 'wave', 'potion', 'spell', 'herbs', 'read'] as const;
type Pose = (typeof POSES)[number];

// Feet positions (% of the shop scene) along the open floor. The middle spots sit on the back
// of the floor, above the dialogue box; the side spots stand beside it.
const FLOOR_CURVE = [
  { x: 13, y: 91 },
  { x: 23, y: 85 },
  { x: 32, y: 79 },
  { x: 44, y: 77 },
  { x: 57, y: 77 },
  { x: 68, y: 79 },
  { x: 78, y: 85 },
  { x: 88, y: 91 },
];

// Rows of feet positions (% of the scene height) stepped back and forward from the curve, so
// the keeper can also stand nearer the wall or nearer the viewer.
const ROW_OFFSETS = [-1.5, 0, 2.5, 5, 7.5];
// The idle message box sits at the bottom centre; feet there stay above it.
const MIDDLE_MAX_Y = 86;
const SIDE_MAX_Y = 91;

// Candidate spots every 1.5% across the floor, so there is still somewhere to stand when
// furniture covers part of it.
const FLOOR_SPOTS = (() => {
  const spots: { x: number; y: number }[] = [];
  for (let x = FLOOR_CURVE[0].x; x <= FLOOR_CURVE[FLOOR_CURVE.length - 1].x; x += 1.5) {
    const i = Math.max(0, FLOOR_CURVE.findIndex((p) => p.x >= x) - 1);
    const a = FLOOR_CURVE[i];
    const b = FLOOR_CURVE[Math.min(i + 1, FLOOR_CURVE.length - 1)];
    const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
    const curveY = a.y + (b.y - a.y) * t;
    const maxY = x > 30 && x < 70 ? MIDDLE_MAX_Y : SIDE_MAX_Y;
    const seen = new Set<number>();
    for (const dy of ROW_OFFSETS) {
      const y = Math.round(Math.min(curveY + dy, maxY) * 10) / 10;
      if (seen.has(y)) continue;
      seen.add(y);
      spots.push({ x, y });
    }
  }
  return spots;
})();

/**
 * Stacking order for things standing on the shop floor: the lower their base (in % of the scene
 * height), the nearer the viewer, so the higher they are drawn.
 */
export const floorDepthZ = (bottomPercent: number) => 100 + Math.round(bottomPercent * 10);

/** Something placed in the shop that the keeper should not stand inside. */
export interface FloorObstacle {
  xPercent: number; // centre
  yPercent: number; // centre
  sizePx: number; // drawn as a square box
  // Where the art's opaque pixels sit inside that box: [left, top, right, bottom] fractions.
  footprint?: [number, number, number, number];
}

// Only things that reach down into the floor area block a spot; pictures on the wall and things
// standing on a table or shelf don't.
export const FLOOR_LINE = 0.62;
// How far back from its front edge a piece covers the floor, as a share of its width, and at
// least this share of the scene height.
const FLOOR_DEPTH_RATIO = 0.22;
const FLOOR_DEPTH_MIN = 0.025;
// The feet cover this much floor front to back, as a share of the keeper's height.
const FEET_DEPTH_RATIO = 0.03;
// Clear gap (px) kept between the feet and the floor under any piece of furniture.
const FEET_MARGIN_PX = 6;
const DEFAULT_FOOTPRINT: [number, number, number, number] = [0.08, 0.08, 0.92, 0.92];

const FULL_HEIGHT = 'min(522px, 64%)'; // 2.25x the original 232px floor sprite
const SWAP_MIN_MS = 9000;
const SWAP_RANGE_MS = 5000;

interface Activity {
  id: number;
  pose: Pose;
  spot: number;
  flipped: boolean;
}

interface FloorContext {
  obstacles: FloorObstacle[];
  w: number;
  h: number;
  gender: 'female' | 'male';
}

const spotDepth = (y: number) => 0.88 + ((y - 77) / 14) * 0.12;

/** Pixels by which the keeper's feet, in this pose at this spot, step onto furniture's floor (0 = clear). */
const overlapAt = (ctx: FloorContext, spotIdx: number, pose: Pose, flipped: boolean): number => {
  const { obstacles, w, h, gender } = ctx;
  if (w <= 0 || h <= 0) return 0;
  const spot = FLOOR_SPOTS[spotIdx];
  const fx = (spot.x / 100) * w;
  const fy = (spot.y / 100) * h;
  const keeperH = Math.min(522, h * 0.64) * spotDepth(spot.y);
  const [el, er] = KEEPER_FEET_EXTENT[`${gender}_${pose}`] ?? [-0.12, 0.12];
  const left = fx + (flipped ? -er : el) * keeperH - FEET_MARGIN_PX;
  const right = fx + (flipped ? -el : er) * keeperH + FEET_MARGIN_PX;
  const feetTop = fy - FEET_DEPTH_RATIO * keeperH;
  let total = 0;
  for (const o of obstacles) {
    const [fl, ft, fr, fb] = o.footprint ?? DEFAULT_FOOTPRINT;
    const boxL = (o.xPercent / 100) * w - o.sizePx / 2;
    const boxT = (o.yPercent / 100) * h - o.sizePx / 2;
    const oL = boxL + fl * o.sizePx;
    const oR = boxL + fr * o.sizePx;
    const oT = boxT + ft * o.sizePx;
    const oB = boxT + fb * o.sizePx;
    if (oB < h * FLOOR_LINE) continue; // hangs on the wall above the floor
    // The floor this piece stands on: a band behind its lowest edge.
    const floorTop = Math.max(oT, oB - Math.max(FLOOR_DEPTH_RATIO * (oR - oL), FLOOR_DEPTH_MIN * h));
    if (feetTop > oB + FEET_MARGIN_PX || fy < floorTop - FEET_MARGIN_PX) continue;
    const xOverlap = Math.min(right, oR) - Math.max(left, oL);
    if (xOverlap > 0) total += xOverlap;
  }
  return total;
};

const shuffled = <T,>(list: readonly T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/**
 * Pick the next pose and spot. Only spots where the feet stay off every piece of furniture's
 * floor are used; if none exists anywhere, the spot with the least overlap is taken.
 */
const nextActivity = (prev: Activity | null, ctx: FloorContext): Activity => {
  const id = (prev?.id ?? 0) + 1;
  const poses = shuffled(POSES.filter((p) => p !== prev?.pose));
  let best: { pose: Pose; spot: number; flipped: boolean; cost: number } | null = null;
  for (const pose of poses) {
    for (const flipped of shuffled([false, true])) {
      const clear: number[] = [];
      FLOOR_SPOTS.forEach((_, i) => {
        const cost = overlapAt(ctx, i, pose, flipped);
        if (cost === 0) clear.push(i);
        else if (!best || cost < best.cost) best = { pose, spot: i, flipped, cost };
      });
      if (clear.length) {
        const far = prev
          ? clear.filter((i) => Math.abs(FLOOR_SPOTS[i].x - FLOOR_SPOTS[prev.spot].x) >= 12)
          : clear;
        const choices = far.length ? far : clear;
        return { id, pose, flipped, spot: choices[Math.floor(Math.random() * choices.length)] };
      }
    }
  }
  const fallback = best as { pose: Pose; spot: number; flipped: boolean } | null;
  return fallback
    ? { id, pose: fallback.pose, spot: fallback.spot, flipped: fallback.flipped }
    : { id, pose: POSES[0], spot: 0, flipped: false };
};

export const PlayerFloorActivity: React.FC<{
  playerGender: PlayerGender;
  obstacles?: FloorObstacle[];
}> = ({ playerGender, obstacles = [] }) => {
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

  const gender = playerGender === 'male' ? 'male' : 'female';
  const ctx: FloorContext = { obstacles, w: box.w, h: box.h, gender };
  const ctxRef = useRef(ctx);
  ctxRef.current = ctx;
  const obstacleKey = obstacles
    .map((o) => `${o.xPercent.toFixed(1)},${o.yPercent.toFixed(1)},${Math.round(o.sizePx)}`)
    .join('|');

  const [activity, setActivity] = useState<Activity>(() => nextActivity(null, ctx));

  useEffect(() => {
    const timer = window.setTimeout(
      () => setActivity((prev) => nextActivity(prev, ctxRef.current)),
      SWAP_MIN_MS + Math.random() * SWAP_RANGE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [activity.id]);

  // Move on at once if furniture now covers the keeper (or the stage was just measured).
  useEffect(() => {
    if (box.w <= 0 || box.h <= 0) return;
    if (overlapAt(ctxRef.current, activity.spot, activity.pose, activity.flipped) > 0) {
      setActivity((prev) => nextActivity(prev, ctxRef.current));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [obstacleKey, box.w, box.h, gender]);

  const spot = FLOOR_SPOTS[activity.spot];
  // Spots further back on the floor are drawn a little smaller.
  const depth = spotDepth(spot.y);

  return (
    <div ref={boxRef} className="pointer-events-none absolute inset-0">
    <AnimatePresence mode="wait">
      <motion.div
        key={activity.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
        style={{
          left: `${spot.x}%`,
          top: `${spot.y}%`,
          height: `calc(${FULL_HEIGHT} * ${depth.toFixed(3)})`,
          zIndex: floorDepthZ(spot.y),
        }}
        className="pointer-events-none absolute w-max -translate-x-1/2 -translate-y-full inline-flex items-end justify-center"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-[60%] h-4 rounded-[50%] blur-[3px]"
          style={{ background: 'radial-gradient(ellipse at center, rgba(40,28,18,0.34) 0%, rgba(40,28,18,0) 70%)' }}
        />
        <img
          src={`/assets/sprites/player_${gender}_${activity.pose}.webp`}
          alt={gender === 'male' ? 'Nam Phù Thủy đang làm việc trong tiệm' : 'Nữ Phù Thủy đang làm việc trong tiệm'}
          draggable={false}
          className="relative h-full w-auto max-w-none object-contain"
          style={{
            transform: activity.flipped ? 'scaleX(-1)' : undefined,
            filter: 'drop-shadow(0 0 6px rgba(232, 236, 240, 0.42)) drop-shadow(0 0 2px rgba(205, 212, 220, 0.32))',
          }}
        />
      </motion.div>
    </AnimatePresence>
    </div>
  );
};
