import type { DungeonDefinition, SkillDefinition } from "./types";

export const SKILL_CATALOG: SkillDefinition[] = [
  { id: "great-sage", name: "Great Sage", source: "That Time I Got Reincarnated as a Slime", system: "Magic", rank: "A", requiredLevel: 1, skillCoinCost: 2, kind: "Unique Skill", description: "Accelerated thought, analysis, appraisal, parallel calculation and intelligent assistance." },
  { id: "predator", name: "Predator", source: "That Time I Got Reincarnated as a Slime", system: "Magic", rank: "A", requiredLevel: 3, skillCoinCost: 3, kind: "Unique Skill", description: "Devours targets, stores consumed objects and analyzes their properties." },
  { id: "raphael", name: "Raphael", source: "That Time I Got Reincarnated as a Slime", system: "Magic", rank: "SSS", requiredLevel: 20, skillCoinCost: 0, kind: "Evolution", description: "Advanced intelligent assistance, skill modification, calculations and optimization." },
  { id: "shub-niggurath", name: "Shub-Niggurath", source: "That Time I Got Reincarnated as a Slime", system: "Magic", rank: "SSS", requiredLevel: 60, skillCoinCost: 8, kind: "Ultimate Skill", description: "Creates, stores, duplicates, analyzes and distributes skills." },
  { id: "azathoth", name: "Azathoth", source: "That Time I Got Reincarnated as a Slime", system: "Magic", rank: "EX", requiredLevel: 100, skillCoinCost: 0, kind: "Evolution", description: "A higher-order skill incorporating void, devouring, spatial and destructive powers." },
  { id: "sharingan", name: "Sharingan", source: "Naruto", system: "Chakra", rank: "A", requiredLevel: 1, skillCoinCost: 2, kind: "Dōjutsu", description: "Reads movements, predicts attacks, copies certain techniques and enables genjutsu." },
  { id: "kamui", name: "Kamui", source: "Naruto", system: "Chakra", rank: "SS", requiredLevel: 15, skillCoinCost: 5, kind: "Mangekyō Ability", description: "Transfers targets into a separate dimension and enables spatial phasing." },
  { id: "six-eyes", name: "Six Eyes", source: "Jujutsu Kaisen", system: "Cursed Energy", rank: "SS", requiredLevel: 10, skillCoinCost: 4, kind: "Inherited Trait", description: "Provides extraordinary perception and extremely efficient cursed-energy control." },
  { id: "limitless-infinity", name: "Limitless — Infinity", source: "Jujutsu Kaisen", system: "Cursed Energy", rank: "SSS", requiredLevel: 20, skillCoinCost: 6, kind: "Inherited Technique", description: "Manipulates space to create an effectively unreachable distance between the user and attacks." },
  { id: "ten-shadows", name: "Ten Shadows Technique", source: "Jujutsu Kaisen", system: "Cursed Energy", rank: "SS", requiredLevel: 15, skillCoinCost: 5, kind: "Inherited Technique", description: "Summons and controls shikigami with distinct abilities." },
  { id: "ope-ope", name: "Ope Ope no Mi", source: "One Piece", system: "Devil Fruits", rank: "SSS", requiredLevel: 30, skillCoinCost: 7, kind: "Devil Fruit", description: "Creates a ROOM to rearrange, separate, exchange and teleport targets." },
  { id: "yami-yami", name: "Yami Yami no Mi", source: "One Piece", system: "Devil Fruits", rank: "SSS", requiredLevel: 35, skillCoinCost: 8, kind: "Devil Fruit", description: "Controls darkness, attracts targets and suppresses Devil Fruit powers through contact." },
  { id: "alchemy", name: "Alchemy", source: "Fullmetal Alchemist", system: "Alchemy", rank: "S", requiredLevel: 1, skillCoinCost: 2, kind: "Discipline", description: "Deconstructs and reconstructs matter through transmutation and equivalent exchange." },
  { id: "the-almighty", name: "The Almighty", source: "Bleach", system: "Reiatsu & Zanpakutō", rank: "EX", requiredLevel: 100, skillCoinCost: 0, kind: "Schrift", description: "Perceives possible futures and can alter future events." },
  { id: "ultra-instinct", name: "Ultra Instinct", source: "Dragon Ball", system: "Ki", rank: "EX", requiredLevel: 80, skillCoinCost: 0, kind: "Transformation", description: "Allows the body to react and move autonomously without conscious thought for every action." },
  { id: "instant-transmission", name: "Instant Transmission", source: "Dragon Ball", system: "Ki", rank: "SS", requiredLevel: 10, skillCoinCost: 4, kind: "Technique", description: "Teleports the user to a sensed energy signature." },
  { id: "skill-hunter", name: "Skill Hunter", source: "Hunter × Hunter", system: "Nen", rank: "SS", requiredLevel: 25, skillCoinCost: 6, kind: "Nen Ability", description: "Steals and uses another person's Nen ability after satisfying strict conditions." },
  { id: "godspeed", name: "Godspeed", source: "Hunter × Hunter", system: "Nen", rank: "SS", requiredLevel: 25, skillCoinCost: 6, kind: "Nen Ability", description: "Uses electricity-enhanced Nen to improve speed and automate reactions." },
  { id: "trion-body", name: "Trion Body", source: "World Trigger", system: "Trion", rank: "A", requiredLevel: 1, skillCoinCost: 2, kind: "Trion Technique", description: "Creates a combat body from Trion, protecting the user's organic body." },
  { id: "rukh-manipulation", name: "Rukh Manipulation", source: "Magi", system: "Rukh & Magoi", rank: "SS", requiredLevel: 10, skillCoinCost: 4, kind: "Energy Discipline", description: "Interacts with the world's spiritual energy and its flow." },
  { id: "magoi-manipulation", name: "Magoi Manipulation", source: "Magi", system: "Rukh & Magoi", rank: "SS", requiredLevel: 10, skillCoinCost: 4, kind: "Energy Discipline", description: "Controls the energy used to power magic." },
  { id: "shadow-extraction", name: "Shadow Extraction", source: "Solo Leveling", system: "Spiritual Energy", rank: "SSS", requiredLevel: 20, skillCoinCost: 6, kind: "Monarch Ability", description: "Turns eligible deceased beings into shadow soldiers." },
  { id: "venuzdonoa", name: "Venuzdonoa", source: "The Misfit of Demon King Academy", system: "Magic", rank: "EX", requiredLevel: 100, skillCoinCost: 0, kind: "Demonic Sword", description: "Destroys underlying reasons, rules and orders governing targets." },
];

export const DUNGEONS: DungeonDefinition[] = [
  { id: "goblin-warrens", name: "Goblin Warrens", rank: "F", requiredLevel: 1, baseExp: 100, baseGold: 50, description: "A beginner cave occupied by goblin packs.", boss: "Goblin Chieftain" },
  { id: "cursed-ruins", name: "Cursed Ruins", rank: "D", requiredLevel: 10, baseExp: 180, baseGold: 90, description: "An abandoned temple filled with cursed creatures.", boss: "Cursed Guardian" },
  { id: "frozen-depths", name: "Frozen Depths", rank: "C", requiredLevel: 20, baseExp: 280, baseGold: 150, description: "A frozen cavern where ancient beasts hunt intruders.", boss: "Frost Wyrm" },
  { id: "dragons-grave", name: "Dragon's Grave", rank: "A", requiredLevel: 40, baseExp: 500, baseGold: 280, description: "A dangerous dragon burial ground filled with ancient magic.", boss: "Ancient Dragon" },
];

export const RANK_MULTIPLIER: Record<string, number> = {
  F: 1, E: 1.2, D: 1.4, C: 1.7, B: 2, A: 2.4, S: 3, SS: 3.5, SSS: 4, EX: 5,
};
