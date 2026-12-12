
import { createContext } from "react";
import type {
    PlayerSave,
    PowerSystem,
    StatKey,
} from "@/lib/game/types";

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

    update: (
        mutator: (current: PlayerSave) => PlayerSave
    ) => void;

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
}

export const GameContext =
    createContext<GameContextValue | null>(null);
