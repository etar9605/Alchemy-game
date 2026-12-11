/**
 * D&D 5e Player's Handbook (PHB) Turn-Based Combat Engine.
 * Prepared for future commissioned guild expeditions so hired adventurers
 * can battle monsters and drop potion ingredients (`HerbId`) into the shop.
 */

import { GatheringSceneId, HerbId, NpcId, PotionId, RelicId } from '../../types/game';
import {
  AdvantageState,
  abilityModifier,
  combineAdvantage,
  proficiencyBonusByCR,
  proficiencyBonusByLevel,
  rollD20,
  rollD100,
  rollDie,
  rollFormula,
} from './dice';
import { ADVENTURER_STAT_BLOCKS, MONSTER_STAT_BLOCKS } from './statBlocks';
import {
  AbilityKey,
  AttackDef,
  CombatEncounterState,
  CombatLogEntry,
  CombatOutcome,
  CombatantState,
  ConditionId,
  DamageType,
  MonsterStatBlock,
  RolledLootBundle,
  SaveAbilityDef,
} from './types';

function makeFreshTurnEconomy(speedFt: number) {
  return {
    actionUsed: false,
    bonusActionUsed: false,
    reactionUsed: false,
    movementRemainingFt: speedFt,
    isDodging: false,
    isDisengaged: false,
  };
}

function hasCondition(c: CombatantState, cond: ConditionId): boolean {
  return c.conditions.some((item) => item.id === cond);
}

/**
 * Initialize a 5e combat encounter, rolling Initiative (1d20 + DEX mod) for
 * every adventurer and monster and sorting descending (DEX score tiebreaker).
 */
export function createCombatEncounter(params: {
  encounterId: string;
  scene: GatheringSceneId;
  partyNpcIds: NpcId[];
  monsterIds: string[];
  partyPotions?: PotionId[];
  rng?: () => number;
}): CombatEncounterState {
  const rng = params.rng ?? Math.random;
  const combatants: Record<string, CombatantState> = {};
  const log: CombatLogEntry[] = [];

  params.partyNpcIds.forEach((npcId, idx) => {
    const block = ADVENTURER_STAT_BLOCKS[npcId] ?? ADVENTURER_STAT_BLOCKS.nguyet_linh!;
    const initRoll = rollD20(abilityModifier(block.abilities.DEX), 'normal', rng);
    const instanceId = `party_${npcId}_${idx}`;
    combatants[instanceId] = {
      instanceId,
      sourceId: npcId,
      name: block.name,
      team: 'party',
      levelOrCr: block.level,
      maxHp: block.maxHp,
      currentHp: block.maxHp,
      tempHp: 0,
      armorClass: block.armorClass,
      speedFt: block.speedFt,
      abilities: { ...block.abilities },
      proficiencyBonus: proficiencyBonusByLevel(block.level),
      savingThrowProficiencies: [...block.savingThrowProficiencies],
      resistances: [...(block.resistances || [])],
      immunities: [],
      vulnerabilities: [],
      conditionImmunities: [],
      attacks: [...block.attacks],
      specialAbilities: [...(block.specialAbilities || [])],
      initiative: initRoll.total,
      conditions: [],
      deathSaves: { successes: 0, failures: 0, stabilized: false },
      turnEconomy: makeFreshTurnEconomy(block.speedFt),
      isDead: false,
      isUnconscious: false,
      potionAttackBonus: 0,
      potionAcBonus: 0,
      advantageNextAttack: 'normal',
    };
    log.push({
      round: 1,
      actorId: instanceId,
      actorName: block.name,
      kind: 'initiative',
      summary: `${block.name} tung Sáng Kiến (Initiative): ${initRoll.total} (d20=${initRoll.kept}).`,
    });
  });

  params.monsterIds.forEach((monsterId, idx) => {
    const block = MONSTER_STAT_BLOCKS[monsterId];
    if (!block) return;
    const initRoll = rollD20(abilityModifier(block.abilities.DEX), 'normal', rng);
    const instanceId = `enemy_${monsterId}_${idx}`;
    combatants[instanceId] = {
      instanceId,
      sourceId: monsterId,
      name: params.monsterIds.length > 1 ? `${block.name} #${idx + 1}` : block.name,
      team: 'enemy',
      levelOrCr: block.challengeRating,
      maxHp: block.maxHp,
      currentHp: block.maxHp,
      tempHp: 0,
      armorClass: block.armorClass,
      speedFt: block.speedFt,
      abilities: { ...block.abilities },
      proficiencyBonus: proficiencyBonusByCR(block.challengeRating),
      savingThrowProficiencies: block.savingThrows
        ? (Object.keys(block.savingThrows) as AbilityKey[])
        : [],
      resistances: [...(block.resistances || [])],
      immunities: [...(block.immunities || [])],
      vulnerabilities: [...(block.vulnerabilities || [])],
      conditionImmunities: [...(block.conditionImmunities || [])],
      attacks: [...block.attacks],
      specialAbilities: [...(block.specialAbilities || [])],
      initiative: initRoll.total,
      conditions: [],
      deathSaves: { successes: 0, failures: 0, stabilized: false },
      turnEconomy: makeFreshTurnEconomy(block.speedFt),
      isDead: false,
      isUnconscious: false,
      potionAttackBonus: 0,
      potionAcBonus: 0,
      advantageNextAttack: 'normal',
    };
    log.push({
      round: 1,
      actorId: instanceId,
      actorName: combatants[instanceId].name,
      kind: 'initiative',
      summary: `${combatants[instanceId].name} tung Sáng Kiến (Initiative): ${initRoll.total} (d20=${initRoll.kept}).`,
    });
  });

  const turnOrder = Object.values(combatants)
    .sort((a, b) => {
      if (b.initiative !== a.initiative) return b.initiative - a.initiative;
      return b.abilities.DEX - a.abilities.DEX;
    })
    .map((c) => c.instanceId);

  return {
    encounterId: params.encounterId,
    scene: params.scene,
    round: 1,
    turnOrder,
    activeTurnIndex: 0,
    combatants,
    outcome: 'ongoing',
    log,
    partyPotions: [...(params.partyPotions || [])],
  };
}

