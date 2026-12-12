import type { PlayerSave } from "@/lib/game/types";
import type { SaveStatus } from "./game-context";

export interface GameState {
  save: PlayerSave;
  saveStatus: SaveStatus;
  message: string;
  busyAction: boolean;
}

export type GameAction =
  | { type: "UPDATE_SAVE"; updater: (current: PlayerSave) => PlayerSave }
  | { type: "REPLACE_SAVE"; save: PlayerSave }
  | { type: "SET_MESSAGE"; message: string }
  | { type: "SET_SAVE_STATUS"; status: SaveStatus }
  | { type: "SET_BUSY"; value: boolean };

export function gameReducer(
  state: GameState,
  action: GameAction
): GameState {
  switch (action.type) {
    case "UPDATE_SAVE":
      return {
        ...state,
        save: {
          ...action.updater(state.save),
          updatedAt: new Date().toISOString(),
        },
      };

    case "REPLACE_SAVE":
      return {
        ...state,
        save: action.save,
      };

    case "SET_MESSAGE":
      return {
        ...state,
        message: action.message,
      };

    case "SET_SAVE_STATUS":
      return {
        ...state,
        saveStatus: action.status,
      };

    case "SET_BUSY":
      return {
        ...state,
        busyAction: action.value,
      };

    default:
      return state;
  }
}
