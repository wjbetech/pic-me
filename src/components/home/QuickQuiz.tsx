import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowRight, FiCheck, FiX } from "react-icons/fi";
import { LuBookOpen, LuLightbulb, LuLeaf } from "react-icons/lu";
import { entries, type Entry } from "../../data/wildlife";
import { MathRandom } from "../../game-core/random";
import { shuffled } from "../../game-core/rotation";
import { ModeArt } from "../common/ModeArt";
import { useChoiceFocus } from "../common/useChoiceFocus";
import normalizeAnswer from "../../utils/normalizeAnswer";
import "./wildQuiz.css";

const steps = [
  {
    mode: "Multiple Choice",
    prompt: "Who am I?",
    instruction: "Pick the name that matches my photo.",
  },
  {
    mode: "Hangman",
    prompt: "Fill the gap",
    instruction: "Pick the missing letter to finish my name.",
  },
  {
    mode: "Open Answer",
    prompt: "Your turn!",
    instruction: "Type my name from memory. You can ask for a hint.",
  },
];

interface Props {
  current: Entry;
  onClose: () => void;
  onChooseGame: () => void;
}

// Keep the same animal as the support fades from recognition to recall.
function practiceFor(current: Entry) {
  const [animal] = shuffled(
    entries.filter((entry) => entry !== current),
    MathRandom,
  );
  return {
    animal,
    names: shuffled([animal.name, ...animal.otherNames], MathRandom),
    letters: shuffled(
      [
        animal.name[0],
        ...shuffled(
          Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").filter(
            (letter) => letter !== animal.name[0],
          ),
          MathRandom,
        ).slice(0, 2),
      ],
      MathRandom,
    ),
  };
}

