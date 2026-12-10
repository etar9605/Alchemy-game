import React from 'react';
import { HERBS, HerbId, VialShapeId } from '../types/game';

export const VIAL_SPRITE_PATH: Record<VialShapeId, string> = {
  round: '/assets/sprites/vial_round.png',
  teardrop: '/assets/sprites/vial_flask.png',
  star: '/assets/sprites/vial_heart.png',
  gourd: '/assets/sprites/vial_tube.png',
};

interface PotionBottleSVGProps {
  vial: VialShapeId;
  liquidColor: string;
  highlightColor?: string;
  size?: number;
  masterwork?: boolean;
}

export const PotionBottleSVG: React.FC<PotionBottleSVGProps> = ({
  vial,
  liquidColor,
  size = 56,
  masterwork = false,
}) => {
  const src = VIAL_SPRITE_PATH[vial] || VIAL_SPRITE_PATH.round;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <img
        src={src}
        alt={`Lọ thuốc ${vial}`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain drop-shadow-sm"
        draggable={false}
      />
      <span
        className="absolute bottom-0.5 right-0.5 rounded-full border border-[#2b1d14]"
        style={{
          width: Math.max(9, Math.round(size * 0.2)),
          height: Math.max(9, Math.round(size * 0.2)),
          backgroundColor: liquidColor,
        }}
      />
      {masterwork && (
        <svg
          width={Math.max(14, Math.round(size * 0.3))}
          height={Math.max(14, Math.round(size * 0.3))}
          viewBox="0 0 24 24"
          className="absolute -top-0.5 -right-0.5"
          aria-hidden="true"
        >
          <path
            d="M12 2L14.8 8.2L21.5 9L16.5 13.5L17.9 20.2L12 16.8L6.1 20.2L7.5 13.5L2.5 9L9.2 8.2L12 2Z"
            fill="#fbbf24"
            stroke="#2b1d14"
            strokeWidth="1.8"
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
      className="shrink-0 object-contain drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]"
      draggable={false}
    />
  );
};
