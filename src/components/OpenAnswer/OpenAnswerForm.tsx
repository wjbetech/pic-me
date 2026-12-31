import { useEffect, useRef, useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { guideByGameName } from "../../data/wildlife";
import normalizeAnswer from "../../utils/normalizeAnswer";

function spellingHint(value: string, answer: string) {
  const guess = normalizeAnswer(value);
  if (!guess) return "Type a name first.";

  // Match complete words only. "Dolphin" ends a name, "fish" in "Jellyfish" doesn't.
  if (normalizeAnswer(answer).endsWith(` ${guess}`)) {
    const words = answer.trim().split(/\s+/);
    const missing = words.length - guess.split(" ").length;
    const clue = words
      .map((word, i) => (i < missing ? `${word[0]}…` : word))
      .join(" ");
    return `Keep going! Try ${clue}.`;
  }
  // Give a useful next step when the learner has the beginning right.
  // Use only the curated name in feedback, never echo a child's free text.
  const alias = guideByGameName.get(answer)?.name;
  const target =
    alias && normalizeAnswer(alias).startsWith(guess[0]) ? alias : answer;
  const name = normalizeAnswer(target);
  if (name.startsWith(guess) && name !== guess) {
    const rest = target.slice(guess.length);
    if (rest.length === 1) return "Almost! Add one more letter.";
    if (rest.startsWith(" "))
      return `Next word starts with ${rest[1].toUpperCase()}.`;
    return `Keep going! Next letter is ${rest[0].toUpperCase()}.`;
  }
  if (guess.startsWith(name)) return "Almost! Check the ending.";
  if (guess[0] === name[0]) {
    const mismatch = [...name].findIndex((letter, i) => letter !== guess[i]);
    if (mismatch === name.length - 1) return "Almost! Check the last letter.";
    if (name[mismatch] === " ")
      return `Try a space after “${target.slice(0, mismatch)}”.`;
    return `Try starting with “${target.slice(0, mismatch + 1)}…”`;
  }
  return `Try again! The name starts with ${answer[0]}.`;
}

export default function OpenAnswerForm({
  answer,
  solved,
  onSubmit,
  onReveal,
}: {
  answer: string;
  solved: boolean;
  onReveal: () => void;
  onSubmit: (value: string) => boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState("");
  const [value, setValue] = useState("");

  useEffect(() => {
    // Avoid covering the photo with an on-screen keyboard on arrival.
    if (!solved && window.matchMedia?.("(pointer: fine)").matches) {
      input.current?.focus({ preventScroll: true });
    }
  }, [solved]);

  return (
    <form
      className="name-form"
      onSubmit={(event) => {
        event.preventDefault();
        if (solved || onSubmit(value)) return;
        setFeedback(spellingHint(value, answer));
        input.current?.focus();
      }}
    >
      <input
        ref={input}
        value={solved ? answer : value}
        aria-label="Animal name"
        placeholder="Type the animal name"
        disabled={solved}
        onChange={(event) => {
          setFeedback("");
          setValue(event.target.value);
        }}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={!!feedback && !solved}
      />
      {!solved && (
        <>
          <p role="status" className="answer-note">
            {feedback}
          </p>
          <div className="submit-choices">
            <button
              className="btn-pop"
              type="submit"
              aria-label="Submit answer"
            >
              <span>
                Submit<span className="submit-label"> answer</span>
              </span>{" "}
              <FiArrowRight aria-hidden />
            </button>
            <button
              className="board-back"
              type="button"
              disabled={!feedback}
              onClick={onReveal}
            >
              Show name
            </button>
          </div>
        </>
      )}
    </form>
  );
}
