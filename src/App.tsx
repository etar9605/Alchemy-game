/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SHOP_DECOR,
  HERBS,
  HerbId,
  INITIAL_SAVE,
  NPCS,
  NpcId,
  PlacedShopItem,
  PlayerGender,
  PotionId,
  PotionItem,
  RECIPE_LIST,
  SaveData,
  SceneId,
  TimePhase,
  UPGRADES,
  UpgradeId,
  getPotionDisplay,
} from './types/game';
import { soundEngine } from './game/audio';
import { TitleScreen } from './components/TitleScreen';
import { GameHUD } from './components/GameHUD';
import { AlchemyModal } from './components/AlchemyModal';
import { DialogueShopModal } from './components/DialogueShopModal';
import { GrimoireModal } from './components/GrimoireModal';
import { ForageSpot, VisualNovelStage } from './components/VisualNovelStage';

const STORAGE_KEY = 'mistwood_witch_apothecary_v1';

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED';
type ActiveModal =
  | { type: 'none' }
  | { type: 'alchemy' }
  | { type: 'counter' }
  | { type: 'npc'; npcId: NpcId }
  | { type: 'grimoire'; tab: 'recipes' | 'herbs' | 'upgrades' };

const SCENE_LABELS: Record<SceneId, string> = {
  shop: 'Tiệm Thuốc Rừng Sương (Quầy & Vạc)',
  forest: 'Rừng Sương Mù (Bìa Rừng Cổ Thụ)',
  brook: 'Cầu Gỗ Suối Ngọc (Bờ Suối Bạc)',
  plaza: 'Quảng Trường Làng Sương',
};

const TIME_PHASE_ORDER: TimePhase[] = ['MORNING', 'AFTERNOON', 'DUSK', 'NIGHT'];

const FOREST_POOL: HerbId[] = [
  'crimson_cap',
  'moonbloom',
  'emberberry',
  'wild_honey',
  'sunflower',
  'night_orchid',
  'mandrake',
  'glowfern',
  'briar',
  'golden_apple',
  'chestnut',
  'pomegranate',
  'sun_pollen',
  'herb_powder',
  'cinnamon_bark',
  'sweet_root',
  'cedar_chips',
  'dried_petals',
  'amber_resin',
  'cardamom_seed',
  'ember_coal',
  'ruby_dust',
  'lavender',
  'obsidian_dust',
  'honeycomb',
  'star_anise',
  'ghost_shroom',
  'copper_curls',
  'night_berry',
  'moon_eggshell',
  'sage_root',
  'crimson_rose',
  'rose_salt',
  'ladybug_shell',
  'shadow_leg',
  'fossil_amber',
  'stag_horn',
  'silk_larva',
  'jade_carapace',
  'amethyst_stinger',
  'mantis_claw',
  'bronze_cicada',
  'frost_fang',
  'rhino_shell',
  'astral_root',
  'serpent_vine',
  'nebula_powder',
  'cinder_ash',
  'prism_soot',
  'glow_spores',
  'midnight_petal',
  'fairy_orchid',
  'emerald_scarab',
  'copper_beetle',
  'golden_cocoon',
  'copper_carapace',
  'sun_tendril',
  'ember_caterpillar',
  'shadow_whisker',
  'ruby_isopod',
  'hollow_comb',
  'iron_pincer',
  'fuzzy_pod',
  'amber_nymph',
  'lantern_berry',
  'maple_wing',
  'crimson_thistle',
  'speckled_bean',
  'cinnamon_quill',
  'thorn_crown',
  'moon_garlic',
  'dried_sage',
  'shadow_ivy',
  'chamomile',
  'marigold',
];

const BROOK_POOL: HerbId[] = [
  'dewmint',
  'crystal_moss',
  'bluebell',
  'clover',
  'silverleaf',
  'frostberry',
  'moondust',
  'star_ash',
  'ice_crystal',
  'pearl_shell',
  'golden_salt',
  'silver_scale',
  'white_ash',
  'emerald_shard',
  'sky_feather',
  'sea_salt',
  'citrine_chunk',
  'glow_grub',
  'morpho_wing',
  'amber_fern',
  'dew_wing',
  'prism_flakes',
  'frost_fern',
  'crimson_kelp',
  'glacial_lotus',
  'moon_succulent',
  'prism_wing',
  'cicada_green_wing',
  'magenta_grub',
  'frost_leg',
  'azure_weevil',
  'silver_plume',
  'emerald_droplet',
  'violet_stardust',
  'honey_cane',
  'coral_moss',
  'teal_seaweed',
  'opal_quartz',
  'lotus_pod',
];

