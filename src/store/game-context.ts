import { createContext } from "react";
import type {
    PlayerSave,
    PowerSystem,
    StatKey,
} from "@/lib/game/types";

import { inventoryMutators } from "@/store/game-actions";

export type SaveStatus =
    | "loading"
    | "saved"
    | "saving"
    | "offline"
    | "error";

export type ShopReward =
    | "Health Potion"
    | "Energy Potion"
    | "Awakening Core"
    | "Evolution Core"
    | "Skill Coin Bundle";

export interface ShopPurchase {
    name: string;
    price: number;
    reward: ShopReward;
}

export interface GameContextValue {
    save: PlayerSave;
    saveStatus: SaveStatus;
    message: string;
    busyAction: boolean;

    update:
        | ((mutator: (current: PlayerSave) => PlayerSave) => void)
        | undefined;

    notify: (message: string) => void;
    addExperience: (amount: number) => void;

    awaken: (system: PowerSystem) => void;
    recoverSystemEnergy: (system: PowerSystem) => void;

    acquireSkill: (skillId: string) => void;
    toggleEquip: (skillId: string) => void;

    clearDungeon: (id: string) => void;
    upgradeDungeon: (id: string) => void;

    allocateStat: (key: StatKey) => void;
    attemptRankTest: () => void;
    chooseClass: (name: string) => void;

    purchaseShopItem: (item: ShopPurchase) => void;

    manualSave: () => Promise<void>;
    exportSave: () => void;
    importLegacyFile: (file: File | undefined) => Promise<void>;

    // Inventory and Equipment Mutators
    addItem: (baseId: string, quantity?: number) => Promise<void>;
    removeItem: (baseId: string, quantity?: number) => void;
    toggleFavorite: (baseId: string) => void;
    toggleLock: (baseId: string) => void;
    useConsumable: (baseId: string) => void;
    equipItem: (baseId: string, slot?: string) => Promise<void>;
    unequipItem: (slot: string) => void;
    moveToStorage: (baseId: string) => void;
    retrieveFromStorage: (baseId: string) => void;
    sellItem: (baseId: string, quantity?: number) => Promise<void>;
    dismantleItem: (baseId: string) => Promise<void>;
    upgradeLevel: (baseId: string) => void;
    enhanceEquipment: (baseId: string) => void;
    evolveEquipment: (baseId: string) => void;
    updateWeaponMastery: (baseId: string, expGain: number) => void;
    setQuantity: (baseId: string, quantity: number) => void;
}

export const GameContext =
    createContext<GameContextValue | null>(null);