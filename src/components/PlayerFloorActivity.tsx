import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PlayerGender } from '../types/game';

/**
 * The shop keeper going about their day: one pose at a time, shown at a random spot on the
 * shop floor and swapped every few seconds. Only the chosen gender's poses are used.
 */
const POSES = ['broom', 'book', 'open', 'wave'] as const;
type Pose = (typeof POSES)[number];

// Feet positions (% of the shop scene). The middle spots sit on the back of the floor,
// above the dialogue box; the side spots stand beside it.
const FLOOR_SPOTS = [
  { x: 13, y: 91 },
  { x: 23, y: 85 },
  { x: 32, y: 79 },
  { x: 44, y: 77 },
  { x: 57, y: 77 },
  { x: 68, y: 79 },
  { x: 78, y: 85 },
  { x: 88, y: 91 },
];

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

const nextActivity = (prev: Activity | null): Activity => {
  const poseIdx = pickOther(POSES.length, prev ? POSES.indexOf(prev.pose) : -1);
  const spot = pickOther(FLOOR_SPOTS.length, prev ? prev.spot : -1);
  return {
    id: (prev?.id ?? 0) + 1,
    pose: POSES[poseIdx],
    spot,
    flipped: Math.random() < 0.5,
  };
};

export const PlayerFloorActivity: React.FC<{ playerGender: PlayerGender }> = ({ playerGender }) => {
  const [activity, setActivity] = useState<Activity>(() => nextActivity(null));

  useEffect(() => {
    const timer = window.setTimeout(
      () => setActivity((prev) => nextActivity(prev)),
      SWAP_MIN_MS + Math.random() * SWAP_RANGE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [activity.id]);

  const spot = FLOOR_SPOTS[activity.spot];
  // Spots further back on the floor are drawn a little smaller.
  const depth = 0.88 + ((spot.y - 77) / 14) * 0.12;
  const gender = playerGender === 'male' ? 'male' : 'female';

  return (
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
  );
};
