import { useState } from "react";
import { FiArrowRight, FiCheck } from "react-icons/fi";
import { LuBackpack, LuBinoculars, LuGlassWater, LuLeaf } from "react-icons/lu";
import GameOptions from "../GameOptions/GameOptions";
import { photos } from "../../data/homePhotos";
import SiteFooter from "../common/SiteFooter";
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
      <ForAdults />
      <SiteFooter />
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
          <a className="resource-link" href="/help-wildlife">
            Try the wildlife challenges <FiArrowRight aria-hidden />
          </a>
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

function ForAdults() {
  return (
    <section className="grown-ups wrap" id="adults">
      <div>
        <h2>For adults</h2>
        <Benefits />
      </div>
      <div>
        <p>
          Turn a photo into a 10-minute guessing game at home or make a class
          field guide in 25 minutes. Both plans include questions to ask and a
          printable worksheet.
        </p>
        <a className="resource-link" href="/adults">
          Open the guide for adults <FiArrowRight aria-hidden />
        </a>
      </div>
    </section>
  );
}
