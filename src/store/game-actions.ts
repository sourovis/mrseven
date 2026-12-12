import type {
  PlayerSave,
  OwnedItem,
  EquippedItem,
  EquipmentSlot,
  Rarity,
  ItemCategory,
  StatKey,
  ItemBase,
  EquipmentStats,
} from "@/lib/game/types";

import { getRarityConfig, getRarityIndex, RARITY_ORDER } from "@/lib/game/rarity";
import { ITEM_CATALOG } from "@/lib/game/item-catalog";

/**
 * Types used internally - catalog imported lazily to avoid circular deps
 */

// Item catalog - imported dynamically in functions that need it
// to avoid circular dependency issues at module load time

/**
 * Finds an item in the inventory by its baseId.
 */
function findItemByBaseId(inventory: OwnedItem[], baseId: string): OwnedItem | undefined {
  return inventory.find((item) => item.baseId === baseId);
}

/**
 * Finds an equipped item by slot.
 */
function findEquippedBySlot(equipped: EquippedItem[], slot: EquipmentSlot): EquippedItem | undefined {
  return equipped.find((item) => item.slot === slot);
}

/**
 * Checks if an item can be equipped in a slot (level, rank, class, etc.)
 */
function canEquipItem(
  item: OwnedItem,
  slot: EquipmentSlot,
  save: PlayerSave
): { canEquip: boolean; reason?: string } {
  // Check if already equipped in another slot
  const alreadyEquipped = save.equipped.some((eq) => eq.baseId === item.baseId && eq.slot !== slot);
  if (alreadyEquipped) {
    return { canEquip: false, reason: "This item is already equipped in another slot." };
  }

  // Check required level
  if (item.requiredLevel !== undefined && save.player.level < item.requiredLevel) {
    return { canEquip: false, reason: `Required level: ${item.requiredLevel}.` };
  }

  // Check required rank
  if (item.requiredRank !== undefined && save.player.rankIndex !== undefined) {
    if (save.player.rankIndex < item.requiredRank) {
      return { canEquip: false, reason: `Required rank: ${item.requiredRank}-Rank.` };
    }
  }

  // Check required class
  if (item.requiredClass && save.player.className !== item.requiredClass) {
    return { canEquip: false, reason: `Required class: ${item.requiredClass}.` };
  }

  // Check required enhancement level
  if (item.requiredEnhancementLevel !== undefined && (item.enhancementLevel ?? 0) < item.requiredEnhancementLevel) {
    return { canEquip: false, reason: `Required enhancement level: ${item.requiredEnhancementLevel}.` };
  }

  // Check required power system
  if (item.requiredPowerSystem && save.awakenedSystems) {
    const missingSystems = item.requiredPowerSystem.filter((s) => !save.awakenedSystems.includes(s));
    if (missingSystems.length > 0) {
      return { canEquip: false, reason: `Required power system(s): ${missingSystems.join(", ")}.` };
    }
  }

  return { canEquip: true };
}

/**
 * Applies equipment stats to the player (additive bonuses)
 */
function applyEquipmentStats(
  save: PlayerSave,
  equipped: EquippedItem[],
  add: boolean = true
): PlayerSave {
  const modifier = add ? 1 : -1;
  const stats = { ...save.player.stats };

  for (const item of equipped) {
    if (!item.stats) continue;
    for (const [key, value] of Object.entries(item.stats) as [string, number][]) {
      const statKey = key as StatKey;
      if (statKey in stats) {
        stats[statKey] = Math.max(0, stats[statKey] + value * modifier);
      }
    }
  }

  return {
    ...save,
    player: {
      ...save.player,
      stats,
    },
  };
}

/**
 * Creates an initial owned item state with defaults.
 */
const initialItemState: OwnedItem = {
  id: "",
  baseId: "",
  name: "",
  rarity: "Common",
  category: "Other",
  quantity: 1,
  isEquipped: false,
  favorite: false,
  locked: false,
  attributes: undefined,
  stats: undefined,
  acquiredAt: undefined,
  enhancementHistory: undefined,
  evolutionHistory: undefined,
};

/**
 * Creates an initial owned item from a base item definition.
 */
function createInitialOwnedItem(
  base: ItemBase,
  quantity: number = 1
): OwnedItem {
  return {
    id: base.id,
    baseId: base.id,
    name: base.name,
    rarity: base.rarity,
    category: base.category,
    quantity,
    isEquipped: false,
    favorite: false,
    locked: false,
    attributes: undefined,
    stats: undefined,
    acquiredAt: undefined,
    enhancementHistory: undefined,
    evolutionHistory: undefined,
  };
}

