/**
 * D&D 5e Player's Handbook (PHB) Dice & Math Utilities.
 * Supports d4–d100 rolls, advantage/disadvantage, dice formulas ("2d6+3"),
 * critical hit dice doubling, ability modifiers, and proficiency bonuses.
 */

export type DieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;
export type AdvantageState = 'normal' | 'advantage' | 'disadvantage';

export interface DiceRollResult {
  sides: number;
  rolls: number[];
  modifier: number;
  total: number;
  formula: string;
}

export interface D20RollResult {
  rolls: [number] | [number, number];
  kept: number;
  modifier: number;
  total: number;
  advantage: AdvantageState;
  isNat20: boolean;
  isNat1: boolean;
}

/** Roll a single fair die from 1..sides. */
export function rollDie(sides: number, rng: () => number = Math.random): number {
  const safeSides = Math.max(1, Math.floor(sides));
  return Math.floor(rng() * safeSides) + 1;
}

/** Roll `count` dice of `sides` plus an optional flat modifier. */
export function rollDice(
  count: number,
  sides: number,
  modifier = 0,
  rng: () => number = Math.random,
): DiceRollResult {
  const safeCount = Math.max(0, Math.floor(count));
  const rolls: number[] = [];
  let sum = 0;
  for (let i = 0; i < safeCount; i++) {
    const r = rollDie(sides, rng);
    rolls.push(r);
    sum += r;
  }
  const modText = modifier === 0 ? '' : modifier > 0 ? `+${modifier}` : `${modifier}`;
  return {
    sides,
    rolls,
    modifier,
    total: sum + modifier,
    formula: `${safeCount}d${sides}${modText}`,
  };
}

/** Roll a d100 percentile die (1..100). Used for D&D random encounter & loot tables. */
export function rollD100(rng: () => number = Math.random): number {
  return rollDie(100, rng);
}

/**
 * Roll 1d20 according to 5e PHB Advantage / Disadvantage rules.
 * Advantage and Disadvantage cancel each other out before calling this.
 */
export function rollD20(
  modifier = 0,
  advantage: AdvantageState = 'normal',
  rng: () => number = Math.random,
): D20RollResult {
  if (advantage === 'normal') {
    const r = rollDie(20, rng);
    return {
      rolls: [r],
      kept: r,
      modifier,
      total: r + modifier,
      advantage,
      isNat20: r === 20,
      isNat1: r === 1,
    };
  }
  const r1 = rollDie(20, rng);
  const r2 = rollDie(20, rng);
  const kept = advantage === 'advantage' ? Math.max(r1, r2) : Math.min(r1, r2);
  return {
    rolls: [r1, r2],
    kept,
    modifier,
    total: kept + modifier,
    advantage,
    isNat20: kept === 20,
    isNat1: kept === 1,
  };
}

/** Parse standard dice notation such as "2d6+3", "1d8-1", "3d4", or flat "5". */
export function parseDiceFormula(formula: string): {
  count: number;
  sides: number;
  modifier: number;
} {
  const clean = formula.replace(/\s+/g, '').toLowerCase();
  const match = clean.match(/^(\d+)d(\d+)([+-]\d+)?$/);
  if (match) {
    return {
      count: parseInt(match[1], 10),
      sides: parseInt(match[2], 10),
      modifier: match[3] ? parseInt(match[3], 10) : 0,
    };
  }
  const flat = parseInt(clean, 10);
  if (!Number.isNaN(flat)) {
    return { count: 0, sides: 1, modifier: flat };
  }
  return { count: 1, sides: 4, modifier: 0 };
}

/**
 * Roll a dice formula. On a 5e critical hit (`isCritical = true`),
 * roll all damage dice twice and add the flat modifier once (PHB p. 196).
 */
export function rollFormula(
  formula: string,
  isCritical = false,
  rng: () => number = Math.random,
): DiceRollResult {
  const parsed = parseDiceFormula(formula);
  const diceCount = isCritical ? parsed.count * 2 : parsed.count;
  return rollDice(diceCount, parsed.sides, parsed.modifier, rng);
}

/** 5e PHB Ability Modifier: floor((score - 10) / 2). */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2);
}

/** 5e PHB Proficiency Bonus by Character Level (1–20). */
export function proficiencyBonusByLevel(level: number): number {
  const clamped = Math.max(1, Math.min(20, Math.floor(level)));
  return Math.floor((clamped - 1) / 4) + 2;
}

/** 5e Monster Manual / PHB Proficiency Bonus by Challenge Rating. */
export function proficiencyBonusByCR(cr: number): number {
  if (cr < 5) return 2;
  if (cr < 9) return 3;
  if (cr < 13) return 4;
  if (cr < 17) return 5;
  if (cr < 21) return 6;
  return 7;
}

/** Combine multiple advantage/disadvantage sources per PHB p. 173. */
export function combineAdvantage(
  hasAdvantage: boolean,
  hasDisadvantage: boolean,
): AdvantageState {
  if (hasAdvantage && hasDisadvantage) return 'normal';
  if (hasAdvantage) return 'advantage';
  if (hasDisadvantage) return 'disadvantage';
  return 'normal';
}
