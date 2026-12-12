"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { SKILL_CATALOG, DUNGEONS } from "@/lib/game/catalog";
import {
  calculateDungeonRewards,
  experienceRequired,
} from "@/lib/game/progression";
import type { PlayerSave } from "@/lib/game/types";

import { useGame } from "@/hooks/useGame";

import { Sidebar, GAME_NAV, type GamePage } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { CurrencyBar } from "@/components/layout/CurrencyBar";

import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Notification } from "@/components/ui/Notification";
import { Modal } from "@/components/ui/Modal";

import { InventoryPage } from "@/features/inventory/components/InventoryPage";
import { ShopPage } from "@/features/shop/components/ShopPage";
import { AwakeningPage } from "@/features/awakening/components/AwakeningPage";
import { SkillLoadoutPage } from "@/features/skill-loadout/SkillLoadoutPage";
import { EquipmentPage } from "@/features/equipment/EquipmentPage";
import { CraftingPage } from "@/features/crafting/CraftingPage";
import { WorldExplorationPage } from "@/features/world-exploration/WorldExplorationPage";
import { TerritoryPage } from "@/features/territory/TerritoryPage";
import { QuestsPage } from "@/features/quests/QuestsPage";
import { AdminPage } from "@/features/admin/components/AdminPage";

interface GameClientProps {
  email: string;
}

const RANKS = ["F", "E", "D", "C", "B", "A", "S", "SS", "SSS", "EX"];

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

const PAGE_TITLES: Partial<Record<GamePage, string>> = {
  dashboard: "Player Dashboard",
  awakening: "The Twelve Power Systems",
  skills: "Cross-Anime Skill Archive",
  dungeons: "Dungeons & Progression",
  character: "Character Development",
  shop: "System Shop",
  inventory: "Player Inventory",
  "skill-loadout": "Skill Loadout",
  equipment: "Equipment",
  crafting: "Crafting",
  "world-exploration": "World Exploration",
  territory: "Territory",
  quests: "Quests",
  admin: "Admin",
};

