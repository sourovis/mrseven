import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { POWER_SYSTEMS, type PlayerSave } from "@/lib/game/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidSave(value: unknown): value is PlayerSave {
  if (!isRecord(value) || value.version !== 1) return false;
  const currencies = value.currencies;
  if (!isRecord(value.player) || !isRecord(currencies)) return false;
  const numeric = (item: unknown): item is number => typeof item === "number" && Number.isFinite(item) && item >= 0;
  const currencyKeys = ["gold", "silver", "skillCoins", "dungeonCoins", "evolutionCores", "awakeningCores", "mythicCrystals"];
  const validCurrencies = currencyKeys.every((key) => numeric(currencies[key]));
  const player = value.player;
  const playerLevel = player.level;
  const playerXp = player.xp;
  const statPoints = player.statPoints;
  const rankIndex = player.rankIndex;
  const stats = player.stats;
  const statKeys = ["STR", "AGI", "VIT", "INT", "PER", "WIL"];
  const validStats = isRecord(stats) && statKeys.every((key) => numeric(stats[key]));
  const validPlayer = numeric(playerLevel)
    && playerLevel >= 1
    && playerLevel <= 1000
    && numeric(playerXp)
    && numeric(statPoints)
    && numeric(rankIndex)
    && Number.isInteger(rankIndex)
    && rankIndex <= 9
    && validStats
    && (player.className === null || typeof player.className === "string")
    && (player.job === null || typeof player.job === "string")
    && typeof player.title === "string";
  const systems = value.awakenedSystems;
  const validSystems = Array.isArray(systems)
    && systems.length <= 12
    && new Set(systems).size === systems.length
    && systems.every((system) => typeof system === "string" && POWER_SYSTEMS.includes(system as (typeof POWER_SYSTEMS)[number]));
  // Check collections - support both old Record format and new Array format
  const validCollections = (() => {
    const inventory = value.inventory;
    if (Array.isArray(inventory)) {
      // New structured format: OwnedItem[]
      return inventory.every(
        (item) => typeof item === "object" && item !== null && !Array.isArray(item)
      );
    }
    // Old format: Record<string, number>
    return Array.isArray(value.skills)
      && value.skills.length <= 500
      && Array.isArray(value.equippedSkillIds)
      && value.equippedSkillIds.length <= 20
      && isRecord(value.dungeons)
      && isRecord(inventory);
  })();
  return validCurrencies && validPlayer && validSystems && validCollections;
}

export async function GET() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("player_saves")
    .select("save_data, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Could not load save." }, { status: 500 });
  return NextResponse.json({ save: data?.save_data ?? null, updatedAt: data?.updated_at ?? null });
}

export async function PUT(request: NextRequest) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 250_000) return NextResponse.json({ error: "Save file is too large." }, { status: 413 });

  let body: { save?: PlayerSave };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!isValidSave(body.save)) {
    return NextResponse.json({ error: "Save data failed validation." }, { status: 400 });
  }
  const save = body.save;

  const { error } = await supabase.from("player_saves").upsert({
    user_id: user.id,
    save_data: save,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id" });

  if (error) return NextResponse.json({ error: "Could not save player progress." }, { status: 500 });
  return NextResponse.json({ ok: true, savedAt: new Date().toISOString() });
}