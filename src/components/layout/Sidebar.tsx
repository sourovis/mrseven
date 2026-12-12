"use client";

import { ProgressBar } from "@/components/ui/ProgressBar";

export type GamePage =
  | "dashboard"
  | "awakening"
  | "skills"
  | "skill-loadout"
  | "dungeons"
  | "character"
  | "shop"
  | "inventory"
  | "equipment"
  | "crafting"
  | "world-exploration"
  | "territory"
  | "quests"
  | "admin";

export const GAME_NAV: {
  id: GamePage;
  label: string;
  icon: string;
}[] = [
  { id: "dashboard", label: "Overview", icon: "◈" },
  { id: "awakening", label: "Awakening", icon: "✧" },
  { id: "skills", label: "Skill Archive", icon: "ϟ" },
  { id: "skill-loadout", label: "Skill Loadout", icon: "▣" },
  { id: "dungeons", label: "Dungeons", icon: "◉" },
  { id: "character", label: "Character", icon: "♙" },
  { id: "shop", label: "Shop", icon: "⌂" },
  { id: "inventory", label: "Inventory", icon: "▣" },
  { id: "equipment", label: "Equipment", icon: "⚔️" },
  { id: "crafting", label: "Crafting", icon: "🔧" },
  { id: "world-exploration", label: "World Exploration", icon: "🌍" },
  { id: "territory", label: "Territory", icon: "🏰" },
  { id: "quests", label: "Quests", icon: "⚜️" },
  { id: "admin", label: "Admin", icon: "🔐" },
];

interface SidebarProps {
  activePage: GamePage;
  onNavigate: (page: GamePage) => void;
  email: string;
  currentRank: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
}

export function Sidebar({
  activePage,
  onNavigate,
  email,
  currentRank,
  level,
  xp,
  xpToNextLevel,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      {/* Brand */}
      <div className="brand">
        <div className="brand-mark">A</div>

        <div>
          <div className="brand-name">SYSTEM</div>

          <div className="brand-sub">WEB RPG GAME</div>
        </div>
      </div>

      {/* Navigation */}
      <div className="nav-label">PLAYER MENU</div>

      <nav className="nav-list" aria-label="Game navigation">
        {GAME_NAV.map((item) => (
          <button
            key={item.id}
            type="button"
            className={activePage === item.id ? "active" : ""}
            aria-current={activePage === item.id ? "page" : undefined}
            onClick={() => onNavigate(item.id)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      {/* Player Information */}
      <div className="sidebar-profile">
        <div className="profile-line">
          <strong>PLAYER</strong>
          <span>{currentRank}-RANK</span>
        </div>

        <p>{email}</p>

        <ProgressBar value={xp} max={xpToNextLevel} label="Player experience" />

        <small>
          LEVEL {level} · {xp}/{xpToNextLevel} EXP
        </small>
      </div>
    </aside>
  );
}
