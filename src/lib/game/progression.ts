import { RANK_MULTIPLIER } from "./catalog";
import type { DungeonDefinition, PlayerSave } from "./types";

export function experienceRequired(level: number): number {
  return Math.max(100, Math.floor(level) * 100);
}

export function calculateDungeonRewards(
  dungeon: DungeonDefinition,
  dungeonLevel: number,
  mutationMultiplier = 1,
) {
  const levelScale = 1 + 0.2 * Math.max(0, dungeonLevel - 1);
  const rankScale = RANK_MULTIPLIER[dungeon.rank] ?? 1;
  const scale = levelScale * rankScale * mutationMultiplier;
  return {
    exp: Math.round(dungeon.baseExp * scale),
    gold: Math.round(dungeon.baseGold * scale),
    dungeonCoins: Math.max(1, Math.round(dungeonLevel * rankScale * mutationMultiplier)),
  };
}

export function applyExperience(save: PlayerSave, amount: number): PlayerSave {
  let level = save.player.level;
  let xp = save.player.xp + Math.max(0, Math.floor(amount));
  let statPoints = save.player.statPoints;

  while (xp >= experienceRequired(level)) {
    xp -= experienceRequired(level);
    level += 1;
    statPoints += 5;
  }

  return {
    ...save,
    player: { ...save.player, level, xp, statPoints },
    updatedAt: new Date().toISOString(),
  };
}
