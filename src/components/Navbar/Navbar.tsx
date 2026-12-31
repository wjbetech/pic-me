import { LuBookOpen, LuGraduationCap, LuLeaf, LuZap } from "react-icons/lu";
import { FiArrowLeft } from "react-icons/fi";
import Wordmark from "../common/Wordmark";

interface Props {
  home?: boolean;
  onHome: () => void;
  onQuickQuiz?: () => void;
}

export default function Navbar({ home, onHome, onQuickQuiz }: Props) {
  const path = window.location.pathname;
  return (
    <header className="home-header">
      <nav className="wrap" aria-label="Main">
        <button
          className="brand-home"
          onClick={onHome}
          aria-label="pic-me home"
        >
          <Wordmark />
        </button>
        {home ? (
          <div className="site-links">
            <a
              className="nav-link"
              href="/help-wildlife"
              aria-current={path === "/help-wildlife" ? "page" : undefined}
            >
              <LuLeaf aria-hidden /> Help wildlife
            </a>
            <a className="nav-link" href={path === "/" ? "#games" : "/#games"}>
              <LuBookOpen aria-hidden /> Games
            </a>
            <a
              className="nav-link"
              href="/adults"
              aria-current={
                path === "/adults" || path === "/grown-ups" ? "page" : undefined
              }
            >
              <LuGraduationCap aria-hidden /> For adults
            </a>
          </div>
        ) : (
          <button className="nav-link" onClick={onHome}>
            <FiArrowLeft aria-hidden /> Field guide
          </button>
        )}
        {onQuickQuiz && (
          <button
            className="btn-pop quick-start"
            aria-haspopup="dialog"
            onClick={onQuickQuiz}
          >
            <LuZap aria-hidden /> Quick quiz
          </button>
        )}
      </nav>
    </header>
  );
}
