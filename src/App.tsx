import { useEffect, useState } from "react";
import Navbar from "./components/Navbar/Navbar";
import Main from "./components/Main/Main";
import GameOptions from "./components/GameOptions/GameOptions";
import MultiChoice from "./components/MultiChoice/MultiChoice";
import Hangman from "./components/Hangman/Hangman";
import OpenAnswer from "./components/OpenAnswer/OpenAnswer";
import { persistence } from "./game-core/persistence";
import { DEFAULT_SETTINGS } from "./constants/defaultSettings";
import OPTIONS, { type GameModeId } from "./constants/gameModes";
import type { Settings } from "./types/GameOptions";

type NavigationState =
  | { route: "home" | "options"; mode: null }
  | { route: "play"; mode: GameModeId };

const games = {
  "multiple-choice": MultiChoice,
  "open-answer": OpenAnswer,
  hangman: Hangman,
};

function restoreNavigation(): NavigationState {
  const saved = persistence.progress.load<{
    route: string;
    mode: string | null;
  }>("navigation");
  if (saved?.route === "play") {
    const mode = OPTIONS.find((option) => option.id === saved.mode);
    if (mode) return { route: "play", mode: mode.id };
  }
  // Older sessions may still point to the retired Hangman settings screen.
  if (saved && ["options", "hangman-config", "play"].includes(saved.route))
    return { route: "options", mode: null };
  return { route: "home", mode: null };
}

export default function App() {
  const [navigation, setNavigation] = useState(restoreNavigation);
  const [settings, setSettings] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...persistence.config.load<Settings>("settings"),
  }));

  useEffect(() => {
    persistence.progress.save("navigation", navigation);
    if (navigation.route === "play")
      persistence.progress.save("mode", navigation.mode);
  }, [navigation]);

  useEffect(() => {
    persistence.config.save("settings", settings);
  }, [settings]);

  const home = () => setNavigation({ route: "home", mode: null });
  const chooseGame = () => setNavigation({ route: "options", mode: null });
  const play = (mode: GameModeId) => setNavigation({ route: "play", mode });
  const options = { settings, onChange: setSettings, onPlay: play };

  if (navigation.route === "home")
    return <Main {...options} onChooseGame={chooseGame} />;

  const Game = navigation.route === "play" ? games[navigation.mode] : null;
  return (
    <div className="field-guide game-app">
      {!Game && <Navbar onHome={home} />}
      <main className="flex-1 min-h-0 overflow-hidden">
        {Game ? (
          <Game onBack={chooseGame} onHome={home} settings={settings} />
        ) : (
          <GameOptions {...options} />
        )}
      </main>
    </div>
  );
}
