import type { PlayerSave } from "@/lib/game/types";
import { importLegacyV3Save } from "@/lib/game/legacy-import";

const BACKUP_KEY = "absolute-system-web-local-backup";
const DEFAULT_DEBOUNCE_MS = 900;
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_BASE_DELAY_MS = 500;

interface SaveServiceConfig {
  debounceMs?: number;
  onSaved?: (save: PlayerSave) => void;
  onError?: (error: Error) => void;
  onStatusChange?: (status: "saving" | "saved" | "error") => void;
}

export interface SaveService {
  saveNow: (save: PlayerSave) => Promise<void>;
  scheduleAutosave: (save: PlayerSave) => void;
  cancelAutosave: () => void;
  exportSave: (save: PlayerSave) => void;
  importLegacyFile: (file: File | undefined) => Promise<PlayerSave | null>;
  loadLocalBackup: () => PlayerSave | null;
  destroy: () => void;
}

export function createSaveService(
  config: SaveServiceConfig = {}
): SaveService {
  const {
    debounceMs = DEFAULT_DEBOUNCE_MS,
    onSaved,
    onError,
    onStatusChange,
  } = config;

  let timer: number | null = null;

  const setStatus = (status: "saving" | "saved" | "error") => {
    onStatusChange?.(status);
  };

  const persistToCloud = async (save: PlayerSave): Promise<void> => {
    const payload = {
      ...save,
      updatedAt: new Date().toISOString(),
    };

    const response = await fetch("/api/save", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ save: payload }),
    });

    if (!response.ok) {
      throw new Error("Unable to save player progress.");
    }

    onSaved?.(payload);
  };

  const readLocalBackup = (): PlayerSave | null => {
    try {
      const raw = localStorage.getItem(BACKUP_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.version === "number") {
        return parsed as PlayerSave;
      }
      return null;
    } catch {
      return null;
    }
  };

  const retrySave = async (
    save: PlayerSave,
    attempt: number
  ): Promise<void> => {
    try {
      await persistToCloud(save);
      setStatus("saved");
    } catch (error) {
      if (attempt >= MAX_RETRY_ATTEMPTS) {
        const err =
          error instanceof Error
            ? error
            : new Error("Cloud save failed.");
        setStatus("error");
        onError?.(err);
        throw err;
      }

      const delay =
        RETRY_BASE_DELAY_MS * Math.pow(2, attempt - 1);
      await new Promise((resolve) =>
        setTimeout(resolve, delay)
      );

      await retrySave(save, attempt + 1);
    }
  };

  const saveNow = async (save: PlayerSave): Promise<void> => {
    setStatus("saving");
    await retrySave(save, 1);
  };

  const scheduleAutosave = (save: PlayerSave): void => {
    if (timer) {
      window.clearTimeout(timer);
    }

    timer = window.setTimeout(async () => {
      try {
        setStatus("saving");
        await retrySave(save, 1);
      } catch {
        // Error already handled by retrySave / onError.
      }
    }, debounceMs);
  };

  const cancelAutosave = (): void => {
    if (timer) {
      window.clearTimeout(timer);
      timer = null;
    }
  };

  const exportSave = (save: PlayerSave): void => {
    const blob = new Blob([JSON.stringify(save, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "absolute-system-save.json";
    anchor.click();

    URL.revokeObjectURL(url);
  };

  const importLegacyFile = async (
    file: File | undefined
  ): Promise<PlayerSave | null> => {
    if (!file) return null;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      const converted = importLegacyV3Save(parsed);

      if (!converted) return null;

      return converted;
    } catch {
      return null;
    }
  };

  const destroy = (): void => {
    cancelAutosave();
  };

  return {
    saveNow,
    scheduleAutosave,
    cancelAutosave,
    exportSave,
    importLegacyFile,
    loadLocalBackup: readLocalBackup,
    destroy,
  };
}

// Backward-compatible thin wrapper used by existing code paths.
export async function savePlayerProgress(save: PlayerSave): Promise<void> {
  const service = createSaveService();
  await service.saveNow(save);
}
