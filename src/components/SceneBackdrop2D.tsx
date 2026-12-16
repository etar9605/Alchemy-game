import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SceneId, ShopRoomId, TimePhase, UpgradeId } from '../types/game';

type BackdropId = SceneId | ShopRoomId;

interface SceneBackdrop2DProps {
  scene: BackdropId;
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
type PaintedSceneId =
  | 'shop'
  | 'tea_room'
  | 'bedroom'
  | 'forest'
  | 'brook'
  | 'plaza'
  | 'guild'
  | 'meadow'
  | 'frost_peak'
  | 'cavern'
  | 'mine'
  | 'marsh'
  | 'orchard'
  | 'harbor';
type ScenicPlaceholderId = 'orchard' | 'harbor';

const SINGLE_IMAGE_SCENES = new Set<PaintedSceneId>(['guild', 'cavern', 'marsh']);

const SCENE_BACKGROUNDS: Record<PaintedSceneId, Record<LightingKey, string>> = {
  shop: {
    day: '/assets/backgrounds/shop_day.webp',
    dusk: '/assets/backgrounds/shop_dusk.webp',
    night: '/assets/backgrounds/shop_night.webp',
  },
  tea_room: {
    day: '/assets/backgrounds/tea_room_day.webp',
    dusk: '/assets/backgrounds/tea_room_dusk.webp',
    night: '/assets/backgrounds/tea_room_night.webp',
  },
  bedroom: {
    day: '/assets/backgrounds/bedroom_day.webp',
    dusk: '/assets/backgrounds/bedroom_dusk.webp',
    night: '/assets/backgrounds/bedroom_night.webp',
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
  guild: {
    day: '/assets/backgrounds/guild.webp',
    dusk: '/assets/backgrounds/guild.webp',
    night: '/assets/backgrounds/guild.webp',
  },
  meadow: {
    day: '/assets/backgrounds/meadow_day.webp',
    dusk: '/assets/backgrounds/meadow_dusk.webp',
    night: '/assets/backgrounds/meadow_night.webp',
  },
  frost_peak: {
    day: '/assets/backgrounds/frost_peak_day.webp',
    dusk: '/assets/backgrounds/frost_peak_dusk.webp',
    night: '/assets/backgrounds/frost_peak_night.webp',
  },
  cavern: {
    day: '/assets/backgrounds/cavern.webp',
    dusk: '/assets/backgrounds/cavern.webp',
    night: '/assets/backgrounds/cavern.webp',
  },
  mine: {
    day: '/assets/backgrounds/mine_day.webp',
    dusk: '/assets/backgrounds/mine_dusk.webp',
    night: '/assets/backgrounds/mine_night.webp',
  },
  marsh: {
    day: '/assets/backgrounds/marsh.webp',
    dusk: '/assets/backgrounds/marsh.webp',
    night: '/assets/backgrounds/marsh.webp',
  },
  orchard: {
    day: '/assets/backgrounds/orchard_day.webp',
    dusk: '/assets/backgrounds/orchard_dusk.webp',
    night: '/assets/backgrounds/orchard_night.webp',
  },
  harbor: {
    day: '/assets/backgrounds/harbor_day.webp',
    dusk: '/assets/backgrounds/harbor_dusk.webp',
    night: '/assets/backgrounds/harbor_night.webp',
  },
};

const SCENE_ALT_NAMES: Record<PaintedSceneId, string> = {
  shop: 'Tiệm Thuốc Rừng Sương',
  tea_room: 'Phòng Trà',
  bedroom: 'Phòng Ngủ',
  forest: 'Rừng Sương Mù',
  brook: 'Cầu Gỗ Suối Ngọc',
  plaza: 'Quảng Trường Làng Sương',
  guild: 'Hội Mạo Hiểm Giả Làng Sương',
  meadow: 'Đồi Hoa Nắng Sớm',
  frost_peak: 'Đỉnh Tuyết & Hồ Băng',
  cavern: 'Hang Tinh Thể',
  mine: 'Hang Quặng Cổ',
  marsh: 'Đầm Lầy Sương Đêm',
  orchard: 'Nông Trại & Vườn Quả',
  harbor: 'Bến Cảng & Bãi Biển',
};

const LIGHTING_ORDER: LightingKey[] = ['day', 'dusk', 'night'];

const PRELOAD_SCENE_ORDER: PaintedSceneId[] = [
  'shop',
  'tea_room',
  'bedroom',
  'plaza',
  'guild',
  'forest',
  'brook',
  'meadow',
  'orchard',
  'harbor',
  'frost_peak',
  'cavern',
  'mine',
  'marsh',
];

const preloadedImages = new Map<string, HTMLImageElement>();
const readySrcs = new Set<string>();
const pendingLoads = new Map<string, Promise<void>>();

function preloadBackdropUrl(src: string): Promise<void> {
  if (readySrcs.has(src)) return Promise.resolve();
  const existing = pendingLoads.get(src);
  if (existing) return existing;

  const promise = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.referrerPolicy = 'no-referrer';
    const finish = () => {
      preloadedImages.set(src, img);
      readySrcs.add(src);
      pendingLoads.delete(src);
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };
    img.onerror = () => {
      pendingLoads.delete(src);
      resolve();
    };
    img.src = src;
  });

