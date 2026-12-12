"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

import type { PlayerSave, PowerSystem, StatKey } from "@/lib/game/types";

import { SKILL_CATALOG, DUNGEONS } from "@/lib/game/catalog";

import {
  applyExperience,
  calculateDungeonRewards,
} from "@/lib/game/progression";

import { createSaveService } from "@/lib/game/services/save-service";

import { GameContext } from "@/store/game-context";

import { createGameState, gameReducer } from "@/store/game-actions";

const RANK_REQUIREMENTS = [1, 5, 10, 20, 30, 40, 55, 70, 85, 100];

const DUNGEON_RANK_INDEX: Record<string, number> = {
  F: 0,
  E: 1,
  D: 2,
  C: 3,
  B: 4,
  A: 5,
  S: 6,
  SS: 7,
  SSS: 8,
  EX: 9,
};

interface GameProviderProps {
  children: ReactNode;
  initialSave: PlayerSave;
}

export function GameProvider({ children, initialSave }: GameProviderProps) {
  const [state, dispatch] = useReducer(
    gameReducer,
    initialSave,
    createGameState,
  );

  const { save } = state;

  const saveService = useMemo(() => createSaveService({
    debounceMs: 900,
    onSaved: () => {
      dispatch({ type: "SET_SAVE_STATUS", status: "saved" });
    },
    onError: () => {
      dispatch({ type: "SET_SAVE_STATUS", status: "error" });
    },
  }), []);

  const update = useCallback(
    (mutator: (current: PlayerSave) => PlayerSave) => {
      dispatch({ type: "UPDATE_SAVE", updater: mutator });
    },
    [],
  );

  const notify = useCallback((message: string) => {
    dispatch({ type: "SET_MESSAGE", message });
  }, []);

  // Local backup on every save change
  useEffect(() => {
    try {
      localStorage.setItem(
        "absolute-system-web-local-backup",
        JSON.stringify(save),
      );
    } catch {
      // Cloud storage remains the source of truth.
    }
  }, [save]);

  // Debounced autosave via save service
  useEffect(() => {
    saveService.scheduleAutosave(save);

    return () => {
      saveService.cancelAutosave();
    };
  }, [save, saveService]);

  const addExperience = useCallback(
    (amount: number) => {
      update((current) => applyExperience(current, amount));

      notify(`You gained ${amount} EXP.`);
    },
    [update, notify],
  );

  const awaken = useCallback(
    (system: PowerSystem) => {
      if (save.awakenedSystems.includes(system)) {
        notify(`${system} is already awakened.`);
        return;
      }

      if (save.currencies.awakeningCores < 1) {
        notify("You need an Awakening Core.");
        return;
      }

      update((current) => ({
        ...current,
        currencies: {
          ...current.currencies,
          awakeningCores: current.currencies.awakeningCores - 1,
        },
        awakenedSystems: [...current.awakenedSystems, system],
        energy: {
          ...current.energy,
          [system]: 1000,
        },
        player: {
          ...current.player,
          title:
            current.player.title === "Newcomer"
              ? "First Awakened"
              : current.player.title,
        },
      }));

      notify(`${system} awakened. Its energy reserve is independent.`);
    },
    [save, update, notify],
  );

  const recoverSystemEnergy = useCallback(
    (system: PowerSystem) => {
      if (!save.awakenedSystems.includes(system)) {
        notify("This system has not been awakened.");
        return;
      }

      update((current) => ({
        ...current,
        energy: {
          ...current.energy,
          [system]: Math.min(1000, (current.energy[system] ?? 0) + 150),
        },
      }));

      notify(`${system} energy recovered.`);
    },
    [save, update, notify],
  );

  const acquireSkill = useCallback(
    (skillId: string) => {
      const skill = SKILL_CATALOG.find((item) => item.id === skillId);

      if (!skill) return;

      if (skill.kind === "Evolution") {
        notify("This skill must be unlocked through evolution.");
        return;
      }

      if (!save.awakenedSystems.includes(skill.system)) {
        notify(`Awaken ${skill.system} first.`);
        return;
      }

      if (save.player.level < skill.requiredLevel) {
        notify(`Required level: ${skill.requiredLevel}.`);
        return;
      }

      if (save.currencies.skillCoins < skill.skillCoinCost) {
        notify("Not enough Skill Coins.");
        return;
      }

      if (save.skills.some((item) => item.id === skillId)) {
        notify("Skill already acquired.");
        return;
      }

      update((current) => ({
        ...current,
        currencies: {
          ...current.currencies,
          skillCoins: current.currencies.skillCoins - skill.skillCoinCost,
        },
        skills: [
          ...current.skills,
          {
            id: skill.id,
            name: skill.name,
            system: skill.system,
            rank: skill.rank,
            mastery: 0,
            source: skill.source,
            requiredLevel: skill.requiredLevel,
          },
        ],
      }));

      notify(`${skill.name} acquired.`);
    },
    [save, update, notify],
  );

  const toggleEquip = useCallback(
    (skillId: string) => {
      if (!save.skills.some((item) => item.id === skillId)) {
        return;
      }

      const equipped = save.equippedSkillIds.includes(skillId);

      const slotLimit = Math.min(
        8,
        4 + Math.floor((save.player.level - 1) / 10),
      );

      if (!equipped && save.equippedSkillIds.length >= slotLimit) {
        notify("All skill slots are occupied.");
        return;
      }

      update((current) => ({
        ...current,
        equippedSkillIds: equipped
          ? current.equippedSkillIds.filter((id) => id !== skillId)
          : [...current.equippedSkillIds, skillId],
      }));

      notify(equipped ? "Skill unequipped." : "Skill equipped.");
    },
    [save, update, notify],
  );

  const clearDungeon = useCallback(
    (id: string) => {
      const dungeon = DUNGEONS.find((item) => item.id === id);

      if (!dungeon) return;

      if (save.player.level < dungeon.requiredLevel) {
        notify(`Reach Level ${dungeon.requiredLevel}.`);
        return;
      }

      const requiredRank = DUNGEON_RANK_INDEX[dungeon.rank] ?? 0;

      if (save.player.rankIndex < requiredRank) {
        notify(`You need ${dungeon.rank}-Rank clearance.`);
        return;
      }

      const progress = save.dungeons[id] ?? {
        level: 1,
        clears: 0,
        lastBossClearDay: 0,
      };

      const rewards = calculateDungeonRewards(dungeon, progress.level);

      // Compute random drops outside the reducer path to keep the
      // reducer deterministic. Drops are calculated from current state
      // before dispatching the update.
      const awakeningDrop = Math.random() < 0.15 ? 1 : 0;
      const evolutionDrop = Math.random() < 0.08 ? 1 : 0;

      update((current) => ({
        ...current,
        currencies: {
          ...current.currencies,
          gold: current.currencies.gold + rewards.gold,
          dungeonCoins:
            current.currencies.dungeonCoins + rewards.dungeonCoins,
          awakeningCores:
            current.currencies.awakeningCores + awakeningDrop,
          evolutionCores:
            current.currencies.evolutionCores + evolutionDrop,
        },
        dungeons: {
          ...current.dungeons,
          [id]: {
            ...progress,
            clears: progress.clears + 1,
          },
        },
        inventory: {
          ...current.inventory,
          "Monster Core": (current.inventory["Monster Core"] ?? 0) + 1,
        },
      }));

      addExperience(rewards.exp);

      notify(
        `${dungeon.name} cleared: +${rewards.exp} EXP and +${rewards.gold} Gold.`,
      );
    },
    [save, update, addExperience, notify],
  );

  const upgradeDungeon = useCallback(
    (id: string) => {
      const progress = save.dungeons[id] ?? {
        level: 1,
        clears: 0,
        lastBossClearDay: 0,
      };

      const cost = Math.max(3, progress.level * 2);

      if (progress.clears < 1) {
        notify("Clear this dungeon once before upgrading.");
        return;
      }

      if (save.currencies.dungeonCoins < cost) {
        notify(`You need ${cost} Dungeon Coins.`);
        return;
      }

      update((current) => ({
        ...current,
        currencies: {
          ...current.currencies,
          dungeonCoins: current.currencies.dungeonCoins - cost,
        },
        dungeons: {
          ...current.dungeons,
          [id]: {
            ...progress,
            level: progress.level + 1,
          },
        },
      }));

      notify("Dungeon upgraded. EXP and rewards increased.");
    },
    [save, update, notify],
  );

  const allocateStat = useCallback(
    (key: StatKey) => {
      if (save.player.statPoints < 1) return;

      update((current) => ({
        ...current,
        player: {
          ...current.player,
          statPoints: current.player.statPoints - 1,
          stats: {
            ...current.player.stats,
            [key]: current.player.stats[key] + 1,
          },
        },
      }));
    },
    [save, update],
  );

  const attemptRankTest = useCallback(() => {
    const nextRank = save.player.rankIndex + 1;
    const requiredLevel = RANK_REQUIREMENTS[nextRank];

    if (requiredLevel === undefined || save.player.level < requiredLevel) {
      notify("You do not meet the rank requirements.");
      return;
    }

    update((current) => ({
      ...current,
      player: {
        ...current.player,
        rankIndex: nextRank,
        title: "Rank Breakthrough",
      },
    }));

    notify("Rank advancement successful.");
  }, [save, update, notify]);

  const chooseClass = useCallback(
    (name: string) => {
      if (save.player.level < 10 || save.player.className) {
        notify("Class selection is unavailable.");
        return;
      }

      update((current) => ({
        ...current,
        player: {
          ...current.player,
          className: name,
        },
      }));

      notify(`${name} class selected.`);
    },
    [save, update, notify],
  );

  const purchaseShopItem = useCallback(
    (item: { name: string; price: number; reward: string }) => {
      if (save.currencies.gold < item.price) {
        notify("Insufficient Gold.");
        return;
      }

      update((current) => {
        const currencies = {
          ...current.currencies,
          gold: current.currencies.gold - item.price,
        };

        const inventory = { ...current.inventory };

        switch (item.reward) {
          case "Awakening Core":
            currencies.awakeningCores += 1;
            break;

          case "Evolution Core":
            currencies.evolutionCores += 1;
            break;

          case "Skill Coin Bundle":
            currencies.skillCoins += 3;
            break;

          case "Health Potion":
          case "Energy Potion":
            inventory[item.reward] = (inventory[item.reward] ?? 0) + 1;
            break;
        }

        return {
          ...current,
          currencies,
          inventory,
        };
      });

      notify(`${item.name} purchased.`);
    },
    [save, update, notify],
  );

  const manualSave = useCallback(async () => {
    dispatch({ type: "SET_BUSY", value: true });
    dispatch({
      type: "SET_SAVE_STATUS",
      status: "saving",
    });

    try {
      await saveService.saveNow(save);

      notify("Player progress saved to Supabase.");
    } catch {
      notify("Cloud save failed. Check your connection.");
    } finally {
      dispatch({ type: "SET_BUSY", value: false });
    }
  }, [save, saveService, notify]);

  const exportSave = useCallback(() => {
    saveService.exportSave(save);
  }, [saveService, save]);

  const importLegacyFile = useCallback(
    async (file: File | undefined) => {
      if (!file) return;

      try {
        const converted = await saveService.importLegacyFile(file);

        if (!converted) {
          notify("Incompatible Absolute System save file.");
          return;
        }

        dispatch({
          type: "REPLACE_SAVE",
          save: converted,
        });

        notify("Legacy progress imported successfully.");
      } catch {
        notify("Could not read the save file.");
      }
    },
    [saveService, notify],
  );

  const value = useMemo(
    () => ({
      save,
      saveStatus: state.saveStatus,
      message: state.message,
      busyAction: state.busyAction,
      update,
      notify,
      addExperience,
      awaken,
      recoverSystemEnergy,
      acquireSkill,
      toggleEquip,
      clearDungeon,
      upgradeDungeon,
      allocateStat,
      attemptRankTest,
      chooseClass,
      purchaseShopItem,
      manualSave,
      exportSave,
      importLegacyFile,
    }),
    [
      save,
      state.saveStatus,
      state.message,
      state.busyAction,
      update,
      notify,
      addExperience,
      awaken,
      recoverSystemEnergy,
      acquireSkill,
      toggleEquip,
      clearDungeon,
      upgradeDungeon,
      allocateStat,
      attemptRankTest,
      chooseClass,
      purchaseShopItem,
      manualSave,
      exportSave,
      importLegacyFile,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}
