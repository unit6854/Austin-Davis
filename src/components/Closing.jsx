import PaperTear from './PaperTear.jsx';
import PaperMark from './PaperMark.jsx';
import AboutBand from './AboutBand.jsx';
import Newsletter from './Newsletter.jsx';
import Footer from './Footer.jsx';
import './Closing.css';

/**
 * How every page ends.
 *
 * One continuous field of dark, torn off the paper above it, running all the
 * way to the bottom of the window. Inside it, in order: who is writing this
 * (homepage only), the invitation, and the sign-off.
 *
 * It is one band and not three for a reason. The page used to go paper →
 * dark → paper → dark in its last three screens, and every one of those
 * flips wanted its own join, its own tear and its own set of colours. A
 * reader coming down the page now crosses exactly two edges: on to the paper
 * under the photograph, and off it again here.
 *
 * The lamp low on the left is the one piece of weather in the band. It is a
 * fixed sticky layer rather than a gradient on the section, so it stays put
 * while the sign-off scrolls up past it, which is what makes it read as a
 * light in the room rather than a shape painted on the wall.
 */
export default function Closing({ withAbout = false }) {
  return (
    <div className="closing on-dark">
      <PaperTear height={104} seed={23} className="tear--card closing__tear" />

      <div className="closing__field" aria-hidden="true">
        <span className="closing__lamp" />
        <span className="closing__grain" />
      </div>

      <div className="closing__inner">
        {/* the paper has run out — the bar goes back to light type on
            nothing rather than carrying a cream strip across the dark */}
        <PaperMark surface="dark" />

        {withAbout ? <AboutBand /> : null}
        <Newsletter />
        <Footer />
      </div>
    </div>
  );
}