export default function QuickQuiz({ current, onClose, onChooseGame }: Props) {
  const [{ animal, names, letters }] = useState(() => practiceFor(current));
  const keepFocus = useChoiceFocus();
  const [step, setStep] = useState(0);
  const [misses, setMisses] = useState<string[]>([]);
  const [hint, setHint] = useState<"wrong" | "hint" | null>(null);
  const [solved, setSolved] = useState(false);
  const [typed, setTyped] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const last = step === steps.length - 1;
  const finished = last && solved;
  const { mode, prompt, instruction } = steps[step];
  const answer = step === 1 ? animal.name[0] : animal.name;
  const choices = step === 1 ? letters : names;
  const clue = [
    animal.description,
    `My name starts with ${animal.name[0]}. Can you find it?`,
    `My name is ${animal.name}. Try typing it below.`,
  ][step];

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  useEffect(() => {
    if (solved) next.current?.focus({ preventScroll: true });
    else heading.current?.focus({ preventScroll: true });
  }, [step, solved]);

  function choose(value: string) {
    if (solved) return;
    if (
      normalizeAnswer(value) === normalizeAnswer(answer) ||
      (last &&
        animal.gameName &&
        normalizeAnswer(value) === normalizeAnswer(animal.gameName))
    ) {
      setSolved(true);
    } else {
      if (!last) setMisses((prev) => [...prev, value]);
      setHint("wrong");
      input.current?.focus();
    }
  }

  function advance() {
    if (finished) return onChooseGame();
    setMisses([]);
    setHint(null);
    setSolved(false);
    setStep(step + 1);
  }

  const wrong = hint === "wrong";
  return (
    <dialog
      ref={dialog}
      className="practice"
      aria-label="Quick quiz"
      onCancel={onClose}
      onKeyDown={(event) => {
        if (
          step !== 1 ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey ||
          event.repeat
        )
          return;
        const letter = event.key.toUpperCase();
        if (letters.includes(letter) && !misses.includes(letter))
          choose(letter);
      }}
    >
      <div className="practice-panel">
        <button
          className="practice-close"
          onClick={onClose}
          aria-label="Back to guide"
          title="Back to guide"
        >
          <FiX aria-hidden />
        </button>
        <div className="practice-copy">
          <div className="guide-label">
            {step === 1 ? (
              <ModeArt mode="hangman" />
            ) : (
              <LuBookOpen aria-hidden />
            )}
            {mode}
            <span className="steps">
              {step + 1} of {steps.length}
            </span>
          </div>
          <div className="quiz-track" aria-hidden>
            {steps.map(({ mode }, i) => (
              <span
                key={mode}
                data-step={
                  i < step || (i === step && solved)
                    ? "complete"
                    : i === step
                      ? "current"
                      : undefined
                }
              />
            ))}
          </div>
          <h2 tabIndex={-1} ref={heading}>
            {finished ? "You did it!" : prompt}
          </h2>
          <p className="practice-note" role="status" aria-atomic="true">
            {solved ? (
              <>
                <FiCheck aria-hidden />
                {finished
                  ? "You tried all three games!"
                  : step === 0
                    ? `You found me! My name is ${animal.name}.`
                    : `You spelled ${animal.name.toUpperCase()}! Now try it on your own.`}
              </>
            ) : wrong ? (
              <>
                <b>Try again! </b>
                {clue}
              </>
            ) : hint ? (
              clue
            ) : (
              instruction
            )}
          </p>
          <div className="practice-task">
            {finished ? (
              <div className="practice-fact">
                <strong>{animal.name}</strong>
                <p>
                  <LuLeaf aria-hidden />
                  {animal.help}
                </p>
              </div>
            ) : last ? (
              <form
                className="name-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  choose(typed);
                }}
              >
                <input
                  ref={input}
                  aria-label="Animal name"
                  placeholder="Type the animal name"
                  spellCheck={false}
                  autoComplete="off"
                  value={typed}
                  aria-invalid={wrong}
                  onChange={(event) => {
                    setTyped(event.target.value);
                    if (wrong) setHint("hint");
                  }}
                />
                <button type="submit" className="btn-pop">
                  Submit answer <FiArrowRight aria-hidden />
                </button>
              </form>
            ) : (
              <>
                {step === 1 && (
                  <div
                    className="practice-word"
                    role="img"
                    aria-label={(solved
                      ? animal.name
                      : "Blank " + animal.name.slice(1)
                    ).toUpperCase()}
                  >
                    {Array.from(animal.name.toUpperCase(), (char, i) => (
                      <span
                        key={i}
                        aria-hidden
                        className={char === " " ? "word-space" : undefined}
                      >
                        {i === 0 && !solved ? "?" : char}
                      </span>
                    ))}
                  </div>
                )}
                <div
                  className={
                    step === 0
                      ? "wild-answers"
                      : "practice-letters wild-answers"
                  }
                  role="group"
                  aria-label={prompt}
                >
                  {choices.map((value, i) => {
                    const missed = misses.includes(value);
                    const right = solved && answer === value;
                    return (
                      <button
                        key={value}
                        disabled={solved || missed}
                        data-result={
                          right ? "right" : missed ? "wrong" : undefined
                        }
                        onClick={(event) => {
                          keepFocus(event);
                          choose(value);
                        }}
                      >
                        {step === 0 && (
                          <span className="answer-letter" aria-hidden>
                            {right ? <FiCheck /> : missed ? <FiX /> : "ABC"[i]}
                          </span>
                        )}
                        {value}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
          <div className="practice-actions">
            {solved ? (
              <button ref={next} className="btn-pop" onClick={advance}>
                {finished
                  ? "Choose a game"
                  : step === 0
                    ? "Try Hangman"
                    : "Try Open Answer"}{" "}
                <FiArrowRight aria-hidden />
              </button>
            ) : (
              <button
                className="text-button"
                onClick={() => {
                  setHint(hint ? null : "hint");
                }}
                aria-expanded={!!hint}
              >
                <LuLightbulb aria-hidden />
                {hint ? "Hide hint" : "Give me a hint"}
              </button>
            )}
          </div>
        </div>
        <img
          className="practice-photo"
          src={animal.src}
          alt={animal.description}
          style={{ objectPosition: animal.focus }}
        />
      </div>
    </dialog>
  );
}
