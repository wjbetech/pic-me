import { useLayoutEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiSearch, FiX } from "react-icons/fi";
import { LuBinoculars, LuLeaf, LuMapPin } from "react-icons/lu";
import { guideByGameName } from "../../data/wildlife";
import { animalGroup } from "../../game-core/study";
import { useAnimals } from "../../hooks/useAnimals";
import type { Animal } from "../../game-core/animal";
import { photoByAnimal } from "../../media/photos";
import "./animals.css";

const pageSize = 12;
export default function Animals({
  onChooseGame,
}: {
  onChooseGame: (ids?: string[]) => void;
}) {
  const animals = useAnimals();
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [selected, setSelected] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const firstNew = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (firstNew.current !== null) {
      grid.current?.querySelectorAll("button")[firstNew.current]?.focus();
      firstNew.current = null;
    }
  }, [limit]);
  const term = query.trim().toLowerCase();
  const results = animals
    .filter(
      (animal) =>
        (!kind || animalGroup(animal) === kind) &&
        [
          animal.commonName,
          guideByGameName.get(animal.commonName)?.name ?? "",
          ...animal.habitat,
          ...animal.food,
        ].some((word) => word.toLowerCase().includes(term)),
    )
    .sort((a, b) => a.commonName.localeCompare(b.commonName, "en"));

  const filtered = !!(term || kind);
  return (
    <section className="animal-library wrap">
      <div className="animal-intro">
        <div>
          <span className="guide-label">
            <LuBinoculars aria-hidden /> Field guide
          </span>
          <h1>Explore animals</h1>
          <p>
            Pick a photo to learn more. Hide the names and see how many you
            know!
          </p>
        </div>
        <button
          className="btn-pop"
          disabled={!results.length}
          onClick={() =>
            onChooseGame(
              filtered ? results.map((animal) => animal.id) : undefined,
            )
          }
        >
          {filtered && results.length
            ? results.length === 1
              ? "Quiz me on this"
              : "Quiz me on these"
            : "Quiz me"}{" "}
          <FiArrowRight aria-hidden />
        </button>
      </div>
      <div className="library-filter">
        <label>
          <FiSearch aria-hidden />
          <input
            ref={search}
            type="search"
            value={query}
            placeholder="Try “fox”, “forests” or “fish”"
            aria-label="Search by animal, home or food"
            onChange={(e) => {
              setQuery(e.currentTarget.value);
              setLimit(pageSize);
            }}
          />
        </label>
        <select
          aria-label="Animal group"
          value={kind}
          onChange={(e) => {
            setKind(e.currentTarget.value);
            setLimit(pageSize);
          }}
        >
          <option value="">All groups</option>
          {Array.from(new Set(animals.map(animalGroup)))
            .sort()
            .map((name) => (
              <option key={name}>{name}</option>
            ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={hidden}
            onChange={(e) => setHidden(e.currentTarget.checked)}
          />
          Hide names
        </label>
      </div>
      <div className="library-count">
        <span role="status">
          {results.length
            ? results.length + (results.length === 1 ? " animal" : " animals")
            : "No matches yet. Try a shorter word."}
        </span>
        {(query || kind) && (
          <button
            onClick={() => {
              search.current?.focus();
              setQuery("");
              setKind("");
              setLimit(pageSize);
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <ul className="animal-grid" ref={grid}>
        {results.slice(0, limit).map((animal, i) => (
          <li key={animal.id}>
            <button aria-haspopup="dialog" onClick={() => setSelected(i)}>
              <img
                src={photoByAnimal.get(animal.id)?.thumb}
                alt={hidden ? animal.description[0] : ""}
                loading="lazy"
              />
              <span>
                {hidden ? "Who am I?" : animal.commonName}{" "}
                <FiArrowRight aria-hidden />
              </span>
            </button>
          </li>
        ))}
      </ul>
      {limit < results.length && (
        <button
          className="btn-pop btn-pop-ghost load-animals"
          onClick={() => {
            firstNew.current = limit;
            setLimit(limit + pageSize);
          }}
        >
          Show more animals
        </button>
      )}
      {selected !== null && (
        <AnimalDetails
          animal={results[selected]}
          count={results.length}
          index={selected}
          onSelect={setSelected}
        />
      )}
    </section>
  );
}

function AnimalDetails({
  animal,
  index,
  count,
  onSelect,
}: {
  animal: Animal;
  index: number;
  count: number;
  onSelect: (i: number | null) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="animal-sheet"
      aria-labelledby="sheet-name"
      ref={dialog}
      onCancel={() => onSelect(null)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelect(null);
      }}
    >
      <article>
        <button
          className="sheet-close"
          aria-label="Close animal"
          onClick={() => onSelect(null)}
        >
          <FiX aria-hidden />
        </button>
        <div className="sheet-image">
          <img
            key={animal.id}
            src={photoByAnimal.get(animal.id)?.src}
            alt={animal.commonName}
          />
        </div>
        <div className="sheet-info">
          <div aria-live="polite" aria-atomic>
            <span>{animal.animalClass}</span>
            <h2 id="sheet-name">{animal.commonName}</h2>
            <p>{animal.description[0]}</p>
            <dl>
              <dt>
                <LuMapPin aria-hidden /> Home
              </dt>
              <dd>{animal.habitat.join(", ")}</dd>
              <dt>
                <LuLeaf aria-hidden /> Food
              </dt>
              <dd>{animal.food.join(", ")}</dd>
            </dl>
          </div>
          {count > 1 && (
            <div className="sheet-controls">
              <button
                aria-label="Previous animal"
                onClick={() => onSelect((index - 1 + count) % count)}
              >
                <FiArrowLeft aria-hidden />
              </button>
              <span>
                {index + 1} of {count}
              </span>
              <button
                aria-label="Next animal"
                onClick={() => onSelect((index + 1) % count)}
              >
                <FiArrowRight aria-hidden />
              </button>
            </div>
          )}
        </div>
      </article>
    </dialog>
  );
}
