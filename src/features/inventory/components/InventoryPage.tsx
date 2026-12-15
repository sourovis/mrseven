"use client";

import { useGame } from "@/hooks/useGame";
import { Button } from "@/components/ui/Button";
import { Notification } from "@/components/ui/Notification";
import { useMemo } from "react";

export const InventoryPage = () => {
  const { save, update, notify, message } = useGame();

  // UseMemo to safely access inventory in OwnedItem[] format
  // Fallback to empty array if save.inventory is not yet initialized
  const inventory = useMemo(() => {
    if (!save.inventory || !Array.isArray(save.inventory)) return [];
    return save.inventory;
  }, [save.inventory]);

  // Filter to only non-equipped, non-locked items for display
  const displayItems = useMemo(() => {
    return inventory.filter(
      (item) => !item.isEquipped && !item.locked
    );
  }, [inventory]);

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

  return (
    <section className="page-section">
      <h2 className="section-heading">Player Inventory</h2>

      <p className="muted">
        Manage your resources, collected items, and equipment.
      </p>

      {/* Currency Overview */}
      <div className="currency-grid">
        {Object.entries(save.currencies).map(([key, value]) => (
          <div className="panel currency-card" key={key}>
            <small>{key}</small>
            <strong>{value.toLocaleString()}</strong>
          </div>
        ))}
      </div>

      {/* Equipment/Items */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Items and Equipment</h2>
            <p>Your currently stored resources and gear.</p>
          </div>
        </div>

        <div className="inventory-grid">
          {displayItems.length > 0 ? (
            displayItems.map((item) => (
              <div
                key={item.id}
                className={`inventory-row ${
                  item.favorite ? "favorite" : ""
                } ${item.locked ? "locked" : ""}`}
              >
                <span>
                  <strong>{item.name}</strong>
                  {item.rarity && (
                    <span className="rarity-badge">
                      <span className="rarity-icon"
                        style={{ color: getRarityCssClass(item.rarity) }}
                      >
                        {item.rarity.charAt(0)}
                      </span>
                    </span>
                  )}
                </span>
                <div className="item-actions">
                  <button
                    onClick={() => update((s) => inventoryMutators.toggleFavorite(s, item.baseId))}
                    className="action-btn small"
                    title="Toggle Favorite"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      stroke="currentColor"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.05 1.06a5.5 5.5 0 0 0 7.78 0l4.91-4.91a5.5 5.5 0 0 0 0-7.78z"></path>
                    </svg>
                  </button>
                  <button
                    onClick={() => update((s) => inventoryMutators.toggleLock(s, item.baseId))}
                    className="action-btn small"
                    title="Toggle Lock"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  </button>
                  <span>×{item.quantity ?? 1}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="empty">No items stored.</div>
          )}
        </div>

        {/* Actions */}
        <div className="actions">
          <Button
            variant="secondary"
            onClick={() =>
              notify("Inventory management operations available in equipment system.")
            }
          >
            Manage Items
          </Button>
        </div>
      </div>

      {/* Storage */}
      <div className="panel pad-panel">
        <div className="section-heading">
          <div>
            <h2>Storage</h2>
            <p>Items stored outside your active inventory.</p>
          </div>
        </div>

        <div className="storage-grid">
          {save.storage?.length > 0 ? (
            save.storage.map((item) => (
              <div
                key={item.id}
                className={`storage-row ${
                  item.favorite ? "favorite" : ""
                } ${item.locked ? "locked" : ""}`}
              >
                <span>
                  <strong>{item.name}</strong>
                  {item.rarity && (
                    <span className="rarity-badge">
                      <span className="rarity-icon"
                        style={{ color: getRarityCssClass(item.rarity) }}
                      >
                        {item.rarity.charAt(0)}
                      </span>
                    </span>
                  )}
                </span>
                <span>×{item.quantity ?? 1}</span>
              </div>
            ))
          ) : (
            <div className="empty">Storage is empty.</div>
          )}
        </div>
      </div>

      <Notification message={message} />
    </section>
  );
};