"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const SkillLoadoutPage = () => {
  const { save, message, notify } = useGame();

  return (
    <section className="page-section">
      <h2 className="section-heading">Skill Loadout</h2>

      <p className="muted">
        Select and equip skills for your active power systems.
      </p>

      <div className="skill-layout">
        <div className="skill-grid">
          {save.skills.map((skill) => (
            <div
              key={skill.id}
              className={`skill-card ${
                save.equippedSkillIds.includes(skill.id) ? "selected" : ""
              }`}
            >
              <strong>{skill.name}</strong>
              <span className="tag">{skill.system}</span>
              <small>Lv. {skill.requiredLevel}</small>
            </div>
          ))}

          {save.awakenedSystems.length === 0 && (
            <p className="muted">Awaken a power system first to unlock skills.</p>
          )}
        </div>
      </div>

      <div className="actions">
        <Button variant="secondary" onClick={() => notify("Skill loadout features coming soon.")}>
          View Details
        </Button>
      </div>

      <Notification message={message} />
    </section>
  );
};