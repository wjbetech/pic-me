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
    <div
      className="letter-boxes"
      aria-live={gameState === "playing" ? "polite" : "off"}
    >
      {words.map((word, i) => (
        <div key={i}>
          {word.split("").map((char, j) => {
            const found = !/[A-Z]/.test(char) || guessedLetters.has(char);
            const shown = found || gameState !== "playing";
            return (
              <span
                key={j}
                className="font-bold"
                data-shown={shown}
                data-missed={(gameState === "lost" && !found) || undefined}
              >
                {shown ? char : <span className="sr-only">Blank</span>}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}
