import { useState } from "react";
import {
  FiArrowRight,
  FiArrowUp,
  FiCheck,
  FiChevronDown,
} from "react-icons/fi";
import { LuBackpack, LuBinoculars, LuGlassWater, LuLeaf } from "react-icons/lu";
import GameOptions from "../GameOptions/GameOptions";
import { photos } from "../../data/homePhotos";
import { sources } from "../../data/wildlife";
import type { GameOptionsProps } from "../../types/GameOptions";
import FieldGuide from "../home/FieldGuide";
import "../home/guide.css";
import "../home/wildlife.css";

type Props = GameOptionsProps & { onChooseGame: () => void };

export default function Main({ onChooseGame, ...options }: Props) {
  return (
    <main className="home field-guide wildlife" id="top">
      <FieldGuide onChooseGame={onChooseGame} />
      <Protect />
      <GameOptions {...options} embedded />
      <GrownUps />
    </main>
  );
}

const actions = [
  {
    icon: LuGlassWater,
    title: "Refill a water bottle",
    animal: photos.turtle,
    reason:
      "A sea turtle can mistake floating plastic for food. Refilling the same bottle means less plastic to throw away.",
  },
  {
    icon: LuBinoculars,
    title: "Watch from far away",
    animal: photos.fox,
    reason:
      "Want to see a fox’s whiskers? Use binoculars or a camera’s zoom so the fox can go about its day.",
  },
  {
    icon: LuBackpack,
    title: "Pack up picnic scraps",
    animal: photos.wolf,
    reason:
      "Even a few crumbs can draw wildlife to your picnic spot. Take your leftovers home so wild animals keep looking for their own food.",
  },
];

function Protect() {
  const [selected, setSelected] = useState(0);
  const { animal } = actions[selected];
  return (
    <section id="protect" className="protect">
      <div className="wrap">
        <div>
          <h2>Be a wildlife helper</h2>
          <p>Pick an action to see who it helps.</p>
          <div
            className="actions"
            role="group"
            aria-label="Ways to help wildlife"
          >
            {actions.map(({ icon: Icon, title }, i) => (
              <button
                key={title}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                <Icon aria-hidden />
                {title}
                <FiArrowRight aria-hidden />
              </button>
            ))}
          </div>
        </div>
        <figure aria-live="polite" aria-atomic="true">
          <img src={animal.src} alt={animal.name} loading="lazy" />
          <figcaption>
            <LuLeaf aria-hidden />
            <span className="stable-copy">
              {actions.map(({ reason }, i) => (
                <span key={i} aria-hidden={selected !== i}>
                  {reason}
                </span>
              ))}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <ul className="benefits">
      {["Free to play", "No sign-up", "No ads"].map((text) => (
        <li key={text}>
          <FiCheck strokeWidth={3.4} aria-hidden />
          {text}
        </li>
      ))}
    </ul>
  );
}

const questions = [
  [
    "Where should we start?",
    "Try Quick quiz to practice all three games with one animal. For a first game, open Game settings, choose Easy and set Multiple Choice hints to Habitat. Then play Multiple Choice.",
  ],
  [
    "How can we practice spelling?",
    "Say the name together when you see the photo. Try Hangman to find the letters, then Open Answer to spell the whole name from memory.",
  ],
  [
    "Where do photos come from?",
    "The six guide photos are included with the app. Other game photos load from external image sites, mainly Unsplash. If a photo can’t load, you’ll get a written clue.",
  ],
  [
    "What gets saved?",
    "This browser remembers your game settings. Your selected animal and game progress stay in this tab for 10 minutes. Quick quiz starts fresh each time.",
  ],
];

function GrownUps() {
  return (
    <>
      <section className="grown-ups wrap" id="grown-ups">
        <div>
          <h2>For grown-ups</h2>
          <p>
            Try taking turns. One of you describes an animal, the other guesses
            its name. Then talk about a way to protect its home.
          </p>
          <Benefits />
        </div>
        <div>
          {questions.map(([question, answer]) => (
            <details key={question}>
              <summary>
                {question}
                <FiChevronDown aria-hidden />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
          <details>
            <summary>
              Where do the facts come from?
              <FiChevronDown aria-hidden />
            </summary>
            <ul className="guide-sources">
              {sources.map(([topic, author, url]) => (
                <li key={url}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {topic}
                  </a>{" "}
                  · {author}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>
      <footer className="wrap home-footer">
        <details>
          <summary>
            Photo sources <FiChevronDown aria-hidden />
          </summary>
          <p>Photos from the game’s Unsplash collection</p>
          <div>
            {Object.values(photos).map(({ name, credit }) => (
              <a key={name} href={credit} target="_blank" rel="noreferrer">
                {name}
              </a>
            ))}
          </div>
        </details>
        <a href="#top">
          Back to top <FiArrowUp aria-hidden />
        </a>
      </footer>
    </>
  );
}
