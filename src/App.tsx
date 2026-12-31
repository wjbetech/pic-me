import {
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Navbar from "./components/Navbar/Navbar";
import Main from "./components/Main/Main";
import GameOptions from "./components/GameOptions/GameOptions";
import MultiChoice from "./components/MultiChoice/MultiChoice";
import Hangman from "./components/Hangman/Hangman";
import OpenAnswer from "./components/OpenAnswer/OpenAnswer";
import { useAnimals } from "./hooks/useAnimals";
import { resolveSelection, studyRounds } from "./game-core/study";
import { shuffled } from "./game-core/rotation";
import { MathRandom } from "./game-core/random";
import { persistence } from "./game-core/persistence";
import { DEFAULT_SETTINGS } from "./constants/defaultSettings";
import OPTIONS, { type GameModeId } from "./constants/gameModes";
import type { Settings } from "./types/GameOptions";

const Resources = lazy(() => import("./components/Main/Resources"));

const pages = {
  "/help-wildlife": "wildlife",
  "/adults": "grownups",
  "/grown-ups": "grownups",
  "/credits": "credits",
  "/animals": "animals",
} as const;
const titles = {
  animals: "Explore animals",
  wildlife: "Help wildlife",
  grownups: "For adults",
  credits: "Photo credits & sources",
};

type HomePosition = { top: number; width: number; mode?: GameModeId };
type StudySet = { selection?: string[]; studySettings?: Settings };
type NavigationState = (
  | { route: "home"; mode: null }
  | { route: "options"; mode: null }
  | { route: "play"; mode: GameModeId }
) &
  StudySet;

const games = {
  "multiple-choice": MultiChoice,
  "open-answer": OpenAnswer,
  hangman: Hangman,
};

function restoreNavigation(): NavigationState {
  if (Object.hasOwn(pages, location.pathname) || location.hash)
    return { route: "home", mode: null };
  const saved = persistence.progress.load<
    {
      route: string;
      mode: string | null;
    } & StudySet
  >("navigation");
  const study = saved?.selection
    ? { selection: saved.selection, studySettings: saved.studySettings }
    : {};
  if (saved?.route === "play") {
    const mode = OPTIONS.find((option) => option.id === saved.mode);
    if (mode) return { route: "play", mode: mode.id, ...study };
  }
  // Older sessions may still point to the retired Hangman settings screen.
  if (saved && ["options", "hangman-config", "play"].includes(saved.route))
    return { route: "options", mode: null, ...study };
  return { route: "home", mode: null };
}

export default function App() {
  const [navigation, setNavigation] = useState(restoreNavigation);
  const animals = useAnimals();
  const selection = useMemo(
    () => resolveSelection(animals, navigation.selection),
    [animals, navigation.selection],
  );
  const [defaults, setDefaults] = useState<Settings>(() => ({
    ...DEFAULT_SETTINGS,
    ...persistence.config.load<Settings>("settings"),
  }));

  useEffect(() => {
    persistence.progress.save("navigation", navigation);
    if (navigation.route === "play")
      persistence.progress.save("mode", navigation.mode);
  }, [navigation]);

  useEffect(() => {
    persistence.config.save("settings", defaults);
  }, [defaults]);

  const settings = selection
    ? (navigation.studySettings ?? defaults)
    : defaults;

  const page = Object.hasOwn(pages, location.pathname)
    ? pages[location.pathname as keyof typeof pages]
    : null;
  useEffect(() => {
    document.title = page
      ? titles[page] + " · pic-me"
      : "pic-me · Wildlife quizzes and animal games";
  }, [page]);

  // Remember where the learner entered the games, even after switching modes
  // or refreshing. Only consume the position when returning to the guide.
  const homePosition = useRef<HomePosition | null>(null);
  function rememberHome(mode?: GameModeId) {
    if (navigation.route !== "home") return;
    if (page) {
      persistence.progress.clear("homePosition");
      return;
    }
    homePosition.current = {
      top: window.scrollY,
      width: window.innerWidth,
      mode,
    };
    persistence.progress.save("homePosition", homePosition.current);
  }

  useLayoutEffect(() => {
    if (navigation.route !== "home") return;
    if (location.pathname === "/grown-ups") {
      history.replaceState(
        null,
        "",
        "/adults" + location.search + location.hash,
      );
    }
    if (page) return;
    if (location.hash === "#grown-ups")
      history.replaceState(null, "", "/#adults");
    const origin = homePosition.current;
    if (origin) {
      homePosition.current = null;
      persistence.progress.clear("homePosition");
      const trigger = origin.mode
        ? document.getElementById("mode-" + origin.mode)
        : document.getElementById("guide-quiz");
      trigger?.focus({ preventScroll: true });
      // If a phone rotated during the game the card may have changed rows.
      if (trigger && origin.width !== window.innerWidth)
        trigger.scrollIntoView?.({ behavior: "instant", block: "center" });
      else if (origin.top || window.scrollY)
        window.scrollTo({ top: origin.top, behavior: "instant" });
    } else if (location.hash) {
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView?.({ behavior: "instant" });
    }
  }, [navigation.route, page]);

  function clearPage() {
    if (page || location.hash) history.replaceState(null, "", "/");
  }
  function home() {
    homePosition.current ??=
      persistence.progress.load<HomePosition>("homePosition");
    setNavigation({ route: "home", mode: null });
  }
  function openSelector(ids?: string[]) {
    rememberHome();
    clearPage();
    setNavigation({ route: "options", mode: null, selection: ids });
  }
  const chooseGame = () => openSelector();
  const play = (mode: GameModeId, chosenSettings: Settings) => {
    rememberHome(mode);
    clearPage();
    // Edits in the dialog only take effect on Start game. Filtered library
    // sessions keep them separate from the next player's preferences.
    if (!selection) setDefaults(chosenSettings);
    // A deliberate new start must not pick up a different learner's round.
    if (mode === "multiple-choice") {
      persistence.progress.clear("multichoice.current");
      persistence.progress.clear("multichoice");
    } else {
      persistence.progress.clear(
        mode === "open-answer" ? "openanswer" : "hangman",
      );
    }
    const ids =
      selection &&
      shuffled(
        selection.map((animal) => animal.id),
        MathRandom,
      );
    setNavigation({
      route: "play",
      mode,
      selection: ids,
      studySettings: selection ? chosenSettings : undefined,
    });
  };
  const options = { settings, onPlay: play };

  if (page && navigation.route === "home")
    return (
      <Suspense
        fallback={
          <p role="status" className="p-8">
            Opening guide…
          </p>
        }
      >
        <Resources
          page={page}
          onChooseGame={chooseGame}
          onLibraryQuiz={openSelector}
        />
      </Suspense>
    );
  if (navigation.route === "home")
    return <Main {...options} onChooseGame={chooseGame} />;

  const Game = navigation.route === "play" ? games[navigation.mode] : null;
  return (
    <div className="field-guide game-app">
      {!Game && <Navbar onHome={home} />}
      <main className="flex-1 min-h-0 overflow-hidden">
        {Game ? (
          <Game
            onBack={() =>
              setNavigation({ ...navigation, route: "options", mode: null })
            }
            onHome={home}
            selection={selection}
            settings={
              selection
                ? {
                    ...settings,
                    rounds: studyRounds(selection.length, settings.rounds),
                  }
                : settings
            }
          />
        ) : (
          <GameOptions
            {...options}
            selection={selection}
            onClearSelection={chooseGame}
          />
        )}
      </main>
    </div>
  );
}
