import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpToLine,
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  FlipHorizontal2,
  FlaskConical,
  GripVertical,
  Hammer,
  Layers,
  Lock,
  Minus,
  Plus,
  Redo2,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  Shirt,
  Sparkles,
  Trash2,
  Undo2,
  Unlock,
  X,
} from 'lucide-react';
import {
  BED_DECOR_IDS,
  CoatRackAccessoryPlacement,
  DEFAULT_CAULDRON_PLACEMENT,
  DEFAULT_PLAYER_PLACEMENT,
  NPCS,
  NpcId,
  POTION_QUALITY_META,
  PlacedShopItem,
  PlacedShopPotion,
  PlayerGender,
  PotionItem,
  SHOP_DECOR_CATALOG,
  ShopDecorDef,
  NightStoolPlacement,
  ShopEntityPlacement,
  getDecorVendorNpcId,
  getPotionDisplay,
  isBedDecorId,
  normalizePotionQuality,
} from '../types/game';
import { PotionBottleSVG } from './PotionSVG';
import {
  FLOOR_LINE,
  FloorObstacle,
  FloorSeat,
  PlayerFloorActivity,
  floorDepthZ,
} from './PlayerFloorActivity';
import {
  BED_SLEEP_LAYOUT,
  getBedSleepSpriteSrc,
  CAULDRON_FOOTPRINT,
  DECOR_FOOTPRINT,
  decorFootprintFor,
  NON_FLOOR_DECOR_IDS,
  SEAT_LAYOUT,
  WALL_SEAT_LAYOUT,
  WALL_BED_ZZZ,
  wallBedSleepSrc,
  getFloorOccupyTopFrac,
} from '../game/floorFootprints';
import {
  NIGHT_STOOL_ASPECT,
  NIGHT_STOOL_MAX_SCALE,
  NIGHT_STOOL_MIN_SCALE,
  NIGHT_STOOL_SRC,
  nightStoolHeightPx,
  pickNightStoolSpot,
} from '../game/nightClothesStool';
import { CAULDRON_BASE_SIZE_PX, DECOR_SIZE_MULT, POTION_BASE_SIZE_PX } from '../game/potionSlots';
import { PlayerRestState } from '../game/timeSystem';
import { hasWallLook, wallImgFor } from '../game/wallDecor';

/** The art a placed piece shows: its wall look, its alternate look, or its normal look. */
const decorImgFor = (item: PlacedShopItem, def: ShopDecorDef) =>
  item.wallSide && hasWallLook(item.decorId)
    ? wallImgFor(item.decorId)
    : item.altStyle && def.altImg
      ? def.altImg
      : def.img;


// A mirrored piece's opaque area is mirrored too.
const flipFootprint = (
  f: [number, number, number, number] | undefined,
  flipped?: boolean,
): [number, number, number, number] | undefined => (f && flipped ? [1 - f[2], f[1], 1 - f[0], f[3]] : f);

interface ShopRoomDecoratorProps {
  items: PlacedShopItem[];
  ownedDecor: Record<string, number>;
  potions: PotionItem[];
  placedPotions: PlacedShopPotion[];
  playerGender: PlayerGender;
  playerPlacement: ShopEntityPlacement;
  cauldronPlacement: ShopEntityPlacement;
  isEditing: boolean;
  hideFloorPlayer?: boolean;
  sleepsInOtherRoom?: boolean;
  hasLevitationRelic?: boolean;
  playerRestState?: PlayerRestState;
  stageScale?: number;
  /** Stage px that the screen cuts off on each side (the room is scaled to cover the screen). */
  visibleInset?: { x: number; y: number };
  hudHostEl?: HTMLElement | null;
  onChangeItems: (next: PlacedShopItem[]) => void;
  onChangePlacedPotions: (next: PlacedShopPotion[]) => void;
  onChangePlayerPlacement: (next: ShopEntityPlacement) => void;
  onChangeCauldronPlacement: (next: ShopEntityPlacement) => void;
  onOpenBrew: () => void;
  onQuickSellPotion: (potionUid: string) => void;
  onGoToCarpenterShop: () => void;
  onGoToVendorShop?: (npcId: NpcId) => void;
  onDoneEditing: () => void;
  /** False in the side rooms: the cauldron stays in the main brewing room. */
  showCauldron?: boolean;
}

const DECOR_MAP: Record<string, ShopDecorDef> = Object.fromEntries(
  SHOP_DECOR_CATALOG.map((d) => [d.id, d]),
);

const PLAYER_BASE_HEIGHT_PX = 391; // scales with DECOR_SIZE_MULT so seats and beds still fit
// Furniture is drawn 2x its catalog size so it matches the larger characters.

const MIN_SCALE = 0.2;
const MAX_SCALE = 3.5;

type CoatRackPart = 'cloak' | 'hat';
const PART_FIELD: Record<CoatRackPart, 'coatRackCloak' | 'coatRackHat'> = {
  cloak: 'coatRackCloak',
  hat: 'coatRackHat',
};

const DEFAULT_RACK_ACCESSORY: CoatRackAccessoryPlacement = {
  xPct: 0,
  yPct: 0,
  scale: 1,
  rotation: 0,
};

// Tight opaque trim bounds / direct placements inside a square object-contain rack box (%).
const COAT_RACK_PART_META: Record<
  'cloak' | 'hat',
  {
    field: 'coatRackCloak' | 'coatRackHat';
    src: string;
    alt: string;
    label: string;
    left: number;
    top: number;
    w: number;
    h: number;
    cx: number;
    cy: number;
    isDirectSprite?: boolean;
  }
> = {
  cloak: {
    field: 'coatRackCloak',
    src: '/assets/sprites/decor_coat_rack_cloak.webp',
    alt: 'Áo choàng sao treo trên giá gỗ',
    label: 'Áo choàng',
    left: 41.46,
    top: 10.16,
    w: 30.89,
    h: 74.25,
    cx: 56.91,
    cy: 47.29,
  },
  hat: {
    field: 'coatRackHat',
    src: '/assets/sprites/witch_hat.webp',
    alt: 'Mũ phù thủy treo trên giá gỗ',
    label: 'Mũ phù thủy',
    left: 33.1,
    top: 2.0,
    w: 18.2,
    h: 14.4,
    cx: 42.2,
    cy: 9.2,
    isDirectSprite: true,
  },
};

type SelectionTarget =
  | { kind: 'decor'; uid: string }
  | { kind: 'potion'; potionUid: string }
  | { kind: 'player' }
  | { kind: 'cauldron' };

const selKey = (t: SelectionTarget) =>
  t.kind === 'decor' ? `decor:${t.uid}` : t.kind === 'potion' ? `potion:${t.potionUid}` : t.kind;

interface RoomArrangeSnapshot {
  items: PlacedShopItem[];
  placedPotions: PlacedShopPotion[];
  playerPlacement: ShopEntityPlacement;
  cauldronPlacement: ShopEntityPlacement;
}

const MAX_UNDO_HISTORY = 40;

function cloneArrangeSnapshot(
  items: PlacedShopItem[],
  placedPotions: PlacedShopPotion[],
  playerPlacement: ShopEntityPlacement,
  cauldronPlacement: ShopEntityPlacement,
): RoomArrangeSnapshot {
  return {
    items: items.map((it) => ({
      ...it,
      coatRackCloak: it.coatRackCloak ? { ...it.coatRackCloak } : undefined,
      coatRackHat: it.coatRackHat ? { ...it.coatRackHat } : undefined,
      foldedClothes: it.foldedClothes ? { ...it.foldedClothes } : undefined,
      nightStool: it.nightStool ? { ...it.nightStool } : undefined,
    })),
    placedPotions: placedPotions.map((pp) => ({ ...pp })),
    playerPlacement: { ...playerPlacement },
    cauldronPlacement: { ...cauldronPlacement },
  };
}

function sameRackAcc(
  a: CoatRackAccessoryPlacement | undefined,
  b: CoatRackAccessoryPlacement | undefined,
): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    a.xPct === b.xPct &&
    a.yPct === b.yPct &&
    a.scale === b.scale &&
    (a.rotation ?? 0) === (b.rotation ?? 0)
  );
}

function sameNightStool(a: NightStoolPlacement | undefined, b: NightStoolPlacement | undefined): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  return (
    a.xPercent === b.xPercent &&
    a.yPercent === b.yPercent &&
    (a.scale ?? 1) === (b.scale ?? 1) &&
    Boolean(a.flipped) === Boolean(b.flipped)
  );
}

function sameEntityPlacement(a: ShopEntityPlacement, b: ShopEntityPlacement): boolean {
  return (
    a.xPercent === b.xPercent &&
    a.yPercent === b.yPercent &&
    a.scale === b.scale &&
    Boolean(a.flipped) === Boolean(b.flipped) &&
    (a.rotation ?? 0) === (b.rotation ?? 0) &&
    a.zOrder === b.zOrder &&
    Boolean(a.locked) === Boolean(b.locked)
  );
}

