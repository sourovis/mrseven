import { redirect } from "next/navigation";

import { GameClient } from "./game-client";
import { GameProvider } from "@/providers/GameProvider";

import { createNewPlayerSave } from "@/lib/game/defaults";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

import type { PlayerSave } from "@/lib/game/types";

export default async function GamePage() {
  if (!isSupabaseConfigured()) {
    redirect("/login");
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data, error } = await supabase
    .from("player_saves")
    .select("save_data")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error("Could not load player progress.");
  }

  const initialSave =
    (data?.save_data as PlayerSave | null) ?? createNewPlayerSave();

  return (
    <GameProvider initialSave={initialSave}>
      <GameClient email={user.email ?? "Player"} />
    </GameProvider>
  );
}