/** Apply damage with 5e Resistance (half), Immunity (0), Vulnerability (2x), Temp HP, and Unconscious/Dead handling. */
export function applyDamage(
  target: CombatantState,
  rawDamage: number,
  damageType: DamageType,
): { target: CombatantState; finalDamage: number; note: string } {
  let modified = Math.max(0, Math.floor(rawDamage));
  let note = '';

  if (target.immunities.includes(damageType)) {
    modified = 0;
    note = ' (Miễn nhiễm)';
  } else if (target.resistances.includes(damageType)) {
    modified = Math.floor(modified / 2);
    note = ' (Kháng một nửa)';
  } else if (target.vulnerabilities.includes(damageType)) {
    modified = modified * 2;
    note = ' (Sát thương chí yếu x2)';
  }

  let remaining = modified;
  let nextTempHp = target.tempHp;
  if (nextTempHp > 0 && remaining > 0) {
    const absorbed = Math.min(nextTempHp, remaining);
    nextTempHp -= absorbed;
    remaining -= absorbed;
  }

  const nextHp = Math.max(0, target.currentHp - remaining);
  let nextDead = target.isDead;
  let nextUnconscious = target.isUnconscious;
  const nextDeathSaves = { ...target.deathSaves };

  if (nextHp === 0) {
    if (target.team === 'enemy') {
      // Standard 5e rule: monsters drop to 0 HP and are defeated immediately.
      nextDead = true;
      nextUnconscious = true;
    } else {
      // Adventurers fall Unconscious and make Death Saving Throws (PHB p. 197).
      const overflow = remaining - target.currentHp;
      if (overflow >= target.maxHp) {
        nextDead = true;
        nextUnconscious = true;
      } else {
        if (target.isUnconscious && modified > 0) {
          nextDeathSaves.failures = Math.min(3, nextDeathSaves.failures + 1);
          if (nextDeathSaves.failures >= 3) nextDead = true;
        }
        nextUnconscious = true;
        nextDeathSaves.stabilized = false;
      }
    }
  }

  return {
    finalDamage: modified,
    note,
    target: {
      ...target,
      currentHp: nextHp,
      tempHp: nextTempHp,
      isDead: nextDead,
      isUnconscious: nextUnconscious,
      deathSaves: nextDeathSaves,
    },
  };
}

/** Apply healing per PHB: wakes an unconscious adventurer and resets Death Saves. */
export function applyHealing(target: CombatantState, amount: number): CombatantState {
  if (target.isDead || amount <= 0) return target;
  const nextHp = Math.min(target.maxHp, target.currentHp + Math.floor(amount));
  return {
    ...target,
    currentHp: nextHp,
    isUnconscious: nextHp > 0 ? false : target.isUnconscious,
    deathSaves: nextHp > 0 ? { successes: 0, failures: 0, stabilized: false } : target.deathSaves,
  };
}

