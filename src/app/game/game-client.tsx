"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { createNewPlayerSave } from "@/lib/game/defaults";
import { DUNGEONS, SKILL_CATALOG } from "@/lib/game/catalog";
import {
  applyExperience,
  calculateDungeonRewards,
  experienceRequired,
} from "@/lib/game/progression";
import { importLegacyV3Save } from "@/lib/game/legacy-import";
import {
  POWER_SYSTEMS,
  type PlayerSave,
  type PowerSystem,
  type StatKey,
} from "@/lib/game/types";

import { Sidebar, GAME_NAV, type GamePage } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CurrencyBar } from "@/components/layout/CurrencyBar";

import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Notification } from "@/components/ui/Notification";
import { Modal } from "@/components/ui/Modal";

type SaveStatus = "loading" | "saved" | "saving" | "offline" | "error";

const STAT_LABELS: Record<StatKey, { label: string; desc: string }> = {
  STR: { label: "Strength", desc: "Physical power and weapon damage" },
  AGI: { label: "Agility", desc: "Speed, movement and reflexes" },
  VIT: { label: "Vitality", desc: "Health and endurance" },
  INT: { label: "Intelligence", desc: "Analysis and technical learning" },
  PER: { label: "Perception", desc: "Awareness and sensory abilities" },
  WIL: { label: "Willpower", desc: "Mental focus and resistance" },
};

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

