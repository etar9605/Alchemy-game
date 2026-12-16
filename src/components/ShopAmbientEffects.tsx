import React from 'react';
import { TimePhase } from '../types/game';

interface ShopAmbientEffectsProps {
  timePhase: TimePhase;
  isEditing?: boolean;
}

interface DustMote {
  top: string;
  left: string;
  size: number;
  delay: number;
  dur: number;
  tone: 'gold' | 'pearl' | 'lavender';
}

interface SparkleStar {
  top: string;
  left: string;
  size: number;
  delay: number;
  dur: number;
  tone: 'gold' | 'pearl' | 'lavender';
}

interface FireflySpec {
  top: string;
  left: string;
  core: number;
  halo: number;
  wanderClass: 'animate-firefly-a' | 'animate-firefly-b' | 'animate-firefly-c';
  wanderDur: number;
  wanderDelay: number;
  pulseDur: number;
  pulseDelay: number;
  tone: 'chartreuse' | 'amber';
  minPhase: 'all' | 'dusk_night' | 'night_only';
}

const DUST_MOTES: DustMote[] = [
  { top: '14%', left: '11%', size: 3, delay: 0.2, dur: 9.5, tone: 'gold' },
  { top: '22%', left: '19%', size: 2, delay: 1.4, dur: 11.2, tone: 'pearl' },
  { top: '18%', left: '31%', size: 3.5, delay: 2.8, dur: 10.4, tone: 'gold' },
  { top: '27%', left: '43%', size: 2.5, delay: 0.7, dur: 12.1, tone: 'lavender' },
  { top: '15%', left: '56%', size: 3, delay: 3.1, dur: 9.8, tone: 'gold' },
  { top: '24%', left: '68%', size: 2, delay: 1.9, dur: 11.6, tone: 'pearl' },
  { top: '17%', left: '81%', size: 3.5, delay: 0.5, dur: 10.2, tone: 'gold' },
  { top: '29%', left: '91%', size: 2.5, delay: 2.3, dur: 12.4, tone: 'pearl' },
  { top: '38%', left: '8%', size: 2.5, delay: 3.6, dur: 10.8, tone: 'pearl' },
  { top: '44%', left: '24%', size: 3.5, delay: 1.1, dur: 9.2, tone: 'gold' },
  { top: '36%', left: '37%', size: 2, delay: 4.2, dur: 11.8, tone: 'lavender' },
  { top: '47%', left: '51%', size: 3, delay: 0.4, dur: 10.6, tone: 'gold' },
  { top: '41%', left: '63%', size: 2.5, delay: 2.6, dur: 12.0, tone: 'pearl' },
  { top: '39%', left: '76%', size: 3.5, delay: 1.7, dur: 9.9, tone: 'gold' },
  { top: '49%', left: '88%', size: 2, delay: 3.9, dur: 11.4, tone: 'lavender' },
  { top: '59%', left: '14%', size: 3, delay: 2.1, dur: 10.5, tone: 'gold' },
  { top: '64%', left: '29%', size: 2.5, delay: 0.9, dur: 11.9, tone: 'pearl' },
  { top: '56%', left: '45%', size: 3.5, delay: 3.4, dur: 9.7, tone: 'gold' },
  { top: '67%', left: '58%', size: 2, delay: 1.3, dur: 12.6, tone: 'lavender' },
  { top: '61%', left: '72%', size: 3, delay: 2.9, dur: 10.1, tone: 'gold' },
  { top: '72%', left: '84%', size: 2.5, delay: 0.6, dur: 11.1, tone: 'pearl' },
  { top: '76%', left: '21%', size: 2.5, delay: 4.5, dur: 10.3, tone: 'lavender' },
  { top: '79%', left: '49%', size: 3, delay: 1.8, dur: 9.6, tone: 'gold' },
  { top: '75%', left: '67%', size: 2, delay: 3.2, dur: 11.5, tone: 'pearl' },
];

const SPARKLE_STARS: SparkleStar[] = [
  { top: '16%', left: '16%', size: 10, delay: 0.4, dur: 4.2, tone: 'gold' },
  { top: '21%', left: '39%', size: 8, delay: 1.9, dur: 3.8, tone: 'pearl' },
  { top: '13%', left: '62%', size: 11, delay: 0.9, dur: 4.8, tone: 'gold' },
  { top: '24%', left: '84%', size: 9, delay: 2.6, dur: 4.1, tone: 'lavender' },
  { top: '34%', left: '26%', size: 9, delay: 3.1, dur: 4.5, tone: 'gold' },
  { top: '39%', left: '54%', size: 12, delay: 1.2, dur: 3.9, tone: 'pearl' },
  { top: '32%', left: '73%', size: 8, delay: 2.2, dur: 4.6, tone: 'gold' },
  { top: '48%', left: '13%', size: 10, delay: 0.7, dur: 4.3, tone: 'lavender' },
  { top: '52%', left: '41%', size: 9, delay: 2.8, dur: 3.7, tone: 'gold' },
  { top: '46%', left: '69%', size: 11, delay: 1.5, dur: 4.9, tone: 'gold' },
  { top: '58%', left: '87%', size: 8, delay: 3.4, dur: 4.0, tone: 'pearl' },
  { top: '65%', left: '32%', size: 10, delay: 1.0, dur: 4.4, tone: 'gold' },
  { top: '69%', left: '61%', size: 9, delay: 2.4, dur: 3.8, tone: 'lavender' },
  { top: '73%', left: '77%', size: 10, delay: 0.3, dur: 4.7, tone: 'gold' },
];

