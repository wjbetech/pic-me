import { useEffect, useState } from "react";
import { LuBinoculars } from "react-icons/lu";
import type { Animal } from "../../game-core/animal";

import type { Entry } from "../../data/wildlife";

interface Props {
  guide?: Entry;
  animal: Animal | null;
  descriptionOnly?: boolean;
  revealed: boolean;
  blur?: number;
}

// Keyed by animal id in GameBoard so a previous photo's load or timeout
// cannot change the next round. A stalled photo becomes a readable clue.
export default function AnimalPhoto({
  guide,
  animal,
  descriptionOnly,
  revealed,
  blur = 0,
}: Props) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const photo = animal?.images?.[0];
  const src = photo?.url;
  const clue =
    guide?.description ||
    animal?.description[0] ||
    "Think about where this animal might live.";
  const useClue =
    animal && (!src || status === "failed" || (descriptionOnly && !revealed));

  useEffect(() => {
    if (!src || useClue || status !== "loading") return;
    const timer = window.setTimeout(() => setStatus("failed"), 5000);
    return () => window.clearTimeout(timer);
  }, [src, status, useClue]);

  return (
    <div className="board-photo">
      {useClue ? (
        <div className="board-clue">
          <LuBinoculars aria-hidden />
          <p>{clue}</p>
        </div>
      ) : (
        <>
          {status === "loading" && (
            <span
              className="mc-spinner loading loading-spinner loading-lg"
              role="status"
              aria-label="Loading photo"
            />
          )}
          {src && (
            <>
              {status === "ready" && !guide && (
                <div
                  className="photo-mat"
                  style={{ backgroundImage: `url("${src}")` }}
                />
              )}
              <img
                src={src}
                alt={revealed ? animal?.commonName : clue}
                onLoad={() => setStatus("ready")}
                onError={() => setStatus("failed")}
                style={{
                  objectFit: guide ? "cover" : "contain",
                  objectPosition: guide?.focus,
                  filter: !revealed && blur ? `blur(${blur * 2}px)` : undefined,
                  opacity: status === "ready" ? 1 : 0,
                }}
              />
              {photo?.showClue && !revealed && status === "ready" && (
                <p className="photo-caption" aria-hidden>
                  {clue}
                </p>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
