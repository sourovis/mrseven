import type { PlayerSave } from "./types";
import { createInitialGameState } from "@/store/initial-state";

export function createNewPlayerSave(): PlayerSave {
  // Create with new structured format, then migrate through createInitialGameState
  const baseSave: PlayerSave = {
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
    // New structured format
    inventory: [],
    equipped: [],
    storage: [],
    // Keep backward compatibility for old saves
    inventorySummary: {},
    updatedAt: new Date().toISOString(),
    legacyData: {
      // Store old inventory data for reference
      originalInventoryFormat: "Record<string, number>",
    },
  };

  // Initialize game state which will handle the format transition
  return createInitialGameState(baseSave);
}