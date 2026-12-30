import type { Settings } from "../types/GameOptions";

// Shared by first play and Reset to defaults.
export const DEFAULT_SETTINGS: Settings = {
  blur: 0,
  showDescription: false,
  rounds: 10,
  difficulty: "all",
  lives: 5,
  mcHints: { enabled: false, type: "habitat" },
  hangmanHints: { enabled: false, type: "habitat" },
};
