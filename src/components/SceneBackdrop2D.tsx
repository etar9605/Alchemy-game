import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GATHERING_SCENES_META, SceneId, TimePhase, UpgradeId } from '../types/game';

interface SceneBackdrop2DProps {
  scene: SceneId;
  timePhase: TimePhase;
  upgrades: UpgradeId[];
}

const SKY_GRADIENTS: Record<TimePhase, string> = {
  MORNING: 'from-[#cfe5d3] via-[#e6f0de] to-[#f2ead6]',
  AFTERNOON: 'from-[#c7e0d4] via-[#e7ebd6] to-[#f4dfb8]',
  DUSK: 'from-[#5b4d6b] via-[#c77d63] to-[#ecc08d]',
  NIGHT: 'from-[#141e30] via-[#22324d] to-[#2e3d4f]',
};

type LightingKey = 'day' | 'dusk' | 'night';
type PaintedSceneId = 'shop' | 'forest' | 'brook' | 'plaza';
type ScenicPlaceholderId = 'meadow' | 'cavern' | 'marsh' | 'frost_peak' | 'orchard' | 'harbor';

const SCENE_BACKGROUNDS: Record<PaintedSceneId, Record<LightingKey, string>> = {
  shop: {
    day: '/assets/backgrounds/shop_day.webp',
    dusk: '/assets/backgrounds/shop_dusk.webp',
    night: '/assets/backgrounds/shop_night.webp',
  },
  forest: {
    day: '/assets/backgrounds/forest_day.webp',
    dusk: '/assets/backgrounds/forest_dusk.webp',
    night: '/assets/backgrounds/forest_night.webp',
  },
  brook: {
    day: '/assets/backgrounds/brook_day.webp',
    dusk: '/assets/backgrounds/brook_dusk.webp',
    night: '/assets/backgrounds/brook_night.webp',
  },
  plaza: {
    day: '/assets/backgrounds/plaza_day.webp',
    dusk: '/assets/backgrounds/plaza_dusk.webp',
    night: '/assets/backgrounds/plaza_night.webp',
  },
};

const SCENE_ALT_NAMES: Record<PaintedSceneId, string> = {
  shop: 'Tiệm Thuốc Rừng Sương',
  forest: 'Rừng Sương Mù',
  brook: 'Cầu Gỗ Suối Ngọc',
  plaza: 'Quảng Trường Làng Sương',
};

const LIGHTING_ORDER: LightingKey[] = ['day', 'dusk', 'night'];

interface ScenicTheme {
  sky: Record<LightingKey, string>;
  farHill: Record<LightingKey, string>;
  midHill: Record<LightingKey, string>;
  nearGround: Record<LightingKey, string>;
  particleColor: string;
  glowTint: string;
}

