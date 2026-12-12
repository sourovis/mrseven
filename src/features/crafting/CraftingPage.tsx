"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const CraftingPage = () => {
  const { save, message, notify } = useGame();

  return (
    <section className="page-section">
      <h2 className="section-heading">Crafting</h2>

      <p className="muted">
        Craft items and upgrades using resources gathered across the worlds.
      </p>

      <div className="crafting-grid">
        <div>
          <small>Gold</small>
          <strong>{save.currencies.gold.toLocaleString()}</strong>
        </div>
        <div>
          <small>Skill Coins</small>
          <strong>{save.currencies.skillCoins}</strong>
        </div>
        <div>
          <small>Dungeon Coins</small>
          <strong>{save.currencies.dungeonCoins}</strong>
        </div>
      </div>

      <div className="actions">
        <Button variant="secondary" onClick={() => notify("Crafting system coming soon.")}>
          Open Crafting Menu
        </Button>
      </div>

      <Notification message={message} />
    </section>
  );
};