/**
 * Creates the initial game state from a save.
 */
export function createGameState(save: PlayerSave): import("./game-reducer").GameState {
  // Initialize inventory, equipped, and storage from save
  // If save has the old format (inventory: Record<string, number>), convert it
  let inventory: OwnedItem[] = [];
  let equipped: EquippedItem[] = [];
  let storage: OwnedItem[] = [];

  // Handle backward compatibility - if save has old inventory format
  if (save.inventory && typeof save.inventory === "object" && !Array.isArray(save.inventory)) {
    // Old format: inventory: Record<string, number>
    // Convert to new format with default items
    const oldInventory = save.inventory as Record<string, number>;
    // We'll leave it empty for now, the migration logic in GameProvider or addItem will handle it
    inventory = [];
  } else if (save.inventory && Array.isArray(save.inventory)) {
    inventory = save.inventory.map((item) => ({
      ...initialItemState,
      ...item,
      rarity: item.rarity ?? "Common",
      category: item.category ?? "Other",
    }));
  }

  if (save.equipped && Array.isArray(save.equipped)) {
    equipped = save.equipped.map((item) => ({
      ...initialItemState,
      ...item,
      isEquipped: true,
      slot: item.slot ?? "MainWeapon",
    }));
  }

  if (save.storage && Array.isArray(save.storage)) {
    storage = save.storage.map((item) => ({
      ...initialItemState,
      ...item,
    }));
  }

  return {
    save: {
      ...save,
      inventory,
      equipped,
      storage,
      updatedAt: save.updatedAt ?? new Date().toISOString(),
    },
    saveStatus: "loading",
    message: "System initialized. Welcome, Player.",
    busyAction: false,
  };
}

/**
 * Game state reducer.
 */
export function gameReducer(
  state: import("./game-reducer").GameState,
  action: import("./game-reducer").GameAction
): import("./game-reducer").GameState {
  switch (action.type) {
    case "UPDATE_SAVE":
      return {
        ...state,
        save: {
          ...state.save,
          ...action.updater(state.save),
          updatedAt: new Date().toISOString(),
        },
      };

    case "REPLACE_SAVE":
      return {
        ...state,
        save: action.save,
      };

    case "SET_MESSAGE":
      return {
        ...state,
        message: action.message,
      };

    case "SET_SAVE_STATUS":
      return {
        ...state,
        saveStatus: action.status,
      };

    case "SET_BUSY":
      return {
        ...state,
        busyAction: action.value,
      };

    default:
      return state;
  }
}

/**
 * Central mutator functions for inventory and equipment operations.
 * These are pure functions that take the current save and return a new save.
 * Functions that need the item catalog use dynamic imports.
 */

