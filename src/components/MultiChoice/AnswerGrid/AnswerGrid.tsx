import { FiX } from "react-icons/fi";

export default function AnswerGrid({
  options,
  wrong,
  onChoose,
}: {
  options: string[];
  wrong: string[];
  onChoose: (answer: string) => void;
}) {
  return (
    <div className="wild-answers" role="group" aria-label="Animal names">
      {options.map((option, index) => {
        const missed = wrong.includes(option);
        return (
          <button
            key={option}
            disabled={missed}
            data-result={missed ? "wrong" : undefined}
            onClick={() => onChoose(option)}
          >
            <span className="answer-letter" aria-hidden>
              {missed ? <FiX /> : "ABCD"[index]}
            </span>
            <span>{option}</span>
          </button>
        );
      })}
    </div>
  );
}
