import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiHeart,
  FiStar,
  FiX,
} from "react-icons/fi";
import { LuBookOpen, LuLeaf } from "react-icons/lu";
import type { Animal } from "../../game-core/animal";
import type { HintPreference } from "../../game-core/hints";
import { isExhausted, type RoundsSetting } from "../../game-core/rounds";
import { guideByGameName } from "../../data/wildlife";
import Navbar from "../Navbar/Navbar";
import ConfirmBackModal from "../ConfirmBackModal/ConfirmBackModal";
import AnimalPhoto from "./AnimalPhoto";
import HintLine from "./HintLine";

interface Props {
  title: string;
  icon?: ReactNode;
  prompt: string;
  animal: Animal | null;
  round: number;
  total: RoundsSetting;
  score: number;
  lives?: number;
  hint?: HintPreference;
  feedback?: string;
  blur?: number;
  descriptionOnly?: boolean;
  result?: "won" | "lost" | "revealed";
  onLetter?: (key: string) => void;
  onNext: () => void;
  onHome?: () => void;
  onBack?: () => void;
  clearProgress: () => void;
  children: ReactNode;
}

export default function GameBoard({
  title,
  icon,
  prompt,
  animal,
  round,
  total,
  score,
  lives,
  hint,
  feedback,
  blur,
  descriptionOnly,
  result,
  onLetter,
  onNext,
  onHome,
  onBack,
  clearProgress,
  children,
}: Props) {
  const [leaving, setLeaving] = useState(false);
  const next = useRef<HTMLButtonElement>(null);
  const loss = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const complete = !!result && isExhausted(total, round);
  const guide = animal ? guideByGameName.get(animal.commonName) : undefined;
  const scroll = useRef<HTMLDivElement>(null);
  const fact = guide?.help ?? animal?.description[0];

  useEffect(() => {
    if (result === "lost") {
      // A final letter guess should lead to the answer, not straight past it.
      loss.current?.focus({ preventScroll: true });
      loss.current?.scrollIntoView?.({ block: "nearest" });
    } else if (result) next.current?.focus({ preventScroll: true });
    else if (round > 1 && !scroll.current?.querySelector("input:focus"))
      heading.current?.focus({ preventScroll: true });
  }, [round, result]);

  useEffect(() => {
    scroll.current?.scrollTo?.({ top: 0 });
  }, [round]);

  useEffect(() => {
    if (!onLetter || !animal || result || leaving) return;
    function guess(event: KeyboardEvent) {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat)
        return;
      const key = event.key.toUpperCase();
      if (/^[A-Z]$/.test(key)) {
        event.preventDefault();
        onLetter?.(key);
      }
    }
    window.addEventListener("keydown", guess);
    return () => window.removeEventListener("keydown", guess);
  }, [onLetter, animal, result, leaving]);

  function leave(goHome: boolean) {
    clearProgress();
    if (goHome && onHome) onHome();
    else onBack?.();
  }

  return (
    <div className="game-screen">
      <Navbar onHome={() => (complete ? leave(true) : setLeaving(true))} />
      <div className="board-scroll" ref={scroll}>
        <section
          className="game-board"
          aria-label={title}
          data-result={result}
          data-hints={hint?.enabled ? hint.type : undefined}
        >
          <div className="board-body">
            <h1 className="guide-label">
              {icon ?? <LuBookOpen aria-hidden />}
              {title}
            </h1>
            <div className="board-stats">
              <span>
                Round {round || 1}
                {typeof total === "number" && ` of ${total}`}
              </span>
              {lives !== undefined && (
                <span>
                  <FiHeart aria-hidden /> Lives:{" "}
                  <span className="text-error">{lives}</span>
                </span>
              )}
              <span>
                <FiStar aria-hidden /> Score:{" "}
                <span className="text-success">{score}</span>
              </span>
            </div>
            {result === "lost" ? (
              <div
                className="round-miss"
                role="status"
                tabIndex={-1}
                ref={loss}
                aria-labelledby="miss-message answer-label revealed-animal"
              >
                <div className="miss-message" id="miss-message">
                  <FiX aria-hidden />
                  <div>
                    <strong>Out of lives!</strong>
                    <p>You didn’t guess this one.</p>
                  </div>
                </div>
                <p id="answer-label">The answer is</p>
                <h2 id="revealed-animal">{animal?.commonName}</h2>
              </div>
            ) : (
              <h2 tabIndex={-1} ref={heading}>
                {result ? animal?.commonName : prompt}
              </h2>
            )}
            {!result && <HintLine animal={animal} pref={hint} />}
            {animal && children}
            {result && (
              <div
                className="game-result"
                role={result === "lost" ? undefined : "status"}
              >
                <strong>
                  {result === "won" ? (
                    <>
                      <FiCheck aria-hidden />
                      Correct!
                    </>
                  ) : (
                    "Now you know its name!"
                  )}
                </strong>
                {fact && (
                  <p>
                    <LuLeaf aria-hidden />
                    {fact}
                  </p>
                )}
                {complete && <strong>All rounds completed!</strong>}
              </div>
            )}
            <div className="board-actions">
              <button
                className="board-back"
                onClick={() => (complete ? leave(true) : setLeaving(true))}
              >
                <FiArrowLeft aria-hidden />
                {complete ? "Field guide" : "Back"}
              </button>
              {!result && (
                <span className="answer-note" role="status">
                  {feedback}
                </span>
              )}
              {result && (
                <button
                  ref={next}
                  className="btn-pop"
                  onClick={() => (complete ? leave(false) : onNext())}
                >
                  {complete ? "Pick a game" : "Next animal"}{" "}
                  <FiArrowRight aria-hidden />
                </button>
              )}
            </div>
          </div>
          <AnimalPhoto
            guide={guide}
            key={animal?.id}
            animal={animal}
            revealed={!!result}
            blur={blur}
            descriptionOnly={descriptionOnly}
          />
        </section>
      </div>
      <ConfirmBackModal
        isOpen={leaving}
        onClose={() => setLeaving(false)}
        onHome={() => leave(true)}
        onGames={() => leave(false)}
        description="Leaving ends this game. Choose × to keep playing."
      />
    </div>
  );
}
