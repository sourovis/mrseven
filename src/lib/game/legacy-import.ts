import { SKILL_CATALOG } from "./catalog";
import { createNewPlayerSave } from "./defaults";
import { POWER_SYSTEMS, type OwnedSkill, type PlayerSave } from "./types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** Imports the save JSON exported by the earlier standalone v3 HTML prototype. */
export function importLegacyV3Save(input: unknown): PlayerSave | null {
  if (!isRecord(input) || typeof input.level !== "number" || !Array.isArray(input.awakened)) return null;

  const base = createNewPlayerSave();
  const oldStats = isRecord(input.stats) ? input.stats : {};
  const oldEnergy = isRecord(input.energy) ? input.energy : {};
  const oldMaterials = isRecord(input.materials) ? input.materials : {};
  const oldConsumables = isRecord(input.consumables) ? input.consumables : {};

  const awakenedSystems = input.awakened.filter(
    (system): system is (typeof POWER_SYSTEMS)[number] =>
      typeof system === "string" && POWER_SYSTEMS.includes(system as (typeof POWER_SYSTEMS)[number]),
  );

  const skills: OwnedSkill[] = (Array.isArray(input.owned) ? input.owned : []).flatMap((entry): OwnedSkill[] => {
    if (!isRecord(entry) || typeof entry.name !== "string" || typeof entry.system !== "string") return [];
    if (!POWER_SYSTEMS.includes(entry.system as (typeof POWER_SYSTEMS)[number])) return [];
    const definition = SKILL_CATALOG.find((skill) => skill.name === entry.name);
    return [{
      id: definition?.id ?? slugify(entry.name),
      name: entry.name,
      system: entry.system as (typeof POWER_SYSTEMS)[number],
      rank: definition?.rank ?? (typeof entry.rank === "string" ? entry.rank as OwnedSkill["rank"] : "C"),
      mastery: Math.max(0, Math.min(100, numberOr(entry.mastery, 0))),
      requiredLevel: definition?.requiredLevel ?? 1,
      source: typeof entry.source === "string" ? entry.source : definition?.source ?? "Imported Ability",
    }];
  });

  const oldEquipped = Array.isArray(input.equipped) ? input.equipped : [];
  const equippedSkillIds = oldEquipped.flatMap((name) => {
    if (typeof name !== "string") return [];
    const skill = skills.find((item) => item.name === name);
    return skill ? [skill.id] : [];
  });

  const dungeonLevels = isRecord(input.dungeonLevels) ? input.dungeonLevels : {};
  const oldCleared = Array.isArray(input.cleared) ? input.cleared : [];
  const dungeonMap: Record<string, string> = {
    goblin: "goblin-warrens",
    ruins: "cursed-ruins",
    frost: "frozen-depths",
    dragon: "dragons-grave",
  };
  const dungeons = { ...base.dungeons };
  for (const [oldId, newId] of Object.entries(dungeonMap)) {
    dungeons[newId] = {
      level: Math.max(1, numberOr(dungeonLevels[oldId], 1)),
      clears: oldCleared.includes(oldId) ? 1 : 0,
      lastBossClearDay: 0,
    };
  }

  const stats = {
    STR: numberOr(oldStats.STR, base.player.stats.STR),
    AGI: numberOr(oldStats.AGI, base.player.stats.AGI),
    VIT: numberOr(oldStats.VIT, base.player.stats.VIT),
    INT: numberOr(oldStats.INT, base.player.stats.INT),
    PER: numberOr(oldStats.PER, base.player.stats.PER),
    WIL: numberOr(oldStats.WIL, base.player.stats.WIL),
  };

  const inventory: Record<string, number> = { ...base.inventory };
  for (const [name, quantity] of Object.entries({ ...oldMaterials, ...oldConsumables })) {
    if (typeof quantity === "number" && Number.isFinite(quantity) && quantity > 0) inventory[name] = Math.floor(quantity);
  }

  return {
    ...base,
    player: {
      ...base.player,
      level: Math.max(1, Math.min(1000, numberOr(input.level, 1))),
      xp: Math.max(0, numberOr(input.xp, 0)),
      rankIndex: Math.max(0, Math.min(9, Math.floor(numberOr(input.rankIndex, 0)))),
      className: typeof input.className === "string" ? input.className : null,
      job: typeof input.job === "string" ? input.job : null,
      title: typeof input.activeTitle === "string" ? input.activeTitle : "Imported Player",
      stats,
      statPoints: Math.max(0, numberOr(input.statPoints, 0)),
    },
    currencies: {
      gold: Math.max(0, numberOr(input.gold, base.currencies.gold)),
      silver: Math.max(0, numberOr(input.silver, base.currencies.silver)),
      skillCoins: Math.max(0, numberOr(input.skillCoins, base.currencies.skillCoins)),
      dungeonCoins: Math.max(0, numberOr(input.dungeonCoins, base.currencies.dungeonCoins)),
      evolutionCores: Math.max(0, numberOr(input.evoCores, base.currencies.evolutionCores)),
      awakeningCores: Math.max(0, numberOr(input.awakeningCores, base.currencies.awakeningCores)),
      mythicCrystals: Math.max(0, numberOr(input.mythicCrystals, base.currencies.mythicCrystals)),
    },
    awakenedSystems,
    energy: Object.fromEntries(awakenedSystems.map((system) => [system, Math.max(0, Math.min(1000, numberOr(oldEnergy[system], 0)))])),
    skills,
    equippedSkillIds,
    dungeons,
    inventory,
    legacyData: {
      equipmentInventory: input.equipmentInventory ?? [],
      equippedGear: input.equippedGear ?? {},
      territory: input.territory ?? {},
      mounts: input.mounts ?? [],
      activeMount: input.activeMount ?? null,
    },
    updatedAt: new Date().toISOString(),
  };
}
