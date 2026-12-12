"use client";

import { useGame } from "@/hooks/useGame";
import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const AdminPage = () => {
  const { save, message, notify, manualSave } = useGame();

  useEffect(() => {
    if (!save) {
      notify("No save data loaded.");
    }
  }, [save, notify]);

  return (
    <section className="page-section">
      <h2 className="section-heading">Admin Panel</h2>

      <p className="muted">
        Owner-only administrative controls for game management.
      </p>

      <div className="admin-actions">
        <div className="admin-card">
          <h3>Player Data</h3>
          <p>Player Level: {save?.player?.level ?? "N/A"}</p>
          <p>Awakened Systems: {save?.awakenedSystems?.length ?? 0}/12</p>
          <p>Total Skills: {save?.skills?.length ?? 0}</p>
          <p>Total Gold: {save?.currencies?.gold?.toLocaleString() ?? "0"}</p>
        </div>

        <div className="admin-card">
          <h3>System Status</h3>
          <p>Active Power Systems: {save?.awakenedSystems?.join(", ") ?? "None"}</p>
          <p>Rank Index: {save?.player?.rankIndex ?? 0}</p>
          <p>Player Rank: {save?.player?.rankIndex !== undefined ? ["F", "E", "D", "C", "B", "A", "S", "SS", "SSS", "EX"][save.player.rankIndex] ?? "F" : "F"}</p>
        </div>

        <div className="admin-card">
          <h3>Save Operations</h3>
          <Button
            variant="secondary"
            onClick={() => {
              void manualSave().then(() => notify("Save initiated."));
            }}
          >
            Manual Save
          </Button>
          <Button
            variant="secondary"
            onClick={() => notify("Export save data coming soon.")}
          >
            Export Save
          </Button>
          <Button
            variant="secondary"
            onClick={() => notify("Import save data coming soon.")}
          >
            Import Save
          </Button>
        </div>
      </div>

      <Notification message={message} />

      <div className="admin-warning">
        <strong>WARNING:</strong> These controls affect your game save.
        Changes cannot be undone. Only use if you understand the implications.
      </div>
    </section>
  );
};