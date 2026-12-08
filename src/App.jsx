import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Navigation from './components/Navigation.jsx';
import Closing from './components/Closing.jsx';
import CopyNote from './components/CopyNote.jsx';
import PageTransition from './components/PageTransition.jsx';

import Home from './pages/Home.jsx';
import SectionPage from './pages/SectionPage.jsx';
import Story from './pages/Story.jsx';
import Poems from './pages/Poems.jsx';
import Poem from './pages/Poem.jsx';
import About from './pages/About.jsx';
import StartHere from './pages/StartHere.jsx';
import Building from './pages/Building.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';

import { markEntered } from './lib/entrance.js';
import { initMomentumScroll } from './lib/momentum.js';
import { initQuoting } from './lib/quote.js';
import { initLantern } from './lib/lantern.js';
import { PAGES } from './content/site.js';

export default function App() {
  const location = useLocation();
  const lantern = useRef(null);

  /* Interior pages have no hero to wait for — let them in straight away. */
  useEffect(() => {
    if (location.pathname !== '/') markEntered();
  }, [location.pathname]);

  useEffect(() => initMomentumScroll(), []);
  useEffect(() => initQuoting(), []);
  useEffect(() => initLantern(lantern.current), []);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Navigation />

      <main id="main">
        <PageTransition>
          {(shown) => (
            <>
              <Routes location={shown}>
                <Route path="/" element={<Home />} />
                <Route path="/stories" element={<SectionPage {...PAGES.stories} showStories />} />
                <Route path="/poems" element={<Poems />} />
                <Route path="/poems/:slug" element={<Poem />} />
                <Route path="/about" element={<About />} />
                <Route path="/start-here" element={<StartHere />} />
                <Route path="/building" element={<Building />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/stories/:slug" element={<Story />} />
                <Route path="*" element={<NotFound />} />
              </Routes>

              {/* How every page ends: one field of dark, torn off the paper
                  above it, holding the invitation and the sign-off. See
                  components/Closing.

                  It used to be two bands with two treatments and two joins —
                  Join the Journey in four different grounds depending on the
                  route, and a footer carrying its own wall and its own rip cut
                  from a pair of bitmap masks. The homepage adds who is writing
                  this at the top of the field; no other page needs the
                  introduction, because every other page is reached through
                  one. */}
              <Closing withAbout={shown.pathname === '/'} />
            </>
          )}
        </PageTransition>
      </main>

      {/* The two fixed layers over the whole document. The grain is what keeps
          a large area of one colour from reading as a large area of one
          colour; the lantern is a warm pool that follows the cursor at a
          distance, and does nothing at all on a touch screen. Both inert. */}
      <div className="film" aria-hidden="true" />
      <span ref={lantern} className="lantern" aria-hidden="true" />

      <CopyNote />
    </>
  );
}
