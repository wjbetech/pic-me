import { useLayoutEffect, useState } from "react";
import { entries } from "../../data/wildlife";
import { persistence } from "../../game-core/persistence";
import Navbar from "../Navbar/Navbar";
import SiteFooter from "../common/SiteFooter";
import QuickQuiz from "../home/QuickQuiz";
import GrownUps from "../grownups/GrownUps";
import HelpWildlife from "../wildlife/HelpWildlife";
import Animals from "./Animals";
import Credits from "./Credits";

type Props = {
  page: "wildlife" | "grownups" | "credits" | "animals";
  onChooseGame: () => void;
  onLibraryQuiz: (ids?: string[]) => void;
};

export default function Resources({
  page,
  onChooseGame,
  onLibraryQuiz,
}: Props) {
  // A direct link can arrive before this lazy-loaded page has mounted.
  useLayoutEffect(() => {
    const revealSection = () => {
      const section = document.getElementById(location.hash.slice(1));
      if (!section) return;
      if (section instanceof HTMLDetailsElement) section.open = true;
      section.scrollIntoView?.({ behavior: "instant" });
    };
    revealSection();
    window.addEventListener("hashchange", revealSection);
    return () => window.removeEventListener("hashchange", revealSection);
  }, [page]);

  const [practice, setPractice] = useState(false);
  const onPractice = () => setPractice(true);
  const onGuide = () => window.location.assign("/");
  const openLesson = () => {
    persistence.progress.save("guide", { animal: "Zebra" });
    onGuide();
  };
  const saved = persistence.progress.load<{ animal: string }>("guide");
  const current =
    entries.find((item) => item.name === saved?.animal) ?? entries[0];
  return (
    <main className="home field-guide wildlife resource-page" id="top">
      <Navbar onHome={onGuide} onQuickQuiz={onPractice} home />
      {practice && (
        <QuickQuiz
          current={current}
          onClose={() => setPractice(false)}
          onChooseGame={onChooseGame}
        />
      )}
      {page === "grownups" && (
        <GrownUps
          onGuide={openLesson}
          onPlay={onChooseGame}
          onPractice={onPractice}
          onWildlife={() => window.location.assign("/help-wildlife")}
          onCredits={() => window.location.assign("/credits")}
        />
      )}
      {page === "wildlife" && (
        <HelpWildlife
          onExplore={() => window.location.assign("/animals")}
          onPlay={onChooseGame}
        />
      )}
      {page === "animals" && <Animals onChooseGame={onLibraryQuiz} />}
      {page === "credits" && <Credits />}
      <SiteFooter />
    </main>
  );
}
