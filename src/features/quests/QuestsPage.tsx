"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const QuestsPage = () => {
  const { save, message, notify } = useGame();

  return (
    <section className="page-section">
      <h2 className="section-heading">Quests</h2>

      <p className="muted">
        Complete quests and missions across the anime worlds to earn
        rewards and advance the story.
      </p>

      <div className="quests-grid">
        {save.quests?.map((quest) => (
          <div
            key={quest.id}
            className={`quest-card ${
              quest.completed ? "completed" : "active"
            }`}
          >
            <strong>{quest.title}</strong>
            <small>{quest.description}</small>
            <p>{quest.reward?.exp ?? 0} EXP · {quest.reward?.gold ?? 0} Gold</p>
          </div>
        ))}

        {save.quests?.length === 0 && (
          <p className="muted">
            No active quests. Check back for new missions.
          </p>
        )}
      </div>

      <div className="actions">
        <Button variant="secondary" onClick={() => notify("Quest tracking coming soon.")}>
          View Quest Log
        </Button>
      </div>

      <Notification message={message} />
    </section>
  );
};