/** Apply a 5e Condition respecting Condition Immunities. */
export function applyCondition(
  target: CombatantState,
  condition: ConditionId,
  rounds = 2,
  sourceName?: string,
): { target: CombatantState; applied: boolean } {
  if (target.conditionImmunities.includes(condition)) {
    return { target, applied: false };
  }
  const filtered = target.conditions.filter((c) => c.id !== condition);
  return {
    applied: true,
    target: {
      ...target,
      conditions: [...filtered, { id: condition, remainingRounds: rounds, sourceName }],
    },
  };
}

/** Resolve a 5e Saving Throw (1d20 + ability mod + proficiency if proficient vs DC). */
export function resolveSavingThrow(
  target: CombatantState,
  ability: AbilityKey,
  dc: number,
  advantage: AdvantageState = 'normal',
  rng: () => number = Math.random,
) {
  const isProf = target.savingThrowProficiencies.includes(ability);
  const mod = abilityModifier(target.abilities[ability]) + (isProf ? target.proficiencyBonus : 0);
  const roll = rollD20(mod, advantage, rng);
  return {
    roll,
    dc,
    succeeded: roll.total >= dc,
  };
}

/**
 * Resolve a standard 5e PHB Attack Roll against a target's AC.
 * Handles Advantage/Disadvantage from conditions (Blinded, Poisoned, Prone, Restrained, Dodging),
 * Natural 20 Critical Hits (double damage dice), Natural 1 auto-miss, and rider saves.
 */
export function resolveAttackRoll(
  state: CombatEncounterState,
  attackerId: string,
  targetId: string,
  attack: AttackDef,
  overrideAdvantage?: AdvantageState,
  rng: () => number = Math.random,
): CombatEncounterState {
  const attacker = state.combatants[attackerId];
  const target = state.combatants[targetId];
  if (!attacker || !target || attacker.isDead || attacker.isUnconscious || target.isDead) {
    return state;
  }

  const isMelee = attack.kind === 'melee_weapon' || attack.kind === 'melee_spell';
  const advFromTarget =
    hasCondition(target, 'blinded') ||
    hasCondition(target, 'paralyzed') ||
    hasCondition(target, 'restrained') ||
    hasCondition(target, 'stunned') ||
    hasCondition(target, 'unconscious') ||
    (isMelee && hasCondition(target, 'prone'));
  const advFromAttacker =
    hasCondition(attacker, 'invisible') || attacker.advantageNextAttack === 'advantage';
  const disFromAttacker =
    hasCondition(attacker, 'blinded') ||
    hasCondition(attacker, 'poisoned') ||
    hasCondition(attacker, 'frightened') ||
    hasCondition(attacker, 'restrained') ||
    hasCondition(attacker, 'prone') ||
    attacker.advantageNextAttack === 'disadvantage';
  const disFromTarget =
    target.turnEconomy.isDodging || (!isMelee && hasCondition(target, 'prone'));

  const effectiveAdvantage =
    overrideAdvantage ?? combineAdvantage(advFromTarget || advFromAttacker, disFromAttacker || disFromTarget);

  const attackRoll = rollD20(
    attack.attackBonus + attacker.potionAttackBonus,
    effectiveAdvantage,
    rng,
  );
  const effectiveAc = target.armorClass + target.potionAcBonus;
  const hit = attackRoll.isNat20 || (!attackRoll.isNat1 && attackRoll.total >= effectiveAc);
  const isCritical = attackRoll.isNat20;

  let nextTarget = target;
  const nextLog = [...state.log];

  if (!hit) {
    nextLog.push({
      round: state.round,
      actorId: attackerId,
      actorName: attacker.name,
      kind: 'attack',
      summary: `${attacker.name} dùng ${attack.name} nhắm vào ${target.name} → Trượt (tung ${attackRoll.total} vs AC ${effectiveAc}).`,
    });
  } else {
    const primaryDmg = rollFormula(attack.damageDice, isCritical, rng);
    const appliedPrimary = applyDamage(nextTarget, primaryDmg.total, attack.damageType);
    nextTarget = appliedPrimary.target;
    let totalShown = appliedPrimary.finalDamage;
    let extraNote = appliedPrimary.note;

    if (attack.bonusDamageDice && attack.bonusDamageType) {
      const bonusDmg = rollFormula(attack.bonusDamageDice, isCritical, rng);
      const appliedBonus = applyDamage(nextTarget, bonusDmg.total, attack.bonusDamageType);
      nextTarget = appliedBonus.target;
      totalShown += appliedBonus.finalDamage;
    }

    if (attack.riderSave && !nextTarget.isDead) {
      const saveRes = resolveSavingThrow(
        nextTarget,
        attack.riderSave.ability,
        attack.riderSave.dc,
        'normal',
        rng,
      );
      if (!saveRes.succeeded && attack.riderSave.condition) {
        const condRes = applyCondition(nextTarget, attack.riderSave.condition, 2, attack.name);
        nextTarget = condRes.target;
        if (condRes.applied) {
          extraNote += ` · Trúng trạng thái ${attack.riderSave.condition}`;
        }
      }
      if (attack.riderSave.extraDamageDice && attack.riderSave.extraDamageType) {
        const riderDmg = rollFormula(attack.riderSave.extraDamageDice, false, rng);
        const raw = saveRes.succeeded && attack.riderSave.halfOnSuccess
          ? Math.floor(riderDmg.total / 2)
          : saveRes.succeeded
            ? 0
            : riderDmg.total;
        if (raw > 0) {
          const appliedRider = applyDamage(nextTarget, raw, attack.riderSave.extraDamageType);
          nextTarget = appliedRider.target;
          totalShown += appliedRider.finalDamage;
        }
      }
    }

    nextLog.push({
      round: state.round,
      actorId: attackerId,
      actorName: attacker.name,
      kind: 'attack',
      summary: `${attacker.name} dùng ${attack.name} ${isCritical ? 'CHÍ MẠNG (Nat 20) ' : ''}trúng ${target.name} (tung ${attackRoll.total} vs AC ${effectiveAc}) gây ${totalShown} sát thương${extraNote}.`,
    });
  }

  const nextAttacker: CombatantState = {
    ...attacker,
    advantageNextAttack: 'normal',
    turnEconomy: {
      ...attacker.turnEconomy,
      actionUsed: attack.actionCost === 'action' ? true : attacker.turnEconomy.actionUsed,
      bonusActionUsed:
        attack.actionCost === 'bonus_action' ? true : attacker.turnEconomy.bonusActionUsed,
      reactionUsed: attack.actionCost === 'reaction' ? true : attacker.turnEconomy.reactionUsed,
    },
  };

  const nextCombatants = {
    ...state.combatants,
    [attackerId]: nextAttacker,
    [targetId]: nextTarget,
  };

  return {
    ...state,
    combatants: nextCombatants,
    outcome: checkEncounterOutcome(nextCombatants),
    log: nextLog,
  };
}

