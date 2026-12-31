import { useState, useEffect, useRef, useCallback } from "react";
import GameBoard from "../common/GameBoard";
import { ModeArt } from "../common/ModeArt";
import { persistence } from "../../game-core/persistence";
import type { Animal } from "../../game-core/animal";
import { MathRandom } from "../../game-core/random";
import { createRotation } from "../../game-core/rotation";
import { filterByDifficulty } from "../../game-core/difficulty";
import { isExhausted } from "../../game-core/rounds";
import { useAnimals } from "../../hooks/useAnimals";
import type { HangmanSettings, GameState } from "../../types/Hangman";
import LetterBoxes from "./LetterBoxes";
import Keyboard from "./Keyboard";

// Hangman progress now lives in the session persistence module (TTL'd, key: "hangman").
// LEGACY_STORAGE_KEY is the pre-module localStorage blob, swept once on load below.
const LEGACY_STORAGE_KEY = "picme-hangman-state-v1";

export default function Hangman({
  onBack,
  onHome,
  selection,
  settings = { lives: 5 },
}: {
  onBack?: () => void;
  onHome?: () => void;
  settings?: HangmanSettings;
  selection?: Animal[];
}) {
  const [currentAnimal, setCurrentAnimal] = useState<Animal | null>(null);
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongLetters, setWrongLetters] = useState<Set<string>>(new Set());
  const [livesRemaining, setLivesRemaining] = useState(settings.lives ?? 5);
  const [score, setScore] = useState(0);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  const [gameState, setGameState] = useState<GameState>("playing");

  const [roundsTotal, setRoundsTotal] = useState<number | "all" | undefined>(
    settings.rounds ?? "all",
  );
  const allRoundsCompleted =
    gameState !== "playing" && isExhausted(roundsTotal, roundsPlayed);

  const animalQueueRef = useRef<Animal[]>([]);
  const queueIndexRef = useRef(0);

  // Dataset arrives via the shared loader (cached app-wide).
  const animals = useAnimals();

  // Bootstrap when the dataset arrives: sweep the legacy blob, build the
  // rotation queue, then restore persisted progress or start fresh.
  // Deferred to a microtask so no state updates land synchronously in the
  // effect flush (react-hooks/set-state-in-effect), with a cancel guard for
  // StrictMode's double-invoked effects.
  useEffect(() => {
    if (!animals) return;

    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;

      try {
        if (window.localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
          window.localStorage.removeItem(LEGACY_STORAGE_KEY);
        }
      } catch (error) {
        console.debug("Skipped legacy Hangman storage cleanup:", error);
      }

      // Session rotation queue: shuffled once, no repeats until exhausted.
      // Difficulty-filtered pool first (settings-v2, read on entry).
      const queue =
        selection ??
        createRotation(
          filterByDifficulty(animals, settings.difficulty),
          "all",
          MathRandom,
        );

      // Attempt to restore saved state so reloads preserve progress
      let didRestore = false;
      try {
        const parsed =
          persistence.progress.load<Record<string, unknown>>("hangman");
        if (parsed) {
          const savedGuessed = Array.isArray(parsed.guessed)
            ? (parsed.guessed as string[])
            : [];
          const savedWrong = Array.isArray(parsed.wrong)
            ? (parsed.wrong as string[])
            : [];
          const savedLives =
            typeof parsed.livesRemaining === "number"
              ? parsed.livesRemaining
              : (settings.lives ?? 5);
          const savedScore =
            typeof parsed.score === "number" ? parsed.score : 0;
          const savedRoundsPlayed =
            typeof parsed.roundsPlayed === "number"
              ? parsed.roundsPlayed
              : undefined;
          const savedRoundsTotal =
            parsed.roundsTotal ?? settings.rounds ?? "all";
          const savedGameState =
            parsed.gameState === "won" ||
            parsed.gameState === "lost" ||
            parsed.gameState === "playing"
              ? (parsed.gameState as "won" | "lost" | "playing")
              : "playing";

          // A changed difficulty may have removed the saved animal from the pool.
          const savedAnimal = parsed.currentAnimal as Animal | undefined;
          const foundIndex = queue.findIndex(
            (a) => a.commonName === savedAnimal?.commonName,
          );
          if (foundIndex >= 0) {
            animalQueueRef.current = queue;

            const found = queue[foundIndex];
            setCurrentAnimal(found);

            setGuessedLetters(
              new Set((savedGuessed || []).map((s) => s.toUpperCase())),
            );
            setWrongLetters(
              new Set((savedWrong || []).map((s) => s.toUpperCase())),
            );
            setLivesRemaining(savedLives);
            setScore(savedScore);
            setGameState(savedGameState);
            if (typeof savedRoundsPlayed === "number")
              setRoundsPlayed(savedRoundsPlayed);
            setRoundsTotal(savedRoundsTotal as number | "all" | undefined);
            queueIndexRef.current = (foundIndex + 1) % queue.length;

            didRestore = true;
          }
        }
      } catch (err) {
        console.warn("Failed to restore Hangman state:", err);
      }

      // Only initialize first animal if we didn't restore saved state
      if (!didRestore && queue.length > 0) {
        animalQueueRef.current = queue;
        queueIndexRef.current = 1; // next index to use
        setCurrentAnimal(queue[0]);
        setGuessedLetters(new Set());
        setWrongLetters(new Set());
        setLivesRemaining(settings.lives ?? 5);
        setGameState("playing");
        setRoundsPlayed(1);
        setRoundsTotal(settings.rounds ?? "all");
      }
    });

    return () => {
      cancelled = true;
    };
    // Bootstrap intentionally runs once per dataset arrival; live settings
    // changes are applied by loadNewAnimal, not by re-bootstrapping mid-game.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animals, selection]);

  const loadNewAnimal = useCallback(() => {
    const source = animalQueueRef.current;
    if (!source || source.length === 0) return;

    // If rounds is a number and we've already completed the requested rounds, stop here
    if (isExhausted(roundsTotal, roundsPlayed)) {
      return;
    }

    // Get next animal from queue
    const idx = queueIndexRef.current % source.length;
    const nextAnimal = source[idx];
    queueIndexRef.current = idx + 1;

    setGameState("playing");
    setCurrentAnimal(nextAnimal);
    setGuessedLetters(new Set());
    setWrongLetters(new Set());
    setLivesRemaining(settings.lives ?? 5);
    setRoundsPlayed((p) => p + 1);
  }, [roundsTotal, roundsPlayed, settings.lives]);

  const handleLetterGuess = useCallback(
    (letter: string) => {
      if (gameState !== "playing" || guessedLetters.has(letter)) return;

      const newGuessed = new Set(guessedLetters);
      newGuessed.add(letter);
      setGuessedLetters(newGuessed);

      const animalName = currentAnimal?.commonName.toUpperCase() ?? "";

      if (!animalName.includes(letter)) {
        // Wrong guess
        const newWrong = new Set(wrongLetters);
        newWrong.add(letter);
        setWrongLetters(newWrong);

        const newLives = livesRemaining - 1;
        setLivesRemaining(newLives);

        if (newLives === 0) {
          setGameState("lost");
        }
      } else {
        // Check if word is complete
        const allLetters = animalName.split("").filter((c) => /[A-Z]/.test(c));
        const allGuessed = allLetters.every((c) => newGuessed.has(c));

        if (allGuessed) {
          setGameState("won");
          setScore((s) => s + 1);
        }
      }
    },
    [gameState, guessedLetters, wrongLetters, livesRemaining, currentAnimal],
  );

  // Persist relevant game state so reloads don't lose progress
  useEffect(() => {
    // Don't persist until we have a current animal loaded
    if (!currentAnimal) return;

    try {
      const toSave = {
        // Save full current animal object when available to ensure
        // exact restoration across reloads (avoids mismatches from shuffling).
        currentAnimal: currentAnimal,
        currentCommonName: currentAnimal.commonName,
        queueIndex: queueIndexRef.current,
        guessed: Array.from(guessedLetters),
        wrong: Array.from(wrongLetters),
        livesRemaining,
        score,
        roundsPlayed,
        roundsTotal,
        allRoundsCompleted,
        gameState,
      } as const;
      persistence.progress.save("hangman", toSave);
    } catch (err) {
      console.error("Failed to persist state:", err);
    }
  }, [
    currentAnimal,
    guessedLetters,
    wrongLetters,
    livesRemaining,
    score,
    roundsPlayed,
    roundsTotal,
    allRoundsCompleted,
    gameState,
  ]);

  return (
    <GameBoard
      title="Hangman"
      icon={<ModeArt mode="hangman" />}
      prompt="Guess the letters"
      round={roundsPlayed}
      total={roundsTotal}
      score={score}
      lives={livesRemaining}
      animal={currentAnimal}
      hint={settings.hangmanHints}
      result={gameState === "playing" ? undefined : gameState}
      onLetter={handleLetterGuess}
      onNext={loadNewAnimal}
      onHome={onHome}
      onBack={onBack}
      clearProgress={() => persistence.progress.clear("hangman")}
    >
      <LetterBoxes
        currentAnimal={currentAnimal}
        guessedLetters={guessedLetters}
        gameState={gameState}
      />
      {gameState === "playing" && (
        <Keyboard
          guessedLetters={guessedLetters}
          wrongLetters={wrongLetters}
          onGuess={handleLetterGuess}
        />
      )}
    </GameBoard>
  );
}
