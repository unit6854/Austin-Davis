import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import { glideTo } from '../lib/momentum.js';
import { NAV_LINKS, FOOTER_LINKS, SOCIAL_LINKS, FOOTER } from '../content/site.js';
import './Footer.css';

const ICONS = {
  instagram: (
    <>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.2" cy="6.8" r="1.05" fill="currentColor" stroke="none" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10.2 9.4 15 12l-4.8 2.6V9.4Z" />
    </>
  ),
  email: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  /* a quaver with the note head open, which is as close to the TikTok mark
     as a one-weight line drawing gets without copying it */
  tiktok: (
    <>
      <path d="M13.4 3.2v12.1a3.9 3.9 0 1 1-3.9-3.9c.36 0 .7.05 1.03.14" />
      <path d="M13.4 3.2c.3 2.6 2.1 4.4 4.7 4.7" />
    </>
  ),
  facebook: (
    <>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4" />
      <path d="M15.1 7.6h-1.5c-1.1 0-1.8.7-1.8 1.9v1.6m-1.9 0h5.2m-3.3 0v9.3" />
    </>
  ),
};

/**
 * The sign-off at the foot of every page — the name in Austin's hand, the
 * ways back in, and the small print.
 *
 * It paints no ground. It stands inside the closing field
 * (components/Closing), which is what tears off the paper above, lights
 * itself, and runs to the bottom of the window. This used to carry all of
 * that itself, in a masked wall and a rip cut from two bitmaps that had to
 * be kept in step with the hero's; there is one tear in the site now and
 * one dark, and neither of them is the footer's business.
 */
export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      {/* One reveal for the whole sign-off, not one per piece: the reveal
          observer ignores the bottom twelfth of the window, and at the foot
          of a page there is nowhere further to scroll, so anything standing
          there on its own would never arrive. */}
      <Reveal className="shell footer__inner">
        <div className="footer__sign">
          <Link to="/" className="footer__name">
            {FOOTER.name}
          </Link>
          <p className="footer__tagline">{FOOTER.tagline}</p>
        </div>

        <nav className="footer__links" aria-label="Footer">
          {/* the footer carries the secondary way in as well — the software
              work, which is kept out of the navigation above */}
          {[...NAV_LINKS, ...FOOTER_LINKS].map((link) => (
            <Link key={link.to} to={link.to} className="footer__link">
              {link.label}
            </Link>
          ))}

          {/* the same writing, for anyone who would rather read it in the
              Substack app than wait for it to arrive by post */}
          <a
            className="footer__link"
            href={FOOTER.substack.href}
            target="_blank"
            rel="noreferrer noopener"
          >
            {FOOTER.substack.label}
          </a>
        </nav>

      </Reveal>

      <div className="shell footer__foot">
        <div className="footer__rule" />
        <div className="footer__line">
          <p className="footer__copyright">
            © {year} <span className="footer__copyright-name">{FOOTER.name}</span>
          </p>

          {/* The two icons used to stand on a line of their own between the
              links and the hairline, which left a band of empty dark above
              them and made the sign-off read as three stacked pieces. They
              belong with the other small print. */}
          {SOCIAL_LINKS.length > 0 ? (
            <ul className="footer__social">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.platform}>
                  <a
                    href={social.href}
                    className="footer__social-link"
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {ICONS[social.platform] ?? ICONS.email}
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <button type="button" className="footer__top" onClick={() => glideTo(0)}>
            <span>Back to the top</span>
            <svg width="8" height="24" viewBox="0 0 8 24" fill="none" aria-hidden="true">
              <path d="M4 24V3M1 6.5 4 3l3 3.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