/** Resolve a 5e Saving-Throw special ability or AoE spell against one or more targets. */
export function resolveSaveAbility(
  state: CombatEncounterState,
  casterId: string,
  targetIds: string[],
  ability: SaveAbilityDef,
  rng: () => number = Math.random,
): CombatEncounterState {
  const caster = state.combatants[casterId];
  if (!caster || caster.isDead || caster.isUnconscious) return state;

  const nextCombatants = { ...state.combatants };
  const nextLog = [...state.log];
  const rolledDmg = ability.damageDice ? rollFormula(ability.damageDice, false, rng).total : 0;

  for (const tid of targetIds) {
    const target = nextCombatants[tid];
    if (!target || target.isDead) continue;

    const saveRes = resolveSavingThrow(target, ability.saveAbility, ability.dc, 'normal', rng);
    let updated = target;
    let dmgTaken = 0;

    if (ability.damageDice && ability.damageType) {
      const raw = saveRes.succeeded
        ? ability.halfDamageOnSave
          ? Math.floor(rolledDmg / 2)
          : 0
        : rolledDmg;
      if (raw > 0) {
        const applied = applyDamage(updated, raw, ability.damageType);
        updated = applied.target;
        dmgTaken = applied.finalDamage;
      }
    }

    let condNote = '';
    if (!saveRes.succeeded && ability.conditionOnFail && !updated.isDead) {
      const condRes = applyCondition(updated, ability.conditionOnFail, 2, ability.name);
      updated = condRes.target;
      if (condRes.applied) condNote = ` · Trúng ${ability.conditionOnFail}`;
    }

    nextCombatants[tid] = updated;
    nextLog.push({
      round: state.round,
      actorId: casterId,
      actorName: caster.name,
      kind: 'save',
      summary: `${caster.name} thi triển ${ability.name} lên ${target.name} (${ability.saveAbility} Save ${saveRes.roll.total}/${ability.dc} ${saveRes.succeeded ? 'Thành công' : 'Thất bại'}): ${dmgTaken} sát thương${condNote}.`,
    });
  }

  nextCombatants[casterId] = {
    ...caster,
    turnEconomy: {
      ...caster.turnEconomy,
      actionUsed: ability.actionCost === 'action' ? true : caster.turnEconomy.actionUsed,
      bonusActionUsed:
        ability.actionCost === 'bonus_action' ? true : caster.turnEconomy.bonusActionUsed,
    },
  };

  return {
    ...state,
    combatants: nextCombatants,
    outcome: checkEncounterOutcome(nextCombatants),
    log: nextLog,
  };
}

