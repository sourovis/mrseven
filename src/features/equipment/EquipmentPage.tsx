"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";

export const EquipmentPage = () => {
  const { save, message, notify } = useGame();

  return (
    <section className="page-section">
      <h2 className="section-heading">Equipment</h2>

      <p className="muted">
        Manage your equipped skills and gear across the twelve power systems.
      </p>

      <div className="equipment-grid">
        {save.equippedSkillIds.map((skillId) => {
          const skill = save.skills.find((s) => s.id === skillId);
          if (!skill) return null;

          return (
            <div
              key={skillId}
              className={`equipment-slot ${
                save.equippedSkillIds.length > 0 ? "filled" : ""
              }`}
            >
              <strong>{skill.name}</strong>
              <span className="tag">{skill.system}</span>
              <small>Lv. {skill.requiredLevel}</small>
            </div>
          );
        })}

        {save.equippedSkillIds.length === 0 && (
          <p className="muted">
            No skills equipped. Acquire skills from the Archive to equip them.
          </p>
        )}
      </div>

      <div className="actions">
        <Button variant="secondary" onClick={() => notify("Equipment management coming soon.")}>
          Manage Equipment
        </Button>
      </div>

      <Notification message={message} />
    </section>
  );
};