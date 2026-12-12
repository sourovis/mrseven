import type { Rarity } from "./rarity";
export type { Rarity };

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

export type ItemCategory =
  | "Weapon"
  | "Armor"
  | "Accessory"
  | "Consumable"
  | "Material"
  | "QuestItem"
  | "Special"
  | "Other";

export type EquipmentSlot =
  | "MainWeapon"
  | "OffHand"
  | "Head"
  | "Chest"
  | "Hands"
  | "Legs"
  | "Feet"
  | "Accessory1"
  | "Accessory2";

export interface ItemAttribute {
  key: StatKey;
  value: number;
  description?: string;
}

export interface ItemBase {
  id: string;
  name: string;
  description: string;
  category: ItemCategory;
  rarity: Rarity;
  itemLevel?: number;
  quantity?: number;
  icon?: string;
  acquisitionSource?: string;
  value?: number;
  usageRestrictions?: string[];
  specialAttributes?: Record<string, unknown>;
  requiredLevel?: number;
  requiredRank?: number;
  requiredClass?: string | null;
  requiredEnhancementLevel?: number;
  requiredPowerSystem?: PowerSystem[];
  stats?: EquipmentStats;
}

export interface EquipmentStats {
  physicalAttack?: number;
  magicalAttack?: number;
  defense?: number;
  strength?: number;
  agility?: number;
  vitality?: number;
  intelligence?: number;
  perception?: number;
  willpower?: number;
  criticalChance?: number;
  criticalDamage?: number;
  attackSpeed?: number;
  movementSpeed?: number;
  healthBonus?: number;
  energyCapacityBonus?: number;
}

export interface OwnedItem {
  id: string;
  baseId: string;
  name: string;
  rarity: Rarity;
  category: ItemCategory;
  quantity: number;
  itemLevel?: number;
  enhancementLevel?: number;
  isEquipped: boolean;
  favorite: boolean;
  locked: boolean;
  attributes?: Record<string, number>;
  stats?: EquipmentStats;
  acquiredAt?: string;
  requiredLevel?: number;
  requiredRank?: number;
  requiredClass?: string | null;
  requiredEnhancementLevel?: number;
  requiredPowerSystem?: PowerSystem[];
  enhancementHistory?: Array<{
    level: number;
    date: string;
    cost: number;
    materialUsed?: string;
  }>;
  evolutionHistory?: Array<{
    fromRarity: Rarity;
    toRarity: Rarity;
    date: string;
    cost: number;
  }>;
}

export interface EquippedItem extends OwnedItem {
  slot: EquipmentSlot;
}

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
  inventory: OwnedItem[];
  equipped: EquippedItem[];
  storage: OwnedItem[];
  inventorySummary?: Record<string, number>;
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