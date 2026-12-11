import {
  GATHERING_SCENE_IDS,
  GatheringSceneId,
  HERBS,
  HerbId,
  SHOP_DECOR_CATALOG,
  ShopDecorDef,
  TimePhase,
  getIngredientAcquisition,
  getIngredientMapScene,
} from '../types/game';

export const TIME_PHASE_ORDER: TimePhase[] = ['MORNING', 'AFTERNOON', 'DUSK', 'NIGHT'];

export const TIME_PHASE_VI: Record<TimePhase, string> = {
  MORNING: 'Sáng sớm',
  AFTERNOON: 'Buổi chiều',
  DUSK: 'Hoàng hôn',
  NIGHT: 'Ban đêm',
};

export const GATHERING_COORDS: Record<GatheringSceneId, { x: number; y: number }[]> = {
  forest: [
    { x: 26, y: 26 },
    { x: 52, y: 22 },
    { x: 78, y: 27 },
    { x: 32, y: 49 },
    { x: 64, y: 47 },
    { x: 84, y: 50 },
    { x: 40, y: 69 },
    { x: 68, y: 70 },
  ],
  brook: [
    { x: 28, y: 25 },
    { x: 54, y: 22 },
    { x: 79, y: 26 },
    { x: 34, y: 47 },
    { x: 62, y: 45 },
    { x: 84, y: 49 },
    { x: 30, y: 69 },
    { x: 72, y: 69 },
  ],
  meadow: [
    { x: 25, y: 28 },
    { x: 49, y: 24 },
    { x: 73, y: 27 },
    { x: 32, y: 50 },
    { x: 57, y: 47 },
    { x: 80, y: 51 },
    { x: 41, y: 69 },
    { x: 68, y: 69 },
  ],
  cavern: [
    { x: 27, y: 30 },
    { x: 51, y: 26 },
    { x: 76, y: 30 },
    { x: 31, y: 50 },
    { x: 58, y: 48 },
    { x: 82, y: 51 },
    { x: 42, y: 69 },
    { x: 68, y: 69 },
  ],
  mine: [
    { x: 24, y: 31 },
    { x: 50, y: 27 },
    { x: 75, y: 31 },
    { x: 29, y: 51 },
    { x: 56, y: 48 },
    { x: 81, y: 52 },
    { x: 38, y: 70 },
    { x: 67, y: 69 },
  ],
  marsh: [
    { x: 26, y: 28 },
    { x: 52, y: 24 },
    { x: 77, y: 28 },
    { x: 30, y: 49 },
    { x: 56, y: 47 },
    { x: 81, y: 50 },
    { x: 39, y: 69 },
    { x: 67, y: 70 },
  ],
  frost_peak: [
    { x: 28, y: 28 },
    { x: 53, y: 24 },
    { x: 78, y: 28 },
    { x: 33, y: 49 },
    { x: 59, y: 47 },
    { x: 82, y: 50 },
    { x: 43, y: 69 },
    { x: 69, y: 69 },
  ],
  orchard: [
    { x: 26, y: 27 },
    { x: 50, y: 23 },
    { x: 75, y: 27 },
    { x: 29, y: 48 },
    { x: 54, y: 46 },
    { x: 79, y: 49 },
    { x: 40, y: 69 },
    { x: 67, y: 69 },
  ],
  harbor: [
    { x: 27, y: 29 },
    { x: 52, y: 26 },
    { x: 77, y: 29 },
    { x: 31, y: 50 },
    { x: 58, y: 48 },
    { x: 82, y: 51 },
    { x: 40, y: 70 },
    { x: 69, y: 70 },
  ],
};

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Determine each forageable herb's natural preferred time-of-day windows */
export function getHerbPreferredPhases(herbId: HerbId): TimePhase[] {
  const h = HERBS[herbId];
  const lower = `${herbId} ${h.name}`.toLowerCase();
  if (
    lower.includes('moon') ||
    lower.includes('night') ||
    lower.includes('midnight') ||
    lower.includes('shadow') ||
    lower.includes('star') ||
    lower.includes('astral') ||
    lower.includes('ghost') ||
    lower.includes('glow') ||
    lower.includes('nebula') ||
    lower.includes('trăng') ||
    lower.includes('đêm')
  ) {
    return ['DUSK', 'NIGHT'];
  }
  if (
    lower.includes('sun') ||
    lower.includes('marigold') ||
    lower.includes('chamomile') ||
    lower.includes('primrose') ||
    lower.includes('golden') ||
    lower.includes('sakura') ||
    lower.includes('peony') ||
    lower.includes('carnation') ||
    lower.includes('apple') ||
    lower.includes('orange') ||
    lower.includes('nắng')
  ) {
    return ['MORNING', 'AFTERNOON'];
  }
  if (
    lower.includes('dew') ||
    lower.includes('frost') ||
    lower.includes('ice') ||
    lower.includes('glac') ||
    lower.includes('lotus') ||
    lower.includes('băng') ||
    lower.includes('sương')
  ) {
    return ['MORNING', 'NIGHT'];
  }
  // Deterministic 2-phase window based on herbId hash
  const idx = hashString(herbId) % 4;
  return [TIME_PHASE_ORDER[idx], TIME_PHASE_ORDER[(idx + 1) % 4]];
}

