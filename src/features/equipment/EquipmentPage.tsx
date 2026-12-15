"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";
import { useMemo } from "react";
import { getRarityCssClass } from "@/lib/game/rarity";

export function EquipmentPage() {
  const { save, update, notify, message } = useGame();

  // UseMemo to safely access equipped items in EquippedItem[] format
  const equipped = useMemo(() => {
    if (!save.equipped || !Array.isArray(save.equipped)) return [];
    return save.equipped;
  }, [save.equipped]);

  // UseMemo to safely access inventory for unequip operations
  const inventory = useMemo(() => {
    if (!save.inventory || !Array.isArray(save.inventory)) return [];
    return save.inventory;
  }, [save.inventory]);

  // Category labels for display
  const categoryLabels: Record<string, string> = {
    Weapon: "Weapon",
    Armor: "Armor",
    Accessory: "Accessory",
    Consumable: "Consumable",
    Material: "Material",
    QuestItem: "Quest Item",
    Special: "Special",
    Other: "Other",
  };

  // Rarity color mapping
  const rarityColors: Record<string, string> = {
    Common: "#A0A0A0",
    Uncommon: "#3DDB84",
    Rare: "#0070F3",
    Epic: "#A335EE",
    Legendary: "#FF8C00",
    Mythic: "#F0AB00",
    Exalted: "#9B59B6",
    Transcendent: "#FFD700",
  };

  return (
    <section className="page-section">
      <h2 className="section-heading">Equipment</h2>

      <p className="muted">
        Manage your equipped weapons, armor, and accessories across all slots.
      </p>

      {/* Equipment Slots Grid */}
      <div className="equipment-grid">
        {equipped.map((item) => {
          const rarityColor = rarityColors[item.rarity ?? "Common"] || "#A0A0A0";
          const category = item.category ?? "Other";

          return (
            <div
              key={item.id}
              className={`equipment-slot ${item.isEquipped ? "filled" : ""}`}
              style={{
                borderColor: rarityColor,
              }}
            >
              <div className="equipment-info">
                <strong>{item.name}</strong>
                <span className="equipment-tier" style={{ color: rarityColor }}>
                  {item.rarity ?? "Common"}
                </span>
                <small>Lv. {item.itemLevel ?? 0}</small>
              </div>

              <div className="equipment-stats">
                {item.stats && Object.keys(item.stats).length > 0 ? (
                  Object.entries(item.stats).map(([key, value]) => {
                    const statLabels: Record<string, string> = {
                      physicalAttack: "Atk",
                      defense: "Def",
                      strength: "STR",
                      agility: "AGI",
                      intelligence: "INT",
                      movementSpeed: "SPD",
                      criticalChance: "Crit%",
                      criticalDamage: "Crit DMG",
                    };

                    const label = statLabels[key as keyof typeof statLabels] || key;
                    return (
                      <span key={label} className="stat-value">
                        {label}: +{value}
                      </span>
                    );
                  })
                ) : (
                  <small>No stats</small>
                )}
              </div>
            </div>
          );
        })}

        {equipped.length === 0 && (
          <p className="muted">
            No equipment equipped. Acquire items and equip them to gain power.
          </p>
        )}
      </div>

      {/* Inventory-sourced equipment */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Available Equipment</h2>
            <p>Equip items from your inventory.</p>
          </div>
        </div>

        <div className="inventory-grid">
          {inventory.length > 0 ? (
            inventory
              .filter((item) => !item.isEquipped && item.category === "Weapon")
              .map((item) => (
                <div
                  key={item.id}
                  className={`inventory-row ${item.favorite ? "favorite" : ""}`}
                  style={{ borderColor: rarityColors[item.rarity ?? "Common"] || "#A0A0A0" }}
                >
                  <span>
                    <strong>{item.name}</strong>
                    <span className="rarity-badge"
                      style={{ color: rarityColors[item.rarity ?? "Common"] }}>
                      {item.rarity ?? "Common"}
                    </span>
                  </span>
                  <div className="item-actions">
                    <button
                      onClick={() => update((s) => inventoryMutators.equipItem(s, item.baseId, "MainWeapon"))}
                      className="action-btn small"
                      title="Equip in Main Hand"
                    >
                      Equip
                    </button>
                  </div>
                </div>
              ))
          ) : (
            <div className="empty">No weapons in inventory.</div>
          )}
        </div>
      </div>

      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Accessories</h2>
            <p>Equip accessory items.</p>
          </div>
        </div>

        <div className="inventory-grid">
          {inventory.length > 0 ? (
            inventory
              .filter((item) => !item.isEquipped && item.category === "Accessory")
              .map((item) => (
                <div
                  key={item.id}
                  className={`inventory-row ${item.favorite ? "favorite" : ""}`}
                  style={{ borderColor: rarityColors[item.rarity ?? "Common"] || "#A0A0A0" }}
                >
                  <span>
                    <strong>{item.name}</strong>
                    <span className="rarity-badge"
                      style={{ color: rarityColors[item.rarity ?? "Common"] }}>
                      {item.rarity ?? "Common"}
                    </span>
                  </span>
                  <div className="item-actions">
                    <button
                      onClick={() => update((s) => inventoryMutators.equipItem(s, item.baseId, "Accessory1"))}
                      className="action-btn small"
                      title="Equip Accessory"
                    >
                      Equip
                    </button>
                  </div>
                </div>
              ))
          ) : (
            <div className="empty">No accessories in inventory.</div>
          )}
        </div>
      </div>

      <Notification message={message} />
    </section>
  );
}