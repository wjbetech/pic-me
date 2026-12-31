import { useEffect, useRef, useState } from "react";
import type { Animal } from "../../game-core/animal";
import { answerOptions } from "../../game-core/choices";
import { MathRandom } from "../../game-core/random";
import { shuffled } from "../../game-core/rotation";
import { filterByDifficulty } from "../../game-core/difficulty";
import { persistence } from "../../game-core/persistence";
import { useAnimals } from "../../hooks/useAnimals";
import type { Settings } from "../../types/GameOptions";
import AnswerGrid from "./AnswerGrid/AnswerGrid";
import GameBoard from "../common/GameBoard";

interface Round {
  animal: Animal;
  options: string[];
  number: number;
  wrong: string[];
  solved: boolean;
}

type SavedRound = Omit<Round, "animal"> & { id: string };

function makeRound(
  animal: Animal,
  pool: Animal[],
  number: number,
  library: Animal[],
  saved?: SavedRound,
): Round {
  let options = answerOptions(animal, pool, MathRandom);
  // A single match (or only overlapping names) still needs a real choice.
  const fallback = options.length < 2;
  if (fallback) options = answerOptions(animal, library, MathRandom);

  // Preserve button positions and retries across refreshes. Older sessions
  // only stored the correct answer. Never restore a disabled winning choice.
  const validNames = new Set(
    (fallback ? library : pool).map((a) => a.commonName),
  );
  if (
    Array.isArray(saved?.options) &&
    saved.options.length >= 2 &&
    saved.options.length <= 4 &&
    saved.options.includes(animal.commonName) &&
    new Set(saved.options).size === saved.options.length &&
    saved.options.every((name) => validNames.has(name))
  ) {
    options = saved.options;
  }
  const wrong = Array.isArray(saved?.wrong)
    ? saved.wrong.filter(
        (name) => name !== animal.commonName && options.includes(name),
      )
    : [];
  return { animal, number, options, wrong, solved: saved?.solved === true };
}

export default function MultiChoice({
  onBack,
  onHome,
  selection,
  settings = { blur: 0, showDescription: false },
}: {
  onBack?: () => void;
  onHome?: () => void;
  settings?: Settings;
  selection?: Animal[];
}) {
  const animals = useAnimals();
  const queue = useRef<Animal[]>([]);
  const [round, setRound] = useState<Round | null>(null);

  useEffect(() => {
    if (!animals) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      const pool =
        selection ??
        shuffled(filterByDifficulty(animals, settings.difficulty), MathRandom);
      if (!pool.length) return;

      // Older sessions stored just the animal id. Resume those on round one.
      const id = persistence.progress.load<string>("multichoice.current");
      const saved = persistence.progress.load<SavedRound>("multichoice");
      const found = pool.find((animal) => animal.id === id);
      const resume = found && saved?.id === id ? saved : undefined;
      const first = found ?? pool[0];
      const nextIndex = pool.indexOf(first) + 1;
      queue.current = [...pool.slice(nextIndex), ...pool.slice(0, nextIndex)];
      setRound(makeRound(first, pool, resume?.number ?? 1, animals, resume));
    });
    return () => {
      cancelled = true;
    };
  }, [animals, settings.difficulty, selection]);

  useEffect(() => {
    if (!round) return;
    persistence.progress.save("multichoice.current", round.animal.id);
    persistence.progress.save("multichoice", {
      id: round.animal.id,
      number: round.number,
      solved: round.solved,
      options: round.options,
      wrong: round.wrong,
    });
  }, [round]);

  function next() {
    if (!round?.solved) return;
    const animal = queue.current.shift();
    if (!animal) return;
    queue.current.push(animal);
    setRound(makeRound(animal, queue.current, round.number + 1, animals));
  }

  const solved = !!round?.solved;
  const number = round?.number ?? 1;
  return (
    <GameBoard
      title="Multiple Choice"
      prompt="Who am I?"
      animal={round?.animal ?? null}
      round={number}
      total={settings.rounds}
      score={solved ? number : number - 1}
      hint={settings.mcHints}
      feedback={
        round?.wrong.length
          ? "Try again! Starts with " + round.animal.commonName[0] + "."
          : undefined
      }
      blur={settings.blur}
      descriptionOnly={settings.showDescription}
      result={solved ? "won" : undefined}
      onNext={next}
      onHome={onHome}
      onBack={onBack}
      clearProgress={() => {
        persistence.progress.clear("multichoice.current");
        persistence.progress.clear("multichoice");
      }}
    >
      {round && !solved && (
        <AnswerGrid
          options={round.options}
          wrong={round.wrong}
          onChoose={(answer) =>
            setRound(
              answer === round.animal.commonName
                ? { ...round, solved: true }
                : { ...round, wrong: [...round.wrong, answer] },
            )
          }
        />
      )}
    </GameBoard>
  );
}