const FOREST_COORDS: { x: number; y: number }[] = [
  { x: 28, y: 23 },
  { x: 53, y: 18 },
  { x: 79, y: 24 },
  { x: 24, y: 48 },
  { x: 46, y: 42 },
  { x: 68, y: 47 },
  { x: 86, y: 44 },
  { x: 37, y: 70 },
  { x: 64, y: 71 },
];

const BROOK_COORDS: { x: number; y: number }[] = [
  { x: 27, y: 23 },
  { x: 52, y: 19 },
  { x: 78, y: 23 },
  { x: 34, y: 46 },
  { x: 60, y: 44 },
  { x: 84, y: 48 },
  { x: 26, y: 69 },
  { x: 72, y: 69 },
];

function shufflePick<T>(pool: T[], count: number): T[] {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.slice(0, count);
}

function buildSceneForageSpots(scene: 'forest' | 'brook'): ForageSpot[] {
  if (scene === 'forest') {
    const picks = shufflePick(FOREST_POOL, FOREST_COORDS.length);
    return FOREST_COORDS.map((pos, idx) => ({
      id: `forest_${idx}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      scene: 'forest',
      herbId: picks[idx],
      xPercent: pos.x,
      yPercent: pos.y,
      available: true,
    }));
  }
  const picks = shufflePick(BROOK_POOL, BROOK_COORDS.length);
  return BROOK_COORDS.map((pos, idx) => ({
    id: `brook_${idx}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    scene: 'brook',
    herbId: picks[idx],
    xPercent: pos.x,
    yPercent: pos.y,
    available: true,
  }));
}

function buildDailyForageSpots(): ForageSpot[] {
  return [...buildSceneForageSpots('forest'), ...buildSceneForageSpots('brook')];
}

function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    if (!parsed || typeof parsed.gold !== 'number') return null;
    return {
      ...INITIAL_SAVE,
      ...parsed,
      gender: parsed.gender === 'male' ? 'male' : 'female',
      herbs: {
        ...INITIAL_SAVE.herbs,
        ...(parsed.herbs || {}),
      },
      npcHearts: {
        ...INITIAL_SAVE.npcHearts,
        ...(parsed.npcHearts || {}),
      },
      npcStoryIndex: {
        ...INITIAL_SAVE.npcStoryIndex,
        ...(parsed.npcStoryIndex || {}),
      },
      shopDecor:
        Array.isArray(parsed.shopDecor) && parsed.shopDecor.length > 0
          ? parsed.shopDecor
          : DEFAULT_SHOP_DECOR,
    };
  } catch {
    return null;
  }
}

function generateDailyOrders(): Record<NpcId, number | null> {
  const result = {} as Record<NpcId, number | null>;
  (Object.keys(NPCS) as NpcId[]).forEach((id, idx) => {
    result[id] =
      idx < 5 || Math.random() < 0.7
        ? Math.floor(Math.random() * NPCS[id].orders.length)
        : null;
  });
  return result;
}

