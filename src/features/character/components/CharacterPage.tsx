"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";
import type { StatKey } from "@/lib/game/types";

const STAT_LABELS: Record<StatKey, { label: string; description: string }> = {
  STR: {
    label: "Strength",
    description: "Physical power and weapon damage",
  },
  AGI: {
    label: "Agility",
    description: "Movement speed and reflexes",
  },
  VIT: {
    label: "Vitality",
    description: "Health and endurance",
  },
  INT: {
    label: "Intelligence",
    description: "Analysis and technical learning",
  },
  PER: {
    label: "Perception",
    description: "Awareness and sensory abilities",
  },
  WIL: {
    label: "Willpower",
    description: "Mental focus and resistance",
  },
};

const RANKS = ["F", "E", "D", "C", "B", "A", "S", "SS", "SSS", "EX"];

const RANK_LEVELS = [1, 5, 10, 20, 30, 40, 55, 70, 85, 100];

const CLASSES = [
  ["Warrior", "Physical combat and weapon specialization."],
  ["Mage", "Spellcasting and magical control."],
  ["Assassin", "Speed, stealth and critical strikes."],
  ["Ranger", "Ranged combat and tracking."],
  ["Summoner", "Summons, companions and command."],
  ["Artificer", "Crafting, equipment and enchantments."],
];

export function CharacterPage() {
  const { save, allocateStat, attemptRankTest, chooseClass } = useGame();

  const { player } = save;

  const currentRank = RANKS[player.rankIndex] ?? "F";

  const nextRankLevel = RANK_LEVELS[player.rankIndex + 1];

  return (
    <section className="page-section">
      {/* Character Overview */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Character Development</h2>
            <p>Develop your character&apos;s attributes and potential.</p>
          </div>

          <span className="tag">{currentRank}-RANK</span>
        </div>

        <div className="dashboard-stats">
          <div className="panel metric">
            <small>PLAYER LEVEL</small>
            <strong>{player.level}</strong>
          </div>

          <div className="panel metric">
            <small>CHARACTER RANK</small>
            <strong>{currentRank}</strong>
          </div>

          <div className="panel metric">
            <small>ATTRIBUTE POINTS</small>
            <strong>{player.statPoints}</strong>
          </div>

          <div className="panel metric">
            <small>AWAKENED SYSTEMS</small>
            <strong>{save.awakenedSystems.length}/12</strong>
          </div>
        </div>
      </div>

      {/* Attributes */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Attribute Distribution</h2>
            <p>Allocate your available character points.</p>
          </div>

          <span className="tag tag-purple">{player.statPoints} AVAILABLE</span>
        </div>

        <div className="stats-grid">
          {(Object.keys(STAT_LABELS) as StatKey[]).map((key) => (
            <div className="attribute-card" key={key}>
              <div className="row-between">
                <div>
                  <strong>{STAT_LABELS[key].label}</strong>

                  <small>{STAT_LABELS[key].description}</small>
                </div>

                <strong className="attribute-value">{player.stats[key]}</strong>
              </div>

              <ProgressBar
                value={player.stats[key]}
                max={100}
                label={`${STAT_LABELS[key].label} attribute`}
              />

              <Button
                variant="secondary"
                fullWidth
                disabled={player.statPoints < 1}
                onClick={() => allocateStat(key)}
              >
                +1 Attribute Point
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Character Rank */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Rank Progression</h2>
            <p>
              Character level and rank are independent progression mechanics.
            </p>
          </div>
        </div>

        <div className="rank-track">
          {RANKS.map((rank, index) => (
            <span
              key={rank}
              className={index <= player.rankIndex ? "rank-done" : ""}
            >
              {rank}
            </span>
          ))}
        </div>

        {nextRankLevel !== undefined ? (
          <>
            <p className="muted">
              Next rank: {RANKS[player.rankIndex + 1]}
              <br />
              Required level: {nextRankLevel}
              <br />
              Current level: {player.level}
            </p>

            <Button
              variant="primary"
              disabled={player.level < nextRankLevel}
              onClick={attemptRankTest}
            >
              Attempt Rank Test
            </Button>
          </>
        ) : (
          <span className="tag tag-green">MAXIMUM CURRENT RANK</span>
        )}
      </div>

      {/* Class Selection */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Class Development</h2>
            <p>Class selection becomes available at Level 10.</p>
          </div>
        </div>

        {player.className ? (
          <div className="notice">
            <strong>Selected Class:</strong> {player.className}
            <br />
            <strong>Current Job:</strong> {player.job ?? "Not advanced yet"}
          </div>
        ) : (
          <div className="class-grid">
            {CLASSES.map(([name, description]) => (
              <button
                key={name}
                type="button"
                className="class-choice"
                disabled={player.level < 10}
                onClick={() => chooseClass(name)}
              >
                <strong>{name}</strong>
                <small>{description}</small>
              </button>
            ))}
          </div>
        )}

        {player.level < 10 && (
          <p className="tiny">Reach Level 10 to unlock class selection.</p>
        )}
      </div>
    </section>
  );
}
