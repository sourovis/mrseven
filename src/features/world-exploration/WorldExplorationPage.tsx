"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const WorldExplorationPage = () => {
  const { message, notify } = useGame();

  return (
    <section className="page-section">
      <h2 className="section-heading">World Exploration</h2>

      <p className="muted">
        Discover new realms, encounter enemies, and collect resources across
        the multi-anime worlds connected to the system.
      </p>

      <div className="world-grid">
        <div className="world-card">
          <strong>Realm of Fire</strong>
          <small>Fire-type skills and dragons</small>
        </div>
        <div className="world-card">
          <strong>Realm of Water</strong>
          <small>Water-type skills and seas</small>
        </div>
        <div className="world-card">
          <strong>Realm of Wind</strong>
          <small>Wind-type skills and skies</small>
        </div>
        <div className="world-card">
          <strong>Realm of Earth</strong>
          <small>Earth-type skills and mountains</small>
        </div>
      </div>

      <div className="actions">
        <Button variant="secondary" onClick={() => notify("World exploration coming soon.")}>
          Explore Realms
        </Button>
      </div>

      <Notification message={message} />
    </section>
  );
};