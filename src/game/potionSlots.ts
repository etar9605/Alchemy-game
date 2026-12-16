import {
  PlacedShopItem,
  PlacedShopPotion,
  SHOP_DECOR_CATALOG,
  ShopDecorDef,
  ShopEntityPlacement,
} from '../types/game';
import { CAULDRON_FOOTPRINT, decorFootprintFor } from './floorFootprints';

/** Decor art is drawn at this multiple of its catalogue size (100% in arrange mode). */
export const DECOR_SIZE_MULT = 1.5;
export const CAULDRON_BASE_SIZE_PX = 122 * DECOR_SIZE_MULT;
export const POTION_BASE_SIZE_PX = 39;

/** Where the base of a potion box sits inside its square box (the art fills the box height). */
const POTION_BASE_FRAC = 0.96;
/** A potion's painted width as a share of its box. */
const POTION_WIDTH_FRAC = 0.72;

const DECOR_BY_ID: Record<string, ShopDecorDef> = Object.fromEntries(
  SHOP_DECOR_CATALOG.map((d) => [d.id, d]),
);

/** A flat place a potion can stand on, in fractions of the piece's square box:
 *  y = the line the potion's base rests on, x0..x1 = usable width,
 *  room = height free above it (a shelf above), if limited. */
interface Surface {
  y: number;
  x0: number;
  x1: number;
  room?: number;
}

/** Tables first, then shelves and racks, then the tops of cabinets. */
const SURFACES: Record<string, { rank: number; surfaces: Surface[] }> = {
  wood_table: { rank: 0, surfaces: [{ y: 0.19, x0: 0.08, x1: 0.92 }] },
  round_wood_table: { rank: 0, surfaces: [{ y: 0.32, x0: 0.22, x1: 0.78 }] },
  open_wood_shelf: {
    rank: 1,
    surfaces: [
      { y: 0.068, x0: 0.2, x1: 0.8 },
      { y: 0.365, x0: 0.22, x1: 0.78, room: 0.19 },
      { y: 0.595, x0: 0.22, x1: 0.78, room: 0.19 },
      { y: 0.825, x0: 0.22, x1: 0.78, room: 0.17 },
    ],
  },
  tall_bookcase: {
    rank: 1,
    surfaces: [
      { y: 0.245, x0: 0.3, x1: 0.7, room: 0.19 },
      { y: 0.46, x0: 0.3, x1: 0.7, room: 0.19 },
      { y: 0.66, x0: 0.3, x1: 0.7, room: 0.18 },
      { y: 0.86, x0: 0.3, x1: 0.7, room: 0.18 },
    ],
  },
  wall_plank: { rank: 1, surfaces: [{ y: 0.37, x0: 0.06, x1: 0.94 }] },
  double_rack: {
    rank: 1,
    surfaces: [
      { y: 0.38, x0: 0.12, x1: 0.88 },
      { y: 0.76, x0: 0.12, x1: 0.88, room: 0.33 },
    ],
  },
  tiered_stand: {
    rank: 1,
    surfaces: [
      { y: 0.36, x0: 0.25, x1: 0.72 },
      { y: 0.63, x0: 0.17, x1: 0.8, room: 0.25 },
    ],
  },
  herb_drawer_chest: { rank: 2, surfaces: [{ y: 0.05, x0: 0.1, x1: 0.9 }] },
  wood_cabinet: { rank: 2, surfaces: [{ y: 0.03, x0: 0.1, x1: 0.9 }] },
};

