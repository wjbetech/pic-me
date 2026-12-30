import { FaPaw } from "react-icons/fa";
import { LuBookOpen, LuLeaf, LuZap } from "react-icons/lu";
import { FiArrowLeft } from "react-icons/fi";

interface Props {
  home?: boolean;
  onHome: () => void;
  onQuickQuiz?: () => void;
}

export default function Navbar({ home, onHome, onQuickQuiz }: Props) {
  return (
    <header className="home-header">
      <nav className="wrap" aria-label="Main">
        <button className="wordmark" onClick={onHome} aria-label="pic-me home">
          <FaPaw aria-hidden />
          pic-me
        </button>
        {home ? (
          <>
            <a className="nav-link" href="#protect">
              <LuLeaf aria-hidden /> Help wildlife
            </a>
            <a className="nav-link" href="#games">
              <LuBookOpen aria-hidden /> Games
            </a>
          </>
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
