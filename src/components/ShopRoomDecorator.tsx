import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  FlipHorizontal2,
  Layers,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_SHOP_DECOR,
  PlacedShopItem,
  SHOP_DECOR_CATALOG,
  ShopDecorDef,
} from '../types/game';

interface ShopRoomDecoratorProps {
  items: PlacedShopItem[];
  isEditing: boolean;
  onChangeItems: (next: PlacedShopItem[]) => void;
  onDoneEditing: () => void;
}

const DECOR_MAP: Record<string, ShopDecorDef> = Object.fromEntries(
  SHOP_DECOR_CATALOG.map((d) => [d.id, d]),
);

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export const ShopRoomDecorator: React.FC<ShopRoomDecoratorProps> = ({
  items,
  isEditing,
  onChangeItems,
  onDoneEditing,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState<
    'all' | 'furniture' | 'decor' | 'tool' | 'gear'
  >('all');
  const [isTrayCollapsed, setIsTrayCollapsed] = useState<boolean>(false);

  // Drag state for existing placed item
  const [dragExisting, setDragExisting] = useState<{
    uid: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  // Drag state for spawning new item from bottom catalog tray
  const [dragNew, setDragNew] = useState<{
    def: ShopDecorDef;
    clientX: number;
    clientY: number;
  } | null>(null);

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const maxYPercent = isTrayCollapsed ? 88 : 76;

  useEffect(() => {
    if (!isEditing) {
      setSelectedUid(null);
      setDragExisting(null);
      setDragNew(null);
    }
  }, [isEditing]);

  useEffect(() => {
    if (!dragExisting && !dragNew) return;

    const handlePointerMove = (e: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();

      if (dragExisting) {
        const xPct = clamp(
          ((e.clientX - dragExisting.offsetX - rect.left) / rect.width) * 100,
          5,
          95,
        );
        const yPct = clamp(
          ((e.clientY - dragExisting.offsetY - rect.top) / rect.height) * 100,
          10,
          maxYPercent,
        );
        onChangeItems(
          itemsRef.current.map((it) =>
            it.uid === dragExisting.uid
              ? {
                  ...it,
                  xPercent: Math.round(xPct * 10) / 10,
                  yPercent: Math.round(yPct * 10) / 10,
                }
              : it,
          ),
        );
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
        if (yPct >= 8 && yPct <= maxYPercent + 4 && xPct >= 3 && xPct <= 97) {
          const newUid = `d_${dragNew.def.id}_${Date.now().toString(36)}_${Math.random()
            .toString(36)
            .slice(2, 5)}`;
          const newItem: PlacedShopItem = {
            uid: newUid,
            decorId: dragNew.def.id,
            xPercent: clamp(Math.round(xPct * 10) / 10, 5, 95),
            yPercent: clamp(Math.round(yPct * 10) / 10, 10, maxYPercent),
            scale: 1,
          };
          onChangeItems([...itemsRef.current, newItem]);
          setSelectedUid(newUid);
        }
      }
      setDragExisting(null);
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
  }, [dragExisting, dragNew, maxYPercent, onChangeItems]);

  const handleQuickAdd = (def: ShopDecorDef) => {
    const uid = `d_${def.id}_${Date.now().toString(36)}_${Math.random()
      .toString(36)
      .slice(2, 5)}`;
    const count = items.length;
    const x = 20 + ((count * 13) % 60);
    const y = 26 + ((count * 9) % 40);
    const nextItem: PlacedShopItem = {
      uid,
      decorId: def.id,
      xPercent: x,
      yPercent: y,
      scale: 1,
    };
    onChangeItems([...items, nextItem]);
    setSelectedUid(uid);
  };

  const selectedItem = items.find((i) => i.uid === selectedUid) || null;
  const selectedDef = selectedItem ? DECOR_MAP[selectedItem.decorId] : null;

  const updateSelected = (patch: Partial<PlacedShopItem>) => {
    if (!selectedUid) return;
    onChangeItems(
      items.map((it) => (it.uid === selectedUid ? { ...it, ...patch } : it)),
    );
  };

  const bringSelectedToFront = () => {
    if (!selectedUid) return;
    const target = items.find((i) => i.uid === selectedUid);
    if (!target) return;
    onChangeItems([...items.filter((i) => i.uid !== selectedUid), target]);
  };

  const removeSelected = () => {
    if (!selectedUid) return;
    onChangeItems(items.filter((i) => i.uid !== selectedUid));
    setSelectedUid(null);
  };

  const filteredCatalog = SHOP_DECOR_CATALOG.filter(
    (d) => catFilter === 'all' || d.category === catFilter,
  );

  return (
    <div
      ref={stageRef}
      onPointerDown={(e) => {
        if (isEditing && e.target === e.currentTarget) {
          setSelectedUid(null);
        }
      }}
      className={`absolute inset-0 ${
        isEditing ? 'z-20 pointer-events-auto' : 'z-[5] pointer-events-none'
      }`}
    >
      {/* Placed Room Decor & Furniture Items */}
      {items.map((item) => {
        const def = DECOR_MAP[item.decorId];
        if (!def) return null;
        const isSelected = isEditing && item.uid === selectedUid;
        const isDragging = isEditing && dragExisting?.uid === item.uid;
        const sizePx = Math.round(def.defaultSizePx * item.scale);

        return (
          <div
            key={item.uid}
            onPointerDown={(e) => {
              if (!isEditing) return;
              e.stopPropagation();
              setSelectedUid(item.uid);
              const rect = stageRef.current?.getBoundingClientRect();
              if (!rect) return;
              const centerX = rect.left + (item.xPercent / 100) * rect.width;
              const centerY = rect.top + (item.yPercent / 100) * rect.height;
              setDragExisting({
                uid: item.uid,
                offsetX: e.clientX - centerX,
                offsetY: e.clientY - centerY,
              });
            }}
            style={{
              left: `${item.xPercent}%`,
              top: `${item.yPercent}%`,
              width: `${sizePx}px`,
              height: `${sizePx}px`,
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 select-none transition-shadow ${
              isEditing
                ? 'cursor-grab active:cursor-grabbing pointer-events-auto rounded-xl p-1'
                : 'pointer-events-none'
            } ${
              isSelected
                ? 'ring-2 ring-[#2d5a3d] bg-[#fbf6ec]/35 shadow-lg'
                : isEditing
                  ? 'hover:ring-1 hover:ring-[#b45309]/70'
                  : ''
            } ${isDragging ? 'scale-105 opacity-90 z-30' : ''}`}
            title={isEditing ? `Kéo để di chuyển ${def.name}` : def.name}
          >
            <img
              src={def.img}
              alt={def.name}
              referrerPolicy="no-referrer"
              style={{
                transform: item.flipped ? 'scaleX(-1)' : undefined,
              }}
              className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]"
              draggable={false}
            />
          </div>
        );
      })}

      {/* Ghost Preview when dragging a new item from the tray */}
      {isEditing && dragNew && (
        <div
          style={{
            left: dragNew.clientX,
            top: dragNew.clientY,
            width: dragNew.def.defaultSizePx,
            height: dragNew.def.defaultSizePx,
          }}
          className="fixed -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50 opacity-90 scale-110"
        >
          <img
            src={dragNew.def.img}
            alt={dragNew.def.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain drop-shadow-xl"
            draggable={false}
          />
        </div>
      )}

      {/* Room Arrangement Top Controls & Selected Item Toolbar */}
      {isEditing && (
        <>
          <div className="absolute top-14 sm:top-14 inset-x-0 flex flex-col items-center gap-1.5 px-4 pointer-events-none">
            <div className="pointer-events-auto inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-[#7c5c3c] bg-[#fbf6ec]/95 px-3 py-1.5 shadow-lg text-xs">
              <span className="font-semibold text-[#2c221a]">
                Kéo thả nội thất & đồ vật quanh phòng
              </span>
              <span className="text-[#c8b393] hidden sm:inline">|</span>
              <button
                type="button"
                onClick={() => {
                  onChangeItems(DEFAULT_SHOP_DECOR);
                  setSelectedUid(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2.5 py-1 font-semibold text-[#47382b] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Mặc định
              </button>
              <button
                type="button"
                onClick={onDoneEditing}
                className="inline-flex items-center gap-1 rounded-lg bg-[#2d5a3d] px-3 py-1 font-semibold text-white hover:bg-[#234730] cursor-pointer whitespace-nowrap"
              >
                <Check className="w-3.5 h-3.5" />
                Xong
              </button>
            </div>

            {selectedItem && selectedDef && (
              <div className="pointer-events-auto inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-[#7c5c3c] bg-[#2c221a]/92 px-3 py-1 text-[#fbf6ec] shadow-lg text-xs">
                <span className="font-semibold mr-1">{selectedDef.name}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      scale: Math.max(0.65, Math.round((selectedItem.scale - 0.15) * 100) / 100),
                    })
                  }
                  className="rounded-md bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Thu nhỏ"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="tabular-nums text-[11px] w-9 text-center">
                  {Math.round(selectedItem.scale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() =>
                    updateSelected({
                      scale: Math.min(1.55, Math.round((selectedItem.scale + 0.15) * 100) / 100),
                    })
                  }
                  className="rounded-md bg-white/10 p-1 hover:bg-white/20 cursor-pointer"
                  title="Phóng to"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ flipped: !selectedItem.flipped })}
                  className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
                  title="Lật ngang"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={bringSelectedToFront}
                  className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 hover:bg-white/20 cursor-pointer"
                  title="Đưa lên phía trước"
                >
                  <Layers className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={removeSelected}
                  className="inline-flex items-center gap-1 rounded-md bg-[#b91c1c]/80 px-2 py-1 hover:bg-[#991b1b] cursor-pointer"
                  title="Cất món này đi"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Collapsible Bottom Catalog Tray */}
          <div className="absolute inset-x-0 bottom-3 z-30 px-3 sm:px-6 pointer-events-none">
            <div className="mx-auto max-w-4xl pointer-events-auto rounded-2xl border-2 border-[#7c5c3c] bg-[#fbf6ec]/96 px-3 py-2 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#2c221a]">
                    Kho đồ tiệm ({SHOP_DECOR_CATALOG.length} món)
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTrayCollapsed((c) => !c)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#dfd1ba] bg-[#f3ead8] px-2 py-0.5 text-[11px] font-semibold text-[#47382b] hover:bg-[#e5d8c3] cursor-pointer whitespace-nowrap"
                  >
                    {isTrayCollapsed ? (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        Mở kho đồ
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
                        { id: 'all', label: 'Tất cả' },
                        { id: 'furniture', label: 'Nội thất' },
                        { id: 'decor', label: 'Trang trí' },
                        { id: 'tool', label: 'Dụng cụ' },
                        { id: 'gear', label: 'Hành trang' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCatFilter(c.id)}
                        className={`rounded-md px-2 py-0.5 transition-colors cursor-pointer whitespace-nowrap ${
                          catFilter === c.id
                            ? 'bg-[#2d5a3d] text-white'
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
                <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1">
                  {filteredCatalog.map((def) => (
                    <button
                      key={def.id}
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setDragNew({ def, clientX: e.clientX, clientY: e.clientY });
                      }}
                      onClick={() => handleQuickAdd(def)}
                      className="shrink-0 w-20 rounded-xl border border-[#dfd1ba] bg-white p-1.5 flex flex-col items-center hover:border-[#2d5a3d] hover:bg-[#f2f9f4] transition-colors cursor-grab active:cursor-grabbing"
                      title={`Kéo hoặc nhấn để đặt ${def.name}`}
                    >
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
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