const SCENE_HERB_POOLS: Record<GatheringSceneId, HerbId[]> = (() => {
  const allIds = Object.keys(HERBS) as HerbId[];
  const pools = {} as Record<GatheringSceneId, HerbId[]>;
  for (const sceneId of GATHERING_SCENE_IDS) {
    pools[sceneId] = allIds.filter(
      (id) => getIngredientAcquisition(id).dropWeight > 0 && getIngredientMapScene(id) === sceneId,
    );
  }
  return pools;
})();

export interface ScheduledSpawnSpot {
  id: string;
  scene: GatheringSceneId;
  herbId: HerbId;
  xPercent: number;
  yPercent: number;
  day: number;
  phase: TimePhase;
}

/**
 * Deterministic, reduced-density spawn generator for a given (day, phase, scene).
 * Spawns only 2–4 spots per map (scarcity!) so exploring at the right forecasted time matters.
 */
export function getScheduledSpotsForMap(
  day: number,
  phase: TimePhase,
  scene: GatheringSceneId,
  hasStarChime = false,
  refreshSalt = 0,
): ScheduledSpawnSpot[] {
  const pool = SCENE_HERB_POOLS[scene];
  const coords = GATHERING_COORDS[scene];
  if (!pool || pool.length === 0) return [];

  const seed = hashString(`${day}:${phase}:${scene}:${hasStarChime ? 1 : 0}:${refreshSalt}`);
  const rng = makeRng(seed);

  // Scarcity: 2 to 4 spots per map (rarely 4, usually 2 or 3; star_chime slightly lifts density)
  const rollCount = rng();
  let spotCount: number;
  if (hasStarChime) {
    spotCount = rollCount < 0.25 ? 2 : rollCount < 0.72 ? 3 : 4;
  } else {
    spotCount = rollCount < 0.42 ? 2 : rollCount < 0.86 ? 3 : 4;
  }
  spotCount = Math.min(spotCount, pool.length, coords.length);

  // Build weighted candidate list factoring natural rarity + preferred time-of-day bonus
  const candidates = pool.map((id) => {
    const acq = getIngredientAcquisition(id);
    const preferred = getHerbPreferredPhases(id).includes(phase);
    let weight = acq.dropWeight;
    if (acq.tier === 'rare') {
      // Lower rare spawn chance, boosted gently by preferred phase & Star Chime
      weight = (preferred ? 1.8 : 0.45) * (hasStarChime ? 1.45 : 1.0);
    } else if (acq.tier === 'medium') {
      weight = preferred ? 4.2 : 1.6;
    } else {
      weight = preferred ? 8.5 : 4.2;
    }
    return { id, weight };
  });

  // Pick unique herbs
  const picked: HerbId[] = [];
  const remaining = [...candidates];
  while (picked.length < spotCount && remaining.length > 0) {
    const totalW = remaining.reduce((sum, item) => sum + item.weight, 0);
    let r = rng() * totalW;
    let chosenIdx = remaining.length - 1;
    for (let i = 0; i < remaining.length; i++) {
      r -= remaining[i].weight;
      if (r <= 0) {
        chosenIdx = i;
        break;
      }
    }
    picked.push(remaining[chosenIdx].id);
    remaining.splice(chosenIdx, 1);
  }

  // Pick deterministic spread-out coordinate slots on the map
  const coordIndices = coords.map((_, i) => i);
  for (let i = coordIndices.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [coordIndices[i], coordIndices[j]] = [coordIndices[j], coordIndices[i]];
  }

  return picked.map((herbId, idx) => {
    const pos = coords[coordIndices[idx]];
    return {
      id: `${scene}_d${day}_${phase}_${refreshSalt}_${idx}_${herbId}`,
      scene,
      herbId,
      xPercent: pos.x,
      yPercent: pos.y,
      day,
      phase,
    };
  });
}

export function getAllScheduledSpots(
  day: number,
  phase: TimePhase,
  hasStarChime = false,
): ScheduledSpawnSpot[] {
  return GATHERING_SCENE_IDS.flatMap((sceneId) =>
    getScheduledSpotsForMap(day, phase, sceneId, hasStarChime, 0),
  );
}

export interface ScheduledDecorSpot {
  id: string;
  scene: GatheringSceneId;
  decorId: string;
  xPercent: number;
  yPercent: number;
  day: number;
  phase: TimePhase;
}

const COLLECTIBLE_DECOR_DEFS: ShopDecorDef[] = SHOP_DECOR_CATALOG.filter(
  (d) => d.collectibleOnly && !d.relicOnly,
);

