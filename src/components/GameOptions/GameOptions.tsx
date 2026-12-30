import { useState } from "react";
import { FaPlay } from "react-icons/fa";
import { LuSettings2 } from "react-icons/lu";
import OPTIONS from "../../constants/gameModes";
import type { GameOptionsProps } from "../../types/GameOptions";
import { entries } from "../../data/wildlife";
import { persistence } from "../../game-core/persistence";
import { ModeArt } from "../common/ModeArt";
import GameSettings from "./GameSettings";
import "./options.css";

type Props = GameOptionsProps & { embedded?: boolean };

export default function GameOptions({
  onPlay,
  embedded,
  ...preferences
}: Props) {
  const [editing, setEditing] = useState(false);

  const settingsButton = (
    <button
      type="button"
      className="game-settings-button"
      aria-haspopup="dialog"
      onClick={() => setEditing(true)}
    >
      <LuSettings2 aria-hidden /> Game settings
    </button>
  );
  const modes = (
    <div role="group" aria-label="Game modes" className="mode-list">
      {OPTIONS.map(({ id, title, desc }) => (
        <button key={id} className="mode-card" onClick={() => onPlay(id)}>
          <ModeArt mode={id} />
          <span>
            <strong>{title}</strong>
            <span>{desc}</span>
          </span>
          <span className="mode-play" aria-hidden>
            <FaPlay />
          </span>
        </button>
      ))}
    </div>
  );
  const dialog = editing && (
    <GameSettings {...preferences} onClose={() => setEditing(false)} />
  );

  if (embedded) {
    return (
      <section id="games" className="games">
        <div className="wrap">
          <div className="mode-heading">
            <h2>Three ways to play</h2>
            {settingsButton}
          </div>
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
          {modes}
          {settingsButton}
        </div>
        <GuidePhoto />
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
