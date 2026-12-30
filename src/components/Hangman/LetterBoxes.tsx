import type { Animal } from "../../types/Animal";
import type { GameState } from "../../types/Hangman";

export default function LetterBoxes({
  currentAnimal,
  guessedLetters,
  gameState,
}: {
  currentAnimal: Animal | null;
  guessedLetters: Set<string>;
  gameState: GameState;
}) {
  if (!currentAnimal) return null;

  const raw = currentAnimal.commonName.toUpperCase();
  const words = raw.split(/\s+/).filter((w) => w.length > 0);

  return (
    <div className="letter-boxes" aria-live="polite">
      {words.map((word, i) => (
        <div key={i}>
          {word.split("").map((char, j) => {
            const shown =
              !/[A-Z]/.test(char) ||
              guessedLetters.has(char) ||
              gameState !== "playing";
            return (
              <span key={j} className="font-bold" data-shown={shown}>
                {shown ? char : <span className="sr-only">Blank</span>}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
