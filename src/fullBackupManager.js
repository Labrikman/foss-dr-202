const FULL_BACKUP_STORAGE_KEY = "dr202_full_session_backup_v1";

export function buildFullSessionPayload(state) {
  return {
    format: "FOSS-DR202-FULL-BACKUP-V1",
    savedAt: new Date().toISOString(),
    transport: {
      patternIndex: state.patternIndex,
      bank: state.bank,
      bpm: state.bpm,
      swing: state.swing,
      fixTempo: state.fixTempo,
      fixGroove: state.fixGroove,
      activeTrack: state.activeTrack,
      selectedDrumVoice: state.selectedDrumVoice,
      bassOctave: state.bassOctave,
      selectedBassNote: state.selectedBassNote,
    },
    synthAndMix: {
      cutoff: state.cutoff,
      resonance: state.resonance,
      decay: state.decay,
      drumPan: state.drumPan,
      bassPan: state.bassPan,
      masterVol: state.masterVol,
      bitcrusherAmount: state.bitcrusherAmount,
      mutedParts: state.mutedParts,
      soloPart: state.soloPart,
    },
    kits: {
      selectedKitId: state.selectedKitId,
      laneConfigs: state.laneConfigs,
      customKits: state.customKits,
    },
    sequencerData: {
      patterns: state.patterns,
      bankSlots: state.bankSlots,
      userPresets: state.userPresets,
      userBanks: state.userBanks,
    },
    songChain: {
      isSongMode: state.isSongMode,
      items: state.songChain,
    },
    controllers: {
      bindings: state.bindings,
    },
  };
}

export function saveFullBackupToStorage(state) {
  const payload = buildFullSessionPayload(state);
  try {
    localStorage.setItem(FULL_BACKUP_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt: payload.savedAt };
  } catch (err) {
    return {
      ok: false,
      error:
        "Espace localStorage insuffisant (samples trop volumineux). Utilise EXPORT ALL pour télécharger le fichier .json.",
    };
  }
}

export function loadFullBackupFromStorage() {
  try {
    const raw = localStorage.getItem(FULL_BACKUP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.format === "FOSS-DR202-FULL-BACKUP-V1" ? parsed : null;
  } catch {
    return null;
  }
}

export function exportFullBackupToFile(state) {
  const payload = buildFullSessionPayload(state);
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `foss-dr202-full-backup-${stamp}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importFullBackupFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (parsed?.format !== "FOSS-DR202-FULL-BACKUP-V1") {
          throw new Error(
            "Fichier non reconnu (format FOSS-DR202-FULL-BACKUP-V1 attendu)."
          );
        }
        resolve(parsed);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error("Impossible de lire le fichier."));
    reader.readAsText(file);
  });
}