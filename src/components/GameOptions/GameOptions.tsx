import { useState } from "react";
import { FaPlay } from "react-icons/fa";
import OPTIONS, { type GameModeId } from "../../constants/gameModes";
import type { GameOptionsProps } from "../../types/GameOptions";
import { entries } from "../../data/wildlife";
import type { Animal } from "../../game-core/animal";
import { selectionLabel } from "../../game-core/study";
import { persistence } from "../../game-core/persistence";
import { ModeArt } from "../common/ModeArt";
import GameSettings from "./GameSettings";
import "./options.css";

type Props = GameOptionsProps & {
  embedded?: boolean;
  selection?: Animal[];
  onClearSelection?: () => void;
};

export default function GameOptions({
  onPlay,
  embedded,
  selection,
  onClearSelection,
  settings,
}: Props) {
  const [chosenMode, setChosenMode] = useState<GameModeId | null>(null);

  const modes = (
    <div role="group" aria-label="Game modes" className="mode-list">
      {OPTIONS.map(({ id, title, desc }) => (
        <button
          key={id}
          id={"mode-" + id}
          className="mode-card"
          aria-haspopup="dialog"
          onClick={() => setChosenMode(id)}
        >
          <ModeArt mode={id} />
          <span>
            <strong>{title}</strong> <span>{desc}</span>
          </span>
          <span className="mode-play" aria-hidden>
            <FaPlay />
          </span>
        </button>
      ))}
    </div>
  );
  const dialog = chosenMode && (
    <GameSettings
      mode={chosenMode}
      settings={settings}
      onStart={(value) => onPlay(chosenMode, value)}
      selectionCount={selection?.length}
      onClose={() => setChosenMode(null)}
    />
  );

  if (embedded) {
    return (
      <section id="games" className="games">
        <div className="wrap">
          <h2>Three ways to play</h2>
          {modes}
          {dialog}
        </div>
      </section>
    );
  }

  return (
    <div className="setup-scroll">
      <div className="setup">
        <div className="setup-choices">
          <h1>Pick a game!</h1>
          {selection && (
            <div className="study-selection">
              <span>Your quiz · {selectionLabel(selection)}</span>
              <button onClick={onClearSelection}>Use all animals</button>
            </div>
          )}
          {modes}
        </div>
        {selection ? (
          <img
            className="setup-photo"
            alt=""
            src={selection[0].images?.[0]?.url}
          />
        ) : (
          <GuidePhoto />
        )}
      </div>
      {dialog}
    </div>
  );
}

function GuidePhoto() {
  const [entry] = useState(() => {
    const saved = persistence.progress.load<{ animal: string }>("guide");
    return entries.find(({ name }) => name === saved?.animal) ?? entries[0];
  });
  return (
    <img
      className="setup-photo"
      alt=""
      src={entry.src}
      style={{ objectPosition: entry.focus }}
    />
  );
}