const SCENIC_THEMES: Record<ScenicPlaceholderId, ScenicTheme> = {
  meadow: {
    sky: {
      day: 'linear-gradient(180deg, #b8dff0 0%, #e7f4e4 46%, #f9f0d0 100%)',
      dusk: 'linear-gradient(180deg, #6b5378 0%, #d48973 48%, #f3c893 100%)',
      night: 'linear-gradient(180deg, #162238 0%, #273852 55%, #2f4348 100%)',
    },
    farHill: { day: '#98c4a0', dusk: '#7c6b75', night: '#243a3e' },
    midHill: { day: '#79b37c', dusk: '#5c5e56', night: '#1d3230' },
    nearGround: { day: '#5f9a60', dusk: '#444b3c', night: '#162722' },
    particleColor: '#fde68a',
    glowTint: 'rgba(253, 224, 71, 0.22)',
  },
  cavern: {
    sky: {
      day: 'linear-gradient(180deg, #1c1830 0%, #2c2548 52%, #1b1828 100%)',
      dusk: 'linear-gradient(180deg, #171327 0%, #2c2042 52%, #181422 100%)',
      night: 'linear-gradient(180deg, #0e0c1b 0%, #1d1834 52%, #120f1e 100%)',
    },
    farHill: { day: '#382d5e', dusk: '#332550', night: '#231b3d' },
    midHill: { day: '#2b2345', dusk: '#261d3b', night: '#1a142c' },
    nearGround: { day: '#1f1a30', dusk: '#1c162b', night: '#141021' },
    particleColor: '#c084fc',
    glowTint: 'rgba(168, 85, 247, 0.28)',
  },
  marsh: {
    sky: {
      day: 'linear-gradient(180deg, #759994 0%, #9ab4a7 46%, #56736a 100%)',
      dusk: 'linear-gradient(180deg, #354154 0%, #5c5e6e 48%, #3c4d49 100%)',
      night: 'linear-gradient(180deg, #0f1b24 0%, #1b313a 52%, #142628 100%)',
    },
    farHill: { day: '#55786f', dusk: '#3e5352', night: '#192f32' },
    midHill: { day: '#426158', dusk: '#2e4342', night: '#132527' },
    nearGround: { day: '#2f4942', dusk: '#233534', night: '#0d1b1d' },
    particleColor: '#5eead4',
    glowTint: 'rgba(45, 212, 191, 0.25)',
  },
  frost_peak: {
    sky: {
      day: 'linear-gradient(180deg, #8cc3e6 0%, #d4edf9 48%, #f0f9ff 100%)',
      dusk: 'linear-gradient(180deg, #4b5685 0%, #a58eb8 48%, #e2cde0 100%)',
      night: 'linear-gradient(180deg, #0c192c 0%, #193250 52%, #244763 100%)',
    },
    farHill: { day: '#b8d8ec', dusk: '#8f89ab', night: '#2c4c6b' },
    midHill: { day: '#d7ebf7', dusk: '#b2acc7', night: '#3a5d7c' },
    nearGround: { day: '#eaf6fd', dusk: '#cbd0df', night: '#4b6e8c' },
    particleColor: '#e0f2fe',
    glowTint: 'rgba(125, 211, 252, 0.28)',
  },
  orchard: {
    sky: {
      day: 'linear-gradient(180deg, #c2e3d4 0%, #f1ebd0 48%, #f8ddb0 100%)',
      dusk: 'linear-gradient(180deg, #684c60 0%, #cc7b58 48%, #f0ba7e 100%)',
      night: 'linear-gradient(180deg, #1b2236 0%, #2c3447 52%, #2f3533 100%)',
    },
    farHill: { day: '#a3be7c', dusk: '#7d6352', night: '#2a362a' },
    midHill: { day: '#88a85e', dusk: '#65503f', night: '#222d21' },
    nearGround: { day: '#6f8e48', dusk: '#4e3f30', night: '#1a2318' },
    particleColor: '#fcd34d',
    glowTint: 'rgba(245, 158, 11, 0.24)',
  },
  harbor: {
    sky: {
      day: 'linear-gradient(180deg, #7fc6e8 0%, #cdebf6 48%, #f4e8cd 100%)',
      dusk: 'linear-gradient(180deg, #4f507a 0%, #c97f72 48%, #f0c292 100%)',
      night: 'linear-gradient(180deg, #0e1c33 0%, #1c3657 52%, #1d3544 100%)',
    },
    farHill: { day: '#4ea3c8', dusk: '#5f698c', night: '#183755' },
    midHill: { day: '#388db5', dusk: '#45597a', night: '#142f49' },
    nearGround: { day: '#e5d3ae', dusk: '#a89074', night: '#373b42' },
    particleColor: '#bae6fd',
    glowTint: 'rgba(56, 189, 248, 0.24)',
  },
};

function isPaintedScene(scene: SceneId): scene is PaintedSceneId {
  return scene === 'shop' || scene === 'forest' || scene === 'brook' || scene === 'plaza';
}

