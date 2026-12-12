"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";

const CURRENCY_LABELS: Record<string, string> = {
  gold: "Gold",
  silver: "Silver",
  skillCoins: "Skill Coins",
  dungeonCoins: "Dungeon Coins",
  evolutionCores: "Evolution Cores",
  awakeningCores: "Awakening Cores",
  mythicCrystals: "Mythic Crystals",
};

export function InventoryPage() {
  const { save, exportSave, importLegacyFile } = useGame();

  const currencies = Object.entries(save.currencies);

  const materials = Object.entries(save.inventory).filter(
    ([, quantity]) => quantity > 0,
  );

  return (
    <section className="page-section">
      <div>
        <div className="section-heading">
          <div>
            <h2>Player Inventory</h2>
            <p>Manage your resources, currencies and collected items.</p>
          </div>
        </div>
      </div>

      {/* Currency Overview */}
      <div className="currency-grid">
        {currencies.map(([key, value]) => (
          <div className="panel currency-card" key={key}>
            <small>{CURRENCY_LABELS[key] ?? key}</small>

            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </div>

      {/* Materials */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Materials and Items</h2>
            <p>Your currently stored resources.</p>
          </div>

          <span className="tag">{materials.length} TYPES</span>
        </div>

        {materials.length > 0 ? (
          materials.map(([name, quantity]) => (
            <div className="inventory-row" key={name}>
              <span>{name}</span>
              <strong>×{quantity}</strong>
            </div>
          ))
        ) : (
          <div className="empty">No materials stored.</div>
        )}
      </div>

      {/* Save Management */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Save Management</h2>
            <p>Export your game progress or import an older save.</p>
          </div>
        </div>

        <div className="actions">
          <Button variant="secondary" onClick={exportSave}>
            Download Save Backup
          </Button>

          <label className="button secondary file-button">
            Import v3 HTML Save
            <input
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                void importLegacyFile(event.target.files?.[0]);

                event.target.value = "";
              }}
            />
          </label>
        </div>

        <p className="tiny">
          Your cloud save is connected to your account. Keep a backup before
          major game updates.
        </p>
      </div>
    </section>
  );
}
