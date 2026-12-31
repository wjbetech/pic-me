import { useState } from "react";
import {
  FiArrowRight,
  FiChevronDown,
  FiClock,
  FiHome,
  FiPrinter,
} from "react-icons/fi";
import { LuLeaf, LuSchool } from "react-icons/lu";
import { photos } from "../../data/homePhotos";
import { persistence } from "../../game-core/persistence";
import { lessons, type Lesson } from "./lessons";
import "./grownups.css";

interface Props {
  onGuide: () => void;
  onPlay: () => void;
  onWildlife: () => void;
  onPractice: () => void;
  onCredits: () => void;
}

export default function GrownUps({
  onGuide,
  onWildlife,
  onPractice,
  onPlay,
  onCredits,
}: Props) {
  const [audience, setAudience] = useState<keyof typeof lessons>(() =>
    persistence.progress.load("lesson") === "class" ? "class" : "home",
  );
  const lesson = lessons[audience];

  return (
    <article className="adult-guide">
      <header className="adult-intro">
        <img
          src={photos.zebra.src}
          alt="A zebra with black and white stripes"
        />
        <div className="wrap">
          <h1>For adults</h1>
          <p>
            What can you tell about a zebra just by looking? These activities
            are for parents, caregivers, teachers and anyone helping children
            learn about wildlife.
          </p>
          <fieldset>
            <legend className="sr-only">Choose a lesson plan</legend>
            {(["home", "class"] as const).map((key) => (
              <label key={key}>
                <input
                  type="radio"
                  name="learning-location"
                  value={key}
                  checked={audience === key}
                  aria-controls="adult-lesson"
                  onChange={() => {
                    setAudience(key);
                    persistence.progress.save("lesson", key);
                  }}
                />
                {key === "home" ? (
                  <FiHome aria-hidden />
                ) : (
                  <LuSchool aria-hidden />
                )}
                {lessons[key].audience}
              </label>
            ))}
          </fieldset>
        </div>
      </header>

      <section
        className="adult-lesson wrap"
        id="adult-lesson"
        aria-labelledby="adult-lesson-title"
      >
        <p className="adult-copy-guide">
          pic-me · {lesson.audience} ·{" "}
          {audience === "class"
            ? "Make two copies of the worksheet per pair."
            : "Use the worksheet for a second guessing game."}
        </p>
        <div className="adult-overview">
          <div aria-live="polite" aria-atomic="true">
            <h2 id="adult-lesson-title">{lesson.title}</h2>
            <p className="adult-materials">
              <span>
                <FiClock aria-hidden />
                {lesson.steps.reduce((sum, step) => sum + step.minutes, 0)} min
              </span>
              {lesson.materials}
            </p>
          </div>
          <div className="adult-print">
            <button
              className="btn-pop btn-pop-ghost"
              aria-describedby="adult-print-tip"
              onClick={() => window.print()}
            >
              <FiPrinter aria-hidden />
              Print plan &amp; worksheet
            </button>
            <p id="adult-print-tip">Page 2 is a worksheet for one animal.</p>
          </div>
        </div>
        <p className="adult-goal">{lesson.goal}</p>
        <div className="adult-plan">
          <ol>
            {lesson.steps.map(({ title, minutes, activity }) => (
              <li key={title}>
                <h3>
                  {title} <span>{minutes} min</span>
                </h3>
                <p>{activity}</p>
              </li>
            ))}
          </ol>
          <TeachingNotes lesson={lesson} />
        </div>
        <div className="adult-actions">
          <button className="btn-pop" onClick={onGuide}>
            Open the Field Guide <FiArrowRight aria-hidden />
          </button>
          <button className="adult-link" onClick={onWildlife}>
            <LuLeaf aria-hidden />
            Help wildlife
          </button>
          <a className="adult-link" href="/animals">
            Explore all animals <FiArrowRight aria-hidden />
          </a>
        </div>
      </section>

      <section className="adult-games" aria-labelledby="adult-games-title">
        <div className="wrap">
          <div>
            <h2 id="adult-games-title">Which game fits?</h2>
            <p>
              Start with Quick quiz. Kids practice all three games with one
              animal. They can ask for hints and try again as often as they
              like.
            </p>
            <div className="adult-actions">
              <button className="btn-pop" onClick={onPractice}>
                Try Quick quiz <FiArrowRight aria-hidden />
              </button>
              <button className="adult-link" onClick={onPlay}>
                Choose a game <FiArrowRight aria-hidden />
              </button>
            </div>
          </div>
          <dl>
            <dt>Multiple Choice</dt>
            <dd>
              Practice recognizing animals. Read the names together and ask
              “Which choice can we rule out? Why?” Try Easy with Habitat hints
              for a first game.
            </dd>
            <dt>Hangman</dt>
            <dd>
              Practice letter patterns. Say the name slowly, then guess a
              letter. Ask “Where else do you think that letter might appear?”
              Add starting lives for more tries.
            </dd>
            <dt>Open Answer</dt>
            <dd>
              Practice spelling from memory. If a child knows just the last
              word, let them try it. For Bottlenose Dolphin, “dolphin” prompts
              “B… Dolphin.” If they type “jerbo” for Jerboa, the game asks for
              one more letter. Try again or choose Show name, cover the word and
              write it on paper.
            </dd>
          </dl>
        </div>
      </section>

      <section
        className="adult-questions wrap"
        aria-labelledby="adult-questions-title"
      >
        <h2 id="adult-questions-title">Common questions</h2>
        <div>
          <details>
            <summary>
              How do I change the difficulty?
              <FiChevronDown aria-hidden />
            </summary>
            <p>
              Select “Choose a game” above, then pick a game to see its
              settings. Choose Animal difficulty to change which animals appear,
              then select “Start game”. Rounds and difficulty carry over to all
              three games. Multiple Choice and Hangman have separate hints.
            </p>
          </details>
          <details>
            <summary>
              Can we play without relying on photos?
              <FiChevronDown aria-hidden />
            </summary>
            <p>
              Pick Multiple Choice, select “Use written clues instead of photos”
              and choose “Start game”. Read the clue aloud, give everyone a
              moment to think, then take turns choosing an answer.
            </p>
          </details>
          <details>
            <summary>
              How can we practice one group of animals?
              <FiChevronDown aria-hidden />
            </summary>
            <p>
              In{" "}
              <a className="underline" href="/animals">
                Explore animals
              </a>
              , pick Birds and turn on Hide names. Ask for one clue before
              revealing each name. Try searching for “fish” to find birds that
              eat them. Compare two beaks. How might each shape help a bird
              catch its food? Choose “Quiz me on these”, pick a game and select
              “Start game”. Each bird appears at most once. Changes to settings
              apply only to this set. Choose “Use all animals” to return to your
              usual settings.
            </p>
          </details>
          <details>
            <summary>
              Do we need a printer or a device for every child?
              <FiChevronDown aria-hidden />
            </summary>
            <p>
              One shared screen is enough. Draw the animal on scrap paper. Ask
              children to finish “I noticed…”, “I learned…” and “One way to help
              is…” Work in pairs or make one page together.
            </p>
          </details>
          <details>
            <summary>
              Can I track each child’s progress?
              <FiChevronDown aria-hidden />
            </summary>
            <p>
              There are no student accounts or individual reports. Compare a
              child’s drawings and explanations over time instead. This tab
              remembers the lesson choice and game progress for 10 minutes.
              Leave the game before handing over a shared device. To reset
              rounds, difficulty and the next game’s options, pick that game,
              then choose “Reset to defaults” and “Start game”.
            </p>
          </details>
          <details>
            <summary>
              Where do the photos come from?
              <FiChevronDown aria-hidden />
            </summary>
            <p>
              Check the credits for the source and terms for each image. The
              printable worksheet leaves room for children’s own drawings.
            </p>
            <button className="adult-link" onClick={onCredits}>
              View photo credits <FiArrowRight aria-hidden />
            </button>
          </details>
        </div>
      </section>
      <Worksheet />
    </article>
  );
}

function TeachingNotes({ lesson }: { lesson: Lesson }) {
  return (
    <aside className="adult-notes">
      <h3>Listen for reasoning</h3>
      <p>{lesson.check}</p>
      <p className="adult-example">{lesson.example}</p>
      <h3>Offer support</h3>
      <p>{lesson.support}</p>
      <h3>Go further</h3>
      <p>{lesson.stretch}</p>
    </aside>
  );
}

function Worksheet() {
  return (
    <section className="adult-worksheet">
      <h2>My animal field notes</h2>
      <p>
        Pick an animal in the pic-me Field Guide. Keep its name a secret until
        the last line. Can a friend guess it from your clues?
      </p>
      <h3>Draw the animal and label one detail.</h3>
      <div className="adult-sketch" />
      {[
        "I noticed…",
        "I learned from the guide…",
        "One way to help this animal is…",
      ].map((prompt) => (
        <div key={prompt}>
          <h3>{prompt}</h3>
          <div className="adult-writing" />
          <div className="adult-writing" />
        </div>
      ))}
      <div className="adult-answer">
        <p>Fold back along the dotted line to hide the answer.</p>
        <h3>My animal is…</h3>
        <div className="adult-writing" />
      </div>
    </section>
  );
}
