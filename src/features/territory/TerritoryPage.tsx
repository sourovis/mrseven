"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const TerritoryPage = () => {
  const { save, message, notify } = useGame();

  return (
    <section className="page-section">
      <h2 className="section-heading">Territory</h2>

      <p className="muted">
        Claim and manage territory across the anime worlds, assigning
        power systems to generate resources and defend against incursions.
      </p>

      <div className="territory-grid">
        <div className="territory-slot">
          <strong>Fire Territory</strong>
          <small>Generates: Awakening Cores</small>
          <p>Level: {save.territory?.fireLevel ?? 1}</p>
        </div>
        <div className="territory-slot">
          <strong>Water Territory</strong>
          <small>Generates: Evolution Cores</small>
          <p>Level: {save.territory?.waterLevel ?? 1}</p>
        </div>
        <div className="territory-slot">
          <strong>Wind Territory</strong>
          <small>Generates: Skill Coins</small>
          <p>Level: {save.territory?.windLevel ?? 1}</p>
        </div>
        <div className="territory-slot">
          <strong>Earth Territory</strong>
          <small>Generates: Dungeon Coins</small>
          <p>Level: {save.territory?.earthLevel ?? 1}</p>
        </div>
      </div>

      <div className="actions">
        <Button variant="secondary" onClick={() => notify("Territory management coming soon.")}>
          Manage Territory
        </Button>
      </div>

      <Notification message={message} />
    </section>
  );
};