const FIREFLIES: FireflySpec[] = [
  {
    top: '22%',
    left: '15%',
    core: 3.5,
    halo: 22,
    wanderClass: 'animate-firefly-a',
    wanderDur: 14,
    wanderDelay: 0.3,
    pulseDur: 4.4,
    pulseDelay: 0.2,
    tone: 'chartreuse',
    minPhase: 'all',
  },
  {
    top: '31%',
    left: '79%',
    core: 3.5,
    halo: 24,
    wanderClass: 'animate-firefly-b',
    wanderDur: 16,
    wanderDelay: 1.5,
    pulseDur: 4.9,
    pulseDelay: 1.1,
    tone: 'amber',
    minPhase: 'all',
  },
  {
    top: '48%',
    left: '27%',
    core: 3,
    halo: 20,
    wanderClass: 'animate-firefly-c',
    wanderDur: 13,
    wanderDelay: 2.4,
    pulseDur: 4.1,
    pulseDelay: 0.7,
    tone: 'amber',
    minPhase: 'all',
  },
  {
    top: '43%',
    left: '64%',
    core: 4,
    halo: 25,
    wanderClass: 'animate-firefly-a',
    wanderDur: 15,
    wanderDelay: 0.9,
    pulseDur: 5.2,
    pulseDelay: 1.8,
    tone: 'chartreuse',
    minPhase: 'all',
  },
  {
    top: '63%',
    left: '18%',
    core: 3.5,
    halo: 22,
    wanderClass: 'animate-firefly-b',
    wanderDur: 17,
    wanderDelay: 3.1,
    pulseDur: 4.6,
    pulseDelay: 2.3,
    tone: 'amber',
    minPhase: 'all',
  },
  {
    top: '57%',
    left: '48%',
    core: 3,
    halo: 20,
    wanderClass: 'animate-firefly-c',
    wanderDur: 12,
    wanderDelay: 1.2,
    pulseDur: 3.9,
    pulseDelay: 0.5,
    tone: 'chartreuse',
    minPhase: 'all',
  },
  {
    top: '68%',
    left: '82%',
    core: 3.5,
    halo: 23,
    wanderClass: 'animate-firefly-a',
    wanderDur: 15,
    wanderDelay: 2.8,
    pulseDur: 4.8,
    pulseDelay: 1.6,
    tone: 'amber',
    minPhase: 'all',
  },
  {
    top: '19%',
    left: '46%',
    core: 3.5,
    halo: 24,
    wanderClass: 'animate-firefly-b',
    wanderDur: 14.5,
    wanderDelay: 0.6,
    pulseDur: 4.3,
    pulseDelay: 2.1,
    tone: 'chartreuse',
    minPhase: 'dusk_night',
  },
  {
    top: '36%',
    left: '90%',
    core: 3,
    halo: 20,
    wanderClass: 'animate-firefly-b',
    wanderDur: 16.5,
    wanderDelay: 2.0,
    pulseDur: 5.0,
    pulseDelay: 0.9,
    tone: 'amber',
    minPhase: 'dusk_night',
  },
  {
    top: '54%',
    left: '9%',
    core: 3.5,
    halo: 22,
    wanderClass: 'animate-firefly-a',
    wanderDur: 13.5,
    wanderDelay: 1.7,
    pulseDur: 4.5,
    pulseDelay: 2.7,
    tone: 'chartreuse',
    minPhase: 'dusk_night',
  },
  {
    top: '74%',
    left: '36%',
    core: 3.5,
    halo: 23,
    wanderClass: 'animate-firefly-c',
    wanderDur: 15.5,
    wanderDelay: 3.5,
    pulseDur: 4.2,
    pulseDelay: 1.4,
    tone: 'amber',
    minPhase: 'dusk_night',
  },
  {
    top: '25%',
    left: '61%',
    core: 4,
    halo: 26,
    wanderClass: 'animate-firefly-c',
    wanderDur: 14,
    wanderDelay: 2.2,
    pulseDur: 5.1,
    pulseDelay: 0.4,
    tone: 'chartreuse',
    minPhase: 'night_only',
  },
  {
    top: '45%',
    left: '41%',
    core: 3.5,
    halo: 22,
    wanderClass: 'animate-firefly-a',
    wanderDur: 16,
    wanderDelay: 4.0,
    pulseDur: 4.7,
    pulseDelay: 1.9,
    tone: 'amber',
    minPhase: 'night_only',
  },
  {
    top: '62%',
    left: '70%',
    core: 4,
    halo: 26,
    wanderClass: 'animate-firefly-b',
    wanderDur: 13.8,
    wanderDelay: 1.0,
    pulseDur: 4.0,
    pulseDelay: 2.9,
    tone: 'chartreuse',
    minPhase: 'night_only',
  },
];