export function GameClient({
  email,
  initialSave,
}: {
  email: string;
  initialSave: PlayerSave;
}) {
  const router = useRouter();
  const [save, setSave] = useState<PlayerSave>(initialSave);
  const [page, setPage] = useState<GamePage>("dashboard");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("loading");
  const [message, setMessage] = useState(
    "System initialized. Welcome, Player.",
  );
  const [skillSearch, setSkillSearch] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState("great-sage");
  const [busyAction, setBusyAction] = useState(false);
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  useEffect(() => {
    const key = "absolute-system-web-local-backup";
    try {
      localStorage.setItem(key, JSON.stringify(save));
    } catch {
      // Cloud save remains the source of truth if local storage is unavailable.
    }
  }, [save]);

  useEffect(() => {
    const timer = window.setTimeout(async () => {
      setSaveStatus("saving");
      try {
        const response = await fetch("/api/save", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            save: { ...save, updatedAt: new Date().toISOString() },
          }),
        });
        if (!response.ok) throw new Error("Cloud save failed");
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [save]);

  const nextXp = experienceRequired(save.player.level);
  const xpPercent = Math.min(100, (save.player.xp / nextXp) * 100);
  const currentRank =
    ["F", "E", "D", "C", "B", "A", "S", "SS", "SSS", "EX"][
      save.player.rankIndex
    ] ?? "F";
  const slotLimit = Math.min(8, 4 + Math.floor((save.player.level - 1) / 10));
  const selectedSkill =
    SKILL_CATALOG.find((skill) => skill.id === selectedSkillId) ??
    SKILL_CATALOG[0];
  const filteredSkills = useMemo(
    () =>
      SKILL_CATALOG.filter((skill) => {
        const q = skillSearch.toLowerCase();
        return (
          !q ||
          `${skill.name} ${skill.source} ${skill.system} ${skill.description}`
            .toLowerCase()
            .includes(q)
        );
      }),
    [skillSearch],
  );

  function update(mutator: (current: PlayerSave) => PlayerSave) {
    setSave((current) => ({
      ...mutator(current),
      updatedAt: new Date().toISOString(),
    }));
  }

  function notify(text: string) {
    setMessage(text);
  }

  function addExperience(amount: number) {
    update((current) => applyExperience(current, amount));
    notify(`You gained ${amount} EXP.`);
  }

  function awaken(system: PowerSystem) {
    if (save.awakenedSystems.includes(system))
      return notify(`${system} is already awakened.`);
    if (save.currencies.awakeningCores < 1)
      return notify("You need an Awakening Core. Clear dungeons to find more.");
    update((current) => ({
      ...current,
      currencies: {
        ...current.currencies,
        awakeningCores: current.currencies.awakeningCores - 1,
      },
      awakenedSystems: [...current.awakenedSystems, system],
      energy: { ...current.energy, [system]: 1000 },
      player: {
        ...current.player,
        title:
          current.player.title === "Newcomer"
            ? "First Awakened"
            : current.player.title,
      },
    }));
    notify(`${system} awakened. Its energy reserve is independent.`);
  }

  function acquireSkill(skillId: string) {
    const skill = SKILL_CATALOG.find((item) => item.id === skillId);
    if (!skill) return;
    if (skill.kind === "Evolution")
      return notify("This skill must be unlocked through evolution.");
    if (!save.awakenedSystems.includes(skill.system))
      return notify(`Awaken ${skill.system} first.`);
    if (save.player.level < skill.requiredLevel)
      return notify(`Required player level: ${skill.requiredLevel}.`);
    if (save.currencies.skillCoins < skill.skillCoinCost)
      return notify("Not enough Skill Coins.");
    if (save.skills.some((owned) => owned.id === skill.id))
      return notify("Skill already acquired.");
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
        },
      ],
    }));
    notify(`${skill.name} acquired and added to your archive.`);
  }

  function toggleEquip(skillId: string) {
    if (!save.skills.some((skill) => skill.id === skillId)) return;
    const equipped = save.equippedSkillIds.includes(skillId);
    if (!equipped && save.equippedSkillIds.length >= slotLimit)
      return notify("All skill slots are occupied.");
    update((current) => ({
      ...current,
      equippedSkillIds: equipped
        ? current.equippedSkillIds.filter((id) => id !== skillId)
        : [...current.equippedSkillIds, skillId],
    }));
    notify(equipped ? "Skill unequipped." : "Skill equipped.");
  }

  function clearDungeon(id: string) {
    const dungeon = DUNGEONS.find((item) => item.id === id);
    if (!dungeon) return;
    if (save.player.level < dungeon.requiredLevel)
      return notify(`Reach Level ${dungeon.requiredLevel} to enter.`);
    if (save.player.rankIndex < (DUNGEON_RANK_INDEX[dungeon.rank] ?? 0))
      return notify(`You need ${dungeon.rank}-Rank clearance.`);
    const progress = save.dungeons[id] ?? {
      level: 1,
      clears: 0,
      lastBossClearDay: 0,
    };
    const rewards = calculateDungeonRewards(dungeon, progress.level);
    const exp = rewards.exp;
    const gold = rewards.gold;
    const awakeningDrop = Math.random() < 0.15 ? 1 : 0;
    const evolutionDrop = Math.random() < 0.08 ? 1 : 0;
    update((current) => ({
      ...current,
      currencies: {
        ...current.currencies,
        gold: current.currencies.gold + gold,
        dungeonCoins: current.currencies.dungeonCoins + rewards.dungeonCoins,
        awakeningCores: current.currencies.awakeningCores + awakeningDrop,
        evolutionCores: current.currencies.evolutionCores + evolutionDrop,
      },
      dungeons: {
        ...current.dungeons,
        [id]: { ...progress, clears: progress.clears + 1 },
      },
      inventory: {
        ...current.inventory,
        "Monster Core": (current.inventory["Monster Core"] ?? 0) + 1,
      },
    }));
    addExperience(exp);
    notify(
      `${dungeon.name} cleared: +${exp} EXP, +${gold} Gold and Dungeon Coins.`,
    );
  }

  function upgradeDungeon(id: string) {
    const progress = save.dungeons[id] ?? {
      level: 1,
      clears: 0,
      lastBossClearDay: 0,
    };
    const cost = Math.max(3, progress.level * 2);
    if (progress.clears < 1)
      return notify("Clear this dungeon once before upgrading it.");
    if (save.currencies.dungeonCoins < cost)
      return notify(`You need ${cost} Dungeon Coins.`);
    update((current) => ({
      ...current,
      currencies: {
        ...current.currencies,
        dungeonCoins: current.currencies.dungeonCoins - cost,
      },
      dungeons: {
        ...current.dungeons,
        [id]: { ...progress, level: progress.level + 1 },
      },
    }));
    notify(
      `${DUNGEONS.find((item) => item.id === id)?.name} upgraded. EXP and rewards increased.`,
    );
  }

  function allocateStat(key: StatKey) {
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
  }

  function manualSave() {
    setBusyAction(true);
    fetch("/api/save", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ save }),
    })
      .then((response) => {
        if (!response.ok) throw new Error("Save failed");
        setSaveStatus("saved");
        notify("Player progress saved to Supabase.");
      })
      .catch(() => {
        setSaveStatus("error");
        notify(
          "Cloud save failed. Your local browser backup is still available.",
        );
      })
      .finally(() => setBusyAction(false));
  }

  function exportSave() {
    const blob = new Blob([JSON.stringify(save, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "absolute-system-save.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function importLegacyFile(file: File | undefined) {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const converted = importLegacyV3Save(parsed);
      if (!converted) {
        notify("That file is not a compatible Absolute System v3 export.");
        return;
      }
      setSave(converted);
      notify(
        "Legacy v3 progress imported. Cloud sync will save the converted profile.",
      );
    } catch {
      notify("Could not read that save file.");
    }
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const titleMap: Record<GamePage, string> = {
    dashboard: "Player Dashboard",
    awakening: "The Twelve Power Systems",
    skills: "Cross-Anime Skill Archive",
    dungeons: "Dungeons & Progression",
    character: "Character Development",
    shop: "System Shop",
    inventory: "Player Inventory",
    "skill-loadout": "",
  };

  return (
    <div className="game-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div>
            <div className="brand-name">ABSOLUTE SYSTEM</div>
            <div className="brand-sub">WEB RPG · NEXT.JS</div>
          </div>
        </div>
        <div className="nav-label">PLAYER MENU</div>
        <nav className="nav-list">
          {GAME_NAV.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "active" : ""}
              onClick={() => setPage(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-profile">
          <div className="profile-line">
            <strong>PLAYER</strong>
            <span>{currentRank}-RANK</span>
          </div>
          <p>{email}</p>

          <ProgressBar
            value={save.player.xp}
            max={nextXp}
            label="Player experience"
          />
          <small>
            LEVEL {save.player.level} · {save.player.xp}/{nextXp} EXP
          </small>
        </div>
      </aside>

      <main className="game-main">
        <Header
          page={page}
          title={titleMap[page]}
          saveStatus={saveStatus}
          busyAction={busyAction}
          onSave={manualSave}
          onExport={exportSave}
          onSignOut={() => setShowSignOutModal(true)}
        />

        <CurrencyBar currencies={save.currencies} />

        {page === "dashboard" && (
          <Dashboard
            save={save}
            currentRank={currentRank}
            xpPercent={xpPercent}
            setPage={setPage}
            message={message}
          />
        )}
        {page === "awakening" && (
          <section className="page-section">
            <SectionHeading
              title="All twelve systems"
              subtitle="Only the protagonist can awaken all twelve. Their energy and rules remain independent."
            />
            <div className="system-grid">
              {POWER_SYSTEMS.map((system, index) => {
                const active = save.awakenedSystems.includes(system);
                return (
                  <article className="panel system-card" key={system}>
                    <div className="system-card-top">
                      <span className="system-symbol">
                        {
                          [
                            "◉",
                            "✧",
                            "☯",
                            "◈",
                            "●",
                            "☠",
                            "⚗",
                            "⚔",
                            "✦",
                            "♢",
                            "⬡",
                            "❋",
                          ][index]
                        }
                      </span>
                      <span className={`tag ${active ? "tag-green" : ""}`}>
                        {active ? "AWAKENED" : "DORMANT"}
                      </span>
                    </div>
                    <h3>{system}</h3>
                    <p>{systemDescription(system)}</p>
                    {active ? (
                      <>
                        <div className="row-between tiny">
                          <span>Independent energy reserve</span>
                          <strong>{save.energy[system] ?? 0}/1000</strong>
                        </div>
                        <ProgressBar
                          value={save.energy[system] ?? 0}
                          max={1000}
                          label={`${system} energy`}
                        />
                        <button
                          className="button secondary full"
                          onClick={() =>
                            update((current) => ({
                              ...current,
                              energy: {
                                ...current.energy,
                                [system]: Math.min(
                                  1000,
                                  (current.energy[system] ?? 0) + 150,
                                ),
                              },
                            }))
                          }
                        >
                          Meditate · Recover 150
                        </button>
                      </>
                    ) : (
                      <button
                        className="button primary full"
                        disabled={save.currencies.awakeningCores < 1}
                        onClick={() => awaken(system)}
                      >
                        Awaken · 1 Core
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
        {page === "skills" && (
          <section className="page-section">
            <SectionHeading
              title="Ability archive"
              subtitle="Skills retain their original source names and system requirements."
            />
            <input
              className="input search-input"
              placeholder="Search skill, anime or function…"
              value={skillSearch}
              onChange={(event) => setSkillSearch(event.target.value)}
            />
            <div className="skill-layout">
              <div className="skill-grid">
                {filteredSkills.map((skill) => (
                  <button
                    key={skill.id}
                    className={`skill-card ${selectedSkillId === skill.id ? "selected" : ""}`}
                    onClick={() => setSelectedSkillId(skill.id)}
                  >
                    <div className="row-between">
                      <strong>{skill.name}</strong>
                      <span className="tag">{skill.rank}</span>
                    </div>
                    <small>{skill.source}</small>
                    <p>{skill.description}</p>
                    <div className="row-between tiny">
                      <span>{skill.system}</span>
                      <span>
                        {save.skills.some((owned) => owned.id === skill.id)
                          ? "OWNED"
                          : `LV. ${skill.requiredLevel}`}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <SkillDetail
                skill={selectedSkill}
                save={save}
                onAcquire={() => acquireSkill(selectedSkill.id)}
                onEquip={() => toggleEquip(selectedSkill.id)}
              />
            </div>
          </section>
        )}
        {page === "dungeons" && (
          <section className="page-section">
            <SectionHeading
              title="Dungeon gates"
              subtitle="Higher dungeon levels increase EXP, gold and Dungeon Coin rewards."
            />
            <div className="dungeon-grid">
              {DUNGEONS.map((dungeon) => {
                const progress = save.dungeons[dungeon.id] ?? {
                  level: 1,
                  clears: 0,
                  lastBossClearDay: 0,
                };
                const rewards = calculateDungeonRewards(
                  dungeon,
                  progress.level,
                );
                const exp = rewards.exp;
                const gold = rewards.gold;
                const rankAllowed =
                  save.player.rankIndex >=
                  (DUNGEON_RANK_INDEX[dungeon.rank] ?? 0);
                const levelAllowed = save.player.level >= dungeon.requiredLevel;
                const canEnter = rankAllowed && levelAllowed;
                const upgradeCost = Math.max(3, progress.level * 2);
                return (
                  <article className="panel dungeon-card" key={dungeon.id}>
                    <div className="dungeon-art">◉</div>
                    <div className="row-between">
                      <span className="tag">{dungeon.rank}-RANK</span>
                      <span className="tiny">DUNGEON LV. {progress.level}</span>
                    </div>
                    <h3>{dungeon.name}</h3>
                    <p>{dungeon.description}</p>
                    <div className="reward-grid">
                      <div>
                        <small>EXP REWARD</small>
                        <strong>{exp.toLocaleString()}</strong>
                      </div>
                      <div>
                        <small>GOLD REWARD</small>
                        <strong>{gold.toLocaleString()}</strong>
                      </div>
                      <div>
                        <small>DUNGEON COINS</small>
                        <strong>{rewards.dungeonCoins}</strong>
                      </div>
                      <div>
                        <small>BOSS</small>
                        <strong>{dungeon.boss}</strong>
                      </div>
                    </div>
                    <p className="tiny">
                      Required: Level {dungeon.requiredLevel} · {dungeon.rank}
                      -Rank
                    </p>
                    <div className="actions">
                      <button
                        className="button primary"
                        disabled={!canEnter}
                        onClick={() => clearDungeon(dungeon.id)}
                      >
                        Clear Dungeon
                      </button>
                      <button
                        className="button secondary"
                        disabled={
                          progress.clears < 1 ||
                          save.currencies.dungeonCoins < upgradeCost
                        }
                        onClick={() => upgradeDungeon(dungeon.id)}
                      >
                        Upgrade · {upgradeCost} DC
                      </button>
                    </div>
                    {!canEnter && (
                      <p className="warning-text">
                        {!levelAllowed
                          ? `Reach Level ${dungeon.requiredLevel}.`
                          : `Pass the ${dungeon.rank}-Rank test first.`}
                      </p>
                    )}
                    <small className="muted">Clears: {progress.clears}</small>
                  </article>
                );
              })}
            </div>
            <div className="notice">
              Current prototype: dungeon clears resolve instantly. The next
              combat module will add room-by-room encounters, enemy AI, boss
              respawns and mutations.
            </div>
          </section>
        )}
        {page === "character" && (
          <section className="page-section">
            <div className="panel pad-panel">
              <SectionHeading
                title="Character attributes"
                subtitle="Each character level grants five attribute points."
              />
              <div className="stats-grid">
                {(Object.keys(STAT_LABELS) as StatKey[]).map((key) => (
                  <div className="attribute-card" key={key}>
                    <div className="row-between">
                      <div>
                        <strong>{STAT_LABELS[key].label}</strong>
                        <small>{STAT_LABELS[key].desc}</small>
                      </div>
                      <strong className="attribute-value">
                        {save.player.stats[key]}
                      </strong>
                    </div>
                    <div className="progress">
                      <span
                        style={{
                          width: `${Math.min(100, save.player.stats[key])}%`,
                        }}
                      />
                    </div>
                    <button
                      className="button secondary full"
                      disabled={save.player.statPoints < 1}
                      onClick={() =>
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
                        }))
                      }
                    >
                      +1 Point
                    </button>
                  </div>
                ))}
              </div>
              <div className="notice">
                Available attribute points:{" "}
                <strong>{save.player.statPoints}</strong>
              </div>
            </div>
            <div className="panel pad-panel">
              <SectionHeading
                title="Rank progression"
                subtitle="Rank advancement is tested separately from character level."
              />
              <div className="rank-track">
                {["F", "E", "D", "C", "B", "A", "S", "SS", "SSS", "EX"].map(
                  (rank, index) => (
                    <span
                      className={
                        index <= save.player.rankIndex ? "rank-done" : ""
                      }
                      key={rank}
                    >
                      {rank}
                    </span>
                  ),
                )}
              </div>
              <p className="muted">
                Current rank: {currentRank}. Next rank requirement: Level{" "}
                {[1, 5, 10, 20, 30, 40, 55, 70, 85, 100][
                  save.player.rankIndex + 1
                ] ?? "MAX"}
                .
              </p>
              <button
                className="button primary"
                disabled={
                  save.player.rankIndex >= 9 ||
                  save.player.level <
                    ([1, 5, 10, 20, 30, 40, 55, 70, 85, 100][
                      save.player.rankIndex + 1
                    ] ?? 999)
                }
                onClick={() => {
                  update((current) => ({
                    ...current,
                    player: {
                      ...current.player,
                      rankIndex: Math.min(9, current.player.rankIndex + 1),
                      title: "Rank Breakthrough",
                    },
                  }));
                  notify("Rank advancement successful.");
                }}
              >
                Attempt Rank Test
              </button>
            </div>
            <div className="panel pad-panel">
              <SectionHeading
                title="Class and job"
                subtitle="Class selection unlocks at Level 10."
              />
              <div className="class-grid">
                {[
                  "Warrior",
                  "Mage",
                  "Assassin",
                  "Ranger",
                  "Summoner",
                  "Artificer",
                ].map((name) => (
                  <button
                    key={name}
                    className={`class-choice ${save.player.className === name ? "chosen" : ""}`}
                    disabled={
                      save.player.level < 10 || Boolean(save.player.className)
                    }
                    onClick={() =>
                      update((current) => ({
                        ...current,
                        player: { ...current.player, className: name },
                      }))
                    }
                  >
                    <strong>{name}</strong>
                    <small>{classDescription(name)}</small>
                  </button>
                ))}
              </div>
              {save.player.className && (
                <p className="notice">
                  Class: {save.player.className} · Job:{" "}
                  {save.player.job ?? "Not advanced yet"}
                </p>
              )}
            </div>
          </section>
        )}
        {page === "shop" && (
          <section className="page-section">
            <SectionHeading
              title="System shop"
              subtitle="NPC shop catalogue. Purchases use in-game currencies."
            />
            <div className="shop-grid">
              {[
                {
                  name: "Health Potion",
                  desc: "A basic restorative consumable.",
                  price: 35,
                  unit: "Gold",
                  reward: "Health Potion",
                },
                {
                  name: "Energy Potion",
                  desc: "Restores 150 energy to an awakened system.",
                  price: 45,
                  unit: "Gold",
                  reward: "Energy Potion",
                },
                {
                  name: "Awakening Core",
                  desc: "Required to awaken one power system.",
                  price: 900,
                  unit: "Gold",
                  reward: "Awakening Core",
                },
                {
                  name: "Evolution Core",
                  desc: "Used for advanced skill and equipment evolution.",
                  price: 1200,
                  unit: "Gold",
                  reward: "Evolution Core",
                },
                {
                  name: "Skill Coin Bundle",
                  desc: "Adds three Skill Coins to your wallet.",
                  price: 250,
                  unit: "Gold",
                  reward: "Skill Coin Bundle",
                },
              ].map((item) => (
                <article className="panel shop-item" key={item.name}>
                  <div className="shop-icon">✧</div>
                  <h3>{item.name}</h3>
                  <p>{item.desc}</p>
                  <strong>
                    {item.price} {item.unit}
                  </strong>
                  <button
                    className="button primary full"
                    disabled={save.currencies.gold < item.price}
                    onClick={() => {
                      update((current) => {
                        const currencies = {
                          ...current.currencies,
                          gold: current.currencies.gold - item.price,
                        };
                        if (item.reward === "Awakening Core")
                          currencies.awakeningCores += 1;
                        if (item.reward === "Evolution Core")
                          currencies.evolutionCores += 1;
                        if (item.reward === "Skill Coin Bundle")
                          currencies.skillCoins += 3;
                        return {
                          ...current,
                          currencies,
                          inventory:
                            item.reward === "Health Potion" ||
                            item.reward === "Energy Potion"
                              ? {
                                  ...current.inventory,
                                  [item.reward]:
                                    (current.inventory[item.reward] ?? 0) + 1,
                                }
                              : current.inventory,
                        };
                      });
                    }}
                  >
                    Purchase
                  </button>
                </article>
              ))}
            </div>
            <div className="notice">
              This is the starter NPC shop. Weapon, armor, rare-item and auction
              listings will be added as separate catalogues.
            </div>
          </section>
        )}
        {page === "inventory" && (
          <section className="page-section">
            <SectionHeading
              title="Currencies and inventory"
              subtitle="Resources earned through dungeons, quests and shops."
            />
            <div className="currency-grid">
              {Object.entries(save.currencies).map(([key, value]) => (
                <div className="panel currency-card" key={key}>
                  <small>{currencyLabel(key)}</small>
                  <strong>{value.toLocaleString()}</strong>
                </div>
              ))}
            </div>
            <div className="panel pad-panel">
              <h3>Materials and items</h3>
              {Object.entries(save.inventory)
                .filter(([, quantity]) => quantity > 0)
                .map(([name, quantity]) => (
                  <div className="inventory-row" key={name}>
                    <span>{name}</span>
                    <strong>×{quantity}</strong>
                  </div>
                ))}
              {Object.values(save.inventory).every(
                (quantity) => quantity === 0,
              ) && <p className="muted">No materials stored.</p>}
            </div>
            <div className="panel pad-panel">
              <h3>Save data</h3>
              <p className="muted">
                Cloud saves are linked to your signed-in account. Export a JSON
                backup before major testing.
              </p>
              <div className="actions">
                <button className="button secondary" onClick={exportSave}>
                  Download Save Backup
                </button>
              </div>
            </div>
          </section>
        )}

        <Notification message={message} />
      </main>
      <nav className="mobile-nav">
        {GAME_NAV.slice(0, 5).map((item) => (
          <button
            key={item.id}
            className={page === item.id ? "active" : ""}
            onClick={() => setPage(item.id)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <Modal
        isOpen={showSignOutModal}
        title="Sign out?"
        description="Your game progress is synchronized with your account."
        onClose={() => setShowSignOutModal(false)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setShowSignOutModal(false)}
            >
              Cancel
            </Button>

            <Button
              variant="primary"
              onClick={() => {
                setShowSignOutModal(false);
                void signOut();
              }}
            >
              Confirm Sign Out
            </Button>
          </>
        }
      >
        Are you sure you want to leave the game?
      </Modal>
    </div>
  );
}

function Dashboard({
  save,
  currentRank,
  xpPercent,
  setPage,
  message,
}: {
  save: PlayerSave;
  currentRank: string;
  xpPercent: number;
  setPage: (page: GamePage) => void;
  message: string;
}) {
  const needed = experienceRequired(save.player.level);
  return (
    <section className="page-section">
      <div className="hero-panel">
        <div className="eyebrow">✦ THE SYSTEM HAS CHOSEN YOU</div>
        <h2>
          Welcome back,
          <br />
          <span>Player.</span>
        </h2>
        <p>
          Awaken twelve independent power systems, collect abilities from
          different worlds, conquer increasingly difficult dungeons and build
          your path to transcendence.
        </p>
        <div className="hero-footer">
          <div className="level-orb">{save.player.level}</div>
          <div className="hero-level-text">
            <strong>
              LEVEL {save.player.level} · {currentRank}-RANK
            </strong>
            <small>
              {save.player.xp} / {needed} EXP
            </small>
            <div className="progress">
              <span style={{ width: `${xpPercent}%` }} />
            </div>
          </div>
        </div>
        <div className="actions">
          <button
            className="button primary"
            onClick={() => setPage("awakening")}
          >
            Awaken a System
          </button>
          <button
            className="button secondary"
            onClick={() => setPage("dungeons")}
          >
            Enter a Dungeon
          </button>
        </div>
      </div>
      <div className="dashboard-stats">
        <div className="panel metric">
          <small>AWAKENED SYSTEMS</small>
          <strong>{save.awakenedSystems.length}/12</strong>
        </div>
        <div className="panel metric">
          <small>SKILLS ACQUIRED</small>
          <strong>{save.skills.length}</strong>
        </div>
        <div className="panel metric">
          <small>EQUIPPED SKILLS</small>
          <strong>{save.equippedSkillIds.length}</strong>
        </div>
        <div className="panel metric">
          <small>GOLD</small>
          <strong>{save.currencies.gold.toLocaleString()}</strong>
        </div>
      </div>
      <div className="content-grid">
        <div className="panel pad-panel">
          <SectionHeading
            title="Awakened systems"
            subtitle="Each power source has its own energy reserve."
          />
          {save.awakenedSystems.length ? (
            save.awakenedSystems.map((system) => (
              <div className="inventory-row" key={system}>
                <span>{system}</span>
                <strong>
                  {(save.energy[system] ?? 0).toLocaleString()} energy
                </strong>
              </div>
            ))
          ) : (
            <p className="muted">
              No systems awakened. Begin with an Awakening Core.
            </p>
          )}
        </div>
        <div className="panel pad-panel">
          <SectionHeading
            title="Player status"
            subtitle="Your current profile."
          />
          <div className="inventory-row">
            <span>Class</span>
            <strong>{save.player.className ?? "Unassigned"}</strong>
          </div>
          <div className="inventory-row">
            <span>Job</span>
            <strong>{save.player.job ?? "Unassigned"}</strong>
          </div>
          <div className="inventory-row">
            <span>Title</span>
            <strong>{save.player.title}</strong>
          </div>
          <div className="inventory-row">
            <span>Rank</span>
            <strong>{currentRank}</strong>
          </div>
        </div>
      </div>
      <div className="notice">{message}</div>
    </section>
  );
}

function SkillDetail({
  skill,
  save,
  onAcquire,
  onEquip,
}: {
  skill: (typeof SKILL_CATALOG)[number];
  save: PlayerSave;
  onAcquire: () => void;
  onEquip: () => void;
}) {
  const owned = save.skills.find((item) => item.id === skill.id);
  const systemAwake = save.awakenedSystems.includes(skill.system);
  const equipped = save.equippedSkillIds.includes(skill.id);
  // return (
  //   <Sidebar
  //     activePage={page}
  //     onNavigate={setPage}
  //     email={email}
  //     currentRank={currentRank}
  //     level={save.player.level}
  //     xp={save.player.xp}
  //     xpToNextLevel={nextXp}
  //   />
  // );
}

function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function systemDescription(system: PowerSystem) {
  const descriptions: Record<PowerSystem, string> = {
    Pathways: "Sequence-based advancement and Beyonder abilities.",
    Magic: "Mana, spellcasting, magical skills and magic development.",
    "Spiritual Energy": "Spiritual cultivation, perception and reinforcement.",
    Chakra: "Ninjutsu, genjutsu, chakra control and ocular abilities.",
    "Devil Fruits": "Paramecia, Zoan, Logia and awakening.",
    "Cursed Energy": "Cursed techniques, barriers and Domain Expansion.",
    Alchemy: "Matter transmutation, deconstruction and reconstruction.",
    "Reiatsu & Zanpakutō": "Spiritual pressure, Shikai, Bankai and Zanpakutō.",
    Ki: "Life energy, transformations and energy techniques.",
    Nen: "Enhancement, Emission, Transmutation, Conjuration, Manipulation and Specialization.",
    Trion: "Trion reserves, Triggers and combat techniques.",
    "Rukh & Magoi": "Rukh interaction, Magoi control and Djinn abilities.",
  };
  return descriptions[system];
}

function classDescription(name: string) {
  const descriptions: Record<string, string> = {
    Warrior: "Physical combat and weapon specialization.",
    Mage: "Spellcasting and magical control.",
    Assassin: "Speed, stealth and critical strikes.",
    Ranger: "Ranged combat and tracking.",
    Summoner: "Summons, companions and command.",
    Artificer: "Crafting, equipment and enchantments.",
  };
  return descriptions[name] ?? "Specialized class.";
}

function currencyLabel(key: string) {
  return (
    (
      {
        gold: "Gold",
        silver: "Silver",
        skillCoins: "Skill Coins",
        dungeonCoins: "Dungeon Coins",
        evolutionCores: "Evolution Cores",
        awakeningCores: "Awakening Cores",
        mythicCrystals: "Mythic Crystals",
      } as Record<string, string>
    )[key] ?? key
  );
}
