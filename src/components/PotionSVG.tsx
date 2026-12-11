import React from 'react';
import {
  HERBS,
  HerbId,
  LegacyPotionQuality,
  POTION_QUALITY_META,
  PotionQuality,
  VialShapeId,
  normalizePotionQuality,
} from '../types/game';

export const VIAL_SPRITE_PATH: Record<VialShapeId, string> = {
  round: '/assets/sprites/vial_round_red.webp',
  teardrop: '/assets/sprites/vial_flask_blue.webp',
  star: '/assets/sprites/vial_heart_red.webp',
  gourd: '/assets/sprites/vial_tube_green.webp',
};

/** Exact painted watercolor vial per shape mapped to the 5 quality tiers */
export const VIAL_QUALITY_SPRITES: Record<VialShapeId, Record<PotionQuality, string>> = {
  round: {
    common: '/assets/sprites/vial_round_green.webp',
    uncommon: '/assets/sprites/vial_round_teal.webp',
    fine: '/assets/sprites/vial_round_red.webp',
    epic: '/assets/sprites/vial_round_purple.webp',
    legendary: '/assets/sprites/vial_round_amber.webp',
  },
  teardrop: {
    common: '/assets/sprites/vial_flask_green.webp',
    uncommon: '/assets/sprites/vial_flask_teal.webp',
    fine: '/assets/sprites/vial_flask_red.webp',
    epic: '/assets/sprites/vial_flask_indigo.webp',
    legendary: '/assets/sprites/vial_flask_gold.webp',
  },
  star: {
    common: '/assets/sprites/vial_heart_green.webp',
    uncommon: '/assets/sprites/vial_heart_teal.webp',
    fine: '/assets/sprites/vial_heart_red.webp',
    epic: '/assets/sprites/vial_heart_purple.webp',
    legendary: '/assets/sprites/vial_heart_amber.webp',
  },
  gourd: {
    common: '/assets/sprites/vial_tube_green.webp',
    uncommon: '/assets/sprites/vial_tube_teal.webp',
    fine: '/assets/sprites/vial_tube_red.webp',
    epic: '/assets/sprites/vial_tube_indigo.webp',
    legendary: '/assets/sprites/vial_tube_gold.webp',
  },
};

type VialPaletteEntry = {
  rgb: [number, number, number];
  src: string;
};

const VIAL_COLOR_VARIANTS: Record<VialShapeId, VialPaletteEntry[]> = {
  round: [
    { rgb: [220, 58, 62], src: '/assets/sprites/vial_round_red.webp' },
    { rgb: [215, 72, 128], src: '/assets/sprites/vial_round_pink.webp' },
    { rgb: [238, 178, 52], src: '/assets/sprites/vial_round_amber.webp' },
    { rgb: [110, 178, 92], src: '/assets/sprites/vial_round_green.webp' },
    { rgb: [34, 118, 134], src: '/assets/sprites/vial_round_teal.webp' },
    { rgb: [64, 124, 198], src: '/assets/sprites/vial_round_blue.webp' },
    { rgb: [164, 118, 212], src: '/assets/sprites/vial_round_purple.webp' },
    { rgb: [72, 58, 128], src: '/assets/sprites/vial_round_indigo.webp' },
  ],
  teardrop: [
    { rgb: [210, 62, 82], src: '/assets/sprites/vial_flask_red.webp' },
    { rgb: [215, 78, 138], src: '/assets/sprites/vial_flask_pink.webp' },
    { rgb: [236, 172, 60], src: '/assets/sprites/vial_flask_amber.webp' },
    { rgb: [242, 188, 56], src: '/assets/sprites/vial_flask_gold.webp' },
    { rgb: [112, 178, 108], src: '/assets/sprites/vial_flask_green.webp' },
    { rgb: [34, 120, 136], src: '/assets/sprites/vial_flask_teal.webp' },
    { rgb: [90, 148, 210], src: '/assets/sprites/vial_flask_blue.webp' },
    { rgb: [76, 86, 148], src: '/assets/sprites/vial_flask_indigo.webp' },
  ],
  star: [
    { rgb: [218, 58, 58], src: '/assets/sprites/vial_heart_red.webp' },
    { rgb: [222, 92, 64], src: '/assets/sprites/vial_heart_coral.webp' },
    { rgb: [240, 180, 58], src: '/assets/sprites/vial_heart_amber.webp' },
    { rgb: [128, 184, 104], src: '/assets/sprites/vial_heart_green.webp' },
    { rgb: [36, 114, 128], src: '/assets/sprites/vial_heart_teal.webp' },
    { rgb: [72, 128, 198], src: '/assets/sprites/vial_heart_blue.webp' },
    { rgb: [182, 128, 206], src: '/assets/sprites/vial_heart_purple.webp' },
    { rgb: [98, 58, 116], src: '/assets/sprites/vial_heart_indigo.webp' },
  ],
  gourd: [
    { rgb: [216, 62, 74], src: '/assets/sprites/vial_tube_red.webp' },
    { rgb: [214, 70, 126], src: '/assets/sprites/vial_tube_pink.webp' },
    { rgb: [224, 128, 56], src: '/assets/sprites/vial_tube_amber.webp' },
    { rgb: [242, 186, 56], src: '/assets/sprites/vial_tube_gold.webp' },
    { rgb: [112, 178, 104], src: '/assets/sprites/vial_tube_green.webp' },
    { rgb: [30, 118, 138], src: '/assets/sprites/vial_tube_teal.webp' },
    { rgb: [70, 124, 194], src: '/assets/sprites/vial_tube_blue.webp' },
    { rgb: [82, 56, 118], src: '/assets/sprites/vial_tube_indigo.webp' },
  ],
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 128,
      parseInt(clean[1] + clean[1], 16) || 128,
      parseInt(clean[2] + clean[2], 16) || 128,
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0,
    ];
  }
  return [128, 128, 128];
}

