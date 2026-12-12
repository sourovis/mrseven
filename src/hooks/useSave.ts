"use client";

import { useCallback } from "react";
import { useGame } from "./useGame";

export function useSave() {
  const {
    save,
    saveStatus,
    message,
    busyAction,
    manualSave,
    exportSave,
    importLegacyFile,
    update,
    notify,
  } = useGame();

  const triggerManualSave = useCallback(() => {
    return manualSave();
  }, [manualSave]);

  const triggerExportSave = useCallback(() => {
    exportSave();
  }, [exportSave]);

  const triggerImportLegacyFile = useCallback(
    (file: File | undefined) => {
      void importLegacyFile(file);
    },
    [importLegacyFile]
  );

  const saveNow = triggerManualSave;
  const downloadBackup = triggerExportSave;
  const importBackup = triggerImportLegacyFile;

  return {
    save,
    saveStatus,
    message,
    busyAction,
    saveNow,
    downloadBackup,
    importBackup,
    update,
    notify,
  };
}
