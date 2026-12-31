import { useLayoutEffect, useRef, useState } from "react";
import { FiRotateCcw, FiX } from "react-icons/fi";
import { DEFAULT_SETTINGS } from "../../constants/defaultSettings";
import {
  HINT_TYPES,
  isHintType,
  type HintPreference,
} from "../../game-core/hints";
import { FaPlay } from "react-icons/fa";
import type { Settings } from "../../types/GameOptions";
import OPTIONS, { type GameModeId } from "../../constants/gameModes";
import { ModeArt } from "../common/ModeArt";
import DifficultyControl from "./DifficultyControl";
import LivesStepper from "./LivesStepper";

function Hints({
  pref,
  onChange,
}: {
  pref?: HintPreference;
  onChange: (pref: HintPreference) => void;
}) {
  return (
    <label>
      Hints
      <select
        value={pref?.enabled ? pref.type : "off"}
        onChange={(event) => {
          const value = event.target.value;
          onChange(
            isHintType(value)
              ? { enabled: true, type: value }
              : { enabled: false, type: pref?.type ?? "habitat" },
          );
        }}
      >
        <option value="off">Off</option>
        {HINT_TYPES.map((type) => (
          <option value={type} key={type}>
            {type[0].toUpperCase() + type.slice(1)}
          </option>
        ))}
      </select>
    </label>
  );
}

type Props = {
  mode: GameModeId;
  settings: Settings;
  onStart: (settings: Settings) => void;
  onClose: () => void;
  selectionCount?: number;
};

export default function GameSettings({
  mode,
  settings: initial,
  onStart,
  onClose,
  selectionCount,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { title, desc } = OPTIONS.find((option) => option.id === mode)!;
  const [settings, setSettings] = useState(initial);
  function reset() {
    const {
      rounds,
      difficulty,
      mcHints,
      blur,
      showDescription,
      lives,
      hangmanHints,
    } = DEFAULT_SETTINGS;
    setSettings({
      ...initial,
      rounds,
      ...(!selectionCount && { difficulty }),
      ...(mode === "multiple-choice" && { mcHints, blur, showDescription }),
      ...(mode === "hangman" && { lives, hangmanHints }),
    });
  }
  const {
    rounds = 10,
    blur = 0,
    showDescription = false,
    lives = 5,
  } = settings;

  const selectedRounds =
    selectionCount && typeof rounds === "number" && rounds >= selectionCount
      ? "all"
      : rounds;
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="game-settings"
      data-mode={mode}
      aria-label={title + " settings"}
      onCancel={onClose}
    >
      <header>
        <ModeArt mode={mode} />
        <div>
          <h2>{title}</h2>
          <p>{desc}</p>
        </div>
        <button aria-label="Close settings" onClick={onClose}>
          <FiX aria-hidden />
        </button>
      </header>
      <div className="settings-scroll">
        <fieldset>
          <legend className="sr-only">Game settings</legend>
          <div className="settings-pair">
            <label>
              Rounds
              <select
                value={selectedRounds}
                onChange={(event) => {
                  const value = event.target.value;
                  setSettings({
                    ...settings,
                    rounds: value === "all" ? "all" : Number(value),
                  });
                }}
              >
                {[5, 10, 15, 20]
                  .filter((n) => !selectionCount || n < selectionCount)
                  .map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                <option value="all">
                  {selectionCount
                    ? selectionCount === 1
                      ? "1 round"
                      : "All " + selectionCount
                    : "Keep playing"}
                </option>
              </select>
            </label>
            {selectionCount ? (
              <p className="study-note">
                Changes apply only to this set. No animal repeats.
              </p>
            ) : (
              <DifficultyControl
                value={settings.difficulty}
                onChange={(difficulty) =>
                  setSettings({ ...settings, difficulty })
                }
              />
            )}
          </div>
        </fieldset>
        {mode === "multiple-choice" && (
          <fieldset>
            <legend className="sr-only">Multiple Choice</legend>
            <div className="settings-pair">
              <Hints
                pref={settings.mcHints}
                onChange={(mcHints) => setSettings({ ...settings, mcHints })}
              />
              <div className="blur-control">
                <label htmlFor="blur-slider">
                  Image blur <span aria-hidden>{blur}/5</span>
                </label>
                <input
                  id="blur-slider"
                  type="range"
                  min={0}
                  max={5}
                  value={blur}
                  disabled={showDescription}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      blur: Number(event.target.value),
                    })
                  }
                />
              </div>
            </div>
            <label className="written-clues">
              <input
                type="checkbox"
                checked={showDescription}
                onChange={(event) =>
                  setSettings({
                    ...settings,
                    showDescription: event.target.checked,
                  })
                }
              />
              Use written clues instead of photos
            </label>
          </fieldset>
        )}
        {mode === "hangman" && (
          <fieldset>
            <legend className="sr-only">Hangman</legend>
            <div className="settings-pair">
              <Hints
                pref={settings.hangmanHints}
                onChange={(hangmanHints) =>
                  setSettings({ ...settings, hangmanHints })
                }
              />
              <LivesStepper
                lives={lives}
                onChange={(lives) => setSettings({ ...settings, lives })}
              />
            </div>
          </fieldset>
        )}
      </div>
      <footer>
        <button className="settings-reset" onClick={reset}>
          <FiRotateCcw aria-hidden /> Reset to defaults
        </button>
        <button className="btn-pop" onClick={() => onStart(settings)}>
          <FaPlay aria-hidden /> Start game
        </button>
      </footer>
    </dialog>
  );
}
