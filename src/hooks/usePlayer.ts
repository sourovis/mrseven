"use client";

import { useGame } from "./useGame";
import type { PowerSystem } from "@/lib/game/types";

export function usePlayer() {
  const {
    save,
    allocateStat,
    attemptRankTest,
    chooseClass,
    awaken,
    recoverSystemEnergy,
  } = useGame();

  const { player } = save;

  const currentLevel = player.level;
  const currentStatPoints = player.statPoints;
  const currentRankIndex = player.rankIndex;
  const currentClassName = player.className;
  const currentJob = player.job;
  const currentTitle = player.title;
  const currentStats = player.stats;
  const currentXp = player.xp;
  const awakenedSystems = save.awakenedSystems;

  const canAllocateStat = currentStatPoints > 0;

  const isAwakened = (system: PowerSystem) =>
    awakenedSystems.includes(system);

  const energyFor = (system: PowerSystem) => save.energy[system] ?? 0;

  return {
    save,
    player,
    level: currentLevel,
    xp: currentXp,
    statPoints: currentStatPoints,
    rankIndex: currentRankIndex,
    className: currentClassName,
    job: currentJob,
    title: currentTitle,
    stats: currentStats,
    awakenedSystems,
    allocateStat,
    attemptRankTest,
    chooseClass,
    awaken,
    recoverSystemEnergy,
    canAllocateStat,
    isAwakened,
    energyFor,
  };
}
