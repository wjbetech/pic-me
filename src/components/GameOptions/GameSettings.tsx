import { useLayoutEffect, useRef } from "react";
import { FiCheck, FiRotateCcw, FiX } from "react-icons/fi";
import { DEFAULT_SETTINGS } from "../../constants/defaultSettings";
import {
  HINT_TYPES,
  isHintType,
  type HintPreference,
} from "../../game-core/hints";
import type { GameSettingsProps } from "../../types/GameOptions";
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

type Props = GameSettingsProps & { onClose: () => void };

export default function GameSettings({ settings, onChange, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const {
    rounds = 10,
    blur = 0,
    showDescription = false,
    lives = 5,
  } = settings;

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="game-settings"
      aria-labelledby="settings-title"
      onCancel={onClose}
    >
      <header>
        <h2 id="settings-title">Game settings</h2>
        <button aria-label="Close settings" onClick={onClose}>
          <FiX aria-hidden />
        </button>
      </header>
      <div className="settings-scroll">
        <fieldset>
          <legend>All games</legend>
          <div className="settings-pair">
            <label>
              Rounds
              <select
                value={rounds}
                onChange={(event) => {
                  const value = event.target.value;
                  onChange({
                    ...settings,
                    rounds: value === "all" ? "all" : Number(value),
                  });
                }}
              >
                {[10, 15, 20].map((n) => (
                  <option key={n}>{n}</option>
                ))}
                <option value="all">All</option>
              </select>
            </label>
            <DifficultyControl
              value={settings.difficulty}
              onChange={(difficulty) => onChange({ ...settings, difficulty })}
            />
          </div>
        </fieldset>
        <fieldset>
          <legend>Multiple Choice</legend>
          <div className="settings-pair">
            <Hints
              pref={settings.mcHints}
              onChange={(mcHints) => onChange({ ...settings, mcHints })}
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
                  onChange({ ...settings, blur: Number(event.target.value) })
                }
              />
            </div>
          </div>
          <label className="written-clues">
            <input
              type="checkbox"
              checked={showDescription}
              onChange={(event) =>
                onChange({ ...settings, showDescription: event.target.checked })
              }
            />
            Use written clues instead of photos
          </label>
        </fieldset>
        <fieldset>
          <legend>Hangman</legend>
          <div className="settings-pair">
            <Hints
              pref={settings.hangmanHints}
              onChange={(hangmanHints) =>
                onChange({ ...settings, hangmanHints })
              }
            />
            <LivesStepper
              lives={lives}
              onChange={(lives) => onChange({ ...settings, lives })}
            />
          </div>
        </fieldset>
      </div>
      <footer>
        <button
          className="settings-reset"
          onClick={() => onChange(DEFAULT_SETTINGS)}
        >
          <FiRotateCcw aria-hidden /> Reset to defaults
        </button>
        <button className="btn-pop" onClick={onClose}>
          <FiCheck aria-hidden /> Done
        </button>
      </footer>
    </dialog>
  );
}