interface Rect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const overlaps = (a: Rect, b: Rect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

function stageSizeNow(): { w: number; h: number } {
  if (typeof document !== 'undefined') {
    const el = document.querySelector('[data-shop-stage]') as HTMLElement | null;
    if (el && el.clientWidth > 0 && el.clientHeight > 0) {
      return { w: el.clientWidth, h: el.clientHeight };
    }
  }
  if (typeof window !== 'undefined') return { w: window.innerWidth, h: window.innerHeight };
  return { w: 1680, h: 720 };
}

/**
 * Finds a free spot on a table or wooden shelf for a newly brewed potion.
 * Returns null when no surface in the shop has room, so the potion stays in the bag
 * instead of hanging in the air.
 */
export function findPotionShelfSpot(
  decor: PlacedShopItem[],
  placedPotions: PlacedShopPotion[],
  cauldron: ShopEntityPlacement,
  stage: { w: number; h: number } = stageSizeNow(),
): { xPercent: number; yPercent: number; scale: number } | null {
  const { w: W, h: H } = stage;
  if (W <= 0 || H <= 0) return null;

  // Opaque areas of every piece in the room, in px.
  const pieces = decor.flatMap((item) => {
    const def = DECOR_BY_ID[item.decorId];
    if (!def) return [];
    const size = def.defaultSizePx * DECOR_SIZE_MULT * item.scale;
    let f = decorFootprintFor(item.decorId, item.altStyle, item.wallSide) ?? [0.08, 0.08, 0.92, 0.92];
    if (item.flipped) f = [1 - f[2], f[1], 1 - f[0], f[3]];
    const boxL = (item.xPercent / 100) * W - size / 2;
    const boxT = (item.yPercent / 100) * H - size / 2;
    return [
      {
        item,
        size,
        boxL,
        boxT,
        rect: {
          left: boxL + f[0] * size,
          right: boxL + f[2] * size,
          top: boxT + f[1] * size,
          bottom: boxT + f[3] * size,
        },
      },
    ];
  });
  const cauldronSize = CAULDRON_BASE_SIZE_PX * cauldron.scale;
  const cf = CAULDRON_FOOTPRINT;
  const cL = (cauldron.xPercent / 100) * W - cauldronSize / 2;
  const cT = (cauldron.yPercent / 100) * H - cauldronSize / 2;
  const obstacles: { key: string; rect: Rect }[] = [
    ...pieces.map((p) => ({ key: p.item.uid, rect: p.rect })),
    {
      key: '__cauldron',
      rect: {
        left: cL + cf[0] * cauldronSize,
        right: cL + cf[2] * cauldronSize,
        top: cT + cf[1] * cauldronSize,
        bottom: cT + cf[3] * cauldronSize,
      },
    },
  ];

  // Potions already out in the room, in px.
  const potionRects: Rect[] = placedPotions.map((pp) => {
    const s = POTION_BASE_SIZE_PX * pp.scale;
    const cx = (pp.xPercent / 100) * W;
    const cy = (pp.yPercent / 100) * H;
    const half = (s * POTION_WIDTH_FRAC) / 2;
    return { left: cx - half, right: cx + half, top: cy - s / 2, bottom: cy - s / 2 + s * POTION_BASE_FRAC };
  });

  const candidates = pieces
    .filter((p) => SURFACES[p.item.decorId] && !p.item.wallSide)
    .sort((a, b) => SURFACES[a.item.decorId].rank - SURFACES[b.item.decorId].rank);

  for (const p of candidates) {
    for (const s of SURFACES[p.item.decorId].surfaces) {
      const x0f = p.item.flipped ? 1 - s.x1 : s.x0;
      const x1f = p.item.flipped ? 1 - s.x0 : s.x1;
      const lineY = p.boxT + s.y * p.size;
      const left = p.boxL + x0f * p.size;
      const right = p.boxL + x1f * p.size;
      // Shrink the potion to fit under the shelf above, never below half size.
      const room = s.room ? s.room * p.size - 4 : Infinity;
      const scale = Math.min(1, room / POTION_BASE_SIZE_PX);
      if (scale < 0.5) continue;
      const size = POTION_BASE_SIZE_PX * scale;
      const width = size * POTION_WIDTH_FRAC;
      if (right - left < width) continue;
      const step = width + 2;
      for (let cx = left + width / 2; cx <= right - width / 2 + 0.5; cx += step) {
        const rect: Rect = {
          left: cx - width / 2,
          right: cx + width / 2,
          top: lineY - size * POTION_BASE_FRAC,
          bottom: lineY,
        };
        if (rect.top < 0 || rect.left < 0 || rect.right > W || rect.bottom > H) continue;
        if (potionRects.some((r) => overlaps(r, rect))) continue;
        // Something else standing on this surface or in front of it (a mortar, a candle,
        // the cauldron, a table nearer the viewer) takes the spot.
        const blocked = obstacles.some(
          (o) => o.key !== p.item.uid && o.rect.bottom >= lineY - 6 && overlaps(o.rect, rect),
        );
        if (blocked) continue;
        const cy = lineY - size * POTION_BASE_FRAC + size / 2;
        return {
          xPercent: Math.round((cx / W) * 10000) / 100,
          yPercent: Math.round((cy / H) * 10000) / 100,
          scale: Math.round(scale * 100) / 100,
        };
      }
    }
  }
  return null;
}
