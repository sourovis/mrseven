"use client";

import type { GamePage } from "./Sidebar";
import { Button } from "@/components/ui/Button";

type SaveStatus = "loading" | "saved" | "saving" | "offline" | "error";

interface HeaderProps {
  page: GamePage;
  title: string;
  saveStatus: SaveStatus;
  busyAction: boolean;
  onSave: () => void;
  onExport: () => void;
  onSignOut: () => void;
}

export function Header({
  page,
  title,
  saveStatus,
  busyAction,
  onSave,
  onExport,
  onSignOut,
}: HeaderProps) {
  const statusLabels: Record<SaveStatus, string> = {
    loading: "SYNCING",
    saved: "CLOUD SAVED",
    saving: "SAVING",
    offline: "OFFLINE",
    error: "CLOUD SAVE ERROR",
  };

  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">SYSTEM / {page.toUpperCase()}</p>

        <h1>{title}</h1>
      </div>

      <div className="top-actions">
        <span className={`save-state ${saveStatus}`}>
          <i />
          {statusLabels[saveStatus]}
        </span>

        <Button variant="secondary" onClick={onSave} disabled={busyAction}>
          Save
        </Button>

        <Button variant="secondary" onClick={onExport}>
          Export
        </Button>

        <Button variant="ghost" onClick={onSignOut}>
          Sign out
        </Button>
      </div>
    </header>
  );
}
