import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Coins,
  FlipHorizontal2,
  FlaskConical,
  Hammer,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_CAULDRON_PLACEMENT,
  DEFAULT_PLAYER_PLACEMENT,
  POTION_QUALITY_META,
  PlacedShopItem,
  PlacedShopPotion,
  PlayerGender,
  PotionItem,
  SHOP_DECOR_CATALOG,
  ShopDecorDef,
  ShopEntityPlacement,
  getPotionDisplay,
  normalizePotionQuality,
} from '../types/game';
import { PotionBottleSVG } from './PotionSVG';
import { FLOOR_LINE, PlayerFloorActivity, floorDepthZ } from './PlayerFloorActivity';
import { CAULDRON_FOOTPRINT, DECOR_FOOTPRINT } from '../game/floorFootprints';
import { CAULDRON_BASE_SIZE_PX, DECOR_SIZE_MULT, POTION_BASE_SIZE_PX } from '../game/potionSlots';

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
  isPanoramic: boolean;
  hideFloorPlayer?: boolean;
  onChangeItems: (next: PlacedShopItem[]) => void;
  onChangePlacedPotions: (next: PlacedShopPotion[]) => void;
  onChangePlayerPlacement: (next: ShopEntityPlacement) => void;
  onChangeCauldronPlacement: (next: ShopEntityPlacement) => void;
  onOpenBrew: () => void;
  onQuickSellPotion: (potionUid: string) => void;
  onGoToCarpenterShop: () => void;
  onDoneEditing: () => void;
}

const DECOR_MAP: Record<string, ShopDecorDef> = Object.fromEntries(
  SHOP_DECOR_CATALOG.map((d) => [d.id, d]),
);

const PLAYER_BASE_HEIGHT_PX = 522; // 2.25x the original 232px
// Furniture is drawn 2x its catalog size so it matches the larger characters.

const MIN_SCALE = 0.4;
const MAX_SCALE = 3.5;