  pendingLoads.set(src, promise);
  return promise;
}

function buildPreloadQueue(activeLighting: LightingKey, priorityScene?: PaintedSceneId): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  const push = (url: string) => {
    if (!seen.has(url) && !readySrcs.has(url)) {
      seen.add(url);
      urls.push(url);
    }
  };

  if (priorityScene) {
    push(SCENE_BACKGROUNDS[priorityScene][activeLighting]);
  }
  for (const s of PRELOAD_SCENE_ORDER) {
    push(SCENE_BACKGROUNDS[s][activeLighting]);
  }
  for (const key of LIGHTING_ORDER) {
    if (key === activeLighting) continue;
    for (const s of PRELOAD_SCENE_ORDER) {
      push(SCENE_BACKGROUNDS[s][key]);
    }
  }
  return urls;
}

interface ScenicTheme {
  sky: Record<LightingKey, string>;
  farHill: Record<LightingKey, string>;
  midHill: Record<LightingKey, string>;
  nearGround: Record<LightingKey, string>;
  particleColor: string;
  glowTint: string;
}

const SCENIC_THEMES: Record<ScenicPlaceholderId, ScenicTheme> = {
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

const INDOOR_ROOMS = new Set<BackdropId>(['shop', 'tea_room', 'bedroom']);

function isPaintedScene(scene: BackdropId): scene is PaintedSceneId {
  return (
    INDOOR_ROOMS.has(scene) ||
    scene === 'forest' ||
    scene === 'brook' ||
    scene === 'plaza' ||
    scene === 'guild' ||
    scene === 'meadow' ||
    scene === 'frost_peak' ||
    scene === 'cavern' ||
    scene === 'mine' ||
    scene === 'marsh' ||
    scene === 'orchard' ||
    scene === 'harbor'
  );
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
        {scene === 'harbor' ? (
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

  const particleColor =
    scene === 'orchard' || scene === 'harbor'
      ? SCENIC_THEMES[scene].particleColor
      : '#fef08a';

  const isSingleImageScene = painted && SINGLE_IMAGE_SCENES.has(scene);
  const currentSrc = painted
    ? isSingleImageScene
      ? SCENE_BACKGROUNDS[scene].day
      : SCENE_BACKGROUNDS[scene][lightingKey]
    : null;

  const [, setReadyTick] = useState(0);
  const [crossfadeFrom, setCrossfadeFrom] = useState<{
    scene: PaintedSceneId;
    key: LightingKey;
  } | null>(null);
  const prevStateRef = useRef<{ scene: BackdropId; key: LightingKey }>({
    scene,
    key: lightingKey,
  });

  // Track in-place time-of-day transitions so only 1 image is mounted normally,
  // while keeping the previous lighting layer briefly during a lighting crossfade.
  useEffect(() => {
    const prev = prevStateRef.current;
    prevStateRef.current = { scene, key: lightingKey };

    if (prev.scene !== scene || !painted || isSingleImageScene) {
      setCrossfadeFrom(null);
      return;
    }
    if (prev.key !== lightingKey) {
      setCrossfadeFrom({ scene, key: prev.key });
      const timer = window.setTimeout(() => {
        setCrossfadeFrom(null);
      }, 1050);
      return () => window.clearTimeout(timer);
    }
  }, [scene, lightingKey, painted, isSingleImageScene]);

  // High-priority load + decode for the active backdrop if not cached yet.
  useEffect(() => {
    if (!currentSrc || readySrcs.has(currentSrc)) return;
    let cancelled = false;
    preloadBackdropUrl(currentSrc).then(() => {
      if (!cancelled) setReadyTick((t) => t + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [currentSrc]);

  // Idle background preloader: caches all map backgrounds for the current lighting phase first,
  // then the remaining lighting phases, 2 concurrent requests at a time.
  useEffect(() => {
    let cancelled = false;
    let idleHandle: number | null = null;
    let timerHandle: number | null = null;

    const startPreloading = () => {
      if (cancelled) return;
      const queue = buildPreloadQueue(lightingKey, painted ? scene : undefined);
      if (queue.length === 0) return;

      let cursor = 0;
      const worker = async () => {
        while (!cancelled && cursor < queue.length) {
          const url = queue[cursor++];
          await preloadBackdropUrl(url);
        }
      };

      const concurrency = Math.min(2, queue.length);
      for (let i = 0; i < concurrency; i++) {
        void worker();
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(startPreloading, { timeout: 600 });
    } else {
      timerHandle = window.setTimeout(startPreloading, 250);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timerHandle !== null) {
        window.clearTimeout(timerHandle);
      }
    };
  }, [lightingKey, painted, scene]);

  const isCurrentReady = currentSrc ? readySrcs.has(currentSrc) : true;
  const activeCrossfadeSrc =
    painted &&
    !isSingleImageScene &&
    crossfadeFrom &&
    crossfadeFrom.scene === scene &&
    crossfadeFrom.key !== lightingKey
      ? SCENE_BACKGROUNDS[scene][crossfadeFrom.key]
      : null;

  const lightingFilterClass = isSingleImageScene
    ? scene === 'guild'
      ? isNight
        ? 'brightness-[0.86] saturate-[1.06] sepia-[0.14]'
        : isDusk
          ? 'brightness-[0.95] saturate-[1.1] sepia-[0.16]'
          : isAfternoon
            ? 'brightness-[0.99] saturate-[1.05] sepia-[0.06]'
            : ''
      : isNight
        ? 'brightness-[0.82] saturate-[0.9] hue-rotate-[-8deg]'
        : isDusk
          ? 'brightness-[0.92] saturate-[1.08] sepia-[0.14]'
          : isAfternoon
            ? 'brightness-[0.99] saturate-[1.06] sepia-[0.06]'
            : ''
    : isAfternoon
      ? 'brightness-[0.99] saturate-[1.06] sepia-[0.06]'
      : '';

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-gradient-to-b ${SKY_GRADIENTS[timePhase]} transition-colors duration-1000 select-none pointer-events-none`}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={scene}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute inset-0 transition-[filter] duration-1000 ${lightingFilterClass}`}
        >
          {painted && currentSrc ? (
            <>
              {activeCrossfadeSrc && (
                <img
                  src={activeCrossfadeSrc}
                  alt={`${SCENE_ALT_NAMES[scene]} (${crossfadeFrom?.key})`}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                  draggable={false}
                />
              )}
              <img
                key={currentSrc}
                src={currentSrc}
                alt={
                  isSingleImageScene
                    ? SCENE_ALT_NAMES[scene]
                    : `${SCENE_ALT_NAMES[scene]} (${lightingKey})`
                }
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onLoad={() => {
                  if (!readySrcs.has(currentSrc)) {
                    preloadBackdropUrl(currentSrc).then(() => {
                      setReadyTick((t) => t + 1);
                    });
                  }
                }}
                className={`absolute inset-0 w-full h-full object-cover object-center ${
                  activeCrossfadeSrc
                    ? 'transition-opacity duration-1000 ease-out'
                    : 'transition-opacity duration-200 ease-out'
                } ${isCurrentReady ? 'opacity-100' : 'opacity-0'}`}
                draggable={false}
              />
            </>
          ) : (
            <WatercolorScenicPlaceholder
              scene={scene as ScenicPlaceholderId}
              lightingKey={lightingKey}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Smoothly drifting ambient particles (fireflies, petals, frost motes, sparkles) for outdoor/cavern scenes */}
      {!INDOOR_ROOMS.has(scene) && (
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
