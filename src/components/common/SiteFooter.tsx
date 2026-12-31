import { FiArrowUp, FiCamera } from "react-icons/fi";
import Wordmark from "./Wordmark";
import "./siteFooter.css";

export default function SiteFooter() {
  return (
    <footer className="home-footer" role="contentinfo">
      <div className="wrap">
        <div className="footer-layout">
          <div className="footer-intro">
            <a href="/" aria-label="pic-me home">
              <Wordmark />
            </a>
            <p>
              A free field guide for kids to discover animals and learn how to
              protect them.
            </p>
          </div>
          <nav aria-label="Footer">
            <div>
              <h2>Explore</h2>
              <a href="/">Field guide</a>
              <a href="/animals">Explore animals</a>
              <a href="/#games">Animal games</a>
              <a href="/help-wildlife#projects">Wildlife projects</a>
            </div>
            <div>
              <h2>Resources</h2>
              <a href="/adults">For adults</a>
              <a href="/credits">Photo credits &amp; sources</a>
              <a href="/credits#privacy">Privacy on this device</a>
              <a href="/third-party-notices.txt">Font and icon licences</a>
            </div>
          </nav>
        </div>
        <div className="footer-credits">
          <p>
            <FiCamera aria-hidden />
            Photos by contributors to iNaturalist, Wikimedia Commons and
            Unsplash.
          </p>
          <a href="#top">
            Back to top <FiArrowUp aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