export default function App() {
  const [existingSave] = useState<SaveData | null>(() => loadSave());
  const [save, setSave] = useState<SaveData>(() => existingSave || INITIAL_SAVE);
  const [selectedGender, setSelectedGender] = useState<PlayerGender>(
    () => existingSave?.gender || 'female',
  );
  const [gamePhase, setGamePhase] = useState<GamePhase>('TITLE_MENU');
  const [scene, setScene] = useState<SceneId>('shop');
  const [activeNpcId, setActiveNpcId] = useState<NpcId | null>('rowan');
  const [departedNpcs, setDepartedNpcs] = useState<NpcId[]>([]);
  const [isDecoratingShop, setIsDecoratingShop] = useState<boolean>(false);
  const [isPanoramic, setIsPanoramic] = useState<boolean>(false);
  const [forageSpots, setForageSpots] = useState<ForageSpot[]>(() => buildDailyForageSpots());
  const [modal, setModal] = useState<ActiveModal>({ type: 'none' });
  const [timePhase, setTimePhase] = useState<TimePhase>('MORNING');
  const [muted, setMuted] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [npcOrders, setNpcOrders] = useState<Record<NpcId, number | null>>(() =>
    generateDailyOrders(),
  );

  const toastTimerRef = useRef<number | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch {
      // Ignore storage quota errors
    }
  }, [save]);

  // Gentle ambient time-of-day cycle while playing
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    const id = window.setInterval(() => {
      setTimePhase((prev) => {
        const idx = TIME_PHASE_ORDER.indexOf(prev);
        return TIME_PHASE_ORDER[(idx + 1) % TIME_PHASE_ORDER.length];
      });
    }, 45000);
    return () => window.clearInterval(id);
  }, [gamePhase]);

  // Harvest Sickle upgrade slowly regrows harvested forage spots
  useEffect(() => {
    if (gamePhase !== 'PLAYING') return;
    const intervalMs = save.upgrades.includes('harvest_sickle') ? 14000 : 28000;
    const id = window.setInterval(() => {
      setForageSpots((prev) => {
        const depleted = prev.filter((s) => !s.available);
        if (depleted.length === 0) return prev;
        const pick = depleted[Math.floor(Math.random() * depleted.length)];
        return prev.map((s) => (s.id === pick.id ? { ...s, available: true } : s));
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [gamePhase, save.upgrades]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (gamePhase === 'TITLE_MENU') return;
      if (e.code === 'Escape') {
        if (modal.type !== 'none') {
          setModal({ type: 'none' });
        } else if (isDecoratingShop) {
          setIsDecoratingShop(false);
        } else if (isPanoramic) {
          setIsPanoramic(false);
        } else {
          setGamePhase((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
        }
      } else if (gamePhase === 'PLAYING' && modal.type === 'none' && !isDecoratingShop) {
        if (e.code === 'KeyB') {
          soundEngine.playBubble();
          setModal({ type: 'alchemy' });
        } else if (e.code === 'KeyG') {
          setModal({ type: 'grimoire', tab: 'recipes' });
        } else if (e.code === 'KeyH') {
          setIsPanoramic((prev) => !prev);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gamePhase, isDecoratingShop, isPanoramic, modal.type]);

  const handleSelectGender = useCallback((gender: PlayerGender) => {
    setSelectedGender(gender);
  }, []);

  const startContinue = useCallback(() => {
    setSave((prev) => ({ ...prev, gender: selectedGender }));
    soundEngine.startMusic();
    setGamePhase('PLAYING');
    showToast('Chào mừng trở lại Tiệm Thuốc Rừng Sương!');
  }, [selectedGender, showToast]);

  const startNew = useCallback(() => {
    setSave({ ...INITIAL_SAVE, gender: selectedGender });
    setNpcOrders(generateDailyOrders());
    setForageSpots(buildDailyForageSpots());
    setDepartedNpcs([]);
    setIsDecoratingShop(false);
    setScene('shop');
    setActiveNpcId('rowan');
    setTimePhase('MORNING');
    soundEngine.startMusic();
    setGamePhase('PLAYING');
    showToast('Hành trình mới bắt đầu! Hãy hái nguyên liệu hoặc mở Vạc Giả Kim.');
  }, [selectedGender, showToast]);

  const handleHarvestSpot = useCallback(
    (spotId: string) => {
      const target = forageSpots.find((s) => s.id === spotId && s.available);
      if (!target) return;

      soundEngine.playForage();
      const bonusDouble = save.upgrades.includes('herb_satchel') && Math.random() < 0.35;
      const gain = bonusDouble ? 2 : 1;

      setForageSpots((prev) =>
        prev.map((s) => (s.id === spotId ? { ...s, available: false } : s)),
      );
      setSave((prev) => ({
        ...prev,
        herbs: {
          ...prev.herbs,
          [target.herbId]: (prev.herbs[target.herbId] || 0) + gain,
        },
      }));
      showToast(
        `+${gain} ${HERBS[target.herbId].name}${bonusDouble ? ' (Nhờ giỏ phép thuật!)' : ''}`,
      );
    },
    [forageSpots, save.upgrades, showToast],
  );

  const handleRefreshForage = useCallback(() => {
    if (scene !== 'forest' && scene !== 'brook') return;
    soundEngine.playForage();
    const freshSceneSpots = buildSceneForageSpots(scene);
    setForageSpots((prev) => [
      ...prev.filter((s) => s.scene !== scene),
      ...freshSceneSpots,
    ]);
    showToast(
      scene === 'forest'
        ? 'Đã tìm thấy thêm thảo mộc, côn trùng & nguyên liệu mới trong Rừng Sương!'
        : 'Dòng Suối Ngọc vừa trôi về nhiều khoáng chất & thảo dược mới!',
    );
  }, [scene, showToast]);

  const handleBrewComplete = (usedHerbs: HerbId[], result: PotionItem, isNewDiscovery: boolean) => {
    const disp = getPotionDisplay(result);
    setSave((prev) => {
      const nextHerbs = { ...prev.herbs };
      for (const h of usedHerbs) {
        nextHerbs[h] = Math.max(0, (nextHerbs[h] || 0) - 1);
      }
      const nextDiscovered: PotionId[] = isNewDiscovery
        ? [...prev.discoveredPotions, result.potionId]
        : prev.discoveredPotions;
      return {
        ...prev,
        herbs: nextHerbs,
        potions: [...prev.potions, result],
        discoveredPotions: nextDiscovered,
        totalBrewed: prev.totalBrewed + 1,
      };
    });
    showToast(`Đã pha xong ${disp.name}!`);
  };

  const handleSellPotionToNpc = (npcId: NpcId, potionUid: string) => {
    const item = save.potions.find((p) => p.uid === potionUid);
    if (!item) return;
    const npc = NPCS[npcId];
    const orderIdx = npcOrders[npcId];
    const order = orderIdx !== null ? npc.orders[orderIdx % npc.orders.length] : null;
    const isMatch = order ? order.acceptedPotions.includes(item.potionId) : false;
    const lanternBonus = save.upgrades.includes('forest_lanterns') ? 5 : 0;
    const broomBonus = save.upgrades.includes('enchanted_broom') ? 8 : 0;
    const earned =
      item.sellPrice + (isMatch && order ? order.rewardBonus : 0) + lanternBonus + broomBonus;

    setSave((prev) => ({
      ...prev,
      gold: prev.gold + earned,
      reputation: prev.reputation + (isMatch ? 2 : 1),
      potions: prev.potions.filter((p) => p.uid !== potionUid),
      shelfPotionIds: prev.shelfPotionIds.map((id) => (id === potionUid ? null : id)),
      npcHearts: {
        ...prev.npcHearts,
        [npcId]: (prev.npcHearts[npcId] || 0) + (isMatch ? 1 : 0),
      },
      totalSold: prev.totalSold + 1,
    }));

    setNpcOrders((prev) => ({ ...prev, [npcId]: null }));
    setDepartedNpcs((prev) => (prev.includes(npcId) ? prev : [...prev, npcId]));
    // Close shop/dialogue modal and dismiss customer from counter
    setModal({ type: 'none' });
    setActiveNpcId((prev) => (prev === npcId ? null : prev));
    showToast(`+${earned} Vàng! ${npc.name} hài lòng cảm ơn rồi rời tiệm.`);
  };

  const handleInviteNextCustomer = useCallback(() => {
    const allIds = Object.keys(NPCS) as NpcId[];
    const waiting = allIds.filter((id) => !departedNpcs.includes(id));
    if (waiting.length === 0) return;
    soundEngine.playTalk();
    setActiveNpcId(waiting[0]);
  }, [departedNpcs]);

  const handleAdvanceStory = (npcId: NpcId) => {
    soundEngine.playTalk();
    setSave((prev) => ({
      ...prev,
      npcStoryIndex: {
        ...prev.npcStoryIndex,
        [npcId]: (prev.npcStoryIndex[npcId] || 0) + 1,
      },
      npcHearts: {
        ...prev.npcHearts,
        [npcId]: (prev.npcHearts[npcId] || 0) + 1,
      },
    }));
    showToast(`Thân thiết với ${NPCS[npcId].name} đã tăng!`);
  };

  const handleUpdateShelf = (slotIndex: number, potionUid: string | null) => {
    setSave((prev) => {
      const next = [...prev.shelfPotionIds];
      while (next.length <= slotIndex) next.push(null);
      next[slotIndex] = potionUid;
      return { ...prev, shelfPotionIds: next };
    });
  };

  const handleQuickSellFromShelf = (slotIndex: number) => {
    const uid = save.shelfPotionIds[slotIndex];
    if (!uid) return;
    const item = save.potions.find((p) => p.uid === uid);
    if (!item) return;
    const bonus =
      (save.upgrades.includes('forest_lanterns') ? 5 : 0) +
      (save.upgrades.includes('enchanted_broom') ? 8 : 0);
    const earned = item.sellPrice + bonus;
    setSave((prev) => ({
      ...prev,
      gold: prev.gold + earned,
      reputation: prev.reputation + 1,
      potions: prev.potions.filter((p) => p.uid !== uid),
      shelfPotionIds: prev.shelfPotionIds.map((id, i) => (i === slotIndex ? null : id)),
      totalSold: prev.totalSold + 1,
    }));
    showToast(`Khách qua đường đã mua lọ thuốc trên quầy (+${earned} Vàng)!`);
  };

  const handleBuyUpgrade = (id: UpgradeId) => {
    const upg = UPGRADES.find((u) => u.id === id);
    if (!upg || save.upgrades.includes(id) || save.gold < upg.cost) return;
    setSave((prev) => {
      const nextShelf =
        id === 'extra_shelf' ? [...prev.shelfPotionIds, null, null] : prev.shelfPotionIds;
      return {
        ...prev,
        gold: prev.gold - upg.cost,
        upgrades: [...prev.upgrades, id],
        shelfPotionIds: nextShelf.slice(0, 4),
      };
    });
    showToast(`Đã nâng cấp: ${upg.name}!`);
  };

  const handleChangeShopDecor = useCallback((nextDecor: PlacedShopItem[]) => {
    setSave((prev) => ({ ...prev, shopDecor: nextDecor }));
  }, []);

  const handleRestMorning = () => {
    soundEngine.playForage();
    setTimePhase('MORNING');
    setForageSpots(buildDailyForageSpots());
    setNpcOrders(generateDailyOrders());
    setDepartedNpcs([]);
    setActiveNpcId('rowan');
    setSave((prev) => ({ ...prev, day: prev.day + 1 }));
    showToast('Bình minh mới! Nguyên liệu Rừng Sương & các vị khách mới đã tới.');
  };

  const handleCycleTimePhase = () => {
    soundEngine.playTalk();
    setTimePhase((prev) => {
      const idx = TIME_PHASE_ORDER.indexOf(prev);
      return TIME_PHASE_ORDER[(idx + 1) % TIME_PHASE_ORDER.length];
    });
  };

  const handleToggleMute = () => {
    const next = soundEngine.toggleMute();
    setMuted(next);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#1b1713]">
      {/* Pure 2D Visual Novel Stage, Watercolor Scenes & Drag-and-Drop Shop Room */}
      <VisualNovelStage
        scene={scene}
        timePhase={timePhase}
        playerGender={gamePhase === 'TITLE_MENU' ? selectedGender : save.gender}
        upgrades={save.upgrades}
        potions={save.potions}
        shelfPotionIds={save.shelfPotionIds}
        shopDecor={save.shopDecor}
        forageSpots={forageSpots}
        activeNpcId={activeNpcId}
        departedNpcs={departedNpcs}
        npcHearts={save.npcHearts}
        npcStoryIndex={save.npcStoryIndex}
        npcOrders={npcOrders}
        isDecoratingShop={isDecoratingShop}
        isPanoramic={isPanoramic}
        onToggleDecorateShop={(active) => {
          soundEngine.playTalk();
          setIsDecoratingShop(active);
          if (active) setIsPanoramic(false);
          if (!active) showToast('Đã lưu cách bài trí Tiệm Thuốc!');
        }}
        onChangeShopDecor={handleChangeShopDecor}
        onSelectScene={(nextScene) => {
          soundEngine.playTalk();
          if (isDecoratingShop && nextScene !== 'shop') {
            setIsDecoratingShop(false);
          }
          setScene(nextScene);
        }}
        onSelectNpc={(npcId) => {
          soundEngine.playTalk();
          setActiveNpcId(npcId);
        }}
        onInviteNextCustomer={handleInviteNextCustomer}
        onHarvestSpot={handleHarvestSpot}
        onRefreshForage={handleRefreshForage}
        onOpenBrew={() => {
          soundEngine.playBubble();
          setModal({ type: 'alchemy' });
        }}
        onOpenCounter={() => {
          soundEngine.playTalk();
          setModal({ type: 'counter' });
        }}
        onOpenNpcShopModal={(npcId) => {
          soundEngine.playTalk();
          setModal({ type: 'npc', npcId });
        }}
        onAdvanceStory={handleAdvanceStory}
      />

      {/* Title Screen */}
      {gamePhase === 'TITLE_MENU' && (
        <TitleScreen
          hasSave={Boolean(existingSave)}
          savedDay={existingSave?.day || 1}
          savedGold={existingSave?.gold || 0}
          selectedGender={selectedGender}
          onSelectGender={handleSelectGender}
          onStartContinue={startContinue}
          onStartNew={startNew}
        />
      )}

      {/* Active Playing HUD */}
      {gamePhase !== 'TITLE_MENU' && (
        <GameHUD
          day={save.day}
          timePhase={timePhase}
          scene={scene}
          sceneLabel={SCENE_LABELS[scene]}
          gold={save.gold}
          reputation={save.reputation}
          herbs={save.herbs}
          potions={save.potions}
          muted={muted}
          toast={toast}
          isPanoramic={isPanoramic}
          isDecoratingShop={isDecoratingShop}
          onSelectScene={(nextScene) => {
            soundEngine.playTalk();
            if (isDecoratingShop && nextScene !== 'shop') {
              setIsDecoratingShop(false);
            }
            setScene(nextScene);
          }}
          onTogglePanoramic={() => setIsPanoramic((p) => !p)}
          onOpenBrew={() => {
            soundEngine.playBubble();
            setModal({ type: 'alchemy' });
          }}
          onOpenGrimoire={(tab) => setModal({ type: 'grimoire', tab })}
          onRestMorning={handleRestMorning}
          onCycleTimePhase={handleCycleTimePhase}
          onToggleMute={handleToggleMute}
          onPause={() => setGamePhase((p) => (p === 'PLAYING' ? 'PAUSED' : 'PLAYING'))}
        />
      )}

      {/* Alchemy Modal */}
      {modal.type === 'alchemy' && (
        <AlchemyModal
          herbs={save.herbs}
          discoveredPotions={save.discoveredPotions}
          upgrades={save.upgrades}
          onClose={() => setModal({ type: 'none' })}
          onBrewComplete={handleBrewComplete}
        />
      )}

      {/* NPC Dialogue or Shop Counter Modal */}
      {(modal.type === 'npc' || modal.type === 'counter') && (
        <DialogueShopModal
          mode={modal.type}
          npcId={modal.type === 'npc' ? modal.npcId : undefined}
          playerGender={save.gender}
          potions={save.potions}
          shelfPotionIds={save.shelfPotionIds}
          upgrades={save.upgrades}
          npcHearts={save.npcHearts}
          npcStoryIndex={save.npcStoryIndex}
          npcActiveOrders={npcOrders}
          onClose={() => setModal({ type: 'none' })}
          onSellPotionToNpc={handleSellPotionToNpc}
          onAdvanceStory={handleAdvanceStory}
          onUpdateShelf={handleUpdateShelf}
          onQuickSellFromShelf={handleQuickSellFromShelf}
        />
      )}

      {/* Grimoire & Shop Upgrades Modal */}
      {modal.type === 'grimoire' && (
        <GrimoireModal
          initialTab={modal.tab}
          playerGender={save.gender}
          gold={save.gold}
          herbs={save.herbs}
          discoveredPotions={save.discoveredPotions}
          upgrades={save.upgrades}
          onBuyUpgrade={handleBuyUpgrade}
          onClose={() => setModal({ type: 'none' })}
        />
      )}

      {/* Pause Modal */}
      {gamePhase === 'PAUSED' && modal.type === 'none' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[#7c5c3c] bg-[#fbf6ec] p-6 text-center text-[#2c221a] shadow-2xl">
            <h2 className="font-display text-2xl font-bold">Tạm Nghỉ Bên Tách Trà</h2>
            <p className="mt-2 text-xs text-[#6d5a47] leading-relaxed">
              Tiến trình cửa hàng và công thức của bạn được lưu tự động.
            </p>
            <div className="mt-4 rounded-xl bg-[#f3ead8] p-3 text-xs text-[#47382b] space-y-1 tabular-nums">
              <div>Ngày hiện tại: {save.day} · {save.gold} Vàng</div>
              <div>Đã pha: {save.totalBrewed} lọ · Đã bán: {save.totalSold} lọ</div>
              <div>Công thức đã biết: {save.discoveredPotions.length}/{RECIPE_LIST.length}</div>
            </div>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                onClick={() => setGamePhase('PLAYING')}
                className="w-full rounded-xl bg-[#2d5a3d] py-2.5 text-sm font-semibold text-white hover:bg-[#234730] transition-colors cursor-pointer"
              >
                Tiếp Tục Chơi
              </button>
              <button
                onClick={() => setGamePhase('TITLE_MENU')}
                className="w-full rounded-xl border border-[#bfa98a] bg-white py-2.5 text-sm font-semibold text-[#2c221a] hover:bg-[#f3ead8] transition-colors cursor-pointer"
              >
                Về Màn Hình Chính
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