const DUST_COLORS: Record<DustMote['tone'], string> = {
  gold: '#fde68a',
  pearl: '#fffbeb',
  lavender: '#e9d5ff',
};

const SPARKLE_COLORS: Record<SparkleStar['tone'], string> = {
  gold: '#fef08a',
  pearl: '#ffffff',
  lavender: '#f3e8ff',
};

const ShopAmbientEffectsInner: React.FC<ShopAmbientEffectsProps> = ({
  timePhase,
  isEditing = false,
}) => {
  const isNight = timePhase === 'NIGHT';
  const isDusk = timePhase === 'DUSK';

  const dustLayerOpacity = isEditing ? 0.5 : isNight ? 0.85 : isDusk ? 0.9 : 0.78;
  const fireflyLayerOpacity = isEditing ? 0.55 : isNight ? 1 : isDusk ? 0.88 : 0.68;

  const visibleFireflies = FIREFLIES.filter((f) => {
    if (f.minPhase === 'all') return true;
    if (f.minPhase === 'dusk_night') return isDusk || isNight;
    return isNight;
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[12] overflow-hidden select-none"
    >
      {/* Subtle warm sunbeam shimmer by day / cozy hearth aura by dusk & night */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: isNight ? 0.42 : isDusk ? 0.48 : 0.35,
          background: isNight
            ? 'radial-gradient(ellipse 65% 55% at 52% 42%, rgba(251, 191, 36, 0.14) 0%, rgba(168, 85, 247, 0.06) 45%, transparent 75%)'
            : isDusk
              ? 'radial-gradient(ellipse 70% 58% at 48% 36%, rgba(251, 146, 60, 0.16) 0%, rgba(253, 224, 71, 0.08) 50%, transparent 78%)'
              : 'linear-gradient(122deg, rgba(254, 249, 195, 0.16) 8%, rgba(254, 240, 138, 0.06) 36%, transparent 62%)',
        }}
      />

      {/* Floating sparkling dust motes */}
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: dustLayerOpacity }}>
        {DUST_MOTES.map((m, i) => {
          const color = DUST_COLORS[m.tone];
          return (
            <span
              key={`dust_${i}`}
              className="absolute rounded-full animate-dust-float"
              style={{
                top: m.top,
                left: m.left,
                width: `${m.size}px`,
                height: `${m.size}px`,
                backgroundColor: color,
                boxShadow: `0 0 ${m.size * 3}px ${color}`,
                animationDelay: `${m.delay}s`,
                animationDuration: `${m.dur}s`,
              }}
            />
          );
        })}

        {/* Crisp 4-point twinkling sparkles */}
        {SPARKLE_STARS.map((s, i) => {
          const color = SPARKLE_COLORS[s.tone];
          return (
            <svg
              key={`sparkle_${i}`}
              viewBox="0 0 24 24"
              width={s.size}
              height={s.size}
              className="absolute animate-sparkle-twinkle"
              style={{
                top: s.top,
                left: s.left,
                animationDelay: `${s.delay}s`,
                animationDuration: `${s.dur}s`,
                filter: `drop-shadow(0 0 5px ${color})`,
              }}
            >
              <path
                d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z"
                fill={color}
              />
            </svg>
          );
        })}
      </div>

      {/* Drifting bioluminescent fireflies */}
      <div className="absolute inset-0 transition-opacity duration-700" style={{ opacity: fireflyLayerOpacity }}>
        {visibleFireflies.map((f, i) => {
          const coreColor = f.tone === 'chartreuse' ? '#fef9c3' : '#fde68a';
          const haloInner =
            f.tone === 'chartreuse'
              ? 'rgba(217, 249, 157, 0.78)'
              : 'rgba(253, 224, 71, 0.78)';
          const haloMid =
            f.tone === 'chartreuse'
              ? 'rgba(163, 230, 53, 0.28)'
              : 'rgba(245, 158, 11, 0.28)';

          return (
            <div
              key={`firefly_${i}`}
              className={`absolute ${f.wanderClass}`}
              style={{
                top: f.top,
                left: f.left,
                animationDuration: `${f.wanderDur}s`,
                animationDelay: `${f.wanderDelay}s`,
              }}
            >
              <div
                className="relative flex items-center justify-center animate-firefly-pulse"
                style={{
                  width: `${f.halo}px`,
                  height: `${f.halo}px`,
                  animationDuration: `${f.pulseDur}s`,
                  animationDelay: `${f.pulseDelay}s`,
                }}
              >
                <span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `radial-gradient(circle, ${haloInner} 0%, ${haloMid} 42%, transparent 72%)`,
                  }}
                />
                <span
                  className="relative rounded-full"
                  style={{
                    width: `${f.core}px`,
                    height: `${f.core}px`,
                    backgroundColor: coreColor,
                    boxShadow: `0 0 8px ${coreColor}`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Two plain props: skip the once-a-second clock re-render of all the dust and fireflies.
export const ShopAmbientEffects = React.memo(ShopAmbientEffectsInner);
