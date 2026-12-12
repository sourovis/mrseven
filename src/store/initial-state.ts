import type { PlayerSave } from "@/lib/game/types";
import type { GameState } from "./game-reducer";
import { createGameState } from "./game-actions";

export function createInitialGameState(
  save: PlayerSave
): GameState {
  return createGameState(save);
}