export const inventoryMutators = {
  /**
   * Add an item to the inventory (or increase quantity if it already exists).
   */
  addItem: (save: PlayerSave, baseId: string, quantity: number = 1): PlayerSave => {
    const itemDef = ITEM_CATALOG.find((item) => item.id === baseId);
    if (!itemDef) return save;

    const existingItem = save.inventory.find(
      (item) => item.baseId === baseId && !item.isEquipped
    );

    const newInventory = [...save.inventory];

    if (existingItem && (itemDef.category === "Consumable" || itemDef.category === "Material")) {
      // Update quantity for stackables
      return {
        ...save,
        inventory: save.inventory.map((item) => {
          if (item.baseId === baseId && !item.isEquipped) {
            return {
              ...item,
              quantity: (item.quantity ?? 1) + quantity,
            };
          }
          return item;
        }),
      };
    }

    // Add new item
    const newItem = createInitialOwnedItem(itemDef, quantity);
    newInventory.push(newItem);

    return {
      ...save,
      inventory: newInventory,
    };
  },

  /**
   * Remove an item from inventory (decrease quantity or remove entirely).
   */
  removeItem: (save: PlayerSave, baseId: string, quantity: number = 1): PlayerSave => {
    const existingItem = save.inventory.find(
      (item) => item.baseId === baseId && !item.isEquipped && !item.locked
    );

    if (!existingItem) {
      return save;
    }

    if ((existingItem.quantity ?? 1) <= quantity) {
      const newInventory = save.inventory.filter(
        (item) => !(item.baseId === baseId && !item.isEquipped && !item.locked)
      );
      return {
        ...save,
        inventory: newInventory,
      };
    }

    const newInventory = save.inventory.map((item) => {
      if (item.baseId === baseId && !item.isEquipped && !item.locked) {
        return {
          ...item,
          quantity: (item.quantity ?? 1) - quantity,
        };
      }
      return item;
    });

    return {
      ...save,
      inventory: newInventory,
    };
  },

  /**
   * Toggle favorite status for an item.
   */
  toggleFavorite: (save: PlayerSave, baseId: string): PlayerSave => {
    const newInventory = save.inventory.map((item) => {
      if (item.baseId === baseId) {
        return {
          ...item,
          favorite: !item.favorite,
        };
      }
      return item;
    });

    return {
      ...save,
      inventory: newInventory,
    };
  },

  /**
   * Toggle locked status for an item.
   */
  toggleLock: (save: PlayerSave, baseId: string): PlayerSave => {
    const newInventory = save.inventory.map((item) => {
      if (item.baseId === baseId) {
        return {
          ...item,
          locked: !item.locked,
        };
      }
      return item;
    });

    return {
      ...save,
      inventory: newInventory,
    };
  },

  /**
   * Use a consumable item (decreases quantity).
   */
  useConsumable: (save: PlayerSave, baseId: string): PlayerSave => {
    const existingItem = save.inventory.find(
      (item) => item.baseId === baseId && !item.isEquipped && item.category === "Consumable"
    );

    if (!existingItem) {
      return save;
    }

    return inventoryMutators.removeItem(save, baseId, 1);
  },

  /**
   * Equip an item in the appropriate slot.
   */
  equipItem: (save: PlayerSave, baseId: string, slot: EquipmentSlot): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId && !i.isEquipped);
    if (!item) {
      return save;
    }

    // Check if item can be equipped in this slot
    const canEq = canEquipItem(item, slot, save);
    if (!canEq.canEquip) {
      return save;
    }

    // 1. Unequip whatever is in that slot
    let currentSave = save;
    const itemInSlot = save.equipped.find((eq) => eq.slot === slot);
    if (itemInSlot) {
      currentSave = inventoryMutators.unequipItem(currentSave, slot);
    }

    // 2. Mark item as equipped in inventory and add to equipped array
    const newInventory = currentSave.inventory.map((i) => {
      if (i.baseId === baseId && !i.isEquipped) {
        return { ...i, isEquipped: true };
      }
      return i;
    });

    const itemDef = ITEM_CATALOG.find((i) => i.id === baseId);
    const newStats = itemDef?.stats ?? {};

    const equippedItem: EquippedItem = {
      ...item,
      isEquipped: true,
      slot,
      stats: newStats as EquipmentStats,
    };

    const newEquipped = [...currentSave.equipped, equippedItem];

    // 3. Update stats (additive)
    const afterStats = applyEquipmentStats({
      ...currentSave,
      inventory: newInventory,
      equipped: newEquipped,
    }, [equippedItem], true);

    return afterStats;
  },

  /**
   * Unequip an item from a slot.
   */
  unequipItem: (save: PlayerSave, slot: EquipmentSlot): PlayerSave => {
    const equippedItem = save.equipped.find((eq) => eq.slot === slot);
    if (!equippedItem) {
      return save;
    }

    const newEquipped = save.equipped.filter((eq) => eq.slot !== slot);
    const newInventory = save.inventory.map((i) => {
      if (i.baseId === equippedItem.baseId) {
        return { ...i, isEquipped: false };
      }
      return i;
    });

    // 3. Update stats (remove)
    const afterStats = applyEquipmentStats({
      ...save,
      inventory: newInventory,
      equipped: newEquipped,
    }, [equippedItem], false);

    return afterStats;
  },

  /**
   * Move item from inventory to storage.
   */
  moveToStorage: (save: PlayerSave, baseId: string): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId && !i.isEquipped);
    if (!item) {
      return save;
    }

    const newInventory = save.inventory.filter((i) => !(i.baseId === baseId && !i.isEquipped));
    const newStorage = [...save.storage, { ...item, isEquipped: false }];

    return {
      ...save,
      inventory: newInventory,
      storage: newStorage,
    };
  },

  /**
   * Retrieve item from storage to inventory.
   */
  retrieveFromStorage: (save: PlayerSave, baseId: string): PlayerSave => {
    const item = save.storage.find((i) => i.baseId === baseId);
    if (!item) {
      return save;
    }

    const newStorage = save.storage.filter((i) => i.baseId !== baseId);
    const newInventory = [...save.inventory, { ...item, isEquipped: false }];

    return {
      ...save,
      storage: newStorage,
      inventory: newInventory,
    };
  },

  /**
   * Sell an item to NPC.
   */
  sellItem: (save: PlayerSave, baseId: string, quantity: number = 1): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId && !i.isEquipped && !i.locked);
    if (!item) {
      return save;
    }

    const itemDef = ITEM_CATALOG.find((i) => i.id === baseId);
    const value = itemDef?.value ?? 0;
    const goldGain = value * quantity;

    const afterRemove = inventoryMutators.removeItem(save, baseId, quantity);
    return {
      ...afterRemove,
      currencies: {
        ...afterRemove.currencies,
        gold: afterRemove.currencies.gold + goldGain,
      },
    };
  },

  /**
   * Dismantle equipment to generate materials.
   */
  dismantleItem: (save: PlayerSave, baseId: string): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId && !i.isEquipped && !i.locked);
    if (!item) {
      return save;
    }

    const afterRemove = inventoryMutators.removeItem(save, baseId, 1);
    // Give some basic material
    return inventoryMutators.addItem(afterRemove, "iron-ore", 2);
  },

  /**
   * Upgrade equipment level.
   */
  upgradeLevel: (save: PlayerSave, baseId: string): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId);
    if (!item) {
      return save;
    }

    if (item.category !== "Weapon" && item.category !== "Armor" && item.category !== "Accessory") {
      return save;
    }

    const rarityConfig = getRarityConfig(item.rarity);
    const maxLevel = rarityConfig.maxItemLevel;

    if ((item.itemLevel ?? 1) >= maxLevel) {
      return save;
    }

    const upgradeCost = Math.floor(100 * rarityConfig.upgradeCostMultiplier);
    if (save.currencies.gold < upgradeCost) {
      return save;
    }

    const newItemLevel = (item.itemLevel ?? 1) + 1;
    // Simple stat growth logic
    const newStats = { ...item.stats };

    const newInventory = save.inventory.map((i) => {
      if (i.baseId === baseId) {
        return {
          ...i,
          itemLevel: newItemLevel,
          stats: newStats as EquipmentStats,
        };
      }
      return i;
    });

    return {
      ...save,
      currencies: {
        ...save.currencies,
        gold: save.currencies.gold - upgradeCost,
      },
      inventory: newInventory,
    };
  },

  /**
   * Enhance equipment (increase enhancement level).
   */
  enhanceEquipment: (save: PlayerSave, baseId: string): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId);
    if (!item) {
      return save;
    }

    const rarityConfig = getRarityConfig(item.rarity);
    const maxEnhancement = 10;

    if ((item.enhancementLevel ?? 0) >= maxEnhancement) {
      return save;
    }

    const enhancementCost = Math.floor(500 * rarityConfig.enhancementCostMultiplier * ((item.enhancementLevel ?? 0) + 1));
    if (save.currencies.gold < enhancementCost) {
      return save;
    }

    const newEnhancementLevel = (item.enhancementLevel ?? 0) + 1;
    const newInventory = save.inventory.map((i) => {
      if (i.baseId === baseId) {
        return {
          ...i,
          enhancementLevel: newEnhancementLevel,
        };
      }
      return i;
    });

    return {
      ...save,
      currencies: {
        ...save.currencies,
        gold: save.currencies.gold - enhancementCost,
      },
      inventory: newInventory,
    };
  },

  /**
   * Evolve equipment (advance rarity and improve stats).
   */
  evolveEquipment: (save: PlayerSave, baseId: string): PlayerSave => {
    const item = save.inventory.find((i) => i.baseId === baseId);
    if (!item) {
      return save;
    }

    const rarityConfig = getRarityConfig(item.rarity);
    if (!rarityConfig.canEvolve || !rarityConfig.evolutionRarity) {
      return save;
    }

    const evolutionCost = Math.floor(2000 * rarityConfig.upgradeCostMultiplier);
    if (save.currencies.gold < evolutionCost || (save.currencies.evolutionCores ?? 0) < 1) {
      return save;
    }

    const newRarity = rarityConfig.evolutionRarity as Rarity;
    const newInventory = save.inventory.map((i) => {
      if (i.baseId === baseId) {
        return {
          ...i,
          rarity: newRarity,
          enhancementLevel: 0,
        };
      }
      return i;
    });

    return {
      ...save,
      currencies: {
        ...save.currencies,
        gold: save.currencies.gold - evolutionCost,
        evolutionCores: (save.currencies.evolutionCores ?? 0) - 1,
      },
      inventory: newInventory,
    };
  },

  /**
   * Update weapon mastery.
   */
  updateWeaponMastery: (save: PlayerSave, baseId: string, expGain: number): PlayerSave => {
    const newInventory = save.inventory.map((i) => {
      if (i.baseId === baseId && i.category === "Weapon") {
        return {
          ...i,
          // Mastery logic could be added here
        };
      }
      return i;
    });

    return {
      ...save,
      inventory: newInventory,
    };
  },

  /**
   * Set item quantity (for stackable items).
   */
  setQuantity: (save: PlayerSave, baseId: string, quantity: number): PlayerSave => {
    const newInventory = save.inventory.map((i) => {
      if (i.baseId === baseId) {
        return { ...i, quantity: Math.max(0, quantity) };
      }
      return i;
    });

    return {
      ...save,
      inventory: newInventory,
    };
  },
};

