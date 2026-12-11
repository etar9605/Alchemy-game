import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlayerGender } from '../types/game';

/**
 * The shop keeper going about their day: one pose at a time, shown at a random spot on the
 * shop floor and swapped every few seconds. Only the chosen gender's poses are used.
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

// Candidate spots every 3% along the curve, so there is still somewhere to stand when
// furniture covers part of the floor.
const FLOOR_SPOTS = (() => {
  const spots: { x: number; y: number }[] = [];
  for (let x = FLOOR_CURVE[0].x; x <= FLOOR_CURVE[FLOOR_CURVE.length - 1].x; x += 3) {
    const i = Math.max(0, FLOOR_CURVE.findIndex((p) => p.x >= x) - 1);
    const a = FLOOR_CURVE[i];
    const b = FLOOR_CURVE[Math.min(i + 1, FLOOR_CURVE.length - 1)];
    const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
    spots.push({ x, y: a.y + (b.y - a.y) * t });
  }
  return spots;
})();

/** Something placed in the shop that the keeper should not stand inside. */
export interface FloorObstacle {
  xPercent: number; // centre
  yPercent: number; // centre
  sizePx: number; // drawn as a square box
}

// How much of the sprite's box the body really fills, side to side.
const BODY_WIDTH_RATIO = 0.3;
// Only things that reach down into the floor area block a spot; pictures on the wall don't.
const FLOOR_LINE = 0.55;
// Feet this far (px) in front of a piece's bottom edge read as standing in front of it.
const FRONT_MARGIN_PX = 14;

const FULL_HEIGHT = 'min(522px, 64%)'; // 2.25x the original 232px floor sprite
const SWAP_MIN_MS = 9000;
const SWAP_RANGE_MS = 5000;

interface Activity {
  id: number;
  pose: Pose;
  spot: number;
  flipped: boolean;
}

const pickOther = (count: number, current: number) => {
  if (count <= 1) return 0;
  const next = Math.floor(Math.random() * (count - 1));
  return next >= current ? next + 1 : next;
};

const spotDepth = (y: number) => 0.88 + ((y - 77) / 14) * 0.12;

/** Spots whose standing keeper would not overlap any furniture, given the stage size. */
const freeSpots = (obstacles: FloorObstacle[], w: number, h: number): number[] => {
  if (w <= 0 || h <= 0) return FLOOR_SPOTS.map((_, i) => i);
  const blockers = obstacles
    .map((o) => ({
      cx: (o.xPercent / 100) * w,
      half: o.sizePx * 0.42, // furniture art rarely fills its whole box
      bottom: (o.yPercent / 100) * h + o.sizePx * 0.46,
    }))
    .filter((o) => o.bottom > h * FLOOR_LINE);
  const fullH = Math.min(522, h * 0.64);
  const free: number[] = [];
  FLOOR_SPOTS.forEach((spot, i) => {
    const fx = (spot.x / 100) * w;
    const fy = (spot.y / 100) * h;
    const halfBody = (fullH * spotDepth(spot.y) * BODY_WIDTH_RATIO) / 2;
    const hit = blockers.some(
      (o) => Math.abs(fx - o.cx) < halfBody + o.half && fy < o.bottom + FRONT_MARGIN_PX,
    );
    if (!hit) free.push(i);
  });
  return free;
};

const nextActivity = (prev: Activity | null, allowed: number[]): Activity => {
  const poseIdx = pickOther(POSES.length, prev ? POSES.indexOf(prev.pose) : -1);
  // Prefer a free spot that is clearly somewhere else; fall back to any free spot, then any spot.
  const pool = allowed.length ? allowed : FLOOR_SPOTS.map((_, i) => i);
  const far = prev ? pool.filter((i) => Math.abs(FLOOR_SPOTS[i].x - FLOOR_SPOTS[prev.spot].x) >= 12) : pool;
  const choices = far.length ? far : pool;
  const spot = choices[Math.floor(Math.random() * choices.length)];
  return {
    id: (prev?.id ?? 0) + 1,
    pose: POSES[poseIdx],
    spot,
    flipped: Math.random() < 0.5,
  };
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

  const obstacleKey = obstacles
    .map((o) => `${o.xPercent.toFixed(1)},${o.yPercent.toFixed(1)},${Math.round(o.sizePx)}`)
    .join('|');
  const allowed = useMemo(
    () => freeSpots(obstacles, box.w, box.h),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [obstacleKey, box.w, box.h],
  );
  const allowedRef = useRef(allowed);
  allowedRef.current = allowed;

  const [activity, setActivity] = useState<Activity>(() => nextActivity(null, []));

  useEffect(() => {
    const timer = window.setTimeout(
      () => setActivity((prev) => nextActivity(prev, allowedRef.current)),
      SWAP_MIN_MS + Math.random() * SWAP_RANGE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [activity.id]);

  // Move on at once if furniture now covers the current spot (or the stage was just measured).
  useEffect(() => {
    if (allowed.length && !allowed.includes(activity.spot)) {
      setActivity((prev) => nextActivity(prev, allowed));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allowed]);

  const spot = FLOOR_SPOTS[activity.spot];
  // Spots further back on the floor are drawn a little smaller.
  const depth = spotDepth(spot.y);
  const gender = playerGender === 'male' ? 'male' : 'female';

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
        }}
        className="pointer-events-none absolute z-[15] w-max -translate-x-1/2 -translate-y-full inline-flex items-end justify-center"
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
