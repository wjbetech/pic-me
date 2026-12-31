import { useEffect, useRef, useState } from "react";
import {
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiPrinter,
  FiRotateCcw,
} from "react-icons/fi";
import { LuBinoculars, LuLeaf, LuLightbulb } from "react-icons/lu";
import { photos } from "../../data/homePhotos";
import { challenges, projects, references } from "./activities";
import "./helpWildlife.css";

function HabitatChallenge() {
  const [index, setIndex] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const challenge = challenges[index];
  const solved = pick === challenge.answer;
  const finished = solved && index === challenges.length - 1;
  const next = useRef<HTMLButtonElement>(null);
  const question = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  useEffect(() => {
    // Leave the page title in charge on arrival.
    if (!started.current) return;
    if (solved) next.current?.focus();
    else question.current?.focus();
  }, [solved, index]);

  return (
    <section className="habitat-challenge" aria-label="Wildlife choices">
      <div className="wrap habitat-inner">
        <div className="habitat-intro">
          <h1>Help wildlife</h1>
          <div className="habitat-progress">
            {challenges.map(({ animal }, i) => (
              <span
                key={animal}
                aria-hidden
                data-step={
                  i < index || (i === index && solved)
                    ? "complete"
                    : i === index
                      ? "current"
                      : undefined
                }
              />
            ))}
            {index + 1} of {challenges.length}
          </div>
        </div>
        <img
          className="habitat-photo"
          alt={challenge.animal}
          src={challenge.src}
          style={{ objectPosition: challenge.focus }}
          fetchPriority="high"
        />
        <div className="habitat-activity">
          <h2 ref={question} tabIndex={-1} aria-describedby="habitat-question">
            <challenge.icon aria-hidden /> {challenge.animal}
            <span> · {challenge.place}</span>
          </h2>
          <p id="habitat-question">{challenge.question}</p>
          <div className="habitat-task">
            {solved ? (
              <>
                <div id="habitat-reason">
                  <strong>
                    <FiCheck aria-hidden />{" "}
                    {finished
                      ? "Three good choices!"
                      : challenge.choices[challenge.answer]}
                  </strong>
                  <p>{challenge.reason}</p>
                </div>
                <button
                  className="btn-pop"
                  ref={next}
                  aria-describedby="habitat-reason"
                  onClick={() => {
                    setIndex(finished ? 0 : index + 1);
                    setPick(null);
                  }}
                >
                  {finished ? (
                    <>
                      Play again <FiRotateCcw aria-hidden />
                    </>
                  ) : (
                    <>
                      Next animal <FiArrowRight aria-hidden />
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                <div
                  role="group"
                  aria-labelledby="habitat-question"
                  className="habitat-choices"
                >
                  {challenge.choices.map((choice, i) => (
                    <button
                      key={choice}
                      data-missed={pick === i}
                      onClick={() => {
                        started.current = true;
                        setPick(i);
                      }}
                    >
                      <span aria-hidden>
                        {pick === i ? <LuLightbulb /> : "AB"[i]}
                      </span>
                      {choice}
                    </button>
                  ))}
                </div>
                <p className="habitat-hint" role="status">
                  {pick === null
                    ? "Pick an answer. You can always try again."
                    : challenge.hint}
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function WildlifeProjects() {
  const [selected, setSelected] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const project = projects[selected];
  const count = project.steps.filter((step) => done.includes(step)).length;

  return (
    <section
      id="projects"
      className="wrap habitat-projects"
      aria-labelledby="projects-title"
    >
      <div>
        <h2 id="projects-title">Try a project together</h2>
        <p>
          Choose a ten-minute activity to do with an adult at home or at school.
        </p>
        <div
          className="habitat-project-list"
          role="group"
          aria-label="Choose a project"
        >
          {projects.map(({ title, icon: Icon }, i) => (
            <button
              key={title}
              aria-pressed={selected === i}
              aria-controls="project-sheet"
              onClick={() => setSelected(i)}
            >
              <Icon aria-hidden /> {title} <FiArrowRight aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <article id="project-sheet" aria-labelledby="project-name">
        <div className="habitat-print">
          pic-me · Help wildlife · 10 minutes with an adult
        </div>
        <h3 id="project-name" aria-live="polite">
          {project.title}
        </h3>
        <p>
          <b>You’ll need</b> {project.supplies}
        </p>
        <ol>
          {project.steps.map((step) => (
            <li key={step}>
              <label>
                <input
                  type="checkbox"
                  checked={done.includes(step)}
                  onChange={(e) =>
                    setDone(
                      e.target.checked
                        ? [...done, step]
                        : done.filter((item) => item !== step),
                    )
                  }
                />
                {step}
              </label>
            </li>
          ))}
        </ol>
        <div className="habitat-print">
          {project.worksheet.task}
          {"counts" in project.worksheet ? (
            <div className="habitat-tally">
              {project.worksheet.counts.map((label) => (
                <div key={label}>{label}</div>
              ))}
            </div>
          ) : (
            <div className="habitat-sketch" />
          )}
        </div>
        <p className="habitat-discuss">
          <LuLightbulb aria-hidden />
          {project.question}
        </p>
        <div className="habitat-project-tools">
          <span role="status">
            {count === project.steps.length
              ? "Project complete!"
              : `${count} of ${project.steps.length} done`}
          </span>
          <button className="btn-pop" onClick={() => window.print()}>
            <FiPrinter aria-hidden /> Print project
          </button>
        </div>
      </article>
    </section>
  );
}

function WildlifeWatching() {
  return (
    <section className="habitat-watch" aria-labelledby="watch-heading">
      <div className="wrap">
        <img src={photos.zebra.src} alt="Zebra" loading="lazy" />
        <div>
          <h2 id="watch-heading">Out in the wild</h2>
          <dl>
            <dt>Give animals room</dt>
            <dd>
              Stay with an adult on marked paths. Check signs for how far away
              to stay. Watch quietly from a distance.
            </dd>
            <dt>Keep snacks to yourself</dt>
            <dd>
              Never feed or touch a wild animal. Pack away food and take your
              trash home, even the crumbs.
            </dd>
            <dt>Think an animal is hurt?</dt>
            <dd>
              Stay back and tell an adult. A baby alone may have a parent
              nearby. The adult can call a local wildlife rescue service for
              advice.
            </dd>
          </dl>
        </div>
      </div>
    </section>
  );
}

interface Props {
  onExplore: () => void;
  onPlay: () => void;
}

export default function HelpWildlife({ onExplore, onPlay }: Props) {
  return (
    <div className="wildlife-lesson">
      <HabitatChallenge />
      <WildlifeProjects />
      <WildlifeWatching />
      <div className="wrap habitat-end">
        <div>
          <h2>Keep exploring</h2>
          <button className="btn-pop" onClick={onExplore}>
            <LuBinoculars aria-hidden /> Explore animals
          </button>
          <button onClick={onPlay}>
            Pick a game <FiArrowRight aria-hidden />
          </button>
        </div>
        <details>
          <summary>
            <LuLeaf aria-hidden /> Sources for adults{" "}
            <FiChevronDown aria-hidden />
          </summary>
          <ul>
            {references.map(([source, topic, url]) => (
              <li key={url}>
                <a href={url} rel="noreferrer" target="_blank">
                  {topic}
                </a>{" "}
                · {source}
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