export const gameActions = {
  ...inventoryMutators,
};

/**
 * Generate stats based on equipment level
 */
function generateLevelStats(item: OwnedItem, level: number): EquipmentStats {
  const baseStats: EquipmentStats = {};

  // Scale stats based on level and rarity
  const rarityMultiplier = 1 + (getRarityIndex(item.rarity) * 0.15);

  // Generate primary stat based on item type
  if (item.category === "Weapon") {
    baseStats.physicalAttack = Math.floor(level * 2 * rarityMultiplier);
    baseStats.attackSpeed = Math.floor(0.1 * level);
  } else if (item.category === "Armor") {
    baseStats.defense = Math.floor(level * 3 * rarityMultiplier);
  } else if (item.category === "Accessory") {
    baseStats.strength = Math.floor(level * 1 * rarityMultiplier);
    baseStats.agility = Math.floor(level * 1 * rarityMultiplier);
  }

  return baseStats;
}

/**
 * Generate enhancement stats
 */
function generateEnhancementStats(item: OwnedItem, level: number): EquipmentStats {
  const baseStats: EquipmentStats = {};

  // Each enhancement level adds ~10% more stats
  const multiplier = 1 + (level * 0.1);

  if (item.category === "Weapon") {
    baseStats.physicalAttack = Math.floor(item.stats?.physicalAttack ?? 0 * multiplier);
    baseStats.criticalChance = Math.floor(0.5 * level);
  } else if (item.category === "Armor") {
    baseStats.defense = Math.floor((item.stats?.defense ?? 0) * multiplier);
    baseStats.movementSpeed = Math.floor(0.2 * level);
  } else if (item.category === "Accessory") {
    baseStats.strength = Math.floor((item.stats?.strength ?? 0) * multiplier);
    baseStats.criticalDamage = Math.floor(2 * level);
  }

  return baseStats;
}

