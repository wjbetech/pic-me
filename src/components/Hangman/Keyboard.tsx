import { useChoiceFocus } from "../common/useChoiceFocus";

export default function Keyboard({
  guessedLetters,
  wrongLetters,
  onGuess,
}: {
  guessedLetters: Set<string>;
  wrongLetters: Set<string>;
  onGuess: (key: string) => void;
}) {
  const keepFocus = useChoiceFocus();
  return (
    <div className="letter-keyboard" role="group" aria-label="Pick a letter">
      {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ", (letter) => {
        const used = guessedLetters.has(letter);
        return (
          <button
            key={letter}
            disabled={used}
            onClick={(event) => {
              keepFocus(event);
              onGuess(letter);
            }}
            data-result={
              wrongLetters.has(letter) ? "wrong" : used ? "right" : undefined
            }
          >
            {letter}
          </button>
        );
      })}
    </div>
  );
}
