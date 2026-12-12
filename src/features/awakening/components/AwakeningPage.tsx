"use client";

import { useGame } from "@/hooks/useGame";
import { POWER_SYSTEMS } from "@/lib/game/types";
import { Button } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/ProgressBar";

const SYSTEM_INFO: Record<string, string> = {
  Pathways: "Sequence-based advancement and Beyonder abilities.",
  Magic: "Mana, spellcasting and magical development.",
  "Spiritual Energy": "Spiritual cultivation and perception.",
  Chakra: "Ninjutsu, genjutsu and chakra control.",
  "Devil Fruits": "Paramecia, Zoan, Logia and awakening.",
  "Cursed Energy": "Cursed techniques and domain abilities.",
  Alchemy: "Matter transmutation and reconstruction.",
  "Reiatsu & Zanpakutō": "Spiritual pressure, Shikai and Bankai.",
  Ki: "Life energy and advanced transformations.",
  Nen: "Nen categories and specialized Hatsu.",
  Trion: "Trion reserves and Trigger techniques.",
  "Rukh & Magoi": "Rukh interaction, Magoi and Djinn abilities.",
};

const SYSTEM_ICONS = [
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
];

export function AwakeningPage() {
  const { save, awaken, recoverSystemEnergy } = useGame();

  return (
    <section className="page-section">
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>The Twelve Power Systems</h2>
            <p>
              The protagonist is uniquely capable of awakening all twelve
              independent systems.
            </p>
          </div>

          <span className="tag tag-purple">
            {save.awakenedSystems.length}/12 AWAKENED
          </span>
        </div>

        <div className="row-between">
          <span className="muted">Available Awakening Cores</span>

          <strong>{save.currencies.awakeningCores}</strong>
        </div>
      </div>

      <div className="system-grid">
        {POWER_SYSTEMS.map((system, index) => {
          const active = save.awakenedSystems.includes(system);

          const energy = save.energy[system] ?? 0;

          return (
            <article className="panel system-card" key={system}>
              <div className="system-card-top">
                <span className="system-symbol">{SYSTEM_ICONS[index]}</span>

                <span className={`tag ${active ? "tag-green" : ""}`}>
                  {active ? "AWAKENED" : "DORMANT"}
                </span>
              </div>

              <h3>{system}</h3>

              <p>{SYSTEM_INFO[system]}</p>

              {active ? (
                <>
                  <div className="row-between tiny">
                    <span>Independent Energy</span>
                    <strong>{energy}/1000</strong>
                  </div>

                  <ProgressBar
                    value={energy}
                    max={1000}
                    label={`${system} energy`}
                  />

                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => recoverSystemEnergy(system)}
                  >
                    Meditate · Recover 150
                  </Button>
                </>
              ) : (
                <>
                  <div className="tiny">Requirement: 1 Awakening Core</div>

                  <Button
                    variant="primary"
                    fullWidth
                    disabled={save.currencies.awakeningCores < 1}
                    onClick={() => awaken(system)}
                  >
                    Awaken System
                  </Button>
                </>
              )}
            </article>
          );
        })}
      </div>

      <div className="notice">
        Each system retains its own energy, skills, progression and advancement
        requirements. Awakening one system does not awaken another.
      </div>
    </section>
  );
}
