import { useEffect, useRef, useState } from "react";
import type { Animal } from "../../game-core/animal";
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

function makeRound(animal: Animal, pool: Animal[], number: number): Round {
  const others = pool
    .filter((candidate) => candidate.id !== animal.id)
    .map((candidate) => candidate.commonName);
  const choices = shuffled([...new Set(others)], MathRandom).slice(0, 3);
  return {
    animal,
    number,
    solved: false,
    wrong: [],
    options: shuffled([animal.commonName, ...choices], MathRandom),
  };
}

export default function MultiChoice({
  onBack,
  onHome,
  settings = { blur: 0, showDescription: false },
}: {
  onBack?: () => void;
  onHome?: () => void;
  settings?: Settings;
}) {
  const animals = useAnimals();
  const queue = useRef<Animal[]>([]);
  const [round, setRound] = useState<Round | null>(null);

  useEffect(() => {
    if (!animals) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      const pool = shuffled(
        filterByDifficulty(animals, settings.difficulty),
        MathRandom,
      );
      if (!pool.length) return;

      // Older sessions stored just the animal id. Resume those on round one.
      const id = persistence.progress.load<string>("multichoice.current");
      const saved = persistence.progress.load<{
        id: string;
        number: number;
        solved: boolean;
      }>("multichoice");
      const found = pool.find((animal) => animal.id === id);
      const resume = found && saved?.id === id && saved;
      const first = found ?? pool[0];
      queue.current = [...pool.filter((a) => a !== first), first];
      const current = makeRound(first, pool, resume ? resume.number : 1);
      setRound({ ...current, solved: resume ? resume.solved : false });
    });
    return () => {
      cancelled = true;
    };
  }, [animals, settings.difficulty]);

  useEffect(() => {
    if (!round) return;
    persistence.progress.save("multichoice.current", round.animal.id);
    persistence.progress.save("multichoice", {
      id: round.animal.id,
      number: round.number,
      solved: round.solved,
    });
  }, [round]);

  function next() {
    if (!round?.solved) return;
    const animal = queue.current.shift();
    if (!animal) return;
    queue.current.push(animal);
    setRound(makeRound(animal, queue.current, round.number + 1));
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
      feedback={round?.wrong.length ? "Try another name!" : undefined}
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