/**
 * Generate evolution stats - improved stats based on new rarity
 */
function generateEvolutionStats(
  item: OwnedItem,
  newRarity: Rarity,
  newItemLevel: number
): EquipmentStats {
  const rarityConfig = getRarityConfig(newRarity);
  const baseStats: EquipmentStats = {};

  const rarityIndex = getRarityIndex(newRarity);
  const rarityMultiplier = 1 + (rarityIndex * 0.25);

  if (item.category === "Weapon") {
    baseStats.physicalAttack = Math.floor(newItemLevel * 3 * rarityMultiplier);
    baseStats.criticalChance = Math.floor(1 * rarityMultiplier);
    baseStats.criticalDamage = Math.floor(10 * rarityMultiplier);
  } else if (item.category === "Armor") {
    baseStats.defense = Math.floor(newItemLevel * 4 * rarityMultiplier);
    baseStats.magicalAttack = Math.floor(newItemLevel * 1 * rarityMultiplier);
  } else if (item.category === "Accessory") {
    baseStats.strength = Math.floor(newItemLevel * 2 * rarityMultiplier);
    baseStats.agility = Math.floor(newItemLevel * 2 * rarityMultiplier);
    baseStats.intelligence = Math.floor(newItemLevel * 1 * rarityMultiplier);
  }

  return baseStats;
}