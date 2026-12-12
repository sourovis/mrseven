export const POWER_SYSTEMS = [
  "Pathways",
  "Magic",
  "Spiritual Energy",
  "Chakra",
  "Devil Fruits",
  "Cursed Energy",
  "Alchemy",
  "Reiatsu & Zanpakutō",
  "Ki",
  "Nen",
  "Trion",
  "Rukh & Magoi",
] as const;

export type PowerSystem = (typeof POWER_SYSTEMS)[number];
export type StatKey = "STR" | "AGI" | "VIT" | "INT" | "PER" | "WIL";
export type Rank = "F" | "E" | "D" | "C" | "B" | "A" | "S" | "SS" | "SSS" | "EX";

export interface SkillDefinition {
  id: string;
  name: string;
  source: string;
  system: PowerSystem;
  rank: Rank;
  requiredLevel: number;
  skillCoinCost: number;
  kind: string;
  description: string;
}

export interface OwnedSkill {
  id: string;
  name: string;
  system: PowerSystem;
  rank: Rank;
  mastery: number;
  source: string;
  requiredLevel: number;
}

export interface DungeonProgress {
  level: number;
  clears: number;
  lastBossClearDay: number;
}

export interface PlayerSave {
  version: number;
  player: {
    level: number;
    xp: number;
    rankIndex: number;
    className: string | null;
    job: string | null;
    title: string;
    stats: Record<StatKey, number>;
    statPoints: number;
  };
  currencies: {
    gold: number;
    silver: number;
    skillCoins: number;
    dungeonCoins: number;
    evolutionCores: number;
    awakeningCores: number;
    mythicCrystals: number;
  };
  awakenedSystems: PowerSystem[];
  energy: Partial<Record<PowerSystem, number>>;
  skills: OwnedSkill[];
  equippedSkillIds: string[];
  dungeons: Record<string, DungeonProgress>;
  inventory: Record<string, number>;
  quests: { id: string; title: string; description: string; completed?: boolean; reward?: { exp?: number; gold?: number } | null; }[];
  territory: {
    fireLevel: number;
    waterLevel: number;
    windLevel: number;
    earthLevel: number;
  };
  creatorId: string;
  updatedAt: string;
  legacyData?: Record<string, unknown>;
}

export interface DungeonDefinition {
  id: string;
  name: string;
  rank: Rank;
  requiredLevel: number;
  baseExp: number;
  baseGold: number;
  description: string;
  boss: string;
}