/** Resolve a 5e PHB Death Saving Throw at the start of an unconscious adventurer's turn (p. 197). */
export function resolveDeathSavingThrow(
  state: CombatEncounterState,
  combatantId: string,
  rng: () => number = Math.random,
): CombatEncounterState {
  const c = state.combatants[combatantId];
  if (!c || !c.isUnconscious || c.isDead || c.deathSaves.stabilized) return state;

  const roll = rollD20(0, 'normal', rng);
  let next = { ...c, deathSaves: { ...c.deathSaves } };
  let summary = '';

  if (roll.isNat20) {
    next = applyHealing(next, 1);
    summary = `${c.name} tung Death Save ra 20 Tự Nhiên! Tỉnh dậy với 1 HP!`;
  } else if (roll.isNat1) {
    next.deathSaves.failures = Math.min(3, next.deathSaves.failures + 2);
    if (next.deathSaves.failures >= 3) next.isDead = true;
    summary = `${c.name} tung Death Save ra 1 Tự Nhiên (+2 thất bại, ${next.deathSaves.failures}/3).`;
  } else if (roll.kept >= 10) {
    next.deathSaves.successes = Math.min(3, next.deathSaves.successes + 1);
    if (next.deathSaves.successes >= 3) next.deathSaves.stabilized = true;
    summary = `${c.name} tung Death Save thành công (${roll.kept}) — ${next.deathSaves.successes}/3.`;
  } else {
    next.deathSaves.failures = Math.min(3, next.deathSaves.failures + 1);
    if (next.deathSaves.failures >= 3) next.isDead = true;
    summary = `${c.name} tung Death Save thất bại (${roll.kept}) — ${next.deathSaves.failures}/3.`;
  }

  const nextCombatants = { ...state.combatants, [combatantId]: next };
  return {
    ...state,
    combatants: nextCombatants,
    outcome: checkEncounterOutcome(nextCombatants),
    log: [
      ...state.log,
      {
        round: state.round,
        actorId: combatantId,
        actorName: c.name,
        kind: 'death_save',
        summary,
      },
    ],
  };
}

/**
 * Bridge our apothecary potions (`PotionId`) into 5e combat (healing, cure poison, AC/Attack buff).
 */
export function usePotionInCombat(
  state: CombatEncounterState,
  userId: string,
  potionId: PotionId,
  rng: () => number = Math.random,
): CombatEncounterState {
  const user = state.combatants[userId];
  const idx = state.partyPotions.indexOf(potionId);
  if (!user || user.isDead || idx === -1) return state;

  let updated = { ...user };
  let effectText = '';

  if (potionId === 'forest_antidote' || potionId === 'nacre_purifier' || potionId === 'sacred_panacea') {
    const heal = rollFormula('2d4+2', false, rng).total;
    updated = applyHealing(
      {
        ...updated,
        conditions: updated.conditions.filter((c) => c.id !== 'poisoned' && c.id !== 'blinded'),
      },
      heal,
    );
    effectText = `giải độc và hồi ${heal} HP`;
  } else if (
    potionId === 'owleye_philter' ||
    potionId === 'moondust_serenity' ||
    potionId === 'starlight_elixir' ||
    potionId === 'glacier_clarity_draft'
  ) {
    updated = {
      ...updated,
      conditions: updated.conditions.filter((c) => c.id !== 'blinded' && c.id !== 'frightened'),
      advantageNextAttack: 'advantage',
      potionAttackBonus: updated.potionAttackBonus + 2,
    };
    effectText = 'xóa lóa mắt/hoảng sợ, nhận +2 Attack Roll & Advantage đòn kế tiếp';
  } else if (potionId === 'iron_coal_blacksmith_draught' || potionId === 'hearthfire_tonic') {
    updated = {
      ...updated,
      potionAcBonus: updated.potionAcBonus + 2,
      tempHp: Math.max(updated.tempHp, 10),
    };
    effectText = 'tăng +2 AC và nhận 10 Temp HP';
  } else {
    // Default Potion of Healing (2d4 + 2 per 5e PHB p. 153)
    const heal = rollFormula('2d4+2', false, rng).total;
    updated = applyHealing(updated, heal);
    effectText = `hồi ${heal} HP (2d4+2)`;
  }

  updated = {
    ...updated,
    turnEconomy: {
      ...updated.turnEconomy,
      actionUsed: true,
    },
  };

  const nextPotions = [...state.partyPotions];
  nextPotions.splice(idx, 1);

  return {
    ...state,
    partyPotions: nextPotions,
    combatants: { ...state.combatants, [userId]: updated },
    log: [
      ...state.log,
      {
        round: state.round,
        actorId: userId,
        actorName: user.name,
        kind: 'potion',
        summary: `${user.name} uống lọ thuốc mang theo từ Tiệm Thuốc Rừng Sương: ${effectText}!`,
      },
    ],
  };
}

