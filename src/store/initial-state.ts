import type { PlayerSave } from "@/lib/game/types";
import type { GameState } from "./game-reducer";
import { createGameState } from "@/store/game-actions";

export function createInitialGameState(
  save: PlayerSave
): GameState {
  return createGameState(save);
}