type SelectionTarget =
  | { kind: 'decor'; uid: string }
  | { kind: 'potion'; potionUid: string }
  | { kind: 'player' }
  | { kind: 'cauldron' };

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export const ShopRoomDecorator: React.FC<ShopRoomDecoratorProps> = ({
  items,
  ownedDecor,
  potions,
  placedPotions,
  playerGender,
  playerPlacement,
  cauldronPlacement,
  isEditing,
  isPanoramic,
  hideFloorPlayer = false,
  onChangeItems,
  onChangePlacedPotions,
  onChangePlayerPlacement,
  onChangeCauldronPlacement,
  onOpenBrew,
  onQuickSellPotion,
  onGoToCarpenterShop,
  onDoneEditing,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  // Stage height, for drawing what stands lower on the floor in front of what stands behind it.
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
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
  const [inspectedPotionUid, setInspectedPotionUid] = useState<string | null>(null);
  const [trayTab, setTrayTab] = useState<
    'all' | 'furniture' | 'decor' | 'tool' | 'gear' | 'potions'
  >('all');
  const [isTrayCollapsed, setIsTrayCollapsed] = useState<boolean>(false);

  // Dragging an already-placed target (1:1 identical size, zero scaling distortion)
  const [dragTarget, setDragTarget] = useState<{
    target: SelectionTarget;
    offsetX: number;
    offsetY: number;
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

  const maxYPercent = isTrayCollapsed ? 92 : 84;

  const playerPortrait =
    playerGender === 'male'
      ? '/assets/sprites/player_witch_male.webp'
      : '/assets/sprites/player_witch.webp';

  useEffect(() => {
    if (!isEditing) {
      setSelected(null);
      setDragTarget(null);
      setDragNew(null);
    } else {
      setInspectedPotionUid(null);
    }
  }, [isEditing]);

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
    if (!dragTarget && !dragNew) return;

    const handlePointerMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();

      if (dragTarget) {
        const xPct = clamp(
          ((e.clientX - dragTarget.offsetX - rect.left) / rect.width) * 100,
          3,
          97,
        );
        const yPct = clamp(
          ((e.clientY - dragTarget.offsetY - rect.top) / rect.height) * 100,
          6,
          maxYPercent,
        );
        const roundedX = Math.round(xPct * 10) / 10;
        const roundedY = Math.round(yPct * 10) / 10;

        const t = dragTarget.target;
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
        if (yPct >= 5 && yPct <= maxYPercent + 4 && xPct >= 3 && xPct <= 97) {
          const rx = clamp(Math.round(xPct * 10) / 10, 4, 96);
          const ry = clamp(Math.round(yPct * 10) / 10, 6, maxYPercent);
          if (dragNew.kind === 'decor') {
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
              onChangePlacedPotions([
                ...placedPotionsRef.current,
                { potionUid: dragNew.item.uid, xPercent: rx, yPercent: ry, scale: 1 },
              ]);
              setSelected({ kind: 'potion', potionUid: dragNew.item.uid });
            }
          }
        }
      }
      setDragTarget(null);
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
    dragNew,
    maxYPercent,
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
    if (!isEditing) return;
    e.stopPropagation();
    setSelected(target);
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const centerX = rect.left + (xPercent / 100) * rect.width;
    const centerY = rect.top + (yPercent / 100) * rect.height;
    setDragTarget({
      target,
      offsetX: e.clientX - centerX,
      offsetY: e.clientY - centerY,
    });
  };

  const handleQuickAddDecor = (def: ShopDecorDef) => {
    if (getAvailableDecorCount(def.id) <= 0) return;
    const uid = `d_${def.id}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const count = items.length;
    const x = 22 + ((count * 13) % 56);
    const y = 28 + ((count * 9) % 38);
    onChangeItems([...items, { uid, decorId: def.id, xPercent: x, yPercent: y, scale: 1 }]);
    setSelected({ kind: 'decor', uid });
  };

  const handleQuickAddPotion = (item: PotionItem) => {
    if (placedPotionUidSet.has(item.uid)) return;
    const idx = placedPotions.length;
    const x = 44 + ((idx * 7) % 24);
    const y = 52 + ((idx * 5) % 14);
    onChangePlacedPotions([
      ...placedPotions,
      { potionUid: item.uid, xPercent: x, yPercent: y, scale: 1 },
    ]);
    setSelected({ kind: 'potion', potionUid: item.uid });
  };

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
        canFlip: true,
        canReorder: true,
        canRemove: true,
      };
    }
    if (selected.kind === 'potion') {
      const pp = placedPotions.find((p) => p.potionUid === selected.potionUid);
      const potion = pp ? potions.find((p) => p.uid === pp.potionUid) : null;
      if (!pp || !potion) return null;
      return {
        label: `Thuốc: ${getPotionDisplay(potion).name}`,
        scale: pp.scale,
        canFlip: false,
        canReorder: true,
        canRemove: true,
      };
    }
    if (selected.kind === 'player') {
      return {
        label: playerGender === 'male' ? 'Nam Phù Thủy (Chủ Tiệm)' : 'Nữ Phù Thủy (Chủ Tiệm)',
        scale: playerPlacement.scale,
        canFlip: true,
        canReorder: false,
        canRemove: false,
      };
    }
    return {
      label: 'Vạc Giả Kim',
      scale: cauldronPlacement.scale,
      canFlip: true,
      canReorder: false,
      canRemove: false,
    };
  })();

  const setSelectedScale = (nextScale: number) => {
    if (!selected) return;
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

  const flipSelected = () => {
    if (!selected) return;
    if (selected.kind === 'decor') {
      onChangeItems(
        items.map((it) => (it.uid === selected.uid ? { ...it, flipped: !it.flipped } : it)),
      );
    } else if (selected.kind === 'player') {
      onChangePlayerPlacement({ ...playerPlacement, flipped: !playerPlacement.flipped });
    } else if (selected.kind === 'cauldron') {
      onChangeCauldronPlacement({ ...cauldronPlacement, flipped: !cauldronPlacement.flipped });
    }
  };

  const bringSelectedToFront = () => {
    if (!selected) return;
    if (selected.kind === 'decor') {
      const target = items.find((i) => i.uid === selected.uid);
      if (target) onChangeItems([...items.filter((i) => i.uid !== selected.uid), target]);
    } else if (selected.kind === 'potion') {
      const target = placedPotions.find((p) => p.potionUid === selected.potionUid);
      if (target) {
        onChangePlacedPotions([
          ...placedPotions.filter((p) => p.potionUid !== selected.potionUid),
          target,
        ]);
      }
    }
  };

  const removeSelected = () => {
    if (!selected) return;
    if (selected.kind === 'decor') {
      onChangeItems(items.filter((i) => i.uid !== selected.uid));
      setSelected(null);
    } else if (selected.kind === 'potion') {
      onChangePlacedPotions(placedPotions.filter((p) => p.potionUid !== selected.potionUid));
      setSelected(null);
    }
  };

  const ownedCatalogDefs = SHOP_DECOR_CATALOG.filter((d) => (ownedDecor[d.id] || 0) > 0);
  const filteredOwnedCatalog = ownedCatalogDefs.filter(
    (d) => trayTab === 'all' || d.category === trayTab,
  );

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
      const f = flipFootprint(DECOR_FOOTPRINT[item.decorId], item.flipped) ?? [0.08, 0.08, 0.92, 0.92];
      return [{ key: item.uid, x: item.xPercent, y: item.yPercent, size, f }];
    }),
    {
      key: '__cauldron',
      x: cauldronPlacement.xPercent,
      y: cauldronPlacement.yPercent,
      size: cauldronSizePx,
      f: flipFootprint(CAULDRON_FOOTPRINT, cauldronPlacement.flipped)!,
    },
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

  return (
    <div
      ref={stageRef}
      data-shop-stage
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) {
          if (isEditing) setSelected(null);
          else setInspectedPotionUid(null);
        }
      }}
      className={`absolute inset-0 ${
        isEditing ? 'z-20 pointer-events-auto' : 'z-[8] pointer-events-none'
      }`}
    >
      {/* 1. Placed Room Decor & Furniture Items — 1:1 exact dimensions in Edit & Play modes */}
      {items.map((item) => {
        const def = DECOR_MAP[item.decorId];
        if (!def) return null;
        const isSelected =
          isEditing && selected?.kind === 'decor' && selected.uid === item.uid;
        const isDragging =
          isEditing && dragTarget?.target.kind === 'decor' && dragTarget.target.uid === item.uid;
        const sizePx = Math.round(def.defaultSizePx * DECOR_SIZE_MULT * item.scale);

        return (
          <div
            key={item.uid}
            onPointerDown={(e) =>
              startDrag(e, { kind: 'decor', uid: item.uid }, item.xPercent, item.yPercent)
            }
            style={{
              left: `${item.xPercent}%`,
              top: `${item.yPercent}%`,
              width: `${sizePx}px`,
              height: `${sizePx}px`,
              zIndex: isDragging ? DRAG_Z : decorZ(item.uid),
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none ${
              isEditing
                ? 'cursor-grab active:cursor-grabbing pointer-events-auto rounded-lg'
                : 'pointer-events-none'
            } ${
              isSelected
                ? 'ring-2 ring-inset ring-[#5d4677] bg-[#fbf6ec]/20'
                : isEditing
                  ? 'hover:ring-1 hover:ring-inset hover:ring-[#b45309]/70'
                  : ''
            } ${isDragging ? 'opacity-92' : ''}`}
            title={isEditing ? `Kéo để di chuyển ${def.name}` : def.name}
          >
            <img
              src={def.img}
              alt={def.name}
              referrerPolicy="no-referrer"
              style={{
                transform: item.flipped ? 'scaleX(-1)' : undefined,
              }}
              className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.28)]"
              draggable={false}
            />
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
        const isSelected =
          isEditing && selected?.kind === 'potion' && selected.potionUid === pp.potionUid;
        const isDragging =
          isEditing &&
          dragTarget?.target.kind === 'potion' &&
          dragTarget.target.potionUid === pp.potionUid;
        const isInspected = !isEditing && inspectedPotionUid === pp.potionUid;

        return (
          <div
            key={pp.potionUid}
            onPointerDown={(e) => {
              if (isEditing) {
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
                  : potionZ(pp.xPercent, pp.yPercent, sizePx),
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none pointer-events-auto flex items-center justify-center ${
              isEditing
                ? 'cursor-grab active:cursor-grabbing rounded-lg'
                : 'cursor-pointer hover:-translate-y-[54%] transition-transform duration-200'
            } ${
              isSelected
                ? 'ring-2 ring-inset ring-[#5d4677] bg-[#fbf6ec]/25'
                : isEditing
                  ? 'hover:ring-1 hover:ring-inset hover:ring-[#b45309]/70'
                  : ''
            } ${isDragging ? 'opacity-92' : ''}`}
            title={
              isEditing
                ? `Kéo bình thuốc ${disp.name}`
                : `${disp.name} (${qMeta.label}) · ${potion.sellPrice} Vàng — Nhấn để bán hoặc cất`
            }
          >
            <PotionBottleSVG
              vial={potion.vial}
              liquidColor={disp.liquidColor}
              highlightColor={disp.liquidHighlight}
              quality={potion.quality}
              size={sizePx}
            />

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

      {/* 3. Alchemy Cauldron — Fixed at saved position in Shop (draggable/scalable in Edit mode) */}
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
          zIndex:
            isEditing && dragTarget?.target.kind === 'cauldron'
              ? DRAG_Z
              : pieceZ('__cauldron'),
        }}
        className={`absolute -translate-x-1/2 -translate-y-1/2 select-none pointer-events-auto group flex items-center justify-center ${
          isEditing
            ? 'cursor-grab active:cursor-grabbing rounded-xl'
            : 'cursor-pointer'
        } ${
          isEditing && selected?.kind === 'cauldron'
            ? 'ring-2 ring-inset ring-[#c2410c] bg-[#fff7ed]/25'
            : isEditing
              ? 'hover:ring-1 hover:ring-inset hover:ring-[#c2410c]/75'
              : ''
        } ${
          isEditing && dragTarget?.target.kind === 'cauldron' ? 'opacity-92' : ''
        }`}
        title={isEditing ? 'Kéo để di chuyển Vạc Giả Kim' : 'Nhấn để mở Vạc Giả Kim (B)'}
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
      </div>

      {/* 4a. Player going about the day on the shop floor (hidden while talking to a customer) */}
      {!hideFloorPlayer && !isEditing && (
        <PlayerFloorActivity
          playerGender={playerGender}
          obstacles={[
            ...items.flatMap((item) => {
              const def = DECOR_MAP[item.decorId];
              return def
                ? [
                    {
                      xPercent: item.xPercent,
                      yPercent: item.yPercent,
                      sizePx: def.defaultSizePx * DECOR_SIZE_MULT * item.scale,
                      footprint: flipFootprint(DECOR_FOOTPRINT[item.decorId], item.flipped),
                    },
                  ]
                : [];
            }),
            {
              xPercent: cauldronPlacement.xPercent,
              yPercent: cauldronPlacement.yPercent,
              sizePx: cauldronSizePx,
              footprint: flipFootprint(CAULDRON_FOOTPRINT, cauldronPlacement.flipped),
            },
          ]}
        />
      )}

      {/* 4b. Player Witch — draggable at the saved position while arranging the shop */}
      {isEditing && (
        <div
          onPointerDown={(e) =>
            startDrag(e, { kind: 'player' }, playerPlacement.xPercent, playerPlacement.yPercent)
          }
          style={{
            left: `${playerPlacement.xPercent}%`,
            top: `${playerPlacement.yPercent}%`,
            height: `${playerHeightPx}px`,
            zIndex:
              isEditing && dragTarget?.target.kind === 'player'
                ? DRAG_Z
                : stageH > 0
                  ? floorDepthZ(playerPlacement.yPercent + (playerHeightPx / 2 / stageH) * 100)
                  : 15,
          }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 select-none inline-flex items-end justify-center ${
            isEditing
              ? 'cursor-grab active:cursor-grabbing pointer-events-auto rounded-xl'
              : 'pointer-events-none'
          } ${
            isEditing && selected?.kind === 'player'
              ? 'ring-2 ring-inset ring-[#5d4677] bg-[#fbf6ec]/20'
              : isEditing
                ? 'hover:ring-1 hover:ring-inset hover:ring-[#5d4677]/75'
                : ''
          } ${
            isEditing && dragTarget?.target.kind === 'player' ? 'opacity-92' : ''
          }`}
          title={isEditing ? 'Kéo để đặt vị trí Nhân Vật Chính trong tiệm' : undefined}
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
            className={`relative h-full w-auto object-contain ${!isEditing ? 'animate-soft-breath' : ''}`}
            draggable={false}
          />
        </div>
      )}

      {/* 5. Ghost Preview when dragging new item/potion from tray — exact 1:1 size! */}
      {isEditing && dragNew && (
        <div
          style={{
            left: dragNew.clientX,
            top: dragNew.clientY,
            width: dragNew.kind === 'decor' ? dragNew.def.defaultSizePx * DECOR_SIZE_MULT : POTION_BASE_SIZE_PX,
            height: dragNew.kind === 'decor' ? dragNew.def.defaultSizePx * DECOR_SIZE_MULT : POTION_BASE_SIZE_PX,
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
                  size={POTION_BASE_SIZE_PX}
                />
              );
            })()
          )}
        </div>
      )}

      {/* 6. Room Arrangement Top Controls & Selected Target Toolbar */}
      {isEditing && (
        <>
          <div className="absolute top-3 inset-x-0 flex flex-col items-center gap-1.5 px-4 pointer-events-none z-[9000]">
            <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/96 px-3 py-1.5 shadow-lg text-xs">
              <span className="font-semibold text-[#2c221a]">
                Kéo thả nội thất, bình thuốc, Vạc &amp; Nhân vật chính
              </span>
              <span className="text-[#c8b393] hidden sm:inline">|</span>
              <button
                type="button"
                onClick={() => {
                  onChangePlayerPlacement(DEFAULT_PLAYER_PLACEMENT);
                  onChangeCauldronPlacement(DEFAULT_CAULDRON_PLACEMENT);
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1 font-semibold text-[#47382b] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
                title="Đưa Nhân vật chính và Vạc Giả Kim về vị trí mặc định"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Đặt lại vị trí NV &amp; Vạc
              </button>
              <button
                type="button"
                onClick={onDoneEditing}
                className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-3 py-1 font-semibold text-white hover:bg-[#4a3761] cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                Xong
              </button>
            </div>

            {selectedMeta && (
              <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/94 px-3 py-1.5 text-[#fbf6ec] shadow-lg text-xs">
                <span className="font-semibold mr-1 max-w-[180px] truncate">
                  {selectedMeta.label}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedScale(selectedMeta.scale - 0.15)}
                  className="rounded-md bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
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
                  onChange={(e) => setSelectedScale(parseFloat(e.target.value))}
                  className="w-24 sm:w-32 accent-[#f59e0b] cursor-pointer"
                  aria-label="Phóng to thu nhỏ"
                />
                <span className="tabular-nums text-[11px] w-10 text-center font-semibold">
                  {Math.round(selectedMeta.scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedScale(selectedMeta.scale + 0.15)}
                  className="rounded-md bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Phóng to (lên tới 350%)"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                {selectedMeta.canFlip && (
                  <button
                    type="button"
                    onClick={flipSelected}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
                    title="Lật ngang"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                  </button>
                )}
                {selectedMeta.canReorder && (
                  <button
                    type="button"
                    onClick={bringSelectedToFront}
                    className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
                    title="Đưa lên phía trước"
                  >
                    <Layers className="w-3.5 h-3.5" />
                  </button>
                )}
                {selectedMeta.canRemove && (
                  <button
                    type="button"
                    onClick={removeSelected}
                    className="inline-flex items-center gap-1 rounded-md bg-[#b91c1c]/85 px-2 py-1 hover:bg-[#991b1b] cursor-pointer"
                    title="Cất vào kho"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Collapsible Bottom Owned Inventory & Potions Tray */}
          <div className="absolute inset-x-0 bottom-3 z-[9000] px-3 sm:px-6 pointer-events-none">
            <div className="mx-auto max-w-4xl pointer-events-auto rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/97 px-3 py-2 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#2c221a]">
                    Kho đồ đã mua ({ownedCatalogDefs.length} loại)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onDoneEditing();
                      onGoToCarpenterShop();
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#5d4677] px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Hammer className="w-3 h-3" />
                    Mua thêm ở Tiệm Mộc
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTrayCollapsed((c) => !c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2 py-0.5 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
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
                </div>

                {!isTrayCollapsed && (
                  <div className="inline-flex flex-wrap rounded-lg border border-[#dfd1ba] bg-[#f3ead8] p-0.5 text-[11px] font-semibold">
                    {(
                      [
                        { id: 'all', label: 'Đồ đã mua' },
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
                        onClick={() => setTrayTab(c.id)}
                        className={`rounded-md px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                          trayTab === c.id
                            ? 'bg-[#5d4677] text-white'
                            : 'text-[#5c4938] hover:bg-[#e5d8c3]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!isTrayCollapsed && (
                <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1 min-h-[78px]">
                  {trayTab === 'potions' ? (
                    unplacedPotions.length === 0 ? (
                      <div className="w-full py-3 text-center text-xs text-[#6d5a47] flex items-center justify-center gap-2">
                        <FlaskConical className="w-4 h-4 text-[#5d4677]" />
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
                            className="shrink-0 w-24 rounded-xl border border-[#dfd1ba] bg-white p-1.5 flex flex-col items-center hover:border-[#5d4677] hover:bg-[#f2f9f4] transition-colors cursor-grab active:cursor-grabbing"
                            title={`Kéo hoặc nhấn để đặt ${d.name} (${qm.label}) lên kệ`}
                          >
                            <PotionBottleSVG
                              vial={p.vial}
                              liquidColor={d.liquidColor}
                              highlightColor={d.liquidHighlight}
                              quality={p.quality}
                              size={38}
                            />
                            <span className="mt-1 text-[10px] font-semibold text-[#2c221a] line-clamp-1 w-full text-center">
                              {d.name}
                            </span>
                            <span className="text-[9px] font-bold text-[#b45309] tabular-nums">
                              {p.sellPrice} Vàng
                            </span>
                          </button>
                        );
                      })
                    )
                  ) : filteredOwnedCatalog.length === 0 ? (
                    <div className="w-full py-3 text-center text-xs text-[#6d5a47]">
                      Bạn chưa mua món nào trong mục này — hãy ghé <strong>Tiệm Mộc của Bác Bá Tùng</strong> để sắm thêm nội thất!
                    </div>
                  ) : (
                    filteredOwnedCatalog.map((def) => {
                      const totalOwned = ownedDecor[def.id] || 0;
                      const avail = getAvailableDecorCount(def.id);
                      return (
                        <button
                          key={def.id}
                          type="button"
                          disabled={avail <= 0}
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
                          onClick={() => handleQuickAddDecor(def)}
                          className={`relative shrink-0 w-22 rounded-xl border p-1.5 flex flex-col items-center transition-colors ${
                            avail > 0
                              ? 'border-[#dfd1ba] bg-white hover:border-[#5d4677] hover:bg-[#f2f9f4] cursor-grab active:cursor-grabbing'
                              : 'border-dashed border-[#d8cbb8] bg-[#f3ead8]/65 opacity-55 cursor-not-allowed'
                          }`}
                          title={
                            avail > 0
                              ? `Kéo hoặc nhấn để đặt ${def.name} (Còn ${avail}/${totalOwned})`
                              : `${def.name} đã đặt hết (${totalOwned}/${totalOwned}) — Mua thêm tại Tiệm Mộc`
                          }
                        >
                          <span
                            className={`absolute top-1 right-1 rounded px-1 py-0.2 text-[9px] font-bold tabular-nums ${
                              avail > 0
                                ? 'bg-[#dcfce7] text-[#166534]'
                                : 'bg-[#e5d8c3] text-[#6d5a47]'
                            }`}
                          >
                            {avail}/{totalOwned}
                          </span>
                          <img
                            src={def.img}
                            alt={def.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 object-contain"
                            draggable={false}
                          />
                          <span className="mt-1 text-[10px] font-semibold text-[#47382b] line-clamp-1 w-full text-center">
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
      )}
    </div>
  );
};
