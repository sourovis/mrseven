
import type { PlayerSave } from "@/lib/game/types";
import type { GameState } from "./game-reducer";

export type { GameState, GameAction } from "./game-reducer";
export { gameReducer } from "./game-reducer";

export function createGameState(
    save: PlayerSave
): GameState {
    return {
        save,
        saveStatus: "loading",
        message: "System initialized. Welcome, Player.",
        busyAction: false,
    };
}