function snapshotsEqual(a: RoomArrangeSnapshot, b: RoomArrangeSnapshot): boolean {
  if (a.items.length !== b.items.length || a.placedPotions.length !== b.placedPotions.length) {
    return false;
  }
  if (
    !sameEntityPlacement(a.playerPlacement, b.playerPlacement) ||
    !sameEntityPlacement(a.cauldronPlacement, b.cauldronPlacement)
  ) {
    return false;
  }
  for (let i = 0; i < a.items.length; i++) {
    const x = a.items[i];
    const y = b.items[i];
    if (
      x.uid !== y.uid ||
      x.decorId !== y.decorId ||
      x.xPercent !== y.xPercent ||
      x.yPercent !== y.yPercent ||
      x.scale !== y.scale ||
      Boolean(x.flipped) !== Boolean(y.flipped) ||
      Boolean(x.altStyle) !== Boolean(y.altStyle) ||
      x.wallSide !== y.wallSide ||
      (x.rotation ?? 0) !== (y.rotation ?? 0) ||
      x.zOrder !== y.zOrder ||
      Boolean(x.floating) !== Boolean(y.floating) ||
      Boolean(x.locked) !== Boolean(y.locked) ||
      !sameRackAcc(x.coatRackCloak, y.coatRackCloak) ||
      !sameRackAcc(x.coatRackHat, y.coatRackHat) ||
      !sameRackAcc(x.foldedClothes, y.foldedClothes) ||
      !sameNightStool(x.nightStool, y.nightStool)
    ) {
      return false;
    }
  }
  for (let i = 0; i < a.placedPotions.length; i++) {
    const x = a.placedPotions[i];
    const y = b.placedPotions[i];
    if (
      x.potionUid !== y.potionUid ||
      x.xPercent !== y.xPercent ||
      x.yPercent !== y.yPercent ||
      x.scale !== y.scale ||
      (x.rotation ?? 0) !== (y.rotation ?? 0) ||
      x.zOrder !== y.zOrder ||
      Boolean(x.floating) !== Boolean(y.floating) ||
      Boolean(x.locked) !== Boolean(y.locked)
    ) {
      return false;
    }
  }
  return true;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function normalizeAngle(deg: number): number {
  const a = ((((deg + 180) % 360) + 360) % 360) - 180;
  return a === -180 ? 180 : a;
}

function snapAngle(deg: number, snap15: boolean): number {
  const norm = normalizeAngle(deg);
  if (snap15) {
    return normalizeAngle(Math.round(norm / 15) * 15);
  }
  const targets = [-180, -135, -90, -45, 0, 45, 90, 135, 180];
  for (const t of targets) {
    if (Math.abs(norm - t) <= 4) return t === -180 ? 180 : t;
  }
  return Math.round(norm);
}

interface SelectionHandlesProps {
  rotation: number;
  scale: number;
  isResizing: boolean;
  isRotating: boolean;
  accentColor?: string;
  onStartResize: (e: React.PointerEvent) => void;
  onStartRotate: (e: React.PointerEvent) => void;
}

const SelectionHandles: React.FC<SelectionHandlesProps> = ({
  rotation,
  scale,
  isResizing,
  isRotating,
  accentColor = '#5d4677',
  onStartResize,
  onStartRotate,
}) => {
  const diagSwap = Math.abs(Math.round(rotation / 90)) % 2 === 1;
  const nwSeCursor = diagSwap ? 'cursor-nesw-resize' : 'cursor-nwse-resize';
  const neSwCursor = diagSwap ? 'cursor-nwse-resize' : 'cursor-nesw-resize';

  return (
    <>
      {/* Top Rotation Knob & Stem */}
      <div className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onPointerDown={onStartRotate}
          className="pointer-events-auto touch-none w-6 h-6 rounded-full border-2 bg-[#fbf6ec] shadow-md flex items-center justify-center cursor-grab active:cursor-grabbing hover:scale-110 transition-transform"
          style={{ borderColor: accentColor, color: accentColor }}
          title="Kéo để xoay hướng (giữ Shift để xoay từng 15°)"
          aria-label="Xoay hướng vật thể"
        >
          <RotateCw className="w-3 h-3" />
        </button>
        <div className="w-0.5 h-4" style={{ backgroundColor: accentColor }} />
      </div>

      {/* 4 Corner Resize Handles */}
      <div
        role="slider"
        aria-label="Kéo góc trên trái để đổi kích thước"
        aria-valuenow={Math.round(scale * 100)}
        onPointerDown={onStartResize}
        title="Kéo góc để phóng to / thu nhỏ"
        className={`touch-none absolute -top-1.5 -left-1.5 w-3.5 h-3.5 rounded-full border-2 bg-[#fbf6ec] shadow-md hover:scale-125 transition-transform ${nwSeCursor}`}
        style={{ borderColor: accentColor }}
      />
      <div
        role="slider"
        aria-label="Kéo góc trên phải để đổi kích thước"
        aria-valuenow={Math.round(scale * 100)}
        onPointerDown={onStartResize}
        title="Kéo góc để phóng to / thu nhỏ"
        className={`touch-none absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full border-2 bg-[#fbf6ec] shadow-md hover:scale-125 transition-transform ${neSwCursor}`}
        style={{ borderColor: accentColor }}
      />
      <div
        role="slider"
        aria-label="Kéo góc dưới trái để đổi kích thước"
        aria-valuenow={Math.round(scale * 100)}
        onPointerDown={onStartResize}
        title="Kéo góc để phóng to / thu nhỏ"
        className={`touch-none absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 rounded-full border-2 bg-[#fbf6ec] shadow-md hover:scale-125 transition-transform ${neSwCursor}`}
        style={{ borderColor: accentColor }}
      />
      <div
        role="slider"
        aria-label="Kéo góc dưới phải để đổi kích thước"
        aria-valuenow={Math.round(scale * 100)}
        onPointerDown={onStartResize}
        title="Kéo góc để phóng to / thu nhỏ"
        className={`touch-none absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 rounded-full border-2 bg-[#fbf6ec] shadow-md hover:scale-125 transition-transform ${nwSeCursor}`}
        style={{ borderColor: accentColor }}
      />

      {/* Live readout pill while actively resizing or rotating */}
      {(isResizing || isRotating) && (
        <div
          style={{ transform: `rotate(${-rotation}deg)` }}
          className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 rounded-md bg-[#2c221a]/92 px-2 py-0.5 text-[11px] font-bold text-[#fbf6ec] shadow whitespace-nowrap tabular-nums"
        >
          {isRotating ? `${Math.round(rotation)}°` : `${Math.round(scale * 100)}%`}
        </div>
      )}
    </>
  );
};


/** The witch has no use in arranging mode (she walks about on her own), so she is hidden there. */
const SHOW_PLAYER_WHILE_ARRANGING = false;

export const ShopRoomDecorator: React.FC<ShopRoomDecoratorProps> = ({
  items,
  ownedDecor,
  potions,
  placedPotions,
  playerGender,
  playerPlacement,
  cauldronPlacement,
  isEditing,
  hideFloorPlayer = false,
  sleepsInOtherRoom = false,
  hasLevitationRelic = false,
  playerRestState = 'awake',
  stageScale = 1,
  visibleInset,
  hudHostEl = null,
  onChangeItems,
  onChangePlacedPotions,
  onChangePlayerPlacement,
  onChangeCauldronPlacement,
  onOpenBrew,
  onQuickSellPotion,
  onGoToCarpenterShop,
  onGoToVendorShop,
  onDoneEditing,
  showCauldron = true,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trayScrollRef = useRef<HTMLDivElement | null>(null);
  // Stage height, for drawing what stands lower on the floor in front of what stands behind it.
  const [stageSize, setStageSize] = useState({ w: 1680, h: 720 });
  const stageW = stageSize.w;
  const stageH = stageSize.h;
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setStageSize({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [selected, setSelected] = useState<SelectionTarget | null>(null);
  // Multi-selection from dragging a box over empty floor (decor items & potions only).
  const [multiSel, setMultiSel] = useState<SelectionTarget[]>([]);
  const multiKeys = new Set(multiSel.map(selKey));
  // Marquee box in stage percent coordinates.
  const [marquee, setMarquee] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(
    null,
  );
  const [groupDrag, setGroupDrag] = useState<{
    startClientX: number;
    startClientY: number;
    starts: Record<string, { x: number; y: number }>;
  } | null>(null);
  const [inspectedPotionUid, setInspectedPotionUid] = useState<string | null>(null);
  const [trayTab, setTrayTab] = useState<
    'all' | 'furniture' | 'decor' | 'tool' | 'gear' | 'potions'
  >('all');
  const [isTrayCollapsed, setIsTrayCollapsed] = useState<boolean>(false);
  const [showLockedMenu, setShowLockedMenu] = useState<boolean>(false);
  const [showLayersPanel, setShowLayersPanel] = useState<boolean>(false);
  const [layerSearch, setLayerSearch] = useState<string>('');
  const [dragLayerKey, setDragLayerKey] = useState<string | null>(null);
  const [dragOverLayerKey, setDragOverLayerKey] = useState<string | null>(null);
  const layerListRef = useRef<HTMLDivElement | null>(null);
  const layerRowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const selectOriginRef = useRef<'canvas' | 'panel' | 'other'>('other');
  const [editingRackUid, setEditingRackUid] = useState<string | null>(null);
  const [activeRackPart, setActiveRackPart] = useState<CoatRackPart>('cloak');
  const [dragRackPart, setDragRackPart] = useState<{
    rackUid: string;
    part: CoatRackPart;
    startClientX: number;
    startClientY: number;
    startXPct: number;
    startYPct: number;
    rackSizePx: number;
    rackRotationDeg: number;
    rackFlipped: boolean;
  } | null>(null);
  // The bedtime clothes stool (no coat rack): selected / being dragged while arranging.
  const [nightStoolSelected, setNightStoolSelected] = useState(false);
  const [nightStoolDrag, setNightStoolDrag] = useState<{
    bedUid: string;
    startClientX: number;
    startClientY: number;
    startCx: number;
    startBottom: number;
    stoolW: number;
    stoolH: number;
    scale: number;
    flipped: boolean;
  } | null>(null);
  const [sleepPoseIndex, setSleepPoseIndex] = useState<number>(() => (Math.random() < 0.5 ? 0 : 1));

  // Gently turn over in sleep every ~35s on beds that have multiple sleeping poses
  useEffect(() => {
    if (playerRestState !== 'sleeping') return;
    const timer = window.setInterval(() => {
      setSleepPoseIndex((prev) => prev + 1);
    }, 35_000);
    return () => window.clearInterval(timer);
  }, [playerRestState]);

  // Translate mouse wheel vertical scroll into smooth horizontal scroll on the arrange catalog strip
  useEffect(() => {
    if (!isEditing || isTrayCollapsed) return;
    const el = trayScrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isEditing, isTrayCollapsed, trayTab]);

  // Dragging an already-placed target (1:1 identical size, zero scaling distortion)
  const [dragTarget, setDragTarget] = useState<{
    target: SelectionTarget;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Resizing via corner handles
  const [resizeTarget, setResizeTarget] = useState<{
    target: SelectionTarget;
    centerX: number;
    centerY: number;
    ux: number;
    uy: number;
    startDist: number;
    startScale: number;
  } | null>(null);

  // Rotating via top rotation handle
  const [rotateTarget, setRotateTarget] = useState<{
    target: SelectionTarget;
    centerX: number;
    centerY: number;
    startAngleDeg: number;
    startRotation: number;
  } | null>(null);

  // Dragging a new item or potion from the bottom tray
  const [dragNew, setDragNew] = useState<
    | { kind: 'decor'; def: ShopDecorDef; clientX: number; clientY: number }
    | { kind: 'potion'; item: PotionItem; clientX: number; clientY: number }
    | null
  >(null);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const placedPotionsRef = useRef(placedPotions);
  placedPotionsRef.current = placedPotions;
  const playerRef = useRef(playerPlacement);
  playerRef.current = playerPlacement;
  const cauldronRef = useRef(cauldronPlacement);
  cauldronRef.current = cauldronPlacement;

  // Undo / Redo history for Shop Arrange Mode
  const [undoStack, setUndoStack] = useState<RoomArrangeSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<RoomArrangeSnapshot[]>([]);
  const undoStackRef = useRef<RoomArrangeSnapshot[]>([]);
  const redoStackRef = useRef<RoomArrangeSnapshot[]>([]);
  const pendingBeforeSnapshotRef = useRef<RoomArrangeSnapshot | null>(null);
  const sliderBeforeSnapshotRef = useRef<RoomArrangeSnapshot | null>(null);

  const captureCurrentSnapshot = () =>
    cloneArrangeSnapshot(
      itemsRef.current,
      placedPotionsRef.current,
      playerRef.current,
      cauldronRef.current,
    );

  const commitSnapshot = (beforeSnap: RoomArrangeSnapshot) => {
    const curSnap = captureCurrentSnapshot();
    if (snapshotsEqual(beforeSnap, curSnap)) return;
    const nextUndo = [...undoStackRef.current, beforeSnap].slice(-MAX_UNDO_HISTORY);
    undoStackRef.current = nextUndo;
    redoStackRef.current = [];
    setUndoStack(nextUndo);
    setRedoStack([]);
  };

  const pushUndoSnapshot = () => {
    const snap = captureCurrentSnapshot();
    const nextUndo = [...undoStackRef.current, snap].slice(-MAX_UNDO_HISTORY);
    undoStackRef.current = nextUndo;
    redoStackRef.current = [];
    setUndoStack(nextUndo);
    setRedoStack([]);
  };

  const commitPendingBeforeSnapshot = () => {
    const before = pendingBeforeSnapshotRef.current;
    if (!before) return;
    pendingBeforeSnapshotRef.current = null;
    commitSnapshot(before);
  };

  const commitSliderBeforeSnapshot = () => {
    const before = sliderBeforeSnapshotRef.current;
    if (!before) return;
    sliderBeforeSnapshotRef.current = null;
    commitSnapshot(before);
  };

  const applySnapshot = (snap: RoomArrangeSnapshot) => {
    setDragTarget(null);
    setResizeTarget(null);
    setRotateTarget(null);
    setDragNew(null);
    setDragRackPart(null);
    setNightStoolDrag(null);
    pendingBeforeSnapshotRef.current = null;
    sliderBeforeSnapshotRef.current = null;
    onChangeItems(snap.items);
    onChangePlacedPotions(snap.placedPotions);
    onChangePlayerPlacement(snap.playerPlacement);
    onChangeCauldronPlacement(snap.cauldronPlacement);
    setMultiSel([]);
    setGroupDrag(null);
    setSelected((cur) => {
      if (!cur) return null;
      if (cur.kind === 'decor') {
        return snap.items.some((it) => it.uid === cur.uid) ? cur : null;
      }
      if (cur.kind === 'potion') {
        return snap.placedPotions.some((pp) => pp.potionUid === cur.potionUid) ? cur : null;
      }
      return cur;
    });
  };

  const handleUndo = () => {
    if (undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current[undoStackRef.current.length - 1];
    const cur = captureCurrentSnapshot();
    const nextUndo = undoStackRef.current.slice(0, -1);
    const nextRedo = [...redoStackRef.current, cur].slice(-MAX_UNDO_HISTORY);
    undoStackRef.current = nextUndo;
    redoStackRef.current = nextRedo;
    setUndoStack(nextUndo);
    setRedoStack(nextRedo);
    applySnapshot(prev);
  };

  const handleRedo = () => {
    if (redoStackRef.current.length === 0) return;
    const next = redoStackRef.current[redoStackRef.current.length - 1];
    const cur = captureCurrentSnapshot();
    const nextRedo = redoStackRef.current.slice(0, -1);
    const nextUndo = [...undoStackRef.current, cur].slice(-MAX_UNDO_HISTORY);
    undoStackRef.current = nextUndo;
    redoStackRef.current = nextRedo;
    setUndoStack(nextUndo);
    setRedoStack(nextRedo);
    applySnapshot(next);
  };

  const handleUndoRef = useRef(handleUndo);
  handleUndoRef.current = handleUndo;
  const handleRedoRef = useRef(handleRedo);
  handleRedoRef.current = handleRedo;
  const deleteKeyRef = useRef<() => void>(() => {});

  const maxYPercent = isTrayCollapsed ? 92 : 84;

  const playerPortrait =
    playerGender === 'male'
      ? '/assets/sprites/player_witch_male.webp'
      : '/assets/sprites/player_witch.webp';

  useEffect(() => {
    if (!isEditing) {
      setSelected(null);
      setMultiSel([]);
      setMarquee(null);
      setGroupDrag(null);
      setDragTarget(null);
      setResizeTarget(null);
      setRotateTarget(null);
      setDragNew(null);
      setShowLockedMenu(false);
      setShowLayersPanel(false);
      setLayerSearch('');
      setDragLayerKey(null);
      setDragOverLayerKey(null);
      setEditingRackUid(null);
      setDragRackPart(null);
      setNightStoolSelected(false);
      setNightStoolDrag(null);
      selectOriginRef.current = 'other';
      undoStackRef.current = [];
      redoStackRef.current = [];
      pendingBeforeSnapshotRef.current = null;
      sliderBeforeSnapshotRef.current = null;
      setUndoStack([]);
      setRedoStack([]);
    } else {
      setInspectedPotionUid(null);
    }
  }, [isEditing]);

  // Keyboard shortcuts Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y while arranging the shop
  useEffect(() => {
    if (!isEditing) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          (target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range'))
      ) {
        return;
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        deleteKeyRef.current();
        return;
      }
      if (e.key === 'Escape') {
        setMultiSel([]);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'z' && !e.shiftKey) {
          if (undoStackRef.current.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            handleUndoRef.current();
          }
        } else if ((key === 'z' && e.shiftKey) || key === 'y') {
          if (redoStackRef.current.length > 0) {
            e.preventDefault();
            e.stopPropagation();
            handleRedoRef.current();
          }
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditing]);

  useEffect(() => {
    if (!editingRackUid) return;
    const rackItem = items.find((i) => i.uid === editingRackUid);
    if (
      !rackItem ||
      rackItem.locked ||
      selected?.kind !== 'decor' ||
      selected.uid !== editingRackUid
    ) {
      setEditingRackUid(null);
      setDragRackPart(null);
    }
  }, [editingRackUid, items, selected]);

  useEffect(() => {
    if (!dragRackPart) return;
    const field = PART_FIELD[dragRackPart.part];
    const rad = (-dragRackPart.rackRotationDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - dragRackPart.startClientX;
      const dy = e.clientY - dragRackPart.startClientY;
      const rotX = dx * cos - dy * sin;
      const rotY = dx * sin + dy * cos;
      const localDx = dragRackPart.rackFlipped ? -rotX : rotX;
      const denom = Math.max(24, dragRackPart.rackSizePx * stageScale);
      const nextX = clamp(
        Math.round((dragRackPart.startXPct + (localDx / denom) * 100) * 10) / 10,
        -120,
        120,
      );
      const nextY = clamp(
        Math.round((dragRackPart.startYPct + (rotY / denom) * 100) * 10) / 10,
        -120,
        120,
      );
      onChangeItems(
        itemsRef.current.map((it) => {
          if (it.uid !== dragRackPart.rackUid) return it;
          const prev = it[field] ?? DEFAULT_RACK_ACCESSORY;
          return { ...it, [field]: { ...prev, xPct: nextX, yPct: nextY } };
        }),
      );
    };
    const onUp = () => {
      commitPendingBeforeSnapshot();
      setDragRackPart(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragRackPart, onChangeItems, stageScale]);

  // Selecting anything else lets go of the clothes stool.
  useEffect(() => {
    if (selected || multiSel.length > 0) setNightStoolSelected(false);
  }, [selected, multiSel.length]);

  useEffect(() => {
    if (!nightStoolDrag) return;
    const d = nightStoolDrag;
    const onMove = (e: PointerEvent) => {
      const k = stageScale > 0 ? stageScale : 1;
      const sw = stageW;
      const sh = stageH;
      if (sw <= 0 || sh <= 0) return;
      // Keep the whole stool inside the room, legs on the floor.
      const cx = clamp(d.startCx + (e.clientX - d.startClientX) / k, d.stoolW / 2 + 4, sw - d.stoolW / 2 - 4);
      const bottom = clamp(
        d.startBottom + (e.clientY - d.startClientY) / k,
        Math.max(d.stoolH + 2, FLOOR_LINE * sh + 0.22 * d.stoolH),
        sh - 2,
      );
      const next: NightStoolPlacement = {
        xPercent: Math.round((cx / sw) * 1000) / 10,
        yPercent: Math.round((bottom / sh) * 1000) / 10,
        ...(d.scale !== 1 ? { scale: d.scale } : {}),
        ...(d.flipped ? { flipped: true } : {}),
      };
      onChangeItems(itemsRef.current.map((it) => (it.uid === d.bedUid ? { ...it, nightStool: next } : it)));
    };
    const onUp = () => {
      commitPendingBeforeSnapshot();
      setNightStoolDrag(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [nightStoolDrag, onChangeItems, stageScale, stageW, stageH]);

  const updateRackAccessory = (
    rackUid: string,
    part: CoatRackPart,
    patch: Partial<CoatRackAccessoryPlacement>,
    skipUndo = false,
  ) => {
    if (!skipUndo) pushUndoSnapshot();
    const field = PART_FIELD[part];
    onChangeItems(
      items.map((it) => {
        if (it.uid !== rackUid) return it;
        const prev = it[field] ?? DEFAULT_RACK_ACCESSORY;
        return {
          ...it,
          [field]: {
            ...prev,
            ...patch,
            xPct: clamp(Math.round((patch.xPct ?? prev.xPct) * 10) / 10, -120, 120),
            yPct: clamp(Math.round((patch.yPct ?? prev.yPct) * 10) / 10, -120, 120),
            scale: clamp(
              Math.round((patch.scale ?? prev.scale) * 100) / 100,
              0.4,
              2.2,
            ),
            rotation: normalizeAngle(Math.round(patch.rotation ?? prev.rotation ?? 0)),
          },
        };
      }),
    );
  };

  const resetRackAccessories = (rackUid: string) => {
    const rackItem = items.find((it) => it.uid === rackUid);
    if (rackItem && (rackItem.coatRackCloak || rackItem.coatRackHat || rackItem.foldedClothes)) {
      pushUndoSnapshot();
    }
    onChangeItems(
      items.map((it) =>
        it.uid === rackUid
          ? { ...it, coatRackCloak: undefined, coatRackHat: undefined, foldedClothes: undefined }
          : it,
      ),
    );
  };

  const isTargetLocked = (target: SelectionTarget): boolean => {
    if (target.kind === 'decor') {
      return Boolean(items.find((i) => i.uid === target.uid)?.locked);
    }
    if (target.kind === 'potion') {
      return Boolean(placedPotions.find((p) => p.potionUid === target.potionUid)?.locked);
    }
    if (target.kind === 'player') {
      return Boolean(playerPlacement.locked);
    }
    return Boolean(cauldronPlacement.locked);
  };

  const isTargetLockedFromRefs = (target: SelectionTarget): boolean => {
    if (target.kind === 'decor') {
      return Boolean(itemsRef.current.find((i) => i.uid === target.uid)?.locked);
    }
    if (target.kind === 'potion') {
      return Boolean(placedPotionsRef.current.find((p) => p.potionUid === target.potionUid)?.locked);
    }
    if (target.kind === 'player') {
      return Boolean(playerRef.current.locked);
    }
    return Boolean(cauldronRef.current.locked);
  };

  const setTargetLocked = (target: SelectionTarget, locked: boolean, selectAfter = false) => {
    if (isTargetLocked(target) !== locked) {
      pushUndoSnapshot();
    }
    const nextFlag = locked ? true : undefined;
    if (target.kind === 'decor') {
      onChangeItems(
        items.map((it) => (it.uid === target.uid ? { ...it, locked: nextFlag } : it)),
      );
    } else if (target.kind === 'potion') {
      onChangePlacedPotions(
        placedPotions.map((pp) =>
          pp.potionUid === target.potionUid ? { ...pp, locked: nextFlag } : pp,
        ),
      );
    } else if (target.kind === 'player') {
      onChangePlayerPlacement({ ...playerPlacement, locked: nextFlag });
    } else {
      onChangeCauldronPlacement({ ...cauldronPlacement, locked: nextFlag });
    }
    if (locked) {
      setDragTarget(null);
      setResizeTarget(null);
      setRotateTarget(null);
    } else if (selectAfter) {
      setSelected(target);
    }
  };

  const unlockAllTargets = () => {
    if (
      items.some((it) => it.locked) ||
      placedPotions.some((pp) => pp.locked) ||
      playerPlacement.locked ||
      cauldronPlacement.locked
    ) {
      pushUndoSnapshot();
    }
    if (items.some((it) => it.locked)) {
      onChangeItems(items.map((it) => (it.locked ? { ...it, locked: undefined } : it)));
    }
    if (placedPotions.some((pp) => pp.locked)) {
      onChangePlacedPotions(
        placedPotions.map((pp) => (pp.locked ? { ...pp, locked: undefined } : pp)),
      );
    }
    if (playerPlacement.locked) {
      onChangePlayerPlacement({ ...playerPlacement, locked: undefined });
    }
    if (cauldronPlacement.locked) {
      onChangeCauldronPlacement({ ...cauldronPlacement, locked: undefined });
    }
    setShowLockedMenu(false);
  };

  const lockedEntries: { key: string; label: string; target: SelectionTarget }[] = [
    ...items.flatMap((it) => {
      if (!it.locked) return [];
      const def = DECOR_MAP[it.decorId];
      if (!def) return [];
      return [{ key: `decor:${it.uid}`, label: def.name, target: { kind: 'decor' as const, uid: it.uid } }];
    }),
    ...placedPotions.flatMap((pp) => {
      if (!pp.locked) return [];
      const potion = potions.find((p) => p.uid === pp.potionUid);
      if (!potion) return [];
      return [
        {
          key: `potion:${pp.potionUid}`,
          label: `Thuốc: ${getPotionDisplay(potion).name}`,
          target: { kind: 'potion' as const, potionUid: pp.potionUid },
        },
      ];
    }),
    ...(showCauldron && cauldronPlacement.locked
      ? [{ key: 'cauldron', label: 'Vạc Giả Kim', target: { kind: 'cauldron' as const } }]
      : []),
    ...(playerPlacement.locked
      ? [
          {
            key: 'player',
            label: playerGender === 'male' ? 'Nam Phù Thủy (Chủ Tiệm)' : 'Nữ Phù Thủy (Chủ Tiệm)',
            target: { kind: 'player' as const },
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (lockedEntries.length === 0 && showLockedMenu) {
      setShowLockedMenu(false);
    }
  }, [lockedEntries.length, showLockedMenu]);

  // Count how many copies of each decorId are currently placed in the room
  const placedCounts: Record<string, number> = {};
  for (const it of items) {
    placedCounts[it.decorId] = (placedCounts[it.decorId] || 0) + 1;
  }

  const getAvailableDecorCount = (decorId: string) =>
    Math.max(0, (ownedDecor[decorId] || 0) - (placedCounts[decorId] || 0));

  const placedPotionUidSet = new Set(placedPotions.map((p) => p.potionUid));
  const unplacedPotions = potions.filter((p) => !placedPotionUidSet.has(p.uid));

  useEffect(() => {
    if (!dragTarget && !resizeTarget && !rotateTarget && !dragNew) return;

    const applyTargetScale = (t: SelectionTarget, nextScale: number) => {
      const s = clamp(Math.round(nextScale * 100) / 100, MIN_SCALE, MAX_SCALE);
      if (t.kind === 'decor') {
        onChangeItems(
          itemsRef.current.map((it) => (it.uid === t.uid ? { ...it, scale: s } : it)),
        );
      } else if (t.kind === 'potion') {
        onChangePlacedPotions(
          placedPotionsRef.current.map((pp) =>
            pp.potionUid === t.potionUid ? { ...pp, scale: s } : pp,
          ),
        );
      } else if (t.kind === 'player') {
        onChangePlayerPlacement({ ...playerRef.current, scale: s });
      } else {
        onChangeCauldronPlacement({ ...cauldronRef.current, scale: s });
      }
    };

    const applyTargetRotation = (t: SelectionTarget, nextRotation: number) => {
      const r = normalizeAngle(nextRotation);
      if (t.kind === 'decor') {
        onChangeItems(
          itemsRef.current.map((it) => (it.uid === t.uid ? { ...it, rotation: r } : it)),
        );
      } else if (t.kind === 'potion') {
        onChangePlacedPotions(
          placedPotionsRef.current.map((pp) =>
            pp.potionUid === t.potionUid ? { ...pp, rotation: r } : pp,
          ),
        );
      } else if (t.kind === 'player') {
        onChangePlayerPlacement({ ...playerRef.current, rotation: r });
      } else {
        onChangeCauldronPlacement({ ...cauldronRef.current, rotation: r });
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();

      if (resizeTarget) {
        if (isTargetLockedFromRefs(resizeTarget.target)) return;
        const curProj =
          (e.clientX - resizeTarget.centerX) * resizeTarget.ux +
          (e.clientY - resizeTarget.centerY) * resizeTarget.uy;
        const nextScale = resizeTarget.startScale * (curProj / resizeTarget.startDist);
        applyTargetScale(resizeTarget.target, nextScale);
      } else if (rotateTarget) {
        if (isTargetLockedFromRefs(rotateTarget.target)) return;
        const curAngleDeg =
          Math.atan2(e.clientY - rotateTarget.centerY, e.clientX - rotateTarget.centerX) *
          (180 / Math.PI);
        const nextRot = snapAngle(
          rotateTarget.startRotation + (curAngleDeg - rotateTarget.startAngleDeg),
          e.shiftKey,
        );
        applyTargetRotation(rotateTarget.target, nextRot);
      } else if (dragTarget) {
        const t = dragTarget.target;
        if (isTargetLockedFromRefs(t)) return;
        let itemW = 140;
        let itemH = 140;
        if (t.kind === 'decor') {
          const it = itemsRef.current.find((i) => i.uid === t.uid);
          const def = it ? DECOR_MAP[it.decorId] : null;
          if (it && def) {
            const sz = def.defaultSizePx * DECOR_SIZE_MULT * it.scale;
            itemW = sz;
            itemH = sz;
          }
        } else if (t.kind === 'potion') {
          const pp = placedPotionsRef.current.find((p) => p.potionUid === t.potionUid);
          const sz = POTION_BASE_SIZE_PX * (pp?.scale ?? 1);
          itemW = sz;
          itemH = sz;
        } else if (t.kind === 'cauldron') {
          const sz = CAULDRON_BASE_SIZE_PX * cauldronRef.current.scale;
          itemW = sz;
          itemH = sz;
        } else if (t.kind === 'player') {
          itemH = PLAYER_BASE_HEIGHT_PX * playerRef.current.scale;
          itemW = itemH * 0.47;
        }

        // Allow pushing up to 2/3 of the object outside any edge, leaving at least 1/3 visible inside the frame.
        // For a center-anchored box of size S, center at -S/6 leaves S/3 inside on the min side,
        // and center at stageSize + S/6 leaves S/3 inside on the max side.
        const overflowXPct = rect.width > 0 ? (((itemW * stageScale) / 6) / rect.width) * 100 : 0;
        const overflowYPct = rect.height > 0 ? (((itemH * stageScale) / 6) / rect.height) * 100 : 0;

        const xPct = clamp(
          ((e.clientX - dragTarget.offsetX - rect.left) / rect.width) * 100,
          -overflowXPct,
          100 + overflowXPct,
        );
        const yPct = clamp(
          ((e.clientY - dragTarget.offsetY - rect.top) / rect.height) * 100,
          -overflowYPct,
          100 + overflowYPct,
        );
        const roundedX = Math.round(xPct * 10) / 10;
        const roundedY = Math.round(yPct * 10) / 10;

        if (t.kind === 'decor') {
          onChangeItems(
            itemsRef.current.map((it) =>
              it.uid === t.uid ? { ...it, xPercent: roundedX, yPercent: roundedY } : it,
            ),
          );
        } else if (t.kind === 'potion') {
          onChangePlacedPotions(
            placedPotionsRef.current.map((pp) =>
              pp.potionUid === t.potionUid
                ? { ...pp, xPercent: roundedX, yPercent: roundedY }
                : pp,
            ),
          );
        } else if (t.kind === 'player') {
          onChangePlayerPlacement({
            ...playerRef.current,
            xPercent: roundedX,
            yPercent: roundedY,
          });
        } else if (t.kind === 'cauldron') {
          onChangeCauldronPlacement({
            ...cauldronRef.current,
            xPercent: roundedX,
            yPercent: roundedY,
          });
        }
      } else if (dragNew) {
        setDragNew((prev) =>
          prev ? { ...prev, clientX: e.clientX, clientY: e.clientY } : null,
        );
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (dragNew && stage) {
        const rect = stage.getBoundingClientRect();
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        const itemSz =
          dragNew.kind === 'decor'
            ? dragNew.def.defaultSizePx * DECOR_SIZE_MULT
            : POTION_BASE_SIZE_PX;
        const overflowXPct = rect.width > 0 ? (((itemSz * stageScale) / 6) / rect.width) * 100 : 0;
        const overflowYPct = rect.height > 0 ? (((itemSz * stageScale) / 6) / rect.height) * 100 : 0;
        const dropMaxY = isTrayCollapsed ? 100 + overflowYPct : maxYPercent + 4;
        if (
          yPct >= -overflowYPct &&
          yPct <= dropMaxY &&
          xPct >= -overflowXPct &&
          xPct <= 100 + overflowXPct
        ) {
          const rx = clamp(Math.round(xPct * 10) / 10, -overflowXPct, 100 + overflowXPct);
          const ry = clamp(Math.round(yPct * 10) / 10, -overflowYPct, dropMaxY);
          if (dragNew.kind === 'decor') {
            pushUndoSnapshot();
            const newUid = `d_${dragNew.def.id}_${Date.now().toString(36)}_${Math.random()
              .toString(36)
              .slice(2, 5)}`;
            onChangeItems([
              ...itemsRef.current,
              { uid: newUid, decorId: dragNew.def.id, xPercent: rx, yPercent: ry, scale: 1 },
            ]);
            setSelected({ kind: 'decor', uid: newUid });
          } else {
            if (!placedPotionsRef.current.some((p) => p.potionUid === dragNew.item.uid)) {
              pushUndoSnapshot();
              onChangePlacedPotions([
                ...placedPotionsRef.current,
                { potionUid: dragNew.item.uid, xPercent: rx, yPercent: ry, scale: 1 },
              ]);
              setSelected({ kind: 'potion', potionUid: dragNew.item.uid });
            }
          }
        }
      } else {
        commitPendingBeforeSnapshot();
      }
      setDragTarget(null);
      setResizeTarget(null);
      setRotateTarget(null);
      setDragNew(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [
    dragTarget,
    resizeTarget,
    rotateTarget,
    dragNew,
    isTrayCollapsed,
    maxYPercent,
    stageScale,
    onChangeItems,
    onChangePlacedPotions,
    onChangePlayerPlacement,
    onChangeCauldronPlacement,
  ]);

  const startDrag = (
    e: React.PointerEvent,
    target: SelectionTarget,
    xPercent: number,
    yPercent: number,
  ) => {
    if (!isEditing || isTargetLocked(target)) return;
    e.stopPropagation();
    setShowLockedMenu(false);
    selectOriginRef.current = 'canvas';
    if (multiKeys.has(selKey(target))) {
      // Grabbed one of the box-selected items: move the whole group together.
      const starts: Record<string, { x: number; y: number }> = {};
      for (const it of items) {
        if (multiKeys.has(`decor:${it.uid}`)) starts[`decor:${it.uid}`] = { x: it.xPercent, y: it.yPercent };
      }
      for (const pp of placedPotions) {
        if (multiKeys.has(`potion:${pp.potionUid}`))
          starts[`potion:${pp.potionUid}`] = { x: pp.xPercent, y: pp.yPercent };
      }
      pendingBeforeSnapshotRef.current = captureCurrentSnapshot();
      setGroupDrag({ startClientX: e.clientX, startClientY: e.clientY, starts });
      return;
    }
    setMultiSel([]);
    setSelected(target);
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pendingBeforeSnapshotRef.current = captureCurrentSnapshot();
    const centerX = rect.left + (xPercent / 100) * rect.width;
    const centerY = rect.top + (yPercent / 100) * rect.height;
    setDragTarget({
      target,
      offsetX: e.clientX - centerX,
      offsetY: e.clientY - centerY,
    });
  };

  const toStagePct = (clientX: number, clientY: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };

  // Marquee box: grow while dragging, then select every unlocked item whose center is inside.
  const marqueeRef = useRef(marquee);
  marqueeRef.current = marquee;
  const marqueeActive = marquee !== null;
  useEffect(() => {
    if (!marqueeActive) return;
    const onMove = (e: PointerEvent) => {
      const p = toStagePct(e.clientX, e.clientY);
      setMarquee((m) => (m ? { ...m, x1: p.x, y1: p.y } : m));
    };
    const onUp = (e: PointerEvent) => {
      setMarquee(null);
      const m0 = marqueeRef.current;
      if (!m0) return;
      const end = toStagePct(e.clientX, e.clientY);
      const m = { ...m0, x1: end.x, y1: end.y };
      {
        const [xa, xb] = [Math.min(m.x0, m.x1), Math.max(m.x0, m.x1)];
        const [ya, yb] = [Math.min(m.y0, m.y1), Math.max(m.y0, m.y1)];
        if (xb - xa < 0.5 && yb - ya < 0.5) return; // plain click, not a box
        const inside = (x: number, y: number) => x >= xa && x <= xb && y >= ya && y <= yb;
        const picked: SelectionTarget[] = [
          ...itemsRef.current
            .filter((it) => !it.locked && DECOR_MAP[it.decorId] && inside(it.xPercent, it.yPercent))
            .map((it) => ({ kind: 'decor' as const, uid: it.uid })),
          ...placedPotionsRef.current
            .filter((pp) => !pp.locked && inside(pp.xPercent, pp.yPercent))
            .map((pp) => ({ kind: 'potion' as const, potionUid: pp.potionUid })),
        ];
        if (picked.length === 1) {
          setSelected(picked[0]);
          setMultiSel([]);
        } else {
          setMultiSel(picked);
        }
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [marqueeActive]);

  // Group move: shift every selected item by the same pointer delta.
  useEffect(() => {
    if (!groupDrag) return;
    const onMove = (e: PointerEvent) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      const dx = ((e.clientX - groupDrag.startClientX) / rect.width) * 100;
      const dy = ((e.clientY - groupDrag.startClientY) / rect.height) * 100;
      const move = (s: { x: number; y: number }) => ({
        xPercent: Math.round(clamp(s.x + dx, -5, 105) * 10) / 10,
        yPercent: Math.round(clamp(s.y + dy, -5, 105) * 10) / 10,
      });
      onChangeItems(
        itemsRef.current.map((it) => {
          const s = groupDrag.starts[`decor:${it.uid}`];
          return s ? { ...it, ...move(s) } : it;
        }),
      );
      onChangePlacedPotions(
        placedPotionsRef.current.map((pp) => {
          const s = groupDrag.starts[`potion:${pp.potionUid}`];
          return s ? { ...pp, ...move(s) } : pp;
        }),
      );
    };
    const onUp = () => {
      commitPendingBeforeSnapshot();
      setGroupDrag(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [groupDrag, onChangeItems, onChangePlacedPotions]);

  const startResize = (
    e: React.PointerEvent,
    target: SelectionTarget,
    xPercent: number,
    yPercent: number,
    currentScale: number,
  ) => {
    if (!isEditing || isTargetLocked(target)) return;
    e.stopPropagation();
    e.preventDefault();
    selectOriginRef.current = 'canvas';
    setSelected(target);
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pendingBeforeSnapshotRef.current = captureCurrentSnapshot();
    const centerX = rect.left + (xPercent / 100) * rect.width;
    const centerY = rect.top + (yPercent / 100) * rect.height;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const rawDist = Math.hypot(dx, dy);
    const startDist = Math.max(12, rawDist);
    setResizeTarget({
      target,
      centerX,
      centerY,
      ux: rawDist > 1 ? dx / rawDist : Math.SQRT1_2,
      uy: rawDist > 1 ? dy / rawDist : Math.SQRT1_2,
      startDist,
      startScale: currentScale,
    });
  };

  const startRotate = (
    e: React.PointerEvent,
    target: SelectionTarget,
    xPercent: number,
    yPercent: number,
    currentRotation: number,
  ) => {
    if (!isEditing || isTargetLocked(target)) return;
    e.stopPropagation();
    e.preventDefault();
    selectOriginRef.current = 'canvas';
    setSelected(target);
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    pendingBeforeSnapshotRef.current = captureCurrentSnapshot();
    const centerX = rect.left + (xPercent / 100) * rect.width;
    const centerY = rect.top + (yPercent / 100) * rect.height;
    const startAngleDeg =
      Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);
    setRotateTarget({
      target,
      centerX,
      centerY,
      startAngleDeg,
      startRotation: currentRotation,
    });
  };

  const handleQuickAddDecor = (def: ShopDecorDef) => {
    if (getAvailableDecorCount(def.id) <= 0) return;
    pushUndoSnapshot();
    const uid = `d_${def.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const count = items.length;
    const x = 22 + ((count * 13) % 56);
    const y = 28 + ((count * 9) % 38);
    onChangeItems([...items, { uid, decorId: def.id, xPercent: x, yPercent: y, scale: 1 }]);
    selectOriginRef.current = 'canvas';
    setSelected({ kind: 'decor', uid });
  };

  const handleQuickAddPotion = (item: PotionItem) => {
    if (placedPotionUidSet.has(item.uid)) return;
    pushUndoSnapshot();
    const idx = placedPotions.length;
    const x = 44 + ((idx * 7) % 24);
    const y = 52 + ((idx * 5) % 14);
    onChangePlacedPotions([
      ...placedPotions,
      { potionUid: item.uid, xPercent: x, yPercent: y, scale: 1 },
    ]);
    selectOriginRef.current = 'canvas';
    setSelected({ kind: 'potion', potionUid: item.uid });
  };

  const firstBedUid = items.find((it) => isBedDecorId(it.decorId))?.uid ?? null;
  const hasPlacedBed = Boolean(firstBedUid);
  const coatRackUid = items.find((it) => it.decorId === 'coat_rack')?.uid ?? null;
  // Resolve currently selected target metadata for top toolbar
  const selectedMeta = (() => {
    if (!selected) return null;
    if (selected.kind === 'decor') {
      const it = items.find((i) => i.uid === selected.uid);
      const def = it ? DECOR_MAP[it.decorId] : null;
      if (!it || !def) return null;
      return {
        label: def.name,
        scale: it.scale,
        rotation: it.rotation ?? 0,
        canFlip: true,
        canReorder: true,
        canRemove: true,
        canFloat: true,
        floating: Boolean(it.floating),
        locked: Boolean(it.locked),
        canCycleBedAngle: isBedDecorId(it.decorId) && !(it.wallSide && hasWallLook(it.decorId)),
        canEditRackClothes: it.decorId === 'coat_rack',
        altLabel: def.altImg ? (def.altLabels ?? ['Đổi kiểu', 'Kiểu gốc'])[it.altStyle ? 1 : 0] : null,
        wallLabel: hasWallLook(it.decorId)
          ? it.wallSide === 'left'
            ? 'Kiểu tường phải'
            : it.wallSide === 'right'
              ? 'Kiểu chính diện'
              : 'Kiểu tường trái'
          : null,
      };
    }
    if (selected.kind === 'potion') {
      const pp = placedPotions.find((p) => p.potionUid === selected.potionUid);
      const potion = pp ? potions.find((p) => p.uid === pp.potionUid) : null;
      if (!pp || !potion) return null;
      return {
        label: `Thuốc: ${getPotionDisplay(potion).name}`,
        scale: pp.scale,
        rotation: pp.rotation ?? 0,
        canFlip: false,
        canReorder: true,
        canRemove: true,
        canFloat: true,
        floating: Boolean(pp.floating),
        locked: Boolean(pp.locked),
        canCycleBedAngle: false,
      };
    }
    if (selected.kind === 'player') {
      return {
        label: playerGender === 'male' ? 'Nam Phù Thủy (Chủ Tiệm)' : 'Nữ Phù Thủy (Chủ Tiệm)',
        scale: playerPlacement.scale,
        rotation: playerPlacement.rotation ?? 0,
        canFlip: true,
        canReorder: true,
        canRemove: false,
        canFloat: false,
        floating: false,
        locked: Boolean(playerPlacement.locked),
        canCycleBedAngle: false,
      };
    }
    return {
      label: 'Vạc Giả Kim',
      scale: cauldronPlacement.scale,
      rotation: cauldronPlacement.rotation ?? 0,
      canFlip: true,
      canReorder: true,
      canRemove: false,
      canFloat: false,
      floating: false,
      locked: Boolean(cauldronPlacement.locked),
      canCycleBedAngle: false,
    };
  })();

  const cycleSelectedBedAngle = () => {
    if (!selected || selected.kind !== 'decor' || isTargetLocked(selected)) return;
    const it = items.find((i) => i.uid === selected.uid);
    if (!it || !isBedDecorId(it.decorId) || (it.wallSide && hasWallLook(it.decorId))) return;
    pushUndoSnapshot();
    const curIdx = (BED_DECOR_IDS as readonly string[]).indexOf(it.decorId);
    const nextBedId = BED_DECOR_IDS[(curIdx + 1) % BED_DECOR_IDS.length];
    onChangeItems(
      items.map((item) => (item.uid === selected.uid ? { ...item, decorId: nextBedId } : item)),
    );
  };

  /** Front view -> left-wall look -> right-wall look -> front view. The piece stays where it is. */
  const cycleSelectedWallSide = () => {
    if (!selected || selected.kind !== 'decor' || isTargetLocked(selected)) return;
    const it = items.find((i) => i.uid === selected.uid);
    if (!it || !hasWallLook(it.decorId)) return;
    pushUndoSnapshot();
    const next: PlacedShopItem['wallSide'] =
      it.wallSide === undefined ? 'left' : it.wallSide === 'left' ? 'right' : undefined;
    onChangeItems(
      items.map((item) => {
        if (item.uid !== it.uid) return item;
        const { wallSide: _w, flipped: _f, ...rest } = item;
        return next ? { ...rest, wallSide: next } : rest;
      }),
    );
  };

  const toggleSelectedAltStyle = () => {
    if (!selected || selected.kind !== 'decor' || isTargetLocked(selected)) return;
    const it = items.find((i) => i.uid === selected.uid);
    if (!it || !DECOR_MAP[it.decorId]?.altImg) return;
    pushUndoSnapshot();
    onChangeItems(
      items.map((item) => (item.uid === selected.uid ? { ...item, altStyle: !item.altStyle } : item)),
    );
  };

  const toggleSelectedFloating = () => {
    if (!selected || !hasLevitationRelic || isTargetLocked(selected)) return;
    pushUndoSnapshot();
    if (selected.kind === 'decor') {
      onChangeItems(
        items.map((it) =>
          it.uid === selected.uid ? { ...it, floating: !it.floating } : it,
        ),
      );
    } else if (selected.kind === 'potion') {
      onChangePlacedPotions(
        placedPotions.map((pp) =>
          pp.potionUid === selected.potionUid ? { ...pp, floating: !pp.floating } : pp,
        ),
      );
    }
  };

  const setSelectedScale = (nextScale: number, skipUndo = false) => {
    if (!selected || isTargetLocked(selected)) return;
    if (!skipUndo) pushUndoSnapshot();
    const s = clamp(Math.round(nextScale * 100) / 100, MIN_SCALE, MAX_SCALE);
    if (selected.kind === 'decor') {
      onChangeItems(items.map((it) => (it.uid === selected.uid ? { ...it, scale: s } : it)));
    } else if (selected.kind === 'potion') {
      onChangePlacedPotions(
        placedPotions.map((pp) => (pp.potionUid === selected.potionUid ? { ...pp, scale: s } : pp)),
      );
    } else if (selected.kind === 'player') {
      onChangePlayerPlacement({ ...playerPlacement, scale: s });
    } else {
      onChangeCauldronPlacement({ ...cauldronPlacement, scale: s });
    }
  };

  const setSelectedRotation = (nextRotation: number) => {
    if (!selected || isTargetLocked(selected)) return;
    pushUndoSnapshot();
    const r = normalizeAngle(Math.round(nextRotation));
    if (selected.kind === 'decor') {
      onChangeItems(items.map((it) => (it.uid === selected.uid ? { ...it, rotation: r } : it)));
    } else if (selected.kind === 'potion') {
      onChangePlacedPotions(
        placedPotions.map((pp) =>
          pp.potionUid === selected.potionUid ? { ...pp, rotation: r } : pp,
        ),
      );
    } else if (selected.kind === 'player') {
      onChangePlayerPlacement({ ...playerPlacement, rotation: r });
    } else {
      onChangeCauldronPlacement({ ...cauldronPlacement, rotation: r });
    }
  };

  const flipSelected = () => {
    if (!selected || isTargetLocked(selected)) return;
    pushUndoSnapshot();
    if (selected.kind === 'decor') {
      onChangeItems(
        items.map((it) => {
          if (it.uid !== selected.uid) return it;
          if (it.wallSide) {
            // A side-view piece flips to face the other way, where it stands.
            return { ...it, wallSide: it.wallSide === 'left' ? 'right' : 'left' };
          }
          return { ...it, flipped: !it.flipped };
        }),
      );
    } else if (selected.kind === 'player') {
      onChangePlayerPlacement({ ...playerPlacement, flipped: !playerPlacement.flipped });
    } else if (selected.kind === 'cauldron') {
      onChangeCauldronPlacement({ ...cauldronPlacement, flipped: !cauldronPlacement.flipped });
    }
  };

  // Marquee multi-selection: delete or lock every selected decor item & potion at once.
  const removeMultiSelected = () => {
    if (multiSel.length === 0) return;
    const decorUids = new Set(multiSel.flatMap((t) => (t.kind === 'decor' ? [t.uid] : [])));
    const potionUids = new Set(multiSel.flatMap((t) => (t.kind === 'potion' ? [t.potionUid] : [])));
    pushUndoSnapshot();
    onChangeItems(items.filter((i) => i.locked || !decorUids.has(i.uid)));
    onChangePlacedPotions(placedPotions.filter((p) => p.locked || !potionUids.has(p.potionUid)));
    setMultiSel([]);
  };

  const lockMultiSelected = () => {
    if (multiSel.length === 0) return;
    const keys = new Set(multiSel.map(selKey));
    pushUndoSnapshot();
    onChangeItems(items.map((i) => (keys.has(`decor:${i.uid}`) ? { ...i, locked: true } : i)));
    onChangePlacedPotions(
      placedPotions.map((p) => (keys.has(`potion:${p.potionUid}`) ? { ...p, locked: true } : p)),
    );
    setMultiSel([]);
  };

  const removeSelected = () => {
    if (!selected || isTargetLocked(selected)) return;
    pushUndoSnapshot();
    if (selected.kind === 'decor') {
      onChangeItems(items.filter((i) => i.uid !== selected.uid));
      setSelected(null);
    } else if (selected.kind === 'potion') {
      onChangePlacedPotions(placedPotions.filter((p) => p.potionUid !== selected.potionUid));
      setSelected(null);
    }
  };
  deleteKeyRef.current = () => {
    if (multiSel.length > 0) removeMultiSelected();
    else if (selected?.kind === 'decor' || selected?.kind === 'potion') removeSelected();
  };

  const ownedCatalogDefs = SHOP_DECOR_CATALOG.filter((d) => (ownedDecor[d.id] || 0) > 0);
  // Show all non-hidden catalog items sorted strictly: owned & available first -> owned & all placed -> unowned last
  const sortedCatalogForTray = SHOP_DECOR_CATALOG.filter((d) => {
    if (d.relicOnly && (ownedDecor[d.id] || 0) <= 0) return false;
    return trayTab === 'all' || d.category === trayTab;
  }).sort((a, b) => {
    const ownedA = ownedDecor[a.id] || 0;
    const ownedB = ownedDecor[b.id] || 0;
    const availA = getAvailableDecorCount(a.id);
    const availB = getAvailableDecorCount(b.id);
    const rankA = availA > 0 ? 0 : ownedA > 0 ? 1 : 2;
    const rankB = availB > 0 ? 0 : ownedB > 0 ? 1 : 2;
    if (rankA !== rankB) return rankA - rankB;
    if (availA !== availB) return availB - availA;
    if (ownedA !== ownedB) return ownedB - ownedA;
    return a.price - b.price;
  });
  // Only undress hat & cloak when the player actually has a bed placed in the shop.
  const isUndressedBedtime =
    hasPlacedBed &&
    !sleepsInOtherRoom &&
    (playerRestState === 'sleepy_undressed' || playerRestState === 'sleeping');
  const showFoldedNightClothes = !isEditing && isUndressedBedtime;
  // With no coat rack the clothes go on a stool by the bed; while arranging at bedtime it can be moved.
  const showNightStool = isUndressedBedtime && !coatRackUid && Boolean(firstBedUid);

  const playerHeightPx = Math.round(PLAYER_BASE_HEIGHT_PX * playerPlacement.scale);
  const cauldronSizePx = Math.round(CAULDRON_BASE_SIZE_PX * cauldronPlacement.scale);

  // Depth order. Pieces standing on the floor are drawn by how low their base is, like the
  // keeper walking among them; things resting on a piece (a mortar on the table, a potion on a
  // shelf) are drawn just above that piece; things on the wall stay at the back.
  const pieces = [
    ...items.flatMap((item) => {
      const def = DECOR_MAP[item.decorId];
      if (!def) return [];
      const size = def.defaultSizePx * DECOR_SIZE_MULT * item.scale;
      const f = flipFootprint(decorFootprintFor(item.decorId, item.altStyle, item.wallSide), item.flipped) ?? [0.08, 0.08, 0.92, 0.92];
      return [{ key: item.uid, x: item.xPercent, y: item.yPercent, size, f }];
    }),
    ...(showCauldron
      ? [
          {
            key: '__cauldron',
            x: cauldronPlacement.xPercent,
            y: cauldronPlacement.yPercent,
            size: cauldronSizePx,
            f: flipFootprint(CAULDRON_FOOTPRINT, cauldronPlacement.flipped)!,
          },
        ]
      : []),
  ].map((p) => {
    // Opaque area in px from the stage's top-left corner.
    const boxL = (p.x / 100) * stageW - p.size / 2;
    const boxT = (p.y / 100) * stageH - p.size / 2;
    return {
      key: p.key,
      left: boxL + p.f[0] * p.size,
      right: boxL + p.f[2] * p.size,
      top: boxT + p.f[1] * p.size,
      bottom: boxT + p.f[3] * p.size,
      cx: (p.x / 100) * stageW,
    };
  });
  // The piece something with this base point rests on: its base lies inside that piece's art,
  // clear of that piece's own base.
  const supportOf = (key: string, cx: number, bottom: number) =>
    pieces.find(
      (q) =>
        q.key !== key &&
        cx >= q.left &&
        cx <= q.right &&
        bottom >= q.top - 4 &&
        bottom <= q.bottom - 0.04 * stageH,
    );
  const depthZCache = new Map<string, number>();
  const pieceZ = (key: string, seen: Set<string> = new Set()): number => {
    const cached = depthZCache.get(key);
    if (cached !== undefined) return cached;
    const p = pieces.find((q) => q.key === key);
    let z = 1;
    if (p && stageH > 0 && stageW > 0) {
      const support = seen.has(key) ? undefined : supportOf(key, p.cx, p.bottom);
      if (support) z = pieceZ(support.key, new Set(seen).add(key)) + 1;
      else if (p.bottom >= FLOOR_LINE * stageH) z = floorDepthZ((p.bottom / stageH) * 100);
    }
    depthZCache.set(key, z);
    return z;
  };
  const decorZ = (uid: string) => pieceZ(uid);
  const potionZ = (xPercent: number, yPercent: number, sizePx: number) => {
    if (stageH <= 0 || stageW <= 0) return 12;
    const support = supportOf('', (xPercent / 100) * stageW, (yPercent / 100) * stageH + sizePx / 2);
    return support ? pieceZ(support.key) + 1 : 12;
  };
  const DRAG_Z = 5000;
  const playerAutoZ =
    stageH > 0
      ? floorDepthZ(playerPlacement.yPercent + (playerHeightPx / 2 / stageH) * 100)
      : 15;

  // Unified visual layer list across all placed decor, potions, cauldron, and (when editing) player
  type LayerRect = { left: number; right: number; top: number; bottom: number };
  type LayerThumb =
    | { kind: 'img'; src: string }
    | { kind: 'potion'; potion: PotionItem };
  type LayerEntry = {
    key: string;
    target: SelectionTarget;
    label: string;
    locked: boolean;
    thumb: LayerThumb;
    currentZ: number;
    domOrder: number;
    rect: LayerRect;
  };
  const layerBoxW = stageW > 0 ? stageW : 1000;
  const layerBoxH = stageH > 0 ? stageH : 600;
  const makeSquareRect = (xPct: number, yPct: number, sizePx: number): LayerRect => {
    const cx = (xPct / 100) * layerBoxW;
    const cy = (yPct / 100) * layerBoxH;
    const half = sizePx / 2;
    return { left: cx - half, right: cx + half, top: cy - half, bottom: cy + half };
  };
  const rectsOverlap = (a: LayerRect, b: LayerRect) =>
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

  let domSeq = 0;
  const layerEntries: LayerEntry[] = [
    ...items.flatMap((item) => {
      const def = DECOR_MAP[item.decorId];
      if (!def) return [];
      const sizePx = Math.round(def.defaultSizePx * DECOR_SIZE_MULT * item.scale);
      return [
        {
          key: `decor:${item.uid}`,
          target: { kind: 'decor' as const, uid: item.uid },
          label: def.name,
          locked: Boolean(item.locked),
          thumb: { kind: 'img' as const, src: decorImgFor(item, def) },
          currentZ: item.zOrder ?? decorZ(item.uid),
          domOrder: domSeq++,
          rect: makeSquareRect(item.xPercent, item.yPercent, sizePx),
        },
      ];
    }),
    ...placedPotions.flatMap((pp) => {
      const potion = potions.find((p) => p.uid === pp.potionUid);
      if (!potion) return [];
      const sizePx = Math.round(POTION_BASE_SIZE_PX * pp.scale);
      return [
        {
          key: `potion:${pp.potionUid}`,
          target: { kind: 'potion' as const, potionUid: pp.potionUid },
          label: getPotionDisplay(potion).name,
          locked: Boolean(pp.locked),
          thumb: { kind: 'potion' as const, potion },
          currentZ: pp.zOrder ?? potionZ(pp.xPercent, pp.yPercent, sizePx),
          domOrder: domSeq++,
          rect: makeSquareRect(pp.xPercent, pp.yPercent, sizePx),
        },
      ];
    }),
    ...(showCauldron
      ? [
          {
            key: 'cauldron',
            target: { kind: 'cauldron' as const },
            label: 'Vạc Giả Kim',
            locked: Boolean(cauldronPlacement.locked),
            thumb: { kind: 'img' as const, src: '/assets/sprites/cauldron.webp' },
            currentZ: cauldronPlacement.zOrder ?? pieceZ('__cauldron'),
            domOrder: domSeq++,
            rect: makeSquareRect(
              cauldronPlacement.xPercent,
              cauldronPlacement.yPercent,
              cauldronSizePx,
            ),
          },
        ]
      : []),
    ...(isEditing && SHOW_PLAYER_WHILE_ARRANGING
      ? [
          {
            key: 'player',
            target: { kind: 'player' as const },
            label: playerGender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy',
            locked: Boolean(playerPlacement.locked),
            thumb: { kind: 'img' as const, src: playerPortrait },
            currentZ: playerPlacement.zOrder ?? playerAutoZ,
            domOrder: domSeq++,
            rect: (() => {
              const cx = (playerPlacement.xPercent / 100) * layerBoxW;
              const cy = (playerPlacement.yPercent / 100) * layerBoxH;
              const halfW = (playerHeightPx * 0.47) / 2;
              const halfH = playerHeightPx / 2;
              return { left: cx - halfW, right: cx + halfW, top: cy - halfH, bottom: cy + halfH };
            })(),
          },
        ]
      : []),
  ].sort((a, b) => a.currentZ - b.currentZ || a.domOrder - b.domOrder);

  const selectedLayerKey = !selected
    ? null
    : selected.kind === 'decor'
      ? `decor:${selected.uid}`
      : selected.kind === 'potion'
        ? `potion:${selected.potionUid}`
        : selected.kind;
  const selectedLayerRank = selectedLayerKey
    ? layerEntries.findIndex((e) => e.key === selectedLayerKey)
    : -1;
  const totalLayers = layerEntries.length;
  const canMoveLayerDown = selectedLayerRank > 0;
  const canMoveLayerUp = selectedLayerRank >= 0 && selectedLayerRank < totalLayers - 1;

  // Auto-scroll Layers panel to the unlocked object clicked inside the room space
  useEffect(() => {
    if (!isEditing || !showLayersPanel || !selectedLayerKey || !selected) return;
    if (selectOriginRef.current !== 'canvas') return;
    selectOriginRef.current = 'other';
    if (isTargetLockedFromRefs(selected)) return;

    const entry = layerEntries.find((e) => e.key === selectedLayerKey);
    const q = normalizeSearchText(layerSearch.trim());
    if (q && entry && !normalizeSearchText(entry.label).includes(q)) {
      setLayerSearch('');
    }
    const rafId = window.requestAnimationFrame(() => {
      const listEl = layerListRef.current;
      const rowEl = layerRowRefs.current[selectedLayerKey];
      if (!listEl || !rowEl) return;
      const listRect = listEl.getBoundingClientRect();
      const rowRect = rowEl.getBoundingClientRect();
      const targetTop =
        listEl.scrollTop + (rowRect.top - listRect.top) - (listRect.height - rowRect.height) / 2;
      listEl.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isEditing, showLayersPanel, selectedLayerKey]);

  const applyLayerMove = (fromIdx: number, toIdx: number) => {
    const n = layerEntries.length;
    if (n < 2 || fromIdx < 0 || fromIdx >= n || toIdx < 0 || toIdx >= n || fromIdx === toIdx) return;
    if (layerEntries[fromIdx].locked) return;
    pushUndoSnapshot();

    const nextList = [...layerEntries];
    const [moved] = nextList.splice(fromIdx, 1);
    nextList.splice(toIdx, 0, moved);

    const updates = new Map<string, number>();
    if (toIdx > fromIdx) {
      const prevZ = nextList[toIdx - 1].currentZ;
      let cursorZ = Math.min(4900, Math.max(1, prevZ + 1));
      updates.set(moved.key, cursorZ);
      for (let k = toIdx + 1; k < n; k++) {
        if (nextList[k].currentZ <= cursorZ) {
          cursorZ = Math.min(4900, cursorZ + 1);
          updates.set(nextList[k].key, cursorZ);
        } else {
          break;
        }
      }
    } else {
      const nextItem = nextList[toIdx + 1];
      const prevItem = toIdx > 0 ? nextList[toIdx - 1] : null;
      if (
        nextItem.currentZ - 1 >= 1 &&
        (prevItem === null || nextItem.currentZ - 1 > prevItem.currentZ)
      ) {
        updates.set(moved.key, nextItem.currentZ - 1);
      } else {
        let cursorZ = Math.max(1, prevItem ? prevItem.currentZ + 1 : 1);
        updates.set(moved.key, cursorZ);
        for (let k = toIdx + 1; k < n; k++) {
          if (nextList[k].currentZ <= cursorZ) {
            cursorZ = Math.min(4900, cursorZ + 1);
            updates.set(nextList[k].key, cursorZ);
          } else {
            break;
          }
        }
      }
    }

    if (items.some((it) => updates.has(`decor:${it.uid}`))) {
      onChangeItems(
        items.map((it) => {
          const z = updates.get(`decor:${it.uid}`);
          return z !== undefined ? { ...it, zOrder: z } : it;
        }),
      );
    }
    if (placedPotions.some((pp) => updates.has(`potion:${pp.potionUid}`))) {
      onChangePlacedPotions(
        placedPotions.map((pp) => {
          const z = updates.get(`potion:${pp.potionUid}`);
          return z !== undefined ? { ...pp, zOrder: z } : pp;
        }),
      );
    }
    const cauldronZ = updates.get('cauldron');
    if (cauldronZ !== undefined) {
      onChangeCauldronPlacement({ ...cauldronPlacement, zOrder: cauldronZ });
    }
    const playerZ = updates.get('player');
    if (playerZ !== undefined) {
      onChangePlayerPlacement({ ...playerPlacement, zOrder: playerZ });
    }
  };

  const moveSelectedLayer = (mode: 'up' | 'down' | 'top' | 'bottom') => {
    if (!selected || isTargetLocked(selected) || selectedLayerRank < 0 || layerEntries.length < 2) return;
    const n = layerEntries.length;
    const entry = layerEntries[selectedLayerRank];
    let newIdx = selectedLayerRank;

    if (mode === 'top') {
      newIdx = n - 1;
    } else if (mode === 'bottom') {
      newIdx = 0;
    } else if (mode === 'up') {
      let overlapIdx = -1;
      for (let j = selectedLayerRank + 1; j < n; j++) {
        if (rectsOverlap(entry.rect, layerEntries[j].rect)) {
          overlapIdx = j;
          break;
        }
      }
      newIdx = overlapIdx !== -1 ? overlapIdx : Math.min(n - 1, selectedLayerRank + 1);
    } else {
      let overlapIdx = -1;
      for (let j = selectedLayerRank - 1; j >= 0; j--) {
        if (rectsOverlap(entry.rect, layerEntries[j].rect)) {
          overlapIdx = j;
          break;
        }
      }
      newIdx = overlapIdx !== -1 ? overlapIdx : Math.max(0, selectedLayerRank - 1);
    }

    applyLayerMove(selectedLayerRank, newIdx);
  };

  return (
    <div
      ref={stageRef}
      data-shop-stage
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          if (isEditing) {
            setSelected(null);
            setMultiSel([]);
            setNightStoolSelected(false);
            setShowLockedMenu(false);
            const p = toStagePct(e.clientX, e.clientY);
            setMarquee({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
          } else {
            setInspectedPotionUid(null);
          }
        }
      }}
      className={`absolute inset-0 ${
        isEditing ? 'z-20 pointer-events-auto' : 'z-[8] pointer-events-none'
      }`}
    >
      {marquee && (
        <div
          className="absolute pointer-events-none border border-dashed border-[#c4b5fd] bg-[#7c3aed]/15 rounded-[3px]"
          style={{
            left: `${Math.min(marquee.x0, marquee.x1)}%`,
            top: `${Math.min(marquee.y0, marquee.y1)}%`,
            width: `${Math.abs(marquee.x1 - marquee.x0)}%`,
            height: `${Math.abs(marquee.y1 - marquee.y0)}%`,
            zIndex: DRAG_Z + 2,
          }}
        />
      )}
      {/* 0. At bedtime (no coat rack placed) the folded cloak and hat rest on a stool. It first
          appears on an empty patch of floor beside the bed; while arranging the shop the player can
          move, flip and resize it, and that spot is saved on the bed. */}
      {showNightStool &&
        firstBedUid &&
        stageW > 0 &&
        stageH > 0 &&
        (() => {
          const bedItem = items.find((it) => it.uid === firstBedUid);
          const bedPiece = pieces.find((p) => p.key === firstBedUid);
          if (!bedItem || !bedPiece) return null;
          const saved = bedItem.nightStool;
          let cx: number;
          let bottom: number;
          let flipped: boolean;
          let scale = 1;
          if (saved) {
            cx = (saved.xPercent / 100) * stageW;
            bottom = (saved.yPercent / 100) * stageH;
            flipped = Boolean(saved.flipped);
            scale = clamp(saved.scale ?? 1, NIGHT_STOOL_MIN_SCALE, NIGHT_STOOL_MAX_SCALE);
          } else {
            const autoH = nightStoolHeightPx(stageH, bedPiece.bottom);
            const floorBands = [
              ...items.flatMap((item) => {
                if (item.floating || NON_FLOOR_DECOR_IDS.has(item.decorId)) return [];
                const p = pieces.find((q) => q.key === item.uid);
                if (!p || supportOf(item.uid, p.cx, p.bottom)) return [];
                const occTop = p.top + getFloorOccupyTopFrac(item.decorId) * (p.bottom - p.top);
                return [{ left: p.left, right: p.right, top: occTop, bottom: p.bottom }];
              }),
              ...pieces
                .filter((p) => p.key === '__cauldron')
                .map((p) => ({ left: p.left, right: p.right, top: p.top + 0.24 * (p.bottom - p.top), bottom: p.bottom })),
            ];
            const spot = pickNightStoolSpot({
              bed: bedPiece,
              obstacles: floorBands,
              stoolW: autoH * NIGHT_STOOL_ASPECT,
              stoolH: autoH,
              stageW,
              stageH,
              floorLineY: FLOOR_LINE * stageH,
            });
            // While arranging, show it even when the floor is full so it can still be placed by hand.
            const fallback = isEditing
              ? { cx: clamp(bedPiece.right + 20, 40, stageW - 40), bottom: Math.min(stageH - 2, bedPiece.bottom + 10), leftOfBed: false }
              : null;
            const pick = spot ?? fallback;
            if (!pick) return null;
            cx = pick.cx;
            bottom = pick.bottom;
            flipped = pick.leftOfBed;
          }
          const stoolH = nightStoolHeightPx(stageH, bottom, scale);
          const stoolW = stoolH * NIGHT_STOOL_ASPECT;
          const isDraggingStool = isEditing && nightStoolDrag?.bedUid === bedItem.uid;
          const isStoolSelected = isEditing && nightStoolSelected;
          const placementNow = (): NightStoolPlacement => ({
            xPercent: Math.round((cx / stageW) * 1000) / 10,
            yPercent: Math.round((bottom / stageH) * 1000) / 10,
            ...(scale !== 1 ? { scale } : {}),
            ...(flipped ? { flipped: true } : {}),
          });
          const saveStool = (next: NightStoolPlacement | undefined) => {
            pushUndoSnapshot();
            onChangeItems(items.map((it) => (it.uid === bedItem.uid ? { ...it, nightStool: next } : it)));
          };
          const stepScale = (delta: number) => {
            const next = clamp(Math.round((scale + delta) * 100) / 100, NIGHT_STOOL_MIN_SCALE, NIGHT_STOOL_MAX_SCALE);
            if (next === scale) return;
            const now = placementNow();
            delete now.scale;
            saveStool({ ...now, ...(next !== 1 ? { scale: next } : {}) });
          };
          const toolBtn =
            'pointer-events-auto rounded-md bg-[#fbf6ec] px-2 py-1 text-[11px] font-bold text-[#5d4677] shadow hover:bg-white disabled:opacity-40';
          return (
            <div
              key="__night_stool"
              onPointerDown={(e) => {
                if (!isEditing) return;
                e.stopPropagation();
                e.preventDefault();
                setSelected(null);
                setMultiSel([]);
                setNightStoolSelected(true);
                pendingBeforeSnapshotRef.current = captureCurrentSnapshot();
                setNightStoolDrag({
                  bedUid: bedItem.uid,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startCx: cx,
                  startBottom: bottom,
                  stoolW,
                  stoolH,
                  scale,
                  flipped,
                });
              }}
              title={isEditing ? 'Kéo để đặt ghế để áo choàng và mũ khi ngủ' : undefined}
              style={{
                left: `${cx - stoolW / 2}px`,
                top: `${bottom - stoolH}px`,
                width: `${stoolW}px`,
                height: `${stoolH}px`,
                zIndex: isDraggingStool ? DRAG_Z : floorDepthZ((bottom / stageH) * 100),
              }}
              className={`absolute select-none ${
                isEditing
                  ? `pointer-events-auto touch-none cursor-grab active:cursor-grabbing rounded-md ${
                      isStoolSelected
                        ? 'outline-2 outline-dashed outline-[#fbbf24]'
                        : 'hover:outline-1 hover:outline-dashed hover:outline-[#fbbf24]/80'
                    }`
                  : 'pointer-events-none'
              }`}
            >
              <img
                src={NIGHT_STOOL_SRC}
                alt="Ghế đẩu với áo choàng gấp và mũ phù thủy"
                referrerPolicy="no-referrer"
                draggable={false}
                style={{ transform: flipped ? 'scaleX(-1)' : undefined }}
                className="pointer-events-none h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(24,16,10,0.3)]"
              />
              {isStoolSelected && !isDraggingStool && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute bottom-full left-1/2 mb-2 flex -translate-x-1/2 gap-1 whitespace-nowrap rounded-lg bg-[#2c221a]/85 p-1 shadow-lg"
                >
                  <button
                    type="button"
                    className={toolBtn}
                    title="Lật ghế"
                    onClick={() => {
                      const now = placementNow();
                      delete now.flipped;
                      saveStool({ ...now, ...(!flipped ? { flipped: true } : {}) });
                    }}
                  >
                    Lật
                  </button>
                  <button
                    type="button"
                    className={toolBtn}
                    title="Thu nhỏ ghế"
                    disabled={scale <= NIGHT_STOOL_MIN_SCALE}
                    onClick={() => stepScale(-0.1)}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className={toolBtn}
                    title="Phóng to ghế"
                    disabled={scale >= NIGHT_STOOL_MAX_SCALE}
                    onClick={() => stepScale(0.1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className={toolBtn}
                    title="Để ghế tự đứng cạnh giường như cũ"
                    disabled={!saved}
                    onClick={() => saveStool(undefined)}
                  >
                    Tự đặt
                  </button>
                </div>
              )}
            </div>
          );
        })()}
      {/* 1. Placed Room Decor & Furniture Items — 1:1 exact dimensions in Edit & Play modes */}
      {items.map((item) => {
        const def = DECOR_MAP[item.decorId];
        if (!def) return null;
        const isSelected =
          isEditing && selected?.kind === 'decor' && selected.uid === item.uid;
        const isDragging =
          isEditing && dragTarget?.target.kind === 'decor' && dragTarget.target.uid === item.uid;
        const isResizing =
          isEditing &&
          resizeTarget?.target.kind === 'decor' &&
          resizeTarget.target.uid === item.uid;
        const isRotating =
          isEditing &&
          rotateTarget?.target.kind === 'decor' &&
          rotateTarget.target.uid === item.uid;
        const isBusy = isDragging || isResizing || isRotating;
        const isLocked = Boolean(item.locked);
        const sizePx = Math.round(def.defaultSizePx * DECOR_SIZE_MULT * item.scale);
        const rotation = item.rotation ?? 0;

        const isEditingThisRack = isEditing && editingRackUid === item.uid && !isLocked;
        const showRackClothes =
          (showFoldedNightClothes && item.uid === coatRackUid) ||
          (isEditing && item.decorId === 'coat_rack' && (isEditingThisRack || (isSelected && !isLocked)));

        // Selection frame hugs the sprite's opaque pixels instead of its whole square box.
        let fp = flipFootprint(decorFootprintFor(item.decorId, item.altStyle, item.wallSide), item.flipped) ?? [0, 0, 1, 1];
        if (item.decorId === 'coat_rack') {
          // Grow the frame to cover the hanging cloak & hat (their boxes are in % of the rack box).
          let [l, t, r, b] = fp;
          for (const part of ['cloak', 'hat'] as const) {
            const meta = COAT_RACK_PART_META[part];
            const acc = item[meta.field] ?? DEFAULT_RACK_ACCESSORY;
            const cx = (meta.cx + acc.xPct) / 100;
            const cy = (meta.cy + acc.yPct) / 100;
            const hw = (meta.w * acc.scale) / 200;
            const hh = (meta.h * acc.scale) / 200;
            const [pl, pr] = item.flipped ? [1 - cx - hw, 1 - cx + hw] : [cx - hw, cx + hw];
            l = Math.min(l, pl);
            r = Math.max(r, pr);
            t = Math.min(t, cy - hh);
            b = Math.max(b, cy + hh);
          }
          fp = [l, t, r, b];
        }
        const frameStyle = {
          left: `${fp[0] * 100}%`,
          top: `${fp[1] * 100}%`,
          width: `${(fp[2] - fp[0]) * 100}%`,
          height: `${(fp[3] - fp[1]) * 100}%`,
        };

        return (
          <div
            key={item.uid}
            onPointerDown={(e) => {
              if (isEditingThisRack) {
                e.stopPropagation();
                return;
              }
              startDrag(e, { kind: 'decor', uid: item.uid }, item.xPercent, item.yPercent);
            }}
            onDoubleClick={(e) => {
              if (isEditing && !isLocked && item.decorId === 'coat_rack') {
                e.stopPropagation();
                setEditingRackUid(item.uid);
              }
            }}
            style={{
              left: `${item.xPercent}%`,
              top: `${item.yPercent}%`,
              width: `${sizePx}px`,
              height: `${sizePx}px`,
              transform: rotation ? `rotate(${rotation}deg)` : undefined,
              zIndex:
                isDragging || isEditingThisRack
                  ? DRAG_Z
                  : (item.zOrder ?? decorZ(item.uid)),
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none pointer-events-none ${
              isBusy ? 'opacity-92' : ''
            }`}
            title={
              isEditing
                ? isLocked
                  ? def.name
                  : item.decorId === 'coat_rack'
                    ? `${def.name} — Nhấn đúp hoặc bấm "Chỉnh mũ & áo treo" để xếp đồ treo`
                    : `Kéo để di chuyển ${def.name}`
                : def.name
            }
          >
            <div
              className={`relative w-full h-full ${
                item.floating ? 'animate-relic-float' : ''
              }`}
            >
              {(def.relicOnly || item.floating) && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[12%] rounded-full blur-md"
                  style={{
                    background:
                      item.decorId === 'hat_cauldron'
                        ? 'radial-gradient(circle, rgba(52,211,153,0.34) 0%, rgba(52,211,153,0) 72%)'
                        : 'radial-gradient(circle, rgba(167,139,250,0.38) 0%, rgba(167,139,250,0) 72%)',
                  }}
                />
              )}
              <img
                src={decorImgFor(item, def)}
                alt={def.name}
                referrerPolicy="no-referrer"
                style={{
                  transform: (item.wallSide ? item.wallSide === 'right' : item.flipped) ? 'scaleX(-1)' : undefined,
                }}
                className={`relative w-full h-full object-contain ${
                  item.floating
                    ? 'drop-shadow-[0_14px_14px_rgba(91,33,182,0.34)]'
                    : 'drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]'
                }`}
                draggable={false}
              />
              {/* Hanging cloak & witch hat on the standing wooden coat rack (night display & edit preview) */}
              {showRackClothes && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={item.flipped ? { transform: 'scaleX(-1)' } : undefined}
                >
                  {(['cloak', 'hat'] as const).map((part) => {
                    const meta = COAT_RACK_PART_META[part];
                    const acc = item[meta.field] ?? DEFAULT_RACK_ACCESSORY;
                    const isPartEditing = isEditingThisRack;
                    const isPartActive = isPartEditing && activeRackPart === part;
                    return (
                      <div
                        key={part}
                        onPointerDown={(e) => {
                          if (!isEditing || isLocked || !isSelected) return;
                          e.stopPropagation();
                          e.preventDefault();
                          pendingBeforeSnapshotRef.current = captureCurrentSnapshot();
                          if (!isPartEditing) {
                            setEditingRackUid(item.uid);
                          }
                          setActiveRackPart(part);
                          setDragRackPart({
                            rackUid: item.uid,
                            part,
                            startClientX: e.clientX,
                            startClientY: e.clientY,
                            startXPct: acc.xPct,
                            startYPct: acc.yPct,
                            rackSizePx: Math.max(24, sizePx),
                            rackRotationDeg: rotation,
                            rackFlipped: Boolean(item.flipped),
                          });
                        }}
                        style={{
                          left: `${meta.cx + acc.xPct}%`,
                          top: `${meta.cy + acc.yPct}%`,
                          width: `${meta.w}%`,
                          height: `${meta.h}%`,
                          transform: `translate(-50%, -50%)${
                            acc.rotation ? ` rotate(${acc.rotation}deg)` : ''
                          }${acc.scale !== 1 ? ` scale(${acc.scale})` : ''}`,
                        }}
                        className={`absolute ${
                          isPartEditing
                            ? `pointer-events-auto touch-none cursor-grab active:cursor-grabbing rounded-md ${
                                isPartActive
                                  ? 'outline-2 outline-dashed outline-[#fbbf24] bg-[#fbbf24]/15 z-30'
                                  : 'outline-1 outline-dashed outline-white/60 hover:outline-[#fbbf24]/85 z-20'
                              }`
                            : isEditing && isSelected && !isLocked
                              ? 'pointer-events-auto touch-none cursor-pointer z-20 opacity-85 hover:opacity-100 hover:outline-1 hover:outline-dashed hover:outline-[#fbbf24]/80 rounded-md'
                              : 'pointer-events-none'
                        }`}
                        title={
                          isPartEditing
                            ? `Kéo để đặt vị trí ${meta.label.toLowerCase()} khi ngủ`
                            : isEditing && isSelected && !isLocked
                              ? `Nhấn hoặc kéo để chỉnh vị trí ${meta.label.toLowerCase()} treo khi ngủ`
                              : undefined
                        }
                      >
                        <img
                          src={meta.src}
                          alt={meta.alt}
                          referrerPolicy="no-referrer"
                          draggable={false}
                          style={
                            meta.isDirectSprite
                              ? undefined
                              : {
                                  left: `${-(meta.left / meta.w) * 100}%`,
                                  top: `${-(meta.top / meta.h) * 100}%`,
                                  width: `${(100 / meta.w) * 100}%`,
                                  height: `${(100 / meta.h) * 100}%`,
                                }
                          }
                          className={`pointer-events-none ${
                            meta.isDirectSprite
                              ? 'w-full h-full object-contain'
                              : 'absolute max-w-none object-contain'
                          } ${
                            part === 'hat'
                              ? 'drop-shadow-[0_4px_5px_rgba(24,16,10,0.3)]'
                              : 'drop-shadow-[0_4px_6px_rgba(24,16,10,0.28)]'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
              {/* Protagonist sleeping under blanket inside the bed mattress (aligned to pillow & above footboard) */}
              <AnimatePresence>
                {!isEditing &&
                  !hideFloorPlayer &&
                  !sleepsInOtherRoom &&
                  playerRestState === 'sleeping' &&
                  item.uid === firstBedUid &&
                  (() => {
                    const g: 'female' | 'male' = playerGender === 'male' ? 'male' : 'female';
                    if (item.wallSide && WALL_BED_ZZZ[item.decorId]) {
                      // Side-view bed: the MC asleep is drawn in the bed's own frame, so it fills the same box.
                      const onRight = item.wallSide === 'right';
                      const zzz = WALL_BED_ZZZ[item.decorId];
                      return (
                        <motion.div
                          key={`sleep_wall_${item.uid}_${g}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.75, ease: 'easeInOut' }}
                          className="pointer-events-none absolute inset-0"
                        >
                          <motion.img
                            key={`sleep_wall_pose_${sleepPoseIndex % 2}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.85, ease: 'easeInOut' }}
                            src={wallBedSleepSrc(item.decorId, g, sleepPoseIndex)}
                            alt={g === 'male' ? 'Nam Phù Thủy đang ngủ say trên giường gỗ' : 'Nữ Phù Thủy đang ngủ say trên giường gỗ'}
                            referrerPolicy="no-referrer"
                            draggable={false}
                            style={{ transform: onRight ? 'scaleX(-1)' : undefined }}
                            className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                          />
                          <span
                            aria-hidden="true"
                            style={
                              onRight
                                ? { top: `${zzz.topPct}%`, left: `${zzz.rightPct}%` }
                                : { top: `${zzz.topPct}%`, right: `${zzz.rightPct}%` }
                            }
                            className="pointer-events-none absolute rounded-full bg-[#1e1b4b]/80 border border-[#c4b5fd]/50 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#e9d5ff] shadow animate-pulse"
                          >
                            Zzz
                          </span>
                        </motion.div>
                      );
                    }
                    const bedLayout = BED_SLEEP_LAYOUT[item.decorId] ?? BED_SLEEP_LAYOUT.wood_bed;
                    const poseList = bedLayout.poses[g];
                    const spec = poseList[sleepPoseIndex % poseList.length];
                    const spriteSrc = getBedSleepSpriteSrc(g, spec.style);
                    const isMirrored = Boolean(spec.flipWithBed && item.flipped);
                    const leftPct = isMirrored ? 100 - spec.leftPct : spec.leftPct;
                    const baseRotate = spec.rotateDeg ?? 0;
                    const rotateDeg = isMirrored ? -baseRotate : baseRotate;
                    const zzzOnLeft = isMirrored && item.decorId !== 'wood_bed';
                    const clipStyle =
                      spec.clipBottomPct != null
                        ? { clipPath: `inset(0 0 ${100 - spec.clipBottomPct}% 0)` }
                        : undefined;

                    return (
                      <motion.div
                        key={`sleep_wrap_${item.uid}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.75, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-0"
                      >
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={clipStyle}
                        >
                          <AnimatePresence initial={false}>
                            <motion.div
                              key={`sleep_pose_${g}_${item.decorId}_${spec.style}`}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.85, ease: 'easeInOut' }}
                              className="pointer-events-none absolute inset-0"
                            >
                              <img
                                src={spriteSrc}
                                alt={
                                  g === 'male'
                                    ? 'Nam Phù Thủy đang ngủ say trên giường gỗ'
                                    : 'Nữ Phù Thủy đang ngủ say trên giường gỗ'
                                }
                                referrerPolicy="no-referrer"
                                draggable={false}
                                style={{
                                  top: `${spec.topPct}%`,
                                  left: `${leftPct}%`,
                                  height: `${spec.heightPct}%`,
                                  transformOrigin: 'center center',
                                  transform: `translateX(-50%)${rotateDeg ? ` rotate(${rotateDeg}deg)` : ''}${isMirrored ? ' scaleX(-1)' : ''}`,
                                }}
                                className="pointer-events-none absolute w-auto max-w-none object-contain drop-shadow-[0_3px_5px_rgba(24,16,10,0.28)]"
                              />
                            </motion.div>
                          </AnimatePresence>
                        </div>
                        <span
                          aria-hidden="true"
                          style={
                            zzzOnLeft
                              ? { top: `${bedLayout.zzzTopPct}%`, left: `${bedLayout.zzzRightPct}%` }
                              : { top: `${bedLayout.zzzTopPct}%`, right: `${bedLayout.zzzRightPct}%` }
                          }
                          className="pointer-events-none absolute rounded-full bg-[#1e1b4b]/80 border border-[#c4b5fd]/50 px-2 py-0.5 text-[11px] font-bold tracking-wider text-[#e9d5ff] shadow animate-pulse"
                        >
                          Zzz
                        </span>
                      </motion.div>
                    );
                  })()}
              </AnimatePresence>
            </div>
            <div
              style={frameStyle}
              className={`absolute rounded-[5px] ${
                isEditing && !isLocked
                  ? `touch-none pointer-events-auto ${
                      isEditingThisRack ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
                    }`
                  : 'pointer-events-none'
              } ${
                isSelected && isLocked
                  ? 'outline-2 outline-dashed outline-[#f59e0b]/85'
                  : isSelected || (isEditing && multiKeys.has(`decor:${item.uid}`))
                    ? 'ring-2 ring-[#5d4677] bg-[#fbf6ec]/20'
                    : isEditing && !isLocked
                      ? 'hover:ring-1 hover:ring-[#b45309]/70'
                      : ''
              }`}
            >
            {isSelected && !isLocked && !isEditingThisRack && (
              <SelectionHandles
                rotation={rotation}
                scale={item.scale}
                isResizing={isResizing}
                isRotating={isRotating}
                onStartResize={(e) =>
                  startResize(
                    e,
                    { kind: 'decor', uid: item.uid },
                    item.xPercent,
                    item.yPercent,
                    item.scale,
                  )
                }
                onStartRotate={(e) =>
                  startRotate(
                    e,
                    { kind: 'decor', uid: item.uid },
                    item.xPercent,
                    item.yPercent,
                    rotation,
                  )
                }
              />
            )}
            </div>
          </div>
        );
      })}

      {/* 2. Freely Placed Potions for Sale on Shelves/Tables */}
      {placedPotions.map((pp) => {
        const potion = potions.find((p) => p.uid === pp.potionUid);
        if (!potion) return null;
        const disp = getPotionDisplay(potion);
        const qMeta = POTION_QUALITY_META[normalizePotionQuality(potion.quality)];
        const sizePx = Math.round(POTION_BASE_SIZE_PX * pp.scale);
        const rotation = pp.rotation ?? 0;
        const isSelected =
          isEditing && selected?.kind === 'potion' && selected.potionUid === pp.potionUid;
        const isDragging =
          isEditing &&
          dragTarget?.target.kind === 'potion' &&
          dragTarget.target.potionUid === pp.potionUid;
        const isResizing =
          isEditing &&
          resizeTarget?.target.kind === 'potion' &&
          resizeTarget.target.potionUid === pp.potionUid;
        const isRotating =
          isEditing &&
          rotateTarget?.target.kind === 'potion' &&
          rotateTarget.target.potionUid === pp.potionUid;
        const isBusy = isDragging || isResizing || isRotating;
        const isLocked = Boolean(pp.locked);
        const isInspected = !isEditing && inspectedPotionUid === pp.potionUid;

        return (
          <div
            key={pp.potionUid}
            onPointerDown={(e) => {
              if (isEditing && !isLocked) {
                startDrag(
                  e,
                  { kind: 'potion', potionUid: pp.potionUid },
                  pp.xPercent,
                  pp.yPercent,
                );
              }
            }}
            onClick={(e) => {
              if (isEditing) return;
              e.stopPropagation();
              setInspectedPotionUid((prev) => (prev === pp.potionUid ? null : pp.potionUid));
            }}
            style={{
              left: `${pp.xPercent}%`,
              top: `${pp.yPercent}%`,
              width: `${sizePx}px`,
              height: `${sizePx}px`,
              zIndex: isDragging
                ? DRAG_Z
                : isInspected
                  ? DRAG_Z + 1
                  : (pp.zOrder ?? potionZ(pp.xPercent, pp.yPercent, sizePx)),
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none flex items-center justify-center ${
              isEditing
                ? isLocked
                  ? 'pointer-events-none'
                  : 'pointer-events-auto touch-none cursor-grab active:cursor-grabbing'
                : 'pointer-events-auto cursor-pointer hover:-translate-y-[54%] transition-transform duration-200'
            } ${isBusy ? 'opacity-92' : ''}`}
            title={
              isEditing
                ? isLocked
                  ? `${disp.name} (đã khóa)`
                  : `Kéo bình thuốc ${disp.name}`
                : `${disp.name} (${qMeta.label}) · ${potion.sellPrice} Vàng — Nhấn để bán hoặc cất`
            }
          >
            <div
              style={{
                transform: rotation ? `rotate(${rotation}deg)` : undefined,
              }}
              className={`relative w-full h-full flex items-center justify-center rounded-lg ${
                isSelected && isLocked
                  ? 'outline-2 outline-dashed outline-[#f59e0b]/85'
                  : isSelected || (isEditing && multiKeys.has(`potion:${pp.potionUid}`))
                    ? 'ring-2 ring-inset ring-[#5d4677] bg-[#fbf6ec]/25'
                    : isEditing && !isLocked
                      ? 'hover:ring-1 hover:ring-inset hover:ring-[#b45309]/70'
                      : ''
              }`}
            >
              <div
                className={`flex items-center justify-center ${
                  pp.floating
                    ? 'animate-relic-float drop-shadow-[0_12px_14px_rgba(91,33,182,0.36)]'
                    : ''
                }`}
              >
                <PotionBottleSVG
                  vial={potion.vial}
                  liquidColor={disp.liquidColor}
                  highlightColor={disp.liquidHighlight}
                  quality={potion.quality}
                  size={sizePx}
                />
              </div>
              {isSelected && !isLocked && (
                <SelectionHandles
                  rotation={rotation}
                  scale={pp.scale}
                  isResizing={isResizing}
                  isRotating={isRotating}
                  onStartResize={(e) =>
                    startResize(
                      e,
                      { kind: 'potion', potionUid: pp.potionUid },
                      pp.xPercent,
                      pp.yPercent,
                      pp.scale,
                    )
                  }
                  onStartRotate={(e) =>
                    startRotate(
                      e,
                      { kind: 'potion', potionUid: pp.potionUid },
                      pp.xPercent,
                      pp.yPercent,
                      rotation,
                    )
                  }
                />
              )}
            </div>

            {/* Click Popover in Play Mode for selling or picking up displayed potion */}
            {isInspected && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-52 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/98 p-2.5 shadow-xl text-left text-[#2c221a] z-40"
              >
                <div className="text-xs font-bold leading-snug">{disp.name}</div>
                <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                  <span className={`rounded border px-1.5 py-0.5 font-bold ${qMeta.badgeClass}`}>
                    {qMeta.label}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-[#b45309] tabular-nums">
                    <Coins className="w-3 h-3" />
                    {potion.sellPrice} Vàng
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setInspectedPotionUid(null);
                      onQuickSellPotion(potion.uid);
                    }}
                    className="flex-1 rounded-lg bg-[#5d4677] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer"
                  >
                    Bán Nhanh
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInspectedPotionUid(null);
                      onChangePlacedPotions(
                        placedPotions.filter((p) => p.potionUid !== potion.uid),
                      );
                    }}
                    className="rounded-lg border border-[#dfd1ba] bg-white px-2 py-1 text-[11px] font-semibold text-[#5c4938] hover:bg-[#f3ead8] cursor-pointer"
                  >
                    Cất
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* 3. Alchemy Cauldron — Fixed at saved position in Shop (draggable/scalable/rotatable in Edit mode) */}
      {showCauldron && (() => {
        const isCauldronSelected = isEditing && selected?.kind === 'cauldron';
        const isCauldronDragging = isEditing && dragTarget?.target.kind === 'cauldron';
        const isCauldronResizing = isEditing && resizeTarget?.target.kind === 'cauldron';
        const isCauldronRotating = isEditing && rotateTarget?.target.kind === 'cauldron';
        const isCauldronBusy = isCauldronDragging || isCauldronResizing || isCauldronRotating;
        const isCauldronLocked = Boolean(cauldronPlacement.locked);
        const cauldronRotation = cauldronPlacement.rotation ?? 0;

        return (
          <div
            onPointerDown={(e) =>
              startDrag(e, { kind: 'cauldron' }, cauldronPlacement.xPercent, cauldronPlacement.yPercent)
            }
            onClick={(e) => {
              if (isEditing) return;
              e.stopPropagation();
              onOpenBrew();
            }}
            style={{
              left: `${cauldronPlacement.xPercent}%`,
              top: `${cauldronPlacement.yPercent}%`,
              width: `${cauldronSizePx}px`,
              height: `${cauldronSizePx}px`,
              transform: cauldronRotation ? `rotate(${cauldronRotation}deg)` : undefined,
              zIndex: isCauldronDragging
                ? DRAG_Z
                : (cauldronPlacement.zOrder ?? pieceZ('__cauldron')),
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none group flex items-center justify-center ${
              isEditing
                ? isCauldronLocked
                  ? 'pointer-events-none rounded-xl'
                  : 'pointer-events-auto touch-none cursor-grab active:cursor-grabbing rounded-xl'
                : 'pointer-events-auto cursor-pointer'
            } ${
              isCauldronSelected && isCauldronLocked
                ? 'outline-2 outline-dashed outline-[#f59e0b]/85'
                : isCauldronSelected
                  ? 'ring-2 ring-inset ring-[#c2410c] bg-[#fff7ed]/25'
                  : isEditing && !isCauldronLocked
                    ? 'hover:ring-1 hover:ring-inset hover:ring-[#c2410c]/75'
                    : ''
            } ${isCauldronBusy ? 'opacity-92' : ''}`}
            title={
              isEditing
                ? isCauldronLocked
                  ? 'Vạc Giả Kim'
                  : 'Kéo để di chuyển Vạc Giả Kim'
                : 'Nhấn để mở Vạc Giả Kim (B)'
            }
          >
            <img
              src="/assets/sprites/cauldron.webp"
              alt="Vạc Giả Kim"
              referrerPolicy="no-referrer"
              style={{
                transform: cauldronPlacement.flipped ? 'scaleX(-1)' : undefined,
              }}
              className={`w-full h-full object-contain drop-shadow-[0_8px_14px_rgba(0,0,0,0.32)] ${
                !isEditing ? 'transition-transform duration-200 group-hover:-translate-y-1' : ''
              }`}
              draggable={false}
            />
            {isCauldronSelected && !isCauldronLocked && (
              <SelectionHandles
                rotation={cauldronRotation}
                scale={cauldronPlacement.scale}
                isResizing={isCauldronResizing}
                isRotating={isCauldronRotating}
                accentColor="#c2410c"
                onStartResize={(e) =>
                  startResize(
                    e,
                    { kind: 'cauldron' },
                    cauldronPlacement.xPercent,
                    cauldronPlacement.yPercent,
                    cauldronPlacement.scale,
                  )
                }
                onStartRotate={(e) =>
                  startRotate(
                    e,
                    { kind: 'cauldron' },
                    cauldronPlacement.xPercent,
                    cauldronPlacement.yPercent,
                    cauldronRotation,
                  )
                }
              />
            )}
          </div>
        );
      })()}

      {/* 4a. Player going about the day on the shop floor or sitting on chairs/benches/stools/beds */}
      {!hideFloorPlayer && !isEditing && (() => {
        const pieceMap = new Map(pieces.map((p) => [p.key, p]));
        const floorObstacles: FloorObstacle[] = [
          ...items.flatMap((item) => {
            const def = DECOR_MAP[item.decorId];
            if (!def || item.floating || NON_FLOOR_DECOR_IDS.has(item.decorId)) return [];
            const p = pieceMap.get(item.uid);
            // Ignore small tabletop/shelf props resting on top of another furniture item
            if (p && stageW > 0 && stageH > 0 && supportOf(item.uid, p.cx, p.bottom)) return [];
            return [
              {
                uid: item.uid,
                decorId: item.decorId,
                xPercent: item.xPercent,
                yPercent: item.yPercent,
                sizePx: def.defaultSizePx * DECOR_SIZE_MULT * item.scale,
                footprint: flipFootprint(decorFootprintFor(item.decorId, item.altStyle, item.wallSide), item.flipped),
              },
            ];
          }),
          ...(showCauldron
            ? [
                {
                  uid: '__cauldron',
                  decorId: 'cauldron',
                  xPercent: cauldronPlacement.xPercent,
                  yPercent: cauldronPlacement.yPercent,
                  sizePx: cauldronSizePx,
                  footprint: flipFootprint(CAULDRON_FOOTPRINT, cauldronPlacement.flipped),
                },
              ]
            : []),
        ];

        const floorSeats: FloorSeat[] = items.flatMap((item) => {
          const def = DECOR_MAP[item.decorId];
          const seatSpec = item.wallSide ? WALL_SEAT_LAYOUT[item.decorId] : SEAT_LAYOUT[item.decorId];
          if (!def || !seatSpec || item.floating) return [];
          const p = pieceMap.get(item.uid);
          if (p && stageW > 0 && stageH > 0 && supportOf(item.uid, p.cx, p.bottom)) return [];

          // If another decor item or potion is placed on top of a chair/bench/stool, do not sit on it
          if (!seatSpec.isBed && p && stageW > 0 && stageH > 0) {
            const seatZ = item.zOrder ?? decorZ(item.uid);
            const hasDecorOnSeat = items.some((other) => {
              if (other.uid === item.uid || other.floating) return false;
              const q = pieceMap.get(other.uid);
              if (!q) return false;
              const otherZ = other.zOrder ?? decorZ(other.uid);
              return (
                q.cx >= p.left - 4 &&
                q.cx <= p.right + 4 &&
                q.bottom >= p.top - 6 &&
                q.bottom <= p.bottom + 4 &&
                otherZ >= seatZ
              );
            });
            if (hasDecorOnSeat) return [];

            const hasPotionOnSeat = placedPotions.some((pp) => {
              if (pp.floating) return false;
              const pSize = POTION_BASE_SIZE_PX * pp.scale;
              const pCx = (pp.xPercent / 100) * stageW;
              const pBottom = (pp.yPercent / 100) * stageH + pSize / 2;
              const pZ = pp.zOrder ?? potionZ(pp.xPercent, pp.yPercent, pSize);
              return (
                pCx >= p.left - 4 &&
                pCx <= p.right + 4 &&
                pBottom >= p.top - 6 &&
                pBottom <= p.bottom + 4 &&
                pZ >= seatZ
              );
            });
            if (hasPotionOnSeat) return [];

            const cauldronPiece = pieceMap.get('__cauldron');
            if (cauldronPiece) {
              const cZ = cauldronPlacement.zOrder ?? pieceZ('__cauldron');
              if (
                cauldronPiece.cx >= p.left - 4 &&
                cauldronPiece.cx <= p.right + 4 &&
                cauldronPiece.bottom >= p.top - 6 &&
                cauldronPiece.bottom <= p.bottom + 4 &&
                cZ >= seatZ
              ) {
                return [];
              }
            }
          }

          return [
            {
              uid: item.uid,
              decorId: item.decorId,
              xPercent: item.xPercent,
              yPercent: item.yPercent,
              sizePx: def.defaultSizePx * DECOR_SIZE_MULT * item.scale,
              scale: item.scale,
              flipped: item.wallSide ? item.wallSide === 'right' : item.flipped,
              zIndex: item.zOrder ?? decorZ(item.uid),
              anchors: seatSpec.anchors,
              floorY: seatSpec.floorY,
              seatStyle: seatSpec.seatStyle,
              isBed: seatSpec.isBed,
            },
          ];
        });

        return (
          <PlayerFloorActivity
            playerGender={playerGender}
            restState={playerRestState}
            hasPlacedBed={Boolean(firstBedUid)}
            sleepsInOtherRoom={sleepsInOtherRoom}
            obstacles={floorObstacles}
            seats={floorSeats}
            visibleInset={visibleInset}
          />
        );
      })()}

      {/* 4b. Player Witch — draggable at the saved position while arranging the shop */}
      {isEditing && SHOW_PLAYER_WHILE_ARRANGING && (() => {
        const isPlayerSelected = selected?.kind === 'player';
        const isPlayerDragging = dragTarget?.target.kind === 'player';
        const isPlayerResizing = resizeTarget?.target.kind === 'player';
        const isPlayerRotating = rotateTarget?.target.kind === 'player';
        const isPlayerBusy = isPlayerDragging || isPlayerResizing || isPlayerRotating;
        const isPlayerLocked = Boolean(playerPlacement.locked);
        const playerRotation = playerPlacement.rotation ?? 0;

        return (
          <div
            onPointerDown={(e) =>
              startDrag(e, { kind: 'player' }, playerPlacement.xPercent, playerPlacement.yPercent)
            }
            style={{
              left: `${playerPlacement.xPercent}%`,
              top: `${playerPlacement.yPercent}%`,
              height: `${playerHeightPx}px`,
              transform: playerRotation ? `rotate(${playerRotation}deg)` : undefined,
              zIndex: isPlayerDragging
                ? DRAG_Z
                : (playerPlacement.zOrder ?? playerAutoZ),
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none inline-flex items-end justify-center rounded-xl ${
              isPlayerLocked
                ? 'pointer-events-none'
                : 'touch-none cursor-grab active:cursor-grabbing pointer-events-auto'
            } ${
              isPlayerSelected && isPlayerLocked
                ? 'outline-2 outline-dashed outline-[#f59e0b]/85'
                : isPlayerSelected
                  ? 'ring-2 ring-inset ring-[#5d4677] bg-[#fbf6ec]/20'
                  : !isPlayerLocked
                    ? 'hover:ring-1 hover:ring-inset hover:ring-[#5d4677]/75'
                    : ''
            } ${isPlayerBusy ? 'opacity-92' : ''}`}
            title={
              isPlayerLocked
                ? 'Nhân Vật Chính'
                : 'Kéo để đặt vị trí Nhân Vật Chính trong tiệm'
            }
          >
            {/* Subtle, compact pale off-white/silver-gray aura behind player */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-1.5 -top-1 bottom-0 rounded-full blur-md"
              style={{
                background:
                  'radial-gradient(ellipse 62% 72% at 50% 54%, rgba(235, 238, 242, 0.34) 0%, rgba(220, 224, 230, 0.14) 55%, rgba(220, 224, 230, 0) 80%)',
              }}
            />
            <img
              src={playerPortrait}
              alt={playerGender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy'}
              referrerPolicy="no-referrer"
              style={{
                transform: playerPlacement.flipped ? 'scaleX(-1)' : undefined,
                filter:
                  'drop-shadow(0 0 6px rgba(232, 236, 240, 0.42)) drop-shadow(0 0 2px rgba(205, 212, 220, 0.32))',
              }}
              className="relative h-full w-auto object-contain"
              draggable={false}
            />
            {isPlayerSelected && !isPlayerLocked && (
              <SelectionHandles
                rotation={playerRotation}
                scale={playerPlacement.scale}
                isResizing={isPlayerResizing}
                isRotating={isPlayerRotating}
                onStartResize={(e) =>
                  startResize(
                    e,
                    { kind: 'player' },
                    playerPlacement.xPercent,
                    playerPlacement.yPercent,
                    playerPlacement.scale,
                  )
                }
                onStartRotate={(e) =>
                  startRotate(
                    e,
                    { kind: 'player' },
                    playerPlacement.xPercent,
                    playerPlacement.yPercent,
                    playerRotation,
                  )
                }
              />
            )}
          </div>
        );
      })()}

      {/* 5 & 6. Edit Overlay (Ghost Preview, Floating Toolbar, Layers Panel, Bottom Tray) — Portaled outside stage scale */}
      {isEditing && (() => {
        const editHudOverlay = (
          <>
            {dragNew && (
              <div
                style={{
                  left: dragNew.clientX,
                  top: dragNew.clientY,
                  width:
                    (dragNew.kind === 'decor'
                      ? dragNew.def.defaultSizePx * DECOR_SIZE_MULT
                      : POTION_BASE_SIZE_PX) * stageScale,
                  height:
                    (dragNew.kind === 'decor'
                      ? dragNew.def.defaultSizePx * DECOR_SIZE_MULT
                      : POTION_BASE_SIZE_PX) * stageScale,
                }}
                className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[9000] opacity-90 flex items-center justify-center"
              >
                {dragNew.kind === 'decor' ? (
                  <img
                    src={dragNew.def.img}
                    alt={dragNew.def.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain drop-shadow-lg"
                    draggable={false}
                  />
                ) : (
                  (() => {
                    const d = getPotionDisplay(dragNew.item);
                    return (
                      <PotionBottleSVG
                        vial={dragNew.item.vial}
                        liquidColor={d.liquidColor}
                        highlightColor={d.liquidHighlight}
                        quality={dragNew.item.quality}
                        size={Math.round(POTION_BASE_SIZE_PX * stageScale)}
                      />
                    );
                  })()
                )}
              </div>
            )}
            {multiSel.length > 1 && (
              <div className="absolute top-3 inset-x-0 flex justify-center px-3 pointer-events-none z-[9000]">
                <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/82 backdrop-blur-[3px] px-3 py-1.5 text-[#fbf6ec] shadow-lg text-xs">
                  <span className="font-semibold mr-1">Đã chọn {multiSel.length} đồ vật</span>
                  <span className="text-white/25 mx-0.5">|</span>
                  <button
                    type="button"
                    onClick={lockMultiSelected}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-white/10 px-2 py-1 text-[11px] font-semibold hover:bg-[#b45309]/85 cursor-pointer whitespace-nowrap"
                    title="Khóa vị trí tất cả đồ đã chọn"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Khóa</span>
                  </button>
                  <button
                    type="button"
                    onClick={removeMultiSelected}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#b91c1c]/85 px-2 py-1 text-[11px] font-semibold hover:bg-[#991b1b] cursor-pointer whitespace-nowrap"
                    title="Cất tất cả vào kho (Delete)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Cất vào kho</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMultiSel([])}
                    className="rounded-[5px] bg-white/10 px-2 py-1 text-[11px] font-semibold hover:bg-white/20 cursor-pointer whitespace-nowrap"
                    title="Bỏ chọn (Esc)"
                  >
                    Bỏ chọn
                  </button>
                </div>
              </div>
            )}
            {selected && selectedMeta && (
            <div className="absolute top-3 inset-x-0 flex flex-col items-center px-3 pointer-events-none z-[9000]">
              {selectedMeta.locked ? (
                <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#d97706] bg-[#2c221a]/82 backdrop-blur-[3px] px-3 py-1.5 text-[#fbf6ec] shadow-lg text-xs">
                  <Lock className="w-3.5 h-3.5 text-[#fbbf24]" />
                  <span className="font-semibold max-w-[180px] truncate">
                    {selectedMeta.label}
                  </span>
                  <span className="text-[11px] text-[#fcd34d]/90">Đã khóa vị trí</span>
                  <button
                    type="button"
                    onClick={() => setTargetLocked(selected, false, true)}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#d97706] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#b45309] cursor-pointer whitespace-nowrap"
                    title="Mở khóa để tiếp tục chỉnh sửa"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    Mở khóa
                  </button>
                </div>
              ) : selected.kind === 'decor' && editingRackUid === selected.uid ? (
                (() => {
                  const rackItem = items.find((i) => i.uid === selected.uid);
                  const partLabel = COAT_RACK_PART_META[activeRackPart].label;
                  const acc = rackItem?.[PART_FIELD[activeRackPart]] ?? DEFAULT_RACK_ACCESSORY;
                  return (
                    <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#fbbf24]/70 bg-[#2c221a]/88 backdrop-blur-[3px] px-3 py-1.5 text-[#fbf6ec] shadow-lg text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#fcd34d] mr-0.5 whitespace-nowrap">
                        <Shirt className="w-3.5 h-3.5" />
                        Treo khi ngủ:
                      </span>
                      <div className="inline-flex rounded-[5px] bg-white/10 p-0.5 text-[11px] font-semibold">
                        {(['cloak', 'hat'] as const).map((part) => (
                          <button
                            key={part}
                            type="button"
                            onClick={() => setActiveRackPart(part)}
                            className={`rounded px-2 py-0.5 cursor-pointer transition-colors whitespace-nowrap ${
                              activeRackPart === part
                                ? 'bg-[#d97706] text-white'
                                : 'text-[#e5d8c3] hover:bg-white/10'
                            }`}
                          >
                            {COAT_RACK_PART_META[part].label}
                          </button>
                        ))}
                      </div>
                      <span className="text-white/25 mx-0.5">|</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateRackAccessory(selected.uid, activeRackPart, { scale: acc.scale - 0.1 })
                        }
                        className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                        title="Thu nhỏ"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="range"
                        min={0.4}
                        max={2.2}
                        step={0.05}
                        value={acc.scale}
                        onPointerDown={() => {
                          if (!sliderBeforeSnapshotRef.current) {
                            sliderBeforeSnapshotRef.current = captureCurrentSnapshot();
                          }
                        }}
                        onPointerUp={commitSliderBeforeSnapshot}
                        onBlur={commitSliderBeforeSnapshot}
                        onChange={(e) =>
                          updateRackAccessory(
                            selected.uid,
                            activeRackPart,
                            { scale: parseFloat(e.target.value) },
                            Boolean(sliderBeforeSnapshotRef.current),
                          )
                        }
                        className="w-20 sm:w-24 accent-[#f59e0b] cursor-pointer"
                        aria-label={`Kích thước ${partLabel}`}
                      />
                      <span className="tabular-nums text-[11px] w-9 text-center font-semibold">
                        {Math.round(acc.scale * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateRackAccessory(selected.uid, activeRackPart, { scale: acc.scale + 0.1 })
                        }
                        className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                        title="Phóng to"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-white/25 mx-0.5">|</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateRackAccessory(selected.uid, activeRackPart, {
                            rotation: (acc.rotation ?? 0) - 10,
                          })
                        }
                        className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                        title="Xoay trái 10°"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateRackAccessory(selected.uid, activeRackPart, { rotation: 0 })
                        }
                        className="rounded-[5px] bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums hover:bg-white/20 cursor-pointer min-w-[34px] text-center"
                        title="Đặt lại góc xoay về 0°"
                      >
                        {Math.round(acc.rotation ?? 0)}°
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateRackAccessory(selected.uid, activeRackPart, {
                            rotation: (acc.rotation ?? 0) + 10,
                          })
                        }
                        className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                        title="Xoay phải 10°"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-white/25 mx-0.5">|</span>
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateRackAccessory(selected.uid, activeRackPart, {
                              xPct: acc.xPct - 2,
                            })
                          }
                          className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                          title="Dịch sang trái"
                          aria-label="Dịch sang trái"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateRackAccessory(selected.uid, activeRackPart, {
                              yPct: acc.yPct - 2,
                            })
                          }
                          className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                          title="Dịch lên trên"
                          aria-label="Dịch lên trên"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateRackAccessory(selected.uid, activeRackPart, {
                              yPct: acc.yPct + 2,
                            })
                          }
                          className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                          title="Dịch xuống dưới"
                          aria-label="Dịch xuống dưới"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateRackAccessory(selected.uid, activeRackPart, {
                              xPct: acc.xPct + 2,
                            })
                          }
                          className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                          title="Dịch sang phải"
                          aria-label="Dịch sang phải"
                        >
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-white/25 mx-0.5">|</span>
                      <button
                        type="button"
                        onClick={() => resetRackAccessories(selected.uid)}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-white/10 px-2 py-1 text-[11px] font-semibold text-[#fbf6ec] hover:bg-white/20 cursor-pointer whitespace-nowrap"
                        title="Đưa mũ và áo choàng treo về vị trí mặc định"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Mặc định
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingRackUid(null)}
                        className="inline-flex items-center gap-1 rounded-[5px] bg-[#5d4677] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Xong treo
                      </button>
                    </div>
                  );
                })()
              ) : (
              <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/82 backdrop-blur-[3px] px-3 py-1.5 text-[#fbf6ec] shadow-lg text-xs">
                <span className="font-semibold mr-1 max-w-[180px] truncate">
                  {selectedMeta.label}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedScale(selectedMeta.scale - 0.15)}
                  className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Thu nhỏ"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min={MIN_SCALE}
                  max={MAX_SCALE}
                  step={0.05}
                  value={selectedMeta.scale}
                  onPointerDown={() => {
                    if (!sliderBeforeSnapshotRef.current) {
                      sliderBeforeSnapshotRef.current = captureCurrentSnapshot();
                    }
                  }}
                  onPointerUp={commitSliderBeforeSnapshot}
                  onBlur={commitSliderBeforeSnapshot}
                  onChange={(e) =>
                    setSelectedScale(
                      parseFloat(e.target.value),
                      Boolean(sliderBeforeSnapshotRef.current),
                    )
                  }
                  className="w-24 sm:w-28 accent-[#f59e0b] cursor-pointer"
                  aria-label="Phóng to thu nhỏ"
                />
                <span className="tabular-nums text-[11px] w-10 text-center font-semibold">
                  {Math.round(selectedMeta.scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedScale(selectedMeta.scale + 0.15)}
                  className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Phóng to (lên tới 350%)"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <span className="text-white/25 mx-0.5">|</span>
                <button
                  type="button"
                  onClick={() => setSelectedRotation(selectedMeta.rotation - 15)}
                  className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Xoay ngược chiều kim đồng hồ 15°"
                  aria-label="Xoay trái 15 độ"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRotation(0)}
                  className="rounded-[5px] bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums hover:bg-white/20 cursor-pointer min-w-[38px] text-center"
                  title="Nhấn để đặt lại góc xoay về 0°"
                >
                  {Math.round(selectedMeta.rotation)}°
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedRotation(selectedMeta.rotation + 15)}
                  className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Xoay thuận chiều kim đồng hồ 15°"
                  aria-label="Xoay phải 15 độ"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                {selectedMeta.canFlip && (
                  <button
                    type="button"
                    onClick={flipSelected}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
                    title="Lật ngang"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {'canEditRackClothes' in selectedMeta &&
                  selectedMeta.canEditRackClothes &&
                  selected.kind === 'decor' && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveRackPart('cloak');
                        setEditingRackUid(selected.uid);
                      }}
                      className="inline-flex items-center gap-1 rounded-[5px] bg-[#b45309]/90 px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#92400e] cursor-pointer whitespace-nowrap"
                      title="Kéo chỉnh vị trí mũ phù thủy và áo choàng treo trên giá khi nhân vật ngủ"
                    >
                      <Shirt className="w-3.5 h-3.5" />
                      <span>Chỉnh mũ & áo treo</span>
                    </button>
                  )}
                {'altLabel' in selectedMeta && selectedMeta.altLabel && (
                  <button
                    type="button"
                    onClick={toggleSelectedAltStyle}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#b45309]/85 px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#92400e] cursor-pointer whitespace-nowrap"
                    title="Đổi giữa kiểu có móc treo và không móc treo"
                  >
                    <span>{selectedMeta.altLabel}</span>
                  </button>
                )}
                {'wallLabel' in selectedMeta && selectedMeta.wallLabel && (
                  <button
                    type="button"
                    onClick={cycleSelectedWallSide}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#b45309]/85 px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#92400e] cursor-pointer whitespace-nowrap"
                    title="Đổi giữa hình nhìn chính diện, hình nghiêng hợp tường trái và hình nghiêng hợp tường phải."
                  >
                    <span>{selectedMeta.wallLabel}</span>
                  </button>
                )}
                {selectedMeta.canCycleBedAngle && (
                  <button
                    type="button"
                    onClick={cycleSelectedBedAngle}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#b45309]/85 px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#92400e] cursor-pointer whitespace-nowrap"
                    title="Đổi góc nhìn của giường (Chính diện / Góc nghiêng)"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Đổi góc giường</span>
                  </button>
                )}
                {selectedMeta.canReorder && (
                  <>
                    <span className="text-white/25 mx-0.5">|</span>
                    <span
                      className="inline-flex items-center gap-1 text-[11px] text-[#e5d8c3] font-medium"
                      title="Thứ tự lớp hiển thị hiện tại"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span className="tabular-nums">
                        {selectedLayerRank >= 0 ? `${selectedLayerRank + 1}/${totalLayers}` : '-'}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={!canMoveLayerDown}
                      onClick={() => moveSelectedLayer('bottom')}
                      className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title="Đưa xuống lớp dưới cùng"
                      aria-label="Đưa xuống lớp dưới cùng"
                    >
                      <ArrowDownToLine className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!canMoveLayerDown}
                      onClick={() => moveSelectedLayer('down')}
                      className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title="Xuống 1 lớp"
                      aria-label="Xuống 1 lớp"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!canMoveLayerUp}
                      onClick={() => moveSelectedLayer('up')}
                      className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title="Lên 1 lớp"
                      aria-label="Lên 1 lớp"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!canMoveLayerUp}
                      onClick={() => moveSelectedLayer('top')}
                      className="rounded-[5px] bg-white/10 p-1 hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      title="Đưa lên lớp trên cùng"
                      aria-label="Đưa lên lớp trên cùng"
                    >
                      <ArrowUpToLine className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {selectedMeta.canFloat && (
                  <>
                    <span className="text-white/25 mx-0.5">|</span>
                    <button
                      type="button"
                      disabled={!hasLevitationRelic}
                      onClick={toggleSelectedFloating}
                      className={`inline-flex items-center gap-1 rounded-[5px] px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        !hasLevitationRelic
                          ? 'bg-white/5 text-white/45 cursor-not-allowed'
                          : selectedMeta.floating
                            ? 'bg-[#7c3aed] text-white hover:bg-[#6d28d9] cursor-pointer shadow-sm'
                            : 'bg-white/10 text-[#fbf6ec] hover:bg-white/20 cursor-pointer'
                      }`}
                      title={
                        hasLevitationRelic
                          ? selectedMeta.floating
                            ? 'Tắt hiệu ứng bay lơ lửng'
                            : 'Bật chuyển động bay lơ lửng'
                          : 'Cần mở khóa báu vật Hỗn Thiên Nghi Trọng Lực ở Hội Mạo Hiểm Giả'
                      }
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{selectedMeta.floating ? 'Đang bay' : 'Bay lơ lửng'}</span>
                    </button>
                  </>
                )}
                <span className="text-white/25 mx-0.5">|</span>
                <button
                  type="button"
                  onClick={() => setTargetLocked(selected, true)}
                  className="inline-flex items-center gap-1 rounded-[5px] bg-white/10 px-2 py-1 text-[11px] font-semibold text-[#fbf6ec] hover:bg-[#b45309]/85 hover:text-white cursor-pointer whitespace-nowrap transition-colors"
                  title="Khóa vị trí — không thể kéo hay chỉnh sửa cho đến khi mở khóa"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Khóa</span>
                </button>
                {selectedMeta.canRemove && (
                  <button
                    type="button"
                    onClick={removeSelected}
                    className="inline-flex items-center gap-1 rounded-[5px] bg-[#b91c1c]/85 px-2 py-1 hover:bg-[#991b1b] cursor-pointer"
                    title="Cất vào kho"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              )}
            </div>
          )}

          {/* Translucent Floating Right-Docked Layers Panel */}
          {showLayersPanel && (
            <aside
              aria-label="Danh sách lớp đồ vật"
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute right-3 ${
                selected && selectedMeta
                  ? isTrayCollapsed
                    ? 'top-[54px] max-h-[calc(100%-122px)]'
                    : 'top-[54px] max-h-[calc(100%-224px)]'
                  : isTrayCollapsed
                    ? 'top-3 max-h-[calc(100%-80px)]'
                    : 'top-3 max-h-[calc(100%-182px)]'
              } w-52 sm:w-60 z-[8900] pointer-events-auto flex flex-col rounded-xl border border-[#c8b393]/45 bg-[#2c221a]/62 hover:bg-[#2c221a]/76 backdrop-blur-[3px] text-[#fbf6ec] shadow-xl transition-colors overflow-hidden`}
            >
              <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 border-b border-white/15">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wide text-[#fbf6ec]">
                  <Layers className="w-3.5 h-3.5 text-[#fcd34d]" />
                  Danh sách lớp
                  <span className="text-[10px] font-semibold text-[#e5d8c3]/80 tabular-nums">
                    ({totalLayers})
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowLayersPanel(false)}
                  className="rounded-md p-0.5 text-[#e5d8c3]/80 hover:bg-white/15 hover:text-white cursor-pointer"
                  title="Đóng danh sách lớp"
                  aria-label="Đóng danh sách lớp"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="px-2 py-1.5 border-b border-white/15">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2 w-3.5 h-3.5 text-[#e5d8c3]/75" />
                  <input
                    type="text"
                    value={layerSearch}
                    onChange={(e) => setLayerSearch(e.target.value)}
                    placeholder="Tìm đồ vật theo tên..."
                    aria-label="Tìm đồ vật trong danh sách lớp"
                    className="w-full rounded-lg border border-white/20 bg-black/30 pl-7 pr-6 py-1 text-[11px] text-[#fbf6ec] placeholder:text-[#e5d8c3]/60 focus:border-[#fcd34d]/70 focus:outline-none"
                  />
                  {layerSearch && (
                    <button
                      type="button"
                      onClick={() => setLayerSearch('')}
                      className="absolute right-1.5 rounded p-0.5 text-[#e5d8c3]/75 hover:text-white cursor-pointer"
                      aria-label="Xóa tìm kiếm"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              <div className="px-2.5 py-1 text-[10px] text-[#e5d8c3]/80 border-b border-white/10">
                Trên cùng ở phía trước · Kéo thả hoặc bấm mũi tên
              </div>
              <div
                ref={layerListRef}
                className="flex-1 overflow-y-auto p-1 flex flex-col gap-0.5 [scrollbar-color:rgba(229,216,195,0.45)_transparent] [scrollbar-width:thin]"
              >
                {(() => {
                  const normalizedQ = normalizeSearchText(layerSearch.trim());
                  const displayRows = [...layerEntries]
                    .map((entry, origIdx) => ({ entry, origIdx }))
                    .reverse()
                    .filter(({ entry }) =>
                      !normalizedQ || normalizeSearchText(entry.label).includes(normalizedQ),
                    );

                  if (displayRows.length === 0) {
                    return (
                      <div className="px-2 py-6 text-center text-[11px] text-[#e5d8c3]/75">
                        Không tìm thấy đồ vật nào khớp "{layerSearch.trim()}".
                      </div>
                    );
                  }

                  return displayRows.map(({ entry, origIdx }) => {
                    const isRowSelected = selectedLayerKey === entry.key;
                    const isDragOver = dragOverLayerKey === entry.key && dragLayerKey !== entry.key;
                    const dragFromIdx = dragLayerKey
                      ? layerEntries.findIndex((e) => e.key === dragLayerKey)
                      : -1;
                    const dropAbove = dragFromIdx >= 0 && dragFromIdx < origIdx;

                    return (
                      <div
                        key={entry.key}
                        ref={(el) => {
                          layerRowRefs.current[entry.key] = el;
                        }}
                        draggable={!entry.locked}
                        onDragStart={(e) => {
                          if (entry.locked) {
                            e.preventDefault();
                            return;
                          }
                          setDragLayerKey(entry.key);
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', entry.key);
                        }}
                        onDragOver={(e) => {
                          if (!dragLayerKey || dragLayerKey === entry.key) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          setDragOverLayerKey(entry.key);
                        }}
                        onDragLeave={() => {
                          setDragOverLayerKey((cur) => (cur === entry.key ? null : cur));
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (dragLayerKey && dragLayerKey !== entry.key) {
                            const from = layerEntries.findIndex((item) => item.key === dragLayerKey);
                            if (from >= 0) applyLayerMove(from, origIdx);
                          }
                          setDragLayerKey(null);
                          setDragOverLayerKey(null);
                        }}
                        onDragEnd={() => {
                          setDragLayerKey(null);
                          setDragOverLayerKey(null);
                        }}
                        onClick={() => {
                          selectOriginRef.current = 'panel';
                          setSelected(entry.target);
                        }}
                        className={`group flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[11px] select-none transition-colors cursor-pointer ${
                          isRowSelected
                            ? entry.locked
                              ? 'bg-[#92400e]/68 ring-1 ring-[#fbbf24]/80'
                              : 'bg-[#5d4677]/82 ring-1 ring-[#d8b4fe]/75'
                            : 'hover:bg-white/12'
                        } ${dragLayerKey === entry.key ? 'opacity-45' : ''} ${
                          isDragOver
                            ? dropAbove
                              ? 'border-t-2 border-[#fbbf24]'
                              : 'border-b-2 border-[#fbbf24]'
                            : ''
                        }`}
                        title={
                          entry.locked
                            ? `${entry.label} (Lớp ${origIdx + 1}/${totalLayers} · Đã khóa)`
                            : `${entry.label} (Lớp ${origIdx + 1}/${totalLayers}) — Nhấn để chọn, kéo để đổi lớp`
                        }
                      >
                        <GripVertical
                          className={`w-3 h-3 shrink-0 ${
                            entry.locked
                              ? 'text-white/15'
                              : 'text-white/40 group-hover:text-white/75 cursor-grab active:cursor-grabbing'
                          }`}
                        />
                        <div className="w-7 h-7 shrink-0 flex items-center justify-center">
                          {entry.thumb.kind === 'img' ? (
                            <img
                              src={entry.thumb.src}
                              alt={entry.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain"
                              draggable={false}
                            />
                          ) : (
                            (() => {
                              const d = getPotionDisplay(entry.thumb.potion);
                              return (
                                <PotionBottleSVG
                                  vial={entry.thumb.potion.vial}
                                  liquidColor={d.liquidColor}
                                  highlightColor={d.liquidHighlight}
                                  quality={entry.thumb.potion.quality}
                                  size={22}
                                />
                              );
                            })()
                          )}
                        </div>
                        <div className="min-w-0 flex-1 leading-tight">
                          <div className="truncate font-medium text-[#fbf6ec]">{entry.label}</div>
                          <div className="text-[9px] text-[#e5d8c3]/75 tabular-nums flex items-center gap-1">
                            <span>Lớp {origIdx + 1}</span>
                            {entry.locked && <span className="text-[#fcd34d] font-semibold">· Khóa</span>}
                          </div>
                        </div>
                        <div
                          className="shrink-0 flex items-center gap-0.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={entry.locked || origIdx >= totalLayers - 1}
                            onClick={() => applyLayerMove(origIdx, origIdx + 1)}
                            className="rounded p-0.5 text-[#fbf6ec]/85 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            title="Đưa lên 1 lớp"
                            aria-label={`Đưa ${entry.label} lên 1 lớp`}
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={entry.locked || origIdx <= 0}
                            onClick={() => applyLayerMove(origIdx, origIdx - 1)}
                            className="rounded p-0.5 text-[#fbf6ec]/85 hover:bg-white/20 disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                            title="Đưa xuống 1 lớp"
                            aria-label={`Đưa ${entry.label} xuống 1 lớp`}
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setTargetLocked(entry.target, !entry.locked, false)}
                            className={`rounded p-0.5 cursor-pointer transition-colors ${
                              entry.locked
                                ? 'text-[#fbbf24] hover:bg-[#b45309]/70 hover:text-white'
                                : 'text-white/45 hover:bg-white/15 hover:text-white'
                            }`}
                            title={entry.locked ? 'Mở khóa vị trí' : 'Khóa vị trí'}
                            aria-label={entry.locked ? `Mở khóa ${entry.label}` : `Khóa ${entry.label}`}
                          >
                            {entry.locked ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              <Unlock className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>
            </aside>
          )}

          {/* Full-Width Translucent Bottom Owned Inventory & Arrangement Controls Tray */}
          <div className="absolute inset-x-0 bottom-2.5 z-[9000] px-2.5 sm:px-3 pointer-events-none">
            <div className="w-full pointer-events-auto rounded-2xl border border-[#c8b393]/45 bg-[#2c221a]/62 hover:bg-[#2c221a]/76 backdrop-blur-[3px] px-3 py-2 text-[#fbf6ec] shadow-xl transition-colors">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {/* 1. Kho đồ hiện có */}
                <span className="text-xs font-bold text-[#fbf6ec] whitespace-nowrap">
                  Kho đồ hiện có ({ownedCatalogDefs.length} loại)
                </span>

                {/* 2. Thanh lọc loại đồ */}
                <div className="inline-flex flex-wrap rounded-[5px] border border-white/15 bg-black/25 p-0.5 text-[11px] font-semibold">
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'furniture', label: 'Nội thất' },
                      { id: 'decor', label: 'Trang trí' },
                      { id: 'tool', label: 'Dụng cụ' },
                      { id: 'gear', label: 'Hành trang' },
                      { id: 'potions', label: `Bình Thuốc (${unplacedPotions.length})` },
                    ] as const
                  ).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setTrayTab(c.id);
                        if (isTrayCollapsed) setIsTrayCollapsed(false);
                      }}
                      className={`rounded-[5px] px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                        trayTab === c.id
                          ? 'bg-[#5d4677] text-white shadow-xs'
                          : 'text-[#e5d8c3] hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {/* 3. Nút mua thêm ở Tiệm Mộc */}
                <button
                  type="button"
                  onClick={() => {
                    onDoneEditing();
                    onGoToCarpenterShop();
                  }}
                  className="inline-flex items-center gap-1 rounded-[5px] border border-[#c4b5fd]/35 bg-[#5d4677]/85 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Hammer className="w-3 h-3" />
                  Mua thêm ở Tiệm Mộc
                </button>

                {/* 4. Nút thu gọn */}
                <button
                  type="button"
                  onClick={() => setIsTrayCollapsed((c) => !c)}
                  className="inline-flex items-center gap-1 rounded-[5px] border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#fbf6ec] hover:bg-white/20 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isTrayCollapsed ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" />
                      Mở kho
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" />
                      Thu gọn
                    </>
                  )}
                </button>

                {/* 5. Undo / Redo */}
                <div className="inline-flex items-stretch rounded-[5px] border border-white/20 bg-white/10 divide-x divide-white/15 overflow-hidden">
                  <button
                    type="button"
                    disabled={undoStack.length === 0}
                    onClick={handleUndo}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#fbf6ec] hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                    title="Quay lại thao tác trước (Ctrl+Z)"
                    aria-label="Quay lại thao tác trước"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Quay lại</span>
                  </button>
                  <button
                    type="button"
                    disabled={redoStack.length === 0}
                    onClick={handleRedo}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#fbf6ec] hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                    title="Làm lại thao tác vừa hoàn tác (Ctrl+Y / Ctrl+Shift+Z)"
                    aria-label="Làm lại thao tác"
                  >
                    <Redo2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Làm lại</span>
                  </button>
                </div>

                {/* 6. Nút đặt lại vị trí NV & Vạc */}
                <button
                  type="button"
                  disabled={Boolean(playerPlacement.locked && cauldronPlacement.locked)}
                  onClick={() => {
                    const willChangePlayer =
                      !playerPlacement.locked &&
                      !sameEntityPlacement(playerPlacement, DEFAULT_PLAYER_PLACEMENT);
                    const willChangeCauldron =
                      !cauldronPlacement.locked &&
                      !sameEntityPlacement(cauldronPlacement, DEFAULT_CAULDRON_PLACEMENT);
                    if (willChangePlayer || willChangeCauldron) {
                      pushUndoSnapshot();
                    }
                    if (!playerPlacement.locked) onChangePlayerPlacement(DEFAULT_PLAYER_PLACEMENT);
                    if (!cauldronPlacement.locked) onChangeCauldronPlacement(DEFAULT_CAULDRON_PLACEMENT);
                    setSelected(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-[5px] border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-[#fbf6ec] hover:bg-white/20 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
                  title={
                    playerPlacement.locked && cauldronPlacement.locked
                      ? 'Nhân vật chính và Vạc Giả Kim đều đang khóa'
                      : 'Đưa Nhân vật chính và Vạc Giả Kim (chưa khóa) về vị trí mặc định'
                  }
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Đặt lại vị trí NV &amp; Vạc
                </button>

                {/* Locked items quick menu (when at least 1 object is locked) */}
                {lockedEntries.length > 0 && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowLockedMenu((open) => !open)}
                      className={`inline-flex items-center gap-1 rounded-[5px] border px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                        showLockedMenu
                          ? 'border-[#fbbf24] bg-[#b45309] text-white'
                          : 'border-[#fbbf24]/55 bg-[#b45309]/40 text-[#fde68a] hover:bg-[#b45309]/70 hover:text-white'
                      }`}
                      title="Xem và mở khóa các vật thể đã cố định vị trí"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Đã khóa ({lockedEntries.length})
                    </button>
                    {showLockedMenu && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute right-0 bottom-full mb-2 w-64 rounded-xl border border-[#c8b393]/55 bg-[#2c221a]/92 backdrop-blur-md p-2 shadow-2xl text-left text-[#fbf6ec] z-[9100]"
                      >
                        <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-white/15">
                          <span className="text-[11px] font-bold text-[#fde68a]">
                            Vật thể đang khóa ({lockedEntries.length})
                          </span>
                          {lockedEntries.length > 1 && (
                            <button
                              type="button"
                              onClick={unlockAllTargets}
                              className="inline-flex items-center gap-1 rounded-[5px] bg-[#d97706] px-2 py-0.5 text-[10px] font-semibold text-white hover:bg-[#b45309] cursor-pointer"
                            >
                              <Unlock className="w-3 h-3" />
                              Mở khóa hết
                            </button>
                          )}
                        </div>
                        <div className="max-h-52 overflow-y-auto flex flex-col gap-1 pr-0.5 [scrollbar-color:rgba(229,216,195,0.45)_transparent] [scrollbar-width:thin]">
                          {lockedEntries.map((entry) => (
                            <div
                              key={entry.key}
                              className="flex items-center justify-between gap-2 rounded-[5px] bg-white/10 px-2 py-1"
                            >
                              <span className="text-[11px] font-medium text-[#fbf6ec] truncate">
                                {entry.label}
                              </span>
                              <button
                                type="button"
                                onClick={() => setTargetLocked(entry.target, false, true)}
                                className="shrink-0 inline-flex items-center gap-1 rounded-[5px] border border-[#fbbf24]/55 bg-[#b45309]/55 px-2 py-0.5 text-[10px] font-semibold text-[#fef3c7] hover:bg-[#d97706] cursor-pointer"
                              >
                                <Unlock className="w-3 h-3" />
                                Mở khóa
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 7. Nút lớp */}
                <button
                  type="button"
                  onClick={() => setShowLayersPanel((open) => !open)}
                  className={`inline-flex items-center gap-1 rounded-[5px] border px-2.5 py-1 text-[11px] font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    showLayersPanel
                      ? 'border-[#d8b4fe]/70 bg-[#5d4677] text-white'
                      : 'border-white/20 bg-white/10 text-[#fbf6ec] hover:bg-white/20'
                  }`}
                  title="Mở / đóng danh sách lớp hiển thị các đồ vật trong phòng"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Lớp ({totalLayers})
                </button>

                {/* 8. Nút xong */}
                <button
                  type="button"
                  onClick={onDoneEditing}
                  className="ml-auto inline-flex items-center gap-1 rounded-[5px] bg-[#5d4677] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#4a3761] shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5" />
                  Xong
                </button>
              </div>

              {!isTrayCollapsed && (
                <div
                  ref={trayScrollRef}
                  className="mt-2 flex items-center gap-2 overflow-x-scroll pb-1.5 min-h-[86px] [scrollbar-color:rgba(229,216,195,0.45)_transparent] [scrollbar-width:thin]"
                >
                  {trayTab === 'potions' ? (
                    unplacedPotions.length === 0 ? (
                      <div className="w-full py-3 text-center text-xs text-[#e5d8c3] flex items-center justify-center gap-2">
                        <FlaskConical className="w-4 h-4 text-[#d8b4fe]" />
                        {potions.length === 0
                          ? 'Chưa có bình thuốc nào trong túi. Hãy pha chế tại Vạc Giả Kim rồi mang lên kệ trưng bày!'
                          : 'Tất cả bình thuốc trong túi đều đã được bày ra tiệm rồi!'}
                      </div>
                    ) : (
                      unplacedPotions.map((p) => {
                        const d = getPotionDisplay(p);
                        const qm = POTION_QUALITY_META[normalizePotionQuality(p.quality)];
                        return (
                          <button
                            key={p.uid}
                            type="button"
                            onPointerDown={(e) => {
                              e.preventDefault();
                              setDragNew({
                                kind: 'potion',
                                item: p,
                                clientX: e.clientX,
                                clientY: e.clientY,
                              });
                            }}
                            onClick={() => handleQuickAddPotion(p)}
                            className="shrink-0 w-24 rounded-xl border border-white/20 bg-white/12 p-1.5 flex flex-col items-center hover:border-[#d8b4fe]/75 hover:bg-white/22 transition-colors cursor-grab active:cursor-grabbing"
                            title={`Kéo hoặc nhấn để đặt ${d.name} (${qm.label}) lên kệ`}
                          >
                            <PotionBottleSVG
                              vial={p.vial}
                              liquidColor={d.liquidColor}
                              highlightColor={d.liquidHighlight}
                              quality={p.quality}
                              size={38}
                            />
                            <span className="mt-1 text-[10px] font-semibold text-[#fbf6ec] line-clamp-1 w-full text-center">
                              {d.name}
                            </span>
                            <span className="text-[9px] font-bold text-[#fcd34d] tabular-nums">
                              {p.sellPrice} Vàng
                            </span>
                          </button>
                        );
                      })
                    )
                  ) : (
                    sortedCatalogForTray.map((def) => {
                      const totalOwned = ownedDecor[def.id] || 0;
                      const avail = getAvailableDecorCount(def.id);
                      const isUnowned = totalOwned <= 0;
                      const vendorNpcId = getDecorVendorNpcId(def);
                      const vendorLabel =
                        vendorNpcId === 'lao_thao'
                          ? 'Thương nhân Thảo Nguyên'
                          : vendorNpcId === 'lyra'
                            ? 'Pháp sư Lyra'
                            : vendorNpcId
                              ? `Tiệm Mộc ${NPCS[vendorNpcId].name}`
                              : null;
                      return (
                        <button
                          key={def.id}
                          type="button"
                          onPointerDown={(e) => {
                            if (avail <= 0) return;
                            e.preventDefault();
                            setDragNew({
                              kind: 'decor',
                              def,
                              clientX: e.clientX,
                              clientY: e.clientY,
                            });
                          }}
                          onClick={() => {
                            if (avail > 0) {
                              handleQuickAddDecor(def);
                            } else if (isUnowned && vendorNpcId) {
                              onDoneEditing();
                              if (onGoToVendorShop) onGoToVendorShop(vendorNpcId);
                              else onGoToCarpenterShop();
                            }
                          }}
                          className={`relative shrink-0 w-24 rounded-xl border p-1.5 flex flex-col items-center transition-colors ${
                            avail > 0
                              ? 'border-[#d8b4fe]/45 bg-white/14 hover:border-[#d8b4fe] hover:bg-white/24 cursor-grab active:cursor-grabbing'
                              : totalOwned > 0
                                ? 'border-dashed border-white/25 bg-black/22 opacity-72 cursor-default'
                                : vendorNpcId
                                  ? 'border-dashed border-white/20 bg-black/20 opacity-58 hover:opacity-90 hover:border-[#fcd34d]/60 cursor-pointer'
                                  : 'border-dashed border-white/15 bg-black/20 opacity-45 cursor-default'
                          }`}
                          title={
                            avail > 0
                              ? `Kéo hoặc nhấn để đặt ${def.name} (Còn ${avail}/${totalOwned})`
                              : totalOwned > 0
                                ? `${def.name} đã đặt hết (${totalOwned}/${totalOwned}) — ${
                                    def.starterOwned
                                      ? 'Đồ cá nhân có sẵn'
                                      : def.collectibleOnly
                                        ? 'Nhặt thêm ngoài rừng'
                                        : vendorLabel
                                          ? `Mua thêm tại ${vendorLabel}`
                                          : 'Vật phẩm độc nhất'
                                  }`
                                : def.collectibleOnly
                                  ? `${def.name} (Chưa có) — Nhặt miễn phí khi đi thu thập thảo mộc ngoài 9 vùng`
                                  : vendorLabel
                                    ? `${def.name} (Chưa có · ${def.price} Vàng) — Nhấn để sang ${vendorLabel} mua`
                                    : `${def.name} (Có sẵn)`
                          }
                        >
                          <span
                            className={`absolute top-1 right-1 rounded px-1 py-0.2 text-[9px] font-bold tabular-nums ${
                              avail > 0
                                ? 'bg-[#166534]/90 text-[#dcfce7]'
                                : totalOwned > 0
                                  ? 'bg-black/45 text-[#e5d8c3]'
                                  : def.collectibleOnly
                                    ? 'bg-[#14532d]/80 text-[#bbf7d0]'
                                    : def.starterOwned
                                      ? 'bg-[#5d4677]/85 text-[#ede9fe]'
                                      : 'bg-[#92400e]/85 text-[#fef3c7]'
                            }`}
                          >
                            {totalOwned > 0
                              ? `${avail}/${totalOwned}`
                              : def.collectibleOnly
                                ? 'Nhặt rừng'
                                : def.starterOwned
                                  ? 'Có sẵn'
                                  : `${def.price}g`}
                          </span>
                          <img
                            src={def.img}
                            alt={def.name}
                            referrerPolicy="no-referrer"
                            className={`w-10 h-10 object-contain drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] ${
                              isUnowned ? 'grayscale-[45%]' : ''
                            }`}
                            draggable={false}
                          />
                          <span className="mt-1 text-[10px] font-semibold text-[#fbf6ec] line-clamp-1 w-full text-center">
                            {def.name}
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
          </>
        );
        return hudHostEl ? createPortal(editHudOverlay, hudHostEl) : editHudOverlay;
      })()}
    </div>
  );
};
