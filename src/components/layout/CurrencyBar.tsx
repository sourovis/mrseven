import type { PlayerSave } from "@/lib/game/types";

interface CurrencyBarProps {
  currencies: PlayerSave["currencies"];
}

const CURRENCY_ITEMS = [
  { key: "gold", label: "Gold", icon: "🪙" },
  { key: "silver", label: "Silver", icon: "⚪" },
  { key: "skillCoins", label: "Skill Coins", icon: "📘" },
  { key: "dungeonCoins", label: "Dungeon Coins", icon: "🔹" },
  { key: "evolutionCores", label: "Evolution Cores", icon: "💠" },
  { key: "awakeningCores", label: "Awakening Cores", icon: "✨" },
  { key: "mythicCrystals", label: "Mythic Crystals", icon: "💎" },
] as const;

export function CurrencyBar({ currencies }: CurrencyBarProps) {
  return (
    <div className="currency-strip">
      {CURRENCY_ITEMS.map((item) => (
        <span key={item.key} title={item.label}>
          {item.icon} {currencies[item.key].toLocaleString()} {item.label}
        </span>
      ))}
    </div>
  );
}