const AMBIENT_PARTICLES = [
  { top: '16%', left: '12%', size: 6, delay: 0, dur: 6.5 },
  { top: '25%', left: '28%', size: 5, delay: 1.1, dur: 7.2 },
  { top: '14%', left: '54%', size: 7, delay: 0.6, dur: 6.0 },
  { top: '29%', left: '74%', size: 5, delay: 1.8, dur: 7.8 },
  { top: '44%', left: '19%', size: 6, delay: 2.2, dur: 6.8 },
  { top: '40%', left: '46%', size: 5, delay: 0.9, dur: 7.4 },
  { top: '49%', left: '82%', size: 6, delay: 1.5, dur: 6.4 },
  { top: '61%', left: '34%', size: 5, delay: 2.6, dur: 7.1 },
  { top: '57%', left: '66%', size: 6, delay: 0.3, dur: 6.7 },
];

const WatercolorScenicPlaceholder: React.FC<{
  scene: ScenicPlaceholderId;
  lightingKey: LightingKey;
}> = ({ scene, lightingKey }) => {
  const theme = SCENIC_THEMES[scene];
  const meta = GATHERING_SCENES_META[scene];

  return (
    <div
      className="absolute inset-0 overflow-hidden transition-all duration-1000"
      style={{ background: theme.sky[lightingKey] }}
    >
      {/* Soft watercolor sun / moon / crystal atmospheric bloom */}
      <div
        className="absolute -top-12 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full blur-3xl opacity-75"
        style={{ background: `radial-gradient(circle, ${theme.glowTint} 0%, transparent 70%)` }}
      />

      {/* Painterly layered landscape silhouettes */}
      <svg
        viewBox="0 0 1440 810"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        {scene === 'frost_peak' ? (
          <>
            <path
              d="M0 540 L210 280 L380 430 L610 210 L840 420 L1080 245 L1290 410 L1440 310 L1440 810 L0 810 Z"
              fill={theme.farHill[lightingKey]}
              opacity="0.88"
            />
            <path
              d="M0 610 Q320 490 680 565 T1440 530 L1440 810 L0 810 Z"
              fill={theme.midHill[lightingKey]}
              opacity="0.92"
            />
            <path
              d="M0 685 Q460 635 880 680 T1440 660 L1440 810 L0 810 Z"
              fill={theme.nearGround[lightingKey]}
            />
          </>
        ) : scene === 'cavern' ? (
          <>
            {/* Cavern ceiling stalactites & crystal pillars */}
            <path
              d="M0 0 L1440 0 L1440 230 Q1240 120 1050 205 Q840 90 640 190 Q410 85 210 195 Q90 140 0 220 Z"
              fill={theme.nearGround[lightingKey]}
              opacity="0.92"
            />
            <polygon points="240,680 285,430 335,680" fill="#7c3aed" opacity="0.32" />
            <polygon points="300,700 355,485 395,700" fill="#38bdf8" opacity="0.26" />
            <polygon points="1080,690 1135,410 1190,690" fill="#a855f7" opacity="0.32" />
            <polygon points="1155,700 1205,490 1255,700" fill="#2dd4bf" opacity="0.26" />
            <path
              d="M0 580 Q360 520 720 570 T1440 550 L1440 810 L0 810 Z"
              fill={theme.farHill[lightingKey]}
              opacity="0.7"
            />
            <path
              d="M0 650 Q420 600 840 650 T1440 635 L1440 810 L0 810 Z"
              fill={theme.midHill[lightingKey]}
            />
          </>
        ) : scene === 'harbor' ? (
          <>
            {/* Calm sea horizon & sandy cove */}
            <rect
              x="0"
              y="430"
              width="1440"
              height="200"
              fill={theme.farHill[lightingKey]}
              opacity="0.88"
            />
            <path
              d="M0 525 Q360 495 720 530 T1440 515 L1440 810 L0 810 Z"
              fill={theme.midHill[lightingKey]}
              opacity="0.82"
            />
            <path
              d="M0 635 Q410 580 860 630 T1440 605 L1440 810 L0 810 Z"
              fill={theme.nearGround[lightingKey]}
            />
          </>
        ) : (
          <>
            {/* Rolling painterly watercolor hills (meadow / marsh / orchard) */}
            <path
              d="M0 500 Q280 390 580 475 T1180 445 T1440 480 L1440 810 L0 810 Z"
              fill={theme.farHill[lightingKey]}
              opacity="0.86"
            />
            <path
              d="M0 585 Q360 495 740 565 T1440 540 L1440 810 L0 810 Z"
              fill={theme.midHill[lightingKey]}
              opacity="0.9"
            />
            <path
              d="M0 675 Q440 615 920 670 T1440 645 L1440 810 L0 810 Z"
              fill={theme.nearGround[lightingKey]}
            />
          </>
        )}
      </svg>

      {/* Subtle watermark badge noting custom painted art can be swapped in */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 rounded-full border border-white/25 bg-[#1f1a16]/45 backdrop-blur-sm px-3.5 py-1 text-[11px] font-medium text-[#fbf6ec]/90 shadow-sm">
        {meta.name} · {meta.specialty}
      </div>
    </div>
  );
};

export const SceneBackdrop2D: React.FC<SceneBackdrop2DProps> = ({
  scene,
  timePhase,
  upgrades,
}) => {
  const isNight = timePhase === 'NIGHT';
  const isDusk = timePhase === 'DUSK';
  const isAfternoon = timePhase === 'AFTERNOON';
  const hasExtraLanterns = upgrades.includes('forest_lanterns');
  const lightingKey: LightingKey = isNight ? 'night' : isDusk ? 'dusk' : 'day';
  const painted = isPaintedScene(scene);

  const particleColor = painted
    ? '#fef08a'
    : SCENIC_THEMES[scene as ScenicPlaceholderId].particleColor;

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-gradient-to-b ${SKY_GRADIENTS[timePhase]} transition-colors duration-1000 select-none pointer-events-none`}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={scene}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 transition-[filter] duration-1000 ${
            isAfternoon ? 'brightness-[0.99] saturate-[1.06] sepia-[0.06]' : ''
          }`}
        >
          {painted ? (
            LIGHTING_ORDER.map((key) => (
              <img
                key={`${scene}_${key}`}
                src={SCENE_BACKGROUNDS[scene][key]}
                alt={`${SCENE_ALT_NAMES[scene]} (${key})`}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-out ${
                  lightingKey === key ? 'opacity-100' : 'opacity-0'
                }`}
                draggable={false}
              />
            ))
          ) : (
            <WatercolorScenicPlaceholder
              scene={scene as ScenicPlaceholderId}
              lightingKey={lightingKey}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Smoothly drifting ambient particles (fireflies, petals, frost motes, sparkles) */}
      {(isNight || isDusk || scene !== 'shop') && (
        <div className="absolute inset-0">
          {AMBIENT_PARTICLES.map((f, i) => (
            <span
              key={i}
              className="absolute rounded-full animate-soft-drift"
              style={{
                top: f.top,
                left: f.left,
                width: f.size,
                height: f.size,
                backgroundColor: particleColor,
                boxShadow: `0 0 10px ${particleColor}`,
                opacity: isNight ? 0.85 : isDusk ? 0.55 : painted ? 0.32 : 0.62,
                animationDelay: `${f.delay}s`,
                animationDuration: `${f.dur}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Upgraded extra warm lanterns hanging in Shop */}
      {scene === 'shop' && hasExtraLanterns && (
        <>
          <img
            src="/assets/sprites/lantern.webp"
            alt="Đèn lồng tiệm thuốc"
            referrerPolicy="no-referrer"
            className="absolute top-[9%] left-[34%] w-14 h-14 object-contain drop-shadow-[0_0_16px_rgba(251,191,36,0.75)] animate-gentle-float"
            draggable={false}
          />
          <img
            src="/assets/sprites/lantern.webp"
            alt="Đèn lồng tiệm thuốc"
            referrerPolicy="no-referrer"
            className="absolute top-[9%] right-[34%] w-14 h-14 object-contain drop-shadow-[0_0_16px_rgba(251,191,36,0.75)] animate-gentle-float"
            style={{ animationDelay: '1.2s' }}
            draggable={false}
          />
        </>
      )}

      {/* Gentle edge vignette for VN readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/15" />
    </div>
  );
};
