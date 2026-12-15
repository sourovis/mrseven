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

    // Inventory and Equipment Mutators - synchronous functions returning new PlayerSave
    addItem: (baseId: string, quantity?: number) => PlayerSave;
    removeItem: (baseId: string, quantity?: number) => PlayerSave;
    toggleFavorite: (baseId: string) => PlayerSave;
    toggleLock: (baseId: string) => PlayerSave;
    useConsumable: (baseId: string) => PlayerSave;
    equipItem: (baseId: string, slot?: string) => PlayerSave;
    unequipItem: (slot: string) => PlayerSave;
    moveToStorage: (baseId: string) => PlayerSave;
    retrieveFromStorage: (baseId: string) => PlayerSave;
    sellItem: (baseId: string, quantity?: number) => PlayerSave;
    dismantleItem: (baseId: string) => PlayerSave;
    upgradeLevel: (baseId: string) => PlayerSave;
    enhanceEquipment: (baseId: string) => PlayerSave;
    evolveEquipment: (baseId: string) => PlayerSave;
    updateWeaponMastery: (baseId: string, expGain: number) => PlayerSave;
    setQuantity: (baseId: string, quantity: number) => PlayerSave;
}

export const GameContext =
    createContext<GameContextValue | null>(null);