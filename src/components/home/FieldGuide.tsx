import { useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import { LuBinoculars, LuLeaf, LuMapPin, LuPawPrint } from "react-icons/lu";
import { photoByAnimal } from "../../media/photos";
import { entries } from "../../data/wildlife";
import { persistence } from "../../game-core/persistence";
import Navbar from "../Navbar/Navbar";
import QuickQuiz from "./QuickQuiz";

export default function FieldGuide({
  onChooseGame,
}: {
  onChooseGame: () => void;
}) {
  const [index, setIndex] = useState(() => {
    const saved = persistence.progress.load<{ animal: string }>("guide");
    return Math.max(
      0,
      entries.findIndex((entry) => entry.name === saved?.animal),
    );
  });
  const [help, setHelp] = useState(false);
  const [practice, setPractice] = useState(false);
  const section = useRef<HTMLElement>(null);
  const buttons = useRef<HTMLDivElement>(null);
  const current = entries[index];

  useEffect(() => {
    persistence.progress.save("guide", { animal: current.name });
    const track = buttons.current;
    if (!track) return;
    const target = track.children[index] as HTMLButtonElement;
    track.scrollTo?.({
      left: target.offsetLeft + target.offsetWidth / 2 - track.clientWidth / 2,
    });
  }, [current, index]);

  function show(next: number) {
    setIndex((next + entries.length) % entries.length);
    setHelp(false);
    const area = section.current;
    if (area && area.getBoundingClientRect().bottom < window.innerHeight * 0.4)
      area.scrollIntoView?.({ block: "start" });
  }

  return (
    <>
      <Navbar
        onHome={() => {
          setHelp(false);
          document.getElementById("top")?.scrollIntoView?.();
        }}
        onQuickQuiz={() => setPractice(true)}
        home
      />
      {practice && (
        <QuickQuiz
          current={current}
          onClose={() => setPractice(false)}
          onChooseGame={onChooseGame}
        />
      )}
      <section className="guide" aria-label="Animal field guide" ref={section}>
        <div className="guide-feature">
          <img
            className="guide-photo"
            src={current.src}
            alt={current.name}
            style={{ objectPosition: current.focus }}
            fetchPriority="high"
          />
          <div className="guide-shell wrap">
            <div className="guide-intro">
              <div className="guide-label">
                <LuBinoculars aria-hidden /> Animal field guide
              </div>
              <div aria-live="polite" aria-atomic="true">
                <h1 tabIndex={-1}>{current.name}</h1>
                <ul>
                  <li>
                    <LuPawPrint aria-hidden />
                    {current.kind}
                  </li>
                  <li>
                    <LuMapPin aria-hidden />
                    {current.habitat}
                  </li>
                </ul>
                <p className="stable-copy">
                  {entries.map((entry) => (
                    <span key={entry.name} aria-hidden={entry !== current}>
                      <span aria-hidden={help}>{entry.fact}</span>
                      <span aria-hidden={!help}>{entry.help}</span>
                    </span>
                  ))}
                </p>
              </div>
              <div className="guide-actions">
                <button
                  id="guide-quiz"
                  className="btn-pop play-button"
                  onClick={onChooseGame}
                >
                  Quiz me <FiArrowRight aria-hidden />
                </button>
                <button className="text-button" onClick={() => setHelp(!help)}>
                  {!help ? (
                    <>
                      <LuLeaf aria-hidden /> How to help
                    </>
                  ) : (
                    <>
                      <LuPawPrint aria-hidden /> Animal facts
                    </>
                  )}
                </button>
              </div>
            </div>
            <div className="guide-controls">
              <button
                aria-label="Previous animal"
                onClick={() => show(index - 1)}
              >
                <FiArrowLeft aria-hidden />
              </button>
              <span>
                {index + 1} / {entries.length}
              </span>
              <button aria-label="Next animal" onClick={() => show(index + 1)}>
                <FiArrowRight aria-hidden />
              </button>
            </div>
          </div>
        </div>

        <div
          className="specimens scrollbar-hidden wrap"
          role="group"
          aria-label="Explore another animal"
          ref={buttons}
        >
          {entries.map(({ name, thumb, focus }, i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => show(i)}
            >
              <img src={thumb} alt="" style={{ objectPosition: focus }} />
              {name}
            </button>
          ))}
        </div>
        <div className="all-animals">
          <a href="/animals" className="resource-link">
            <LuBinoculars aria-hidden /> Explore all {photoByAnimal.size}{" "}
            animals <FiArrowRight aria-hidden />
          </a>
        </div>
      </section>
    </>
  );
}
