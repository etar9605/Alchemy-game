/**
 * D&D 5e Player's Handbook (PHB) Combat & Stat Block Type Definitions.
 * Designed as a clean, expandable combat core for future commissioned guild expeditions
 * where hired adventurers battle monsters and collect potion ingredients (HerbId).
 */

import { GatheringSceneId, HerbId, NpcId, PotionId, RelicId } from '../../types/game';
import { AdvantageState } from './dice';

export type AbilityKey = 'STR' | 'DEX' | 'CON' | 'INT' | 'WIS' | 'CHA';

export type AbilityScores = Record<AbilityKey, number>;

export type DamageType =
  | 'slashing'
  | 'piercing'
  | 'bludgeoning'
  | 'poison'
  | 'acid'
  | 'fire'
  | 'cold'
  | 'lightning'
  | 'radiant'
  | 'necrotic'
  | 'force'
  | 'psychic'
  | 'thunder';

export type ConditionId =
  | 'blinded'
  | 'charmed'
  | 'deafened'
  | 'frightened'
  | 'grappled'
  | 'incapacitated'
  | 'invisible'
  | 'paralyzed'
  | 'petrified'
  | 'poisoned'
  | 'prone'
  | 'restrained'
  | 'stunned'
  | 'unconscious';

export type CombatActionCost = 'action' | 'bonus_action' | 'reaction' | 'free';

export type AdventurerClassId =
  | 'fighter'
  | 'ranger'
  | 'rogue'
  | 'wizard'
  | 'druid'
  | 'paladin'
  | 'cleric';

export type MonsterSize = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge';

export type MonsterCreatureType =
  | 'beast'
  | 'fey'
  | 'construct'
  | 'elemental'
  | 'humanoid'
  | 'monstrosity'
  | 'plant'
  | 'undead';

export interface AttackDef {
  id: string;
  name: string;
  kind: 'melee_weapon' | 'ranged_weapon' | 'melee_spell' | 'ranged_spell';
  actionCost: CombatActionCost;
  attackBonus: number;
  reachOrRangeFt: number;
  damageDice: string;
  damageType: DamageType;
  bonusDamageDice?: string;
  bonusDamageType?: DamageType;
  /** Optional saving throw rider (e.g. Poisoned on failed CON save). */
  riderSave?: {
    ability: AbilityKey;
    dc: number;
    condition?: ConditionId;
    extraDamageDice?: string;
    extraDamageType?: DamageType;
    halfOnSuccess?: boolean;
  };
  description: string;
}

export interface SaveAbilityDef {
  id: string;
  name: string;
  actionCost: CombatActionCost;
  saveAbility: AbilityKey;
  dc: number;
  damageDice?: string;
  damageType?: DamageType;
  halfDamageOnSave?: boolean;
  conditionOnFail?: ConditionId;
  areaOfEffect?: string;
  rechargeOn?: 5 | 6;
  description: string;
}

export interface MonsterLootDrop {
  herbId: HerbId;
  /** Probability from 0 to 1 (or rolled via d100 <= chance * 100). */
  dropChance: number;
  minQty: number;
  maxQty: number;
  note?: string;
}

export interface AdventurerStatBlock {
  npcId: NpcId;
  name: string;
  classId: AdventurerClassId;
  classLabel: string;
  level: number;
  maxHp: number;
  hitDie: 6 | 8 | 10 | 12;
  armorClass: number;
  speedFt: number;
  abilities: AbilityScores;
  savingThrowProficiencies: AbilityKey[];
  resistances?: DamageType[];
  attacks: AttackDef[];
  specialAbilities?: SaveAbilityDef[];
  /** Signature combat traits (e.g., Sneak Attack, Second Wind, Favored Enemy). */
  features: { name: string; summary: string }[];
  preferredPotions: PotionId[];
}

export interface MonsterStatBlock {
  id: string;
  name: string;
  size: MonsterSize;
  creatureType: MonsterCreatureType;
  challengeRating: number;
  crLabel: string;
  xpValue: number;
  armorClass: number;
  maxHp: number;
  hitDiceFormula: string;
  speedFt: number;
  abilities: AbilityScores;
  savingThrows?: Partial<Record<AbilityKey, number>>;
  resistances?: DamageType[];
  immunities?: DamageType[];
  vulnerabilities?: DamageType[];
  conditionImmunities?: ConditionId[];
  multiattackCount?: number;
  attacks: AttackDef[];
  specialAbilities?: SaveAbilityDef[];
  biomes: GatheringSceneId[];
  /** Potion ingredients dropped when defeated by a commissioned guild party. */
  lootTable: MonsterLootDrop[];
  /** If this monster is a fixed Relic Guardian, it only ever guards this single relic. */
  guaranteedRelicId?: RelicId;
  /** Optional single fixed biome where this Relic Guardian resides. */
  fixedGuardianScene?: GatheringSceneId;
}

export interface DeathSaves {
  successes: number;
  failures: number;
  stabilized: boolean;
}

export interface TurnEconomy {
  actionUsed: boolean;
  bonusActionUsed: boolean;
  reactionUsed: boolean;
  movementRemainingFt: number;
  isDodging: boolean;
  isDisengaged: boolean;
}

export interface ActiveCondition {
  id: ConditionId;
  remainingRounds: number;
  sourceName?: string;
}

export interface CombatantState {
  instanceId: string;
  sourceId: string;
  name: string;
  team: 'party' | 'enemy';
  levelOrCr: number;
  maxHp: number;
  currentHp: number;
  tempHp: number;
  armorClass: number;
  speedFt: number;
  abilities: AbilityScores;
  proficiencyBonus: number;
  savingThrowProficiencies: AbilityKey[];
  resistances: DamageType[];
  immunities: DamageType[];
  vulnerabilities: DamageType[];
  conditionImmunities: ConditionId[];
  attacks: AttackDef[];
  specialAbilities: SaveAbilityDef[];
  initiative: number;
  conditions: ActiveCondition[];
  deathSaves: DeathSaves;
  turnEconomy: TurnEconomy;
  isDead: boolean;
  isUnconscious: boolean;
  /** Temporary combat bonuses granted by apothecary potions. */
  potionAttackBonus: number;
  potionAcBonus: number;
  advantageNextAttack: AdvantageState;
}

export interface CombatLogEntry {
  round: number;
  actorId: string;
  actorName: string;
  kind: 'initiative' | 'attack' | 'save' | 'damage' | 'heal' | 'potion' | 'death_save' | 'condition' | 'system';
  summary: string;
}

export type CombatOutcome = 'ongoing' | 'party_victory' | 'party_defeat' | 'retreated';

export interface CombatEncounterState {
  encounterId: string;
  scene: GatheringSceneId;
  round: number;
  turnOrder: string[];
  activeTurnIndex: number;
  combatants: Record<string, CombatantState>;
  outcome: CombatOutcome;
  log: CombatLogEntry[];
  /** Potions brought by the commissioned guild party from the apothecary contract. */
  partyPotions: PotionId[];
}

export interface RolledLootBundle {
  herbs: { herbId: HerbId; amount: number }[];
  relicIds: RelicId[];
  totalXp: number;
}
