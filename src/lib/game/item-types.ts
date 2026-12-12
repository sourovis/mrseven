import type { Rarity, RarityConfig } from "./rarity";
import type { StatKey } from "./types";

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
}

export type ItemCategory =
  | "Weapon"
  | "Armor"
  | "Accessory"
  | "Consumable"
  | "Material"
  | "QuestItem"
  | "Special"
  | "Other";

export interface WeaponStats {
  physicalAttack?: number;
  magicalAttack?: number;
  attackSpeed?: number;
  criticalChance?: number;
  criticalDamage?: number;
}

export interface ArmorStats {
  defense?: number;
  physicalAttack?: number;
  magicalAttack?: number;
}

export interface AccessoryStats {
  strength?: number;
  agility?: number;
  vitality?: number;
  intelligence?: number;
  perception?: number;
  willpower?: number;
  criticalChance?: number;
  criticalDamage?: number;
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

export interface EquippableItem extends ItemBase {
  equipmentType?: "Weapon" | "Armor" | "Accessory";
  compatibleSlots: EquipmentSlot[];
  requiredLevel: number;
  requiredRank?: Rank;
  requiredClass?: string | null;
  requiredEnhancementLevel?: number;
  requiredPowerSystem?: PowerSystem[];
  stats: EquipmentStats;
  enhancementLevel: number;
  maxEnhancementLevel: number;
  level: number;
  maxLevel: number;
  isEquipped: boolean;
  favorite: boolean;
  locked: boolean;
}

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

export interface EquipmentSlotConfig {
  slot: EquipmentSlot;
  label: string;
  category: ItemCategory[];
  allowedTypes?: ("Weapon" | "Armor" | "Accessory")[];
  description: string;
}

export const EQUIPMENT_SLOTS: EquipmentSlotConfig[] = [
  {
    slot: "MainWeapon",
    label: "Main Weapon",
    category: ["Weapon"],
    allowedTypes: ["Weapon"],
    description: "Primary weapon slot",
  },
  {
    slot: "OffHand",
    label: "Off-hand",
    category: ["Weapon", "Shield"],
    allowedTypes: ["Weapon", "Shield"],
    description: "Secondary weapon or shield slot",
  },
  {
    slot: "Head",
    label: "Head",
    category: ["Armor"],
    allowedTypes: ["Armor"],
    description: "Helmet or headgear",
  },
  {
    slot: "Chest",
    label: "Chest",
    category: ["Armor"],
    allowedTypes: ["Armor"],
    description: "Chest armor or body protection",
  },
  {
    slot: "Hands",
    label: "Hands",
    category: ["Armor"],
    allowedTypes: ["Armor"],
    description: "Gloves or hand protection",
  },
  {
    slot: "Legs",
    label: "Legs",
    category: ["Armor"],
    allowedTypes: ["Armor"],
    description: "Leg armor or greaves",
  },
  {
    slot: "Feet",
    label: "Feet",
    category: ["Armor"],
    allowedTypes: ["Armor"],
    description: "Boots or footwear",
  },
  {
    slot: "Accessory1",
    label: "Accessory 1",
    category: ["Accessory"],
    allowedTypes: ["Accessory"],
    description: "First accessory slot",
  },
  {
    slot: "Accessory2",
    label: "Accessory 2",
    category: ["Accessory"],
    allowedTypes: ["Accessory"],
    description: "Second accessory slot",
  },
];

export interface ConsumableItem extends ItemBase {
  consumeAction: "use" | "drink" | "apply";
  effect: {
    type: "stat" | "heal" | "energy" | "custom";
    description: string;
    statChanges?: Partial<Record<StatKey, number>>;
    healAmount?: number;
    energyRestore?: number;
  };
  stackable: boolean;
}

export interface MaterialItem extends ItemBase {
  isStackable: boolean;
  stackGroup?: string;
  craftingRecipes?: string[];
}

export interface QuestItemItem extends ItemBase {
  questId: string;
  questTitle: string;
  isRequired: boolean;
}

export interface SpecialItem extends ItemBase {
  specialType: "currency" | "key" | "token" | "material";
  specialProperties?: Record<string, unknown>;
}

export interface OwnedItem {
  id: string;
  baseId: string; // Reference to the item definition
  name: string;
  rarity: Rarity;
  category: ItemCategory;
  quantity: number;
  itemLevel?: number;
  enhancementLevel?: number;
  equipmentLevel?: number;
  isEquipped: boolean;
  favorite: boolean;
  locked: boolean;
  attributes?: Record<string, number>;
  stats?: EquipmentStats;
  acquiredAt?: string;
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
    materialsUsed?: string[];
  }>;
}

export interface EquippedItem extends OwnedItem {
  slot: EquipmentSlot;
}