/**
 * Deterministic free outdoor botanical decor spawns (twigs, branches, vines, flowers).
 * Uses remaining unused coordinates on each map so they never overlap with herb spots.
 */
export function getAllScheduledDecorSpots(
  day: number,
  phase: TimePhase,
  occupiedHerbSpots: { scene: GatheringSceneId; xPercent: number; yPercent: number }[],
): ScheduledDecorSpot[] {
  if (COLLECTIBLE_DECOR_DEFS.length === 0) return [];

  return GATHERING_SCENE_IDS.flatMap((sceneId) => {
    const coords = GATHERING_COORDS[sceneId];
    const occupied = occupiedHerbSpots.filter((s) => s.scene === sceneId);
    const freeCoords = coords.filter(
      (c) => !occupied.some((o) => o.xPercent === c.x && o.yPercent === c.y),
    );
    if (freeCoords.length === 0) return [];

    const biomePool = COLLECTIBLE_DECOR_DEFS.filter(
      (d) => !d.forageBiomes || d.forageBiomes.includes(sceneId),
    );
    const pool = biomePool.length > 0 ? biomePool : COLLECTIBLE_DECOR_DEFS;

    const seed = hashString(`decor:${day}:${phase}:${sceneId}`);
    const rng = makeRng(seed);
    const count = Math.min(rng() < 0.35 ? 1 : 2, freeCoords.length, pool.length);

    const shuffledCoords = [...freeCoords];
    for (let i = shuffledCoords.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffledCoords[i], shuffledCoords[j]] = [shuffledCoords[j], shuffledCoords[i]];
    }

    const shuffledPool = [...pool];
    for (let i = shuffledPool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [shuffledPool[i], shuffledPool[j]] = [shuffledPool[j], shuffledPool[i]];
    }

    return Array.from({ length: count }, (_, idx) => {
      const def = shuffledPool[idx];
      const pos = shuffledCoords[idx];
      return {
        id: `decor_${sceneId}_d${day}_${phase}_${idx}_${def.id}`,
        scene: sceneId,
        decorId: def.id,
        xPercent: pos.x,
        yPercent: pos.y,
        day,
        phase,
      };
    });
  });
}

export interface ForecastWindow {
  day: number;
  dayOffset: number;
  phase: TimePhase;
  isNow: boolean;
}

export interface HerbForecastEntry {
  herbId: HerbId;
  scene: GatheringSceneId;
  preferredPhases: TimePhase[];
  chancePctNow: number;
  spawningNow: boolean;
  upcomingWindows: ForecastWindow[];
}

/**
 * Computes live & upcoming forecast for a forageable ingredient over `daysAhead` (1 = today only, 3 = 3 days).
 */
export function getHerbForecast(
  herbId: HerbId,
  currentDay: number,
  currentPhase: TimePhase,
  daysAhead: 1 | 3,
  hasStarChime = false,
): HerbForecastEntry | null {
  const acq = getIngredientAcquisition(herbId);
  if (acq.dropWeight <= 0) return null;

  const scene = getIngredientMapScene(herbId);
  const preferredPhases = getHerbPreferredPhases(herbId);
  const pool = SCENE_HERB_POOLS[scene] || [];
  const inPreferredNow = preferredPhases.includes(currentPhase);

  // Estimate human-friendly percentage chance for the current window
  let basePct = acq.tier === 'easy' ? 42 : acq.tier === 'medium' ? 22 : 9;
  if (inPreferredNow) basePct = Math.round(basePct * 1.65);
  if (hasStarChime && acq.tier === 'rare') basePct = Math.round(basePct * 1.45);
  if (pool.length > 18) basePct = Math.max(5, Math.round(basePct * 0.78));
  const chancePctNow = Math.min(88, basePct);

  const curPhaseIdx = TIME_PHASE_ORDER.indexOf(currentPhase);
  const upcomingWindows: ForecastWindow[] = [];
  let spawningNow = false;

  for (let dOff = 0; dOff < daysAhead; dOff++) {
    const checkDay = currentDay + dOff;
    const startPhaseIdx = dOff === 0 ? curPhaseIdx : 0;
    for (let pIdx = startPhaseIdx; pIdx < TIME_PHASE_ORDER.length; pIdx++) {
      const checkPhase = TIME_PHASE_ORDER[pIdx];
      const spots = getScheduledSpotsForMap(checkDay, checkPhase, scene, hasStarChime, 0);
      if (spots.some((s) => s.herbId === herbId)) {
        const isNow = dOff === 0 && pIdx === curPhaseIdx;
        if (isNow) spawningNow = true;
        upcomingWindows.push({
          day: checkDay,
          dayOffset: dOff,
          phase: checkPhase,
          isNow,
        });
      }
    }
  }

  return {
    herbId,
    scene,
    preferredPhases,
    chancePctNow,
    spawningNow,
    upcomingWindows,
  };
}
