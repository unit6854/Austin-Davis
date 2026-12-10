import { useEffect } from 'react';
import Reveal from '../components/Reveal.jsx';
import PageHead from '../components/PageHead.jsx';
import { PAGES, CONTACT, SOCIAL_LINKS, FOOTER } from '../content/site.js';
import './Page.css';

/**
 * Contact — one address, and the two places Austin actually posts.
 *
 * No form. A form on a page this small only stands between someone and the
 * thing they wanted to say, and there is nothing here that needs collecting.
 * The address is the one Austin confirmed; never substitute another.
 */
export default function Contact() {
  const page = PAGES.contact;

  useEffect(() => {
    document.title = `${page.eyebrow} — Austin Davis`;
  }, [page.eyebrow]);

  return (
    <article className="page on-paper grain">
      <PageHead
        scene={page.scene}
        eyebrow={page.eyebrow}
        title={page.title}
        intro={page.intro}
        full
      />

      <div className="shell page__inner">
        <Reveal className="contact__address">
          <a className="contact__email" href={`mailto:${CONTACT.email}`}>
            {CONTACT.email}
          </a>
        </Reveal>

        <Reveal as="p" className="contact__note" delay={80}>
          {CONTACT.note}
        </Reveal>

        <Reveal as="p" className="page__empty" delay={150}>
          {CONTACT.elsewhere}
        </Reveal>

        <Reveal className="ways" delay={210}>
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.platform}
              className="ways__link"
              href={social.href}
              target="_blank"
              rel="noreferrer noopener"
            >
              {social.label}
            </a>
          ))}

          <a
            className="ways__link"
            href={FOOTER.substack.href}
            target="_blank"
            rel="noreferrer noopener"
          >
            {FOOTER.substack.label}
          </a>
        </Reveal>
      </div>
    </article>
  );
}
