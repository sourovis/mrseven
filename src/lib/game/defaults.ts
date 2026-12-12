import type { PlayerSave } from "./types";

export function createNewPlayerSave(): PlayerSave {
  return {
    version: 1,
    creatorId: "",
    player: {
      level: 1,
      xp: 0,
      rankIndex: 0,
      className: null,
      job: null,
      title: "Newcomer",
      stats: { STR: 10, AGI: 10, VIT: 10, INT: 10, PER: 10, WIL: 10 },
      statPoints: 0,
    },
    currencies: {
      gold: 250,
      silver: 500,
      skillCoins: 3,
      dungeonCoins: 0,
      evolutionCores: 1,
      awakeningCores: 2,
      mythicCrystals: 0,
    },
    awakenedSystems: [],
    energy: {},
    skills: [],
    equippedSkillIds: [],
    dungeons: {
      "goblin-warrens": { level: 1, clears: 0, lastBossClearDay: 0 },
      "cursed-ruins": { level: 1, clears: 0, lastBossClearDay: 0 },
      "frozen-depths": { level: 1, clears: 0, lastBossClearDay: 0 },
    },
    inventory: { "Health Potion": 2, "Iron Ore": 3, "Healing Herb": 2 },
    quests: [],
    territory: {
      fireLevel: 1,
      waterLevel: 1,
      windLevel: 1,
      earthLevel: 1,
    },
    updatedAt: new Date().toISOString(),
  };
}
