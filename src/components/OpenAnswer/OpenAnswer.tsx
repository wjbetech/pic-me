import { useEffect, useState, useRef } from "react";
import type { Animal } from "../../game-core/animal";
import { guideByGameName } from "../../data/wildlife";
import { MathRandom } from "../../game-core/random";
import { shuffled } from "../../game-core/rotation";
import { persistence } from "../../game-core/persistence";
import { filterByDifficulty } from "../../game-core/difficulty";
import { useAnimals } from "../../hooks/useAnimals";
import type { Settings } from "../../types/GameOptions";
import normalizeAnswer from "../../utils/normalizeAnswer";
import GameBoard from "../common/GameBoard";
import OpenAnswerForm from "./OpenAnswerForm";

interface OpenAnswerProps {
  onBack?: () => void;
  onHome?: () => void;
  settings?: Settings;
  selection?: Animal[];
}

interface Session {
  currentId: string;
  score: number;
  roundsPlayed: number;
  solved?: boolean;
  revealed?: boolean;
}

export default function OpenAnswer({
  onBack,
  onHome,
  selection,
  settings,
}: OpenAnswerProps) {
  const animals = useAnimals();
  const pool = useRef<Animal[]>([]);
  const [animal, setAnimal] = useState<Animal | null>(null);
  const [session, setSession] = useState<Session>({
    currentId: "",
    score: 0,
    roundsPlayed: 0,
  });

  useEffect(() => {
    if (!animals) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      pool.current =
        selection ??
        shuffled(filterByDifficulty(animals, settings?.difficulty), MathRandom);
      const saved = persistence.progress.load<Session>("openanswer");
      const found = pool.current.find((a) => a.id === saved?.currentId);
      if (saved && found) {
        setAnimal(found);
        setSession({
          currentId: found.id,
          score: saved.score ?? 0,
          roundsPlayed: saved.roundsPlayed ?? 1,
          solved: saved.solved,
          revealed: saved.revealed,
        });
      } else {
        const first = pool.current[0];
        if (!first) return;
        setAnimal(first);
        setSession({ currentId: first.id, score: 0, roundsPlayed: 1 });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [animals, settings?.difficulty, selection]);

  useEffect(() => {
    if (session.currentId) persistence.progress.save("openanswer", session);
  }, [session]);

  function next() {
    if (!animal) return;
    const index = (pool.current.indexOf(animal) + 1) % pool.current.length;
    const pick = pool.current[index];
    if (!pick) return;
    setAnimal(pick);
    setSession({
      currentId: pick.id,
      score: session.score,
      roundsPlayed: session.roundsPlayed + 1,
    });
  }

  return (
    <GameBoard
      title="Open Answer"
      prompt="Can you name me?"
      animal={animal}
      round={session.roundsPlayed}
      score={session.score}
      total={settings?.rounds}
      onNext={next}
      result={
        session.solved ? "won" : session.revealed ? "revealed" : undefined
      }
      onHome={onHome}
      onBack={onBack}
      clearProgress={() => persistence.progress.clear("openanswer")}
    >
      {animal && (
        <OpenAnswerForm
          key={session.roundsPlayed}
          solved={!!session.solved || !!session.revealed}
          onReveal={() => setSession({ ...session, revealed: true })}
          answer={animal.commonName}
          onSubmit={(value) => {
            if (session.solved || session.revealed) return false;
            const name = normalizeAnswer(value);
            const guide = guideByGameName.get(animal.commonName);
            if (
              name !== normalizeAnswer(animal.commonName) &&
              (!guide || name !== normalizeAnswer(guide.name))
            )
              return false;
            setSession({ ...session, solved: true, score: session.score + 1 });
            return true;
          }}
        />
      )}
    </GameBoard>
  );
}
