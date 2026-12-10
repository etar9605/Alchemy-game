import React from 'react';
import { SceneId, TimePhase, UpgradeId } from '../types/game';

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

const SHOP_BACKGROUNDS: Record<LightingKey, string> = {
  day: '/assets/aistudio/Gemini_Generated_Image_zazt9uzazt9uzazt_bbac94cf.png',
  dusk: '/assets/aistudio/Gemini_Generated_Image_73yghj73yghj73yg_d711ade8.png',
  night: '/assets/aistudio/Gemini_Generated_Image_4yi3l54yi3l54yi3_1d8ad173.png',
};

const FOREST_BACKGROUNDS: Record<LightingKey, string> = {
  day: '/assets/aistudio/Gemini_Generated_Image_z1fbjpz1fbjpz1fb_1de25ce0.png',
  dusk: '/assets/aistudio/Gemini_Generated_Image_1rtxty1rtxty1rtx_ccc523bd.png',
  night: '/assets/aistudio/Gemini_Generated_Image_eeibq8eeibq8eeib_5922ec5a.png',
};

const LIGHTING_ORDER: LightingKey[] = ['day', 'dusk', 'night'];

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
  const hasPaintedScene = scene === 'shop' || scene === 'forest';
  const paintedSet = scene === 'shop' ? SHOP_BACKGROUNDS : FOREST_BACKGROUNDS;

  return (
    <div
      className={`absolute inset-0 overflow-hidden bg-gradient-to-b ${SKY_GRADIENTS[timePhase]} transition-colors duration-1000 select-none pointer-events-none`}
    >
      {/* Full-bleed Painted Watercolor Backgrounds for Shop & Forest (Day / Dusk / Night) */}
      {hasPaintedScene && (
        <div
          className={`absolute inset-0 transition-[filter] duration-1000 ${
            isAfternoon ? 'brightness-[0.99] saturate-[1.06] sepia-[0.07]' : ''
          }`}
        >
          {LIGHTING_ORDER.map((key) => (
            <img
              key={`${scene}_${key}`}
              src={paintedSet[key]}
              alt={
                scene === 'shop'
                  ? `Tiệm Thuốc Rừng Sương (${key})`
                  : `Rừng Sương Mù (${key})`
              }
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ${
                lightingKey === key ? 'opacity-100' : 'opacity-0'
              }`}
              draggable={false}
            />
          ))}
        </div>
      )}

      {/* Soft watercolor sun / moon halo (for painted Brook & Plaza) */}
      {!hasPaintedScene && (
        <div
          className={`absolute rounded-full blur-2xl transition-all duration-1000 ${
            isNight
              ? 'top-10 right-24 w-28 h-28 bg-[#e0e7ff]/35'
              : isDusk
                ? 'top-16 right-28 w-40 h-40 bg-[#fb923c]/40'
                : 'top-8 right-24 w-44 h-44 bg-[#fef3c7]/70'
          }`}
        />
      )}

      {/* Twinkling fireflies & stars in Forest / Dusk / Night */}
      {(isNight || isDusk || scene === 'forest') && (
        <div className="absolute inset-0">
          {[
            { top: '18%', left: '14%' },
            { top: '26%', left: '34%' },
            { top: '14%', left: '62%' },
            { top: '31%', left: '78%' },
            { top: '45%', left: '22%' },
            { top: '42%', left: '54%' },
            { top: '52%', left: '84%' },
          ].map((f, i) => (
            <span
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-[#fef08a]/80 shadow-[0_0_8px_#fde047]"
              style={{
                top: f.top,
                left: f.left,
                opacity: isNight ? 0.85 : isDusk ? 0.45 : 0.25,
                transform: `translateY(${i % 2 === 0 ? '-2px' : '2px'})`,
              }}
            />
          ))}
        </div>
      )}

      {/* Layered watercolor distant hills (for Brook & Plaza) */}
      {!hasPaintedScene && (
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute bottom-[30%] left-0 w-full h-[38%] opacity-85"
          aria-hidden="true"
        >
          <path
            d="M0,220 C240,120 480,260 720,180 C960,100 1200,230 1440,150 L1440,420 L0,420 Z"
            fill={isNight ? '#1e3038' : '#9eb89c'}
          />
          <path
            d="M0,270 C280,190 540,300 840,220 C1120,150 1280,260 1440,210 L1440,420 L0,420 Z"
            fill={isNight ? '#19292e' : '#7ea07e'}
          />
        </svg>
      )}

      {/* Upgraded extra warm lanterns hanging in Shop */}
      {scene === 'shop' && hasExtraLanterns && (
        <>
          <img
            src="/assets/sprites/lantern.png"
            alt="Đèn lồng tiệm thuốc"
            referrerPolicy="no-referrer"
            className="absolute top-[9%] left-[34%] w-14 h-14 object-contain drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]"
            draggable={false}
          />
          <img
            src="/assets/sprites/lantern.png"
            alt="Đèn lồng tiệm thuốc"
            referrerPolicy="no-referrer"
            className="absolute top-[9%] right-[34%] w-14 h-14 object-contain drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]"
            draggable={false}
          />
        </>
      )}

      {scene === 'brook' && (
        <>
          <img
            src="/assets/sprites/tree_watercolor.png"
            alt="Cây ven suối"
            referrerPolicy="no-referrer"
            className="absolute bottom-[32%] -left-8 w-60 h-auto object-contain opacity-90"
            draggable={false}
          />
          <img
            src="/assets/sprites/lantern.png"
            alt="Đèn lồng cầu gỗ"
            referrerPolicy="no-referrer"
            className="absolute bottom-[43%] left-[24%] w-14 h-14 object-contain drop-shadow-[0_0_12px_rgba(251,191,36,0.5)] hidden sm:block"
            draggable={false}
          />
          <img
            src="/assets/sprites/tree_watercolor.png"
            alt="Cây ven suối"
            referrerPolicy="no-referrer"
            className="absolute bottom-[31%] right-[4%] w-56 h-auto object-contain opacity-85"
            draggable={false}
          />
          {/* Grassy bank + shimmering Crystal Brook + Wooden Bridge */}
          <div
            className="absolute inset-x-0 bottom-0 h-[38%]"
            style={{
              background: isNight
                ? 'linear-gradient(180deg, #26413b 0%, #183640 48%, #21372c 100%)'
                : 'linear-gradient(180deg, #7da169 0%, #5ea9bd 38%, #3c8aa3 62%, #6b8f5c 100%)',
            }}
          />
          <img
            src="/assets/sprites/bridge.png"
            alt="Cầu Gỗ Suối Ngọc"
            referrerPolicy="no-referrer"
            className="absolute bottom-[20%] left-1/2 -translate-x-1/2 w-[260px] sm:w-[340px] h-auto object-contain drop-shadow-md opacity-95"
            draggable={false}
          />
        </>
      )}

      {scene === 'plaza' && (
        <>
          {/* Warm village timber-framed houses silhouette */}
          <div className="absolute bottom-[34%] left-[5%] w-48 h-44 rounded-t-lg border-2 border-[#5b3821]/50 bg-[#e8dcc4]/85 hidden md:block">
            <div className="h-6 bg-[#7c4a26]" />
            <div className="mt-8 mx-auto w-14 h-16 rounded-t-md bg-[#fef08a]/70 border-2 border-[#5b3821]" />
          </div>
          <img
            src="/assets/sprites/tree_watercolor.png"
            alt="Cây cổ thụ quảng trường"
            referrerPolicy="no-referrer"
            className="absolute bottom-[32%] -right-6 w-60 h-auto object-contain opacity-90"
            draggable={false}
          />
          {/* Cobblestone village square */}
          <div
            className="absolute inset-x-0 bottom-0 h-[36%] border-t-2 border-[#8c7b6b]"
            style={{
              background: isNight
                ? 'linear-gradient(180deg, #3c3834 0%, #262320 100%)'
                : 'linear-gradient(180deg, #cfc2ae 0%, #b3a28c 100%)',
            }}
          />
          <img
            src="/assets/sprites/well.png"
            alt="Giếng đá Làng Sương"
            referrerPolicy="no-referrer"
            className="absolute bottom-[26%] left-1/2 -translate-x-1/2 w-52 sm:w-64 h-auto object-contain drop-shadow-lg"
            draggable={false}
          />
          <img
            src="/assets/sprites/lantern.png"
            alt="Đèn quảng trường"
            referrerPolicy="no-referrer"
            className="absolute bottom-[40%] left-[22%] w-14 h-14 object-contain drop-shadow-md hidden sm:block"
            draggable={false}
          />
          <img
            src="/assets/sprites/lantern.png"
            alt="Đèn quảng trường"
            referrerPolicy="no-referrer"
            className="absolute bottom-[40%] right-[22%] w-14 h-14 object-contain drop-shadow-md hidden sm:block"
            draggable={false}
          />
        </>
      )}

      {/* Gentle edge vignette for VN readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-black/15" />
    </div>
  );
};