export function GameClient({ email }: GameClientProps) {
  const router = useRouter();

  const {
    save,
    saveStatus,
    message,
    busyAction,
    notify,
    acquireSkill,
    toggleEquip,
    clearDungeon,
    upgradeDungeon,
    manualSave,
    exportSave,
  } = useGame();

  const [page, setPage] = useState<GamePage>("dashboard");
  const [skillSearch, setSkillSearch] = useState("");
  const [selectedSkillId, setSelectedSkillId] = useState("great-sage");
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  const nextXp = experienceRequired(save.player.level);

  const currentRank = RANKS[save.player.rankIndex] ?? "F";

  const selectedSkill =
    SKILL_CATALOG.find((skill) => skill.id === selectedSkillId) ??
    SKILL_CATALOG[0];

  const filteredSkills = useMemo(() => {
    const query = skillSearch.toLowerCase();

    return SKILL_CATALOG.filter((skill) => {
      const searchable = [
        skill.name,
        skill.source,
        skill.system,
        skill.description,
      ]
        .join(" ")
        .toLowerCase();

      return !query || searchable.includes(query);
    });
  }, [skillSearch]);

  // Check if user is owner for admin page
  const isOwner = save.creatorId === process.env.OWNER_USER_ID;

  async function signOut() {
    try {
      await manualSave();

      const supabase = createClient();

      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      router.push("/login");
      router.refresh();
    } catch {
      notify("Could not sign out. Please try again.");
    }
  }

  const pageTitle = PAGE_TITLES[page] ?? "Player Dashboard";

  return (
    <div className="game-shell">
      {/* Shared Sidebar */}
      <Sidebar
        activePage={page}
        onNavigate={setPage}
        email={email}
        currentRank={currentRank}
        level={save.player.level}
        xp={save.player.xp}
        xpToNextLevel={nextXp}
      />

      <main className="game-main">
        {/* Shared Header */}
        <Header
          page={page}
          title={pageTitle}
          saveStatus={saveStatus}
          busyAction={busyAction}
          onSave={() => void manualSave()}
          onExport={exportSave}
          onSignOut={() => setShowSignOutModal(true)}
        />

        {/* Shared Currency Bar */}
        <CurrencyBar currencies={save.currencies} />

        {/* Dashboard */}
        {page === "dashboard" && (
          <Dashboard
            save={save}
            currentRank={currentRank}
            setPage={setPage}
            message={message}
          />)}

        {/* Awakening Feature */}
        {page === "awakening" && <AwakeningPage />}

        {/* Skill Archive */}
        {page === "skills" && (
          <SkillArchive
            search={skillSearch}
            setSearch={setSkillSearch}
            selectedSkillId={selectedSkillId}
            setSelectedSkillId={setSelectedSkillId}
            filteredSkills={filteredSkills}
            selectedSkill={selectedSkill}
            save={save}
            acquireSkill={acquireSkill}
            toggleEquip={toggleEquip}
          />
        )}

        {/* Dungeons */}
        {page === "dungeons" && (
          <DungeonsPage
            save={save}
            clearDungeon={clearDungeon}
            upgradeDungeon={upgradeDungeon}
          />
        )}
        {page === "skill-loadout" && <SkillLoadoutPage />}

        {/* Equipment */}
        {page === "equipment" && <EquipmentPage />}

        {/* Crafting */}
        {page === "crafting" && <CraftingPage />}

        {/* System Shop */}
        {page === "shop" && <ShopPage />}

        {/* Player Inventory */}
        {page === "inventory" && <InventoryPage />}

        {/* World Exploration */}
        {page === "world-exploration" && <WorldExplorationPage />}

        {/* Territory */}
        {page === "territory" && <TerritoryPage />}

        {/* Quests */}
        {page === "quests" && <QuestsPage />}

        {/* Admin - owner only */}
        {page === "admin" && isOwner && <AdminPage />}
      </main>

      {/* Mobile Navigation */}
      <nav className="mobile-nav">
        {GAME_NAV.map((item) => (
          <button
            key={item.id}
            className={page === item.id ? "active" : ""}
            onClick={() => setPage(item.id as GamePage)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Shared Sign-out Modal */}
      <Modal
        isOpen={showSignOutModal}
        title="Sign out?"
        description="Your game progress is saved to your account."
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

/* =================================
   DASHBOARD
================================= */

function Dashboard({
  save,
  currentRank,
  setPage,
  message,
}: {
  save: PlayerSave;
  currentRank: string;
  setPage: (page: GamePage) => void;
  message: string;
}) {
  const nextXp = experienceRequired(save.player.level);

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
              {save.player.xp} / {nextXp} EXP
            </small>

            <ProgressBar
              value={save.player.xp}
              max={nextXp}
              label="Player experience"
            />
          </div>
        </div>

        <div className="actions">
          <Button variant="primary" onClick={() => setPage("awakening")}>
            Awaken a System
          </Button>

          <Button variant="secondary" onClick={() => setPage("dungeons")}>
            Enter a Dungeon
          </Button>
        </div>
      </div>

      <div className="dashboard-stats">
        <Metric
          label="AWAKENED SYSTEMS"
          value={`${save.awakenedSystems.length}/12`}
        />

        <Metric label="SKILLS ACQUIRED" value={save.skills.length} />

        <Metric label="EQUIPPED SKILLS" value={save.equippedSkillIds.length} />

        <Metric label="GOLD" value={save.currencies.gold.toLocaleString()} />
      </div>

      <div className="content-grid">
        <div className="panel pad-panel">
          <SectionHeading
            title="Awakened Systems"
            subtitle="Independent power sources."
          />

          {save.awakenedSystems.map((system) => (
            <div className="inventory-row" key={system}>
              <span>{system}</span>
              <strong>
                {(save.energy[system] ?? 0).toLocaleString()} Energy
              </strong>
            </div>
          ))}

          {save.awakenedSystems.length === 0 && (
            <p className="muted">No systems awakened yet.</p>
          )}
        </div>

        <div className="panel pad-panel">
          <SectionHeading
            title="Player Status"
            subtitle="Current character profile."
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

      <Notification message={message} />
    </section>
  );
}

function Metric({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="panel metric">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

/* =================================
   SKILL ARCHIVE
================================= */

function SkillArchive({
  search,
  setSearch,
  selectedSkillId,
  setSelectedSkillId,
  filteredSkills,
  selectedSkill,
  save,
  acquireSkill,
  toggleEquip,
}: {
  search: string;
  setSearch: (value: string) => void;
  selectedSkillId: string;
  setSelectedSkillId: (value: string) => void;
  filteredSkills: typeof SKILL_CATALOG;
  selectedSkill: (typeof SKILL_CATALOG)[number];
  save: PlayerSave;
  acquireSkill: (id: string) => void;
  toggleEquip: (id: string) => void;
}) {
  return (
    <section className="page-section">
      <SectionHeading
        title="Ability Archive"
        subtitle="Cross-anime skills with independent system requirements."
      />

      <input
        className="input search-input"
        placeholder="Search skill, anime or function..."
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className="skill-layout">
        <div className="skill-grid">
          {filteredSkills.map((skill) => (
            <button
              key={skill.id}
              className={`skill-card ${
                selectedSkillId === skill.id ? "selected" : ""
              }`}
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
                  {save.skills.some((item) => item.id === skill.id)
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

  return (
    <aside className="panel skill-detail">
      <div className="detail-symbol">✧</div>

      <div className="eyebrow">{skill.kind.toUpperCase()}</div>

      <h2>{skill.name}</h2>

      <p className="muted">{skill.source}</p>

      <div className="tag-row">
        <span className="tag tag-purple">{skill.rank}</span>
        <span className="tag">{skill.system}</span>
      </div>

      <p>{skill.description}</p>

      <div className="detail-meta">
        <div>
          <small>REQUIRED LEVEL</small>
          <strong>{skill.requiredLevel}</strong>
        </div>

        <div>
          <small>SKILL COINS</small>
          <strong>{skill.skillCoinCost || "Evolution"}</strong>
        </div>

        <div>
          <small>MASTERY</small>
          <strong>{owned ? `${owned.mastery}%` : "Not acquired"}</strong>
        </div>

        <div>
          <small>POWER SYSTEM</small>
          <strong>{skill.system}</strong>
        </div>
      </div>

      {owned ? (
        <Button
          variant={equipped ? "secondary" : "primary"}
          fullWidth
          onClick={onEquip}
        >
          {equipped ? "Unequip Skill" : "Equip Skill"}
        </Button>
      ) : (
        <Button
          variant="primary"
          fullWidth
          disabled={
            !systemAwake ||
            skill.kind === "Evolution" ||
            save.player.level < skill.requiredLevel ||
            save.currencies.skillCoins < skill.skillCoinCost
          }
          onClick={onAcquire}
        >
          {!systemAwake
            ? `Awaken ${skill.system} first`
            : skill.kind === "Evolution"
              ? "Evolution Required"
              : "Acquire Skill"}
        </Button>
      )}
    </aside>
  );
}

/* =================================
   DUNGEONS
================================= */

function DungeonsPage({
  save,
  clearDungeon,
  upgradeDungeon,
}: {
  save: PlayerSave;
  clearDungeon: (id: string) => void;
  upgradeDungeon: (id: string) => void;
}) {
  return (
    <section className="page-section">
      <SectionHeading
        title="Dungeon Gates"
        subtitle="Dungeon levels increase EXP, Gold and Dungeon Coin rewards."
      />

      <div className="dungeon-grid">
        {DUNGEONS.map((dungeon) => {
          const progress = save.dungeons[dungeon.id] ?? {
            level: 1,
            clears: 0,
            lastBossClearDay: 0,
          };

          const rewards = calculateDungeonRewards(dungeon, progress.level);

          const rankAllowed =
            save.player.rankIndex >= (DUNGEON_RANK_INDEX[dungeon.rank] ?? 0);

          const levelAllowed = save.player.level >= dungeon.requiredLevel;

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
                  <strong>{rewards.exp.toLocaleString()}</strong>
                </div>

                <div>
                  <small>GOLD REWARD</small>
                  <strong>{rewards.gold.toLocaleString()}</strong>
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
                Required: Level {dungeon.requiredLevel} · {dungeon.rank}-Rank
              </p>

              <div className="actions">
                <Button
                  variant="primary"
                  disabled={!rankAllowed || !levelAllowed}
                  onClick={() => clearDungeon(dungeon.id)}
                >
                  Clear Dungeon
                </Button>

                <Button
                  variant="secondary"
                  disabled={
                    progress.clears < 1 ||
                    save.currencies.dungeonCoins < upgradeCost
                  }
                  onClick={() => upgradeDungeon(dungeon.id)}
                >
                  Upgrade · {upgradeCost} DC
                </Button>
              </div>

              {(!rankAllowed || !levelAllowed) && (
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
        Dungeon combat currently uses the existing instant-clear prototype.
        Room-based combat and boss AI will be a separate gameplay upgrade.
      </div>
    </section>
  );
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