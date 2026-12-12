export type Rarity =
  | "Common"
  | "Uncommon"
  | "Rare"
  | "Epic"
  | "Legendary"
  | "Mythic"
  | "Divine"
  | "Transcendent";

export const RARITY_ORDER: Rarity[] = [
  "Common",
  "Uncommon",
  "Rare",
  "Epic",
  "Legendary",
  "Mythic",
  "Divine",
  "Transcendent",
];

export interface RarityConfig {
  label: string;
  color: string;
  glowColor: string;
  borderColor: string;
  backgroundColor: string;
  textColor: string;
  dropWeight: number;
  upgradeCostMultiplier: number;
  enhancementCostMultiplier: number;
  dismantleMaterialMultiplier: number;
  minItemLevel: number;
  maxItemLevel: number;
  canEvolve: boolean;
  evolutionRarity?: Rarity;
}

export const RARITY_CONFIG: Record<Rarity, RarityConfig> = {
  Common: {
    label: "Common",
    color: "#9ca3af",
    glowColor: "#9ca3af44",
    borderColor: "#9ca3af55",
    backgroundColor: "#1f2937",
    textColor: "#d1d5db",
    dropWeight: 100,
    upgradeCostMultiplier: 1,
    enhancementCostMultiplier: 1,
    dismantleMaterialMultiplier: 0.5,
    minItemLevel: 1,
    maxItemLevel: 10,
    canEvolve: false,
  },
  Uncommon: {
    label: "Uncommon",
    color: "#22c55e",
    glowColor: "#22c55e44",
    borderColor: "#22c55e55",
    backgroundColor: "#14532d",
    textColor: "#86efac",
    dropWeight: 50,
    upgradeCostMultiplier: 1.5,
    enhancementCostMultiplier: 1.25,
    dismantleMaterialMultiplier: 0.75,
    minItemLevel: 5,
    maxItemLevel: 20,
    canEvolve: true,
    evolutionRarity: "Rare",
  },
  Rare: {
    label: "Rare",
    color: "#3b82f6",
    glowColor: "#3b82f644",
    borderColor: "#3b82f655",
    backgroundColor: "#1e3a5f",
    textColor: "#93c5fd",
    dropWeight: 20,
    upgradeCostMultiplier: 2.25,
    enhancementCostMultiplier: 1.75,
    dismantleMaterialMultiplier: 1,
    minItemLevel: 10,
    maxItemLevel: 35,
    canEvolve: true,
    evolutionRarity: "Epic",
  },
  Epic: {
    label: "Epic",
    color: "#a855f7",
    glowColor: "#a855f744",
    borderColor: "#a855f755",
    backgroundColor: "#4c1d95",
    textColor: "#d8b4fe",
    dropWeight: 8,
    upgradeCostMultiplier: 3.5,
    enhancementCostMultiplier: 2.5,
    dismantleMaterialMultiplier: 1.5,
    minItemLevel: 20,
    maxItemLevel: 55,
    canEvolve: true,
    evolutionRarity: "Legendary",
  },
  Legendary: {
    label: "Legendary",
    color: "#f59e0b",
    glowColor: "#f59e0b44",
    borderColor: "#f59e0b55",
    backgroundColor: "#78350f",
    textColor: "#fde047",
    dropWeight: 3,
    upgradeCostMultiplier: 5,
    enhancementCostMultiplier: 3.5,
    dismantleMaterialMultiplier: 2,
    minItemLevel: 35,
    maxItemLevel: 80,
    canEvolve: true,
    evolutionRarity: "Mythic",
  },
  Mythic: {
    label: "Mythic",
    color: "#ec4899",
    glowColor: "#ec489944",
    borderColor: "#ec489955",
    backgroundColor: "#831843",
    textColor: "#f9a8d4",
    dropWeight: 1,
    upgradeCostMultiplier: 8,
    enhancementCostMultiplier: 5,
    dismantleMaterialMultiplier: 3,
    minItemLevel: 55,
    maxItemLevel: 110,
    canEvolve: true,
    evolutionRarity: "Divine",
  },
  Divine: {
    label: "Divine",
    color: "#06b6d4",
    glowColor: "#06b6d444",
    borderColor: "#06b6d455",
    backgroundColor: "#0e7490",
    textColor: "#67e8f9",
    dropWeight: 0.5,
    upgradeCostMultiplier: 13,
    enhancementCostMultiplier: 8,
    dismantleMaterialMultiplier: 5,
    minItemLevel: 80,
    maxItemLevel: 150,
    canEvolve: true,
    evolutionRarity: "Transcendent",
  },
  Transcendent: {
    label: "Transcendent",
    color: "#ffffff",
    glowColor: "#fff444",
    borderColor: "#ffffffff",
    backgroundColor: "#1a1a2e",
    textColor: "#ffffff",
    dropWeight: 0.1,
    upgradeCostMultiplier: 21,
    enhancementCostMultiplier: 13,
    dismantleMaterialMultiplier: 8,
    minItemLevel: 120,
    maxItemLevel: 200,
    canEvolve: false,
  },
};

export function getRarityConfig(rarity: Rarity): RarityConfig {
  return RARITY_CONFIG[rarity];
}

export function getRarityIndex(rarity: Rarity): number {
  return RARITY_ORDER.indexOf(rarity);
}

export function compareRarity(a: Rarity, b: Rarity): number {
  return getRarityIndex(a) - getRarityIndex(b);
}

export function getRarityFromIndex(index: number): Rarity {
  return RARITY_ORDER[Math.max(0, Math.min(index, RARITY_ORDER.length - 1))];
}

export function getRarityCssClass(rarity: Rarity): string {
  return `rarity-${rarity.toLowerCase()}`;
}

export function getRarityBadgeStyle(rarity: Rarity): React.CSSProperties {
  const config = RARITY_CONFIG[rarity];
  return {
    borderColor: config.borderColor,
    backgroundColor: config.backgroundColor,
    color: config.textColor,
  } as React.CSSProperties;
}