function pickWatercolorVialSrc(vial: VialShapeId, liquidColor: string): string {
  const variants = VIAL_COLOR_VARIANTS[vial] || VIAL_COLOR_VARIANTS.round;
  const [r, g, b] = hexToRgb(liquidColor);
  let best = variants[0];
  let bestDist = Infinity;
  for (const entry of variants) {
    const dr = r - entry.rgb[0];
    const dg = g - entry.rgb[1];
    const db = b - entry.rgb[2];
    const dist = dr * dr * 2 + dg * dg * 4 + db * db * 3;
    if (dist < bestDist) {
      bestDist = dist;
      best = entry;
    }
  }
  return best.src;
}

interface PotionBottleSVGProps {
  vial: VialShapeId;
  liquidColor: string;
  highlightColor?: string;
  size?: number;
  quality?: LegacyPotionQuality;
  masterwork?: boolean;
}

export const PotionBottleSVG: React.FC<PotionBottleSVGProps> = ({
  vial,
  liquidColor,
  size = 56,
  quality,
  masterwork = false,
}) => {
  const resolvedQuality: PotionQuality | null = quality
    ? normalizePotionQuality(quality)
    : masterwork
      ? 'legendary'
      : null;

  const src = resolvedQuality
    ? (VIAL_QUALITY_SPRITES[vial] || VIAL_QUALITY_SPRITES.round)[resolvedQuality]
    : pickWatercolorVialSrc(vial, liquidColor);

  const isLegendary = resolvedQuality === 'legendary';
  const isEpic = resolvedQuality === 'epic';
  const glowColor = resolvedQuality ? POTION_QUALITY_META[resolvedQuality].glowColor : undefined;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      {(isLegendary || isEpic) && glowColor && (
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full blur-md pointer-events-none ${
            isLegendary ? 'animate-golden-pulse' : ''
          }`}
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 72%)`,
          }}
        />
      )}
      <img
        src={src}
        alt={`Lọ thuốc ${vial}`}
        referrerPolicy="no-referrer"
        className="relative w-full h-full object-contain drop-shadow-[0_2px_4px_rgba(24,20,18,0.28)] transition-transform duration-300"
        draggable={false}
      />
      {isLegendary && (
        <svg
          width={Math.max(14, Math.round(size * 0.3))}
          height={Math.max(14, Math.round(size * 0.3))}
          viewBox="0 0 24 24"
          className="absolute -top-0.5 -right-0.5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <path
            d="M12 2L14.8 8.2L21.5 9L16.5 13.5L17.9 20.2L12 16.8L6.1 20.2L7.5 13.5L2.5 9L9.2 8.2L12 2Z"
            fill="#fbbf24"
            stroke="#5c3a10"
            strokeWidth="1.6"
          />
        </svg>
      )}
    </div>
  );
};

interface HerbIconSVGProps {
  herbId: HerbId;
  size?: number;
}

export const HerbIconSVG: React.FC<HerbIconSVGProps> = ({ herbId, size = 38 }) => {
  const def = HERBS[herbId];
  return (
    <img
      src={def.iconImg}
      alt={def.name}
      referrerPolicy="no-referrer"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(24,20,18,0.22)]"
      draggable={false}
    />
  );
};