/** Advance to the next living combatant's turn, ticking down conditions and incrementing rounds. */
export function advanceTurn(state: CombatEncounterState): CombatEncounterState {
  if (state.outcome !== 'ongoing' || state.turnOrder.length === 0) return state;

  let nextIdx = state.activeTurnIndex;
  let nextRound = state.round;
  const nextCombatants = { ...state.combatants };

  // Tick down condition durations on the combatant ending their turn
  const endingId = state.turnOrder[state.activeTurnIndex];
  if (endingId && nextCombatants[endingId]) {
    const c = nextCombatants[endingId];
    nextCombatants[endingId] = {
      ...c,
      conditions: c.conditions
        .map((cond) => ({ ...cond, remainingRounds: cond.remainingRounds - 1 }))
        .filter((cond) => cond.remainingRounds > 0),
    };
  }

  for (let steps = 0; steps < state.turnOrder.length; steps++) {
    nextIdx += 1;
    if (nextIdx >= state.turnOrder.length) {
      nextIdx = 0;
      nextRound += 1;
    }
    const cand = nextCombatants[state.turnOrder[nextIdx]];
    if (cand && !cand.isDead) {
      nextCombatants[cand.instanceId] = {
        ...cand,
        turnEconomy: makeFreshTurnEconomy(cand.speedFt),
      };
      break;
    }
  }

  return {
    ...state,
    round: nextRound,
    activeTurnIndex: nextIdx,
    combatants: nextCombatants,
  };
}

export function checkEncounterOutcome(
  combatants: Record<string, CombatantState>,
): CombatOutcome {
  const list = Object.values(combatants);
  const enemiesAlive = list.some((c) => c.team === 'enemy' && !c.isDead);
  const partyAble = list.some((c) => c.team === 'party' && !c.isDead && !c.isUnconscious);
  if (!enemiesAlive) return 'party_victory';
  if (!partyAble) return 'party_defeat';
  return 'ongoing';
}

/**
 * Roll defeated monsters' loot tables using d100 checks to yield real apothecary
 * ingredients (`HerbId`) and any fixed guardian `RelicId`.
 */
export function rollMonsterLoot(
  defeatedMonsters: MonsterStatBlock[],
  rng: () => number = Math.random,
): RolledLootBundle {
  const herbTotals = new Map<HerbId, number>();
  const relicSet = new Set<RelicId>();
  let totalXp = 0;

  for (const monster of defeatedMonsters) {
    totalXp += monster.xpValue;
    if (monster.guaranteedRelicId) {
      relicSet.add(monster.guaranteedRelicId);
    }
    for (const drop of monster.lootTable) {
      const pctRoll = rollD100(rng);
      if (pctRoll <= Math.round(drop.dropChance * 100)) {
        const span = Math.max(0, drop.maxQty - drop.minQty);
        const qty = drop.minQty + (span > 0 ? rollDie(span + 1, rng) - 1 : 0);
        if (qty > 0) {
          herbTotals.set(drop.herbId, (herbTotals.get(drop.herbId) || 0) + qty);
        }
      }
    }
  }

  return {
    herbs: Array.from(herbTotals.entries()).map(([herbId, amount]) => ({ herbId, amount })),
    relicIds: Array.from(relicSet.values()),
    totalXp,
  };
}
