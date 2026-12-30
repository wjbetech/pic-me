import { useEffect, useRef, useState } from "react";
import { FiArrowRight } from "react-icons/fi";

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
        setFeedback(
          value.trim()
            ? `Try again! The name starts with ${answer[0]}.`
            : "Type a name first.",
        );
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
              Submit answer <FiArrowRight aria-hidden />
            </button>
            {feedback && (
              <button className="board-back" type="button" onClick={onReveal}>
                Show name
              </button>
            )}
          </div>
        </>
      )}
    </form>
  );
}
