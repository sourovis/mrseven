"use client";

import { useGame } from "@/hooks/useGame";
import type { ShopPurchase } from "@/store/game-context";
import { Button } from "@/components/ui/Button";

const SHOP_ITEMS: ShopPurchase[] = [
  {
    name: "Health Potion",
    price: 35,
    reward: "Health Potion",
  },
  {
    name: "Energy Potion",
    price: 45,
    reward: "Energy Potion",
  },
  {
    name: "Awakening Core",
    price: 900,
    reward: "Awakening Core",
  },
  {
    name: "Evolution Core",
    price: 1200,
    reward: "Evolution Core",
  },
  {
    name: "Skill Coin Bundle",
    price: 250,
    reward: "Skill Coin Bundle",
  },
];

const ITEM_DESCRIPTIONS: Record<string, string> = {
  "Health Potion": "A basic restorative consumable.",
  "Energy Potion": "Restores energy to an awakened power system.",
  "Awakening Core": "Required to awaken an independent power system.",
  "Evolution Core": "Used for advanced skill and equipment evolution.",
  "Skill Coin Bundle": "Adds three Skill Coins to your wallet.",
};

export function ShopPage() {
  const { save, purchaseShopItem } = useGame();

  return (
    <section className="page-section">
      <div className="section-heading">
        <div>
          <h2>System Shop</h2>
          <p>Purchase resources and special items using your currencies.</p>
        </div>

        <span className="tag">
          {save.currencies.gold.toLocaleString()} GOLD
        </span>
      </div>

      <div className="shop-grid">
        {SHOP_ITEMS.map((item) => {
          const affordable = save.currencies.gold >= item.price;

          return (
            <article className="panel shop-item" key={item.reward}>
              <div className="shop-icon">✧</div>

              <span className="tag">GENERAL SHOP</span>

              <h3>{item.name}</h3>

              <p>{ITEM_DESCRIPTIONS[item.name]}</p>

              <strong>{item.price.toLocaleString()} Gold</strong>

              <Button
                variant="primary"
                fullWidth
                disabled={!affordable}
                onClick={() => purchaseShopItem(item)}
              >
                {affordable ? "Purchase" : "Insufficient Gold"}
              </Button>
            </article>
          );
        })}
      </div>

      <div className="notice">
        NPC merchant system. Additional weapon, armor, skill, rare and auction
        shop modules will be developed independently.
      </div>
    </section>
  );
}
