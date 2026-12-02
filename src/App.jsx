import { lazy, Suspense, useCallback, useState } from 'react';
import {
  COMPARE, COPY, GRID, MAPS_URL, PHONES, TESTIMONIALS, VSL_VIDEO_ID, WHATSAPP,
} from './config.js';
import { track } from './tracking.js';
import Logo from './components/Logo.jsx';
import Particles from './components/Particles.jsx';
import YouTubeLite from './components/YouTubeLite.jsx';
import Carousel from './components/Carousel.jsx';

const LeadModal = lazy(() => import('./components/LeadModal.jsx'));
const Lightbox = lazy(() => import('./components/Lightbox.jsx'));

const PHONE_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z" /></svg>
);
const WA_ICON = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.1.5.1.6-.1l.9-1.100c.2-.3.4-.2.6-.1l1.900.9c.3.1.5.2.5.3.1.2.1.8-.1 1.400z" /></svg>
);

function Plaque({ children }) {
  return <div className="plaque"><span>{children}</span></div>;
}

function Cta({ onOpen, source, children }) {
  return (
    <div className="cta-wrap">
      <button type="button" className="btn btn-pulse" onClick={() => onOpen(source)}>{children}</button>
    </div>
  );
}

function Mark({ type }) {
  if (type === 'bad') return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="#ff2b2b" strokeWidth="2.5" /><path d="M10.500 10.500l11 11M21.500 10.500l-11 11" stroke="#ff2b2b" strokeWidth="3" strokeLinecap="round" /></svg>
  );
  return (
    <svg className="mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="#2ee05a" strokeWidth="2.5" /><path d="M9.500 16.500l4.500 4.500 8.500-9.500" fill="none" stroke="#2ee05a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
  );
}

function InfoCard({ card }) {
  return (
    <article className="info-card">
      <h3><span aria-hidden="true">{card.icon}</span> {card.title}</h3>
      <div className={`info-body ${card.type}`}>
        {card.type === 'receive' && (
          <>
            <p className="u">{card.intro}</p>
            <p>✅ {card.items[0]}</p>
            <p className="or">OR</p>
            <p>✅ {card.items[1]}</p>
            <p className="strong">{card.outro}</p>
          </>
        )}
        {card.type === 'stars' && (
          <ul>{card.items.map((t) => <li key={t}><span aria-hidden="true">⭐</span> {t}</li>)}</ul>
        )}
        {card.type === 'delivery' && (
          <>
            <p className="u">{card.intro}</p>
            <p className="centered">{card.body}</p>
            <p className="centered">{card.outro}</p>
          </>
        )}
        {card.type === 'terms' && (
          <ol>{card.items.map((t) => <li key={t}>{t}</li>)}</ol>
        )}
      </div>
    </article>
  );
}

export default function App() {
  const [modal, setModal] = useState(null); // { source }
  const [zoom, setZoom] = useState(false);

  const openLead = useCallback((source) => {
    track('popup_open', { source });
    setModal({ source });
  }, []);

  return (
    <>
      <Particles />
      <div className="page">
        {/* 0. TOP BAR + HEADER */}
        <div className="topbar">
          <p>{COPY.topBar[0]}</p>
          <p>{COPY.topBar[1]}</p>
        </div>
        <header className="header">
          <Logo size={84} priority />
          <button type="button" className="btn btn-sm" onClick={() => openLead('header')}>{COPY.headerCta}</button>
        </header>

        <main>
          {/* 1. HERO + VSL */}
          <section className="hero container">
            <h1>
              {COPY.heroLine1} <span className="gold">{COPY.heroHighlight}</span> {COPY.heroLine1End}
            </h1>
            <p className="hero-box"><span>{COPY.heroBox}</span></p>
            <p className="hero-sub">{COPY.heroSub}</p>
            <div className="vsl-frame">
              <YouTubeLite id={VSL_VIDEO_ID} title="A1 Sivakasi Crackers Diwali Saving Plan video" />
            </div>
            <Cta onOpen={openLead} source="hero">{COPY.heroCta}</Cta>
          </section>

          {/* 2. SCHEME POSTER */}
          <section className="container poster-sec" aria-label="Scheme poster">
            <button type="button" className="poster-frame" onClick={() => setZoom(true)} aria-label="Zoom in on scheme poster">
              <img src="/assets/schemes-poster.webp" alt="A1 Sivakasi Crackers 2027 Diwali Saving Scheme poster with Scheme 300 to 1500 plans" width="1000" height="1777" loading="lazy" decoding="async" />
              <span className="zoom-hint" aria-hidden="true">🔍 Tap to zoom</span>
            </button>
            <Cta onOpen={openLead} source="poster">{COPY.posterCta}</Cta>
          </section>

          {/* 3. FOUR-QUADRANT GRID */}
          <section className="navy-sec">
            <div className="container">
              <div className="info-grid">{GRID.map((c) => <InfoCard key={c.title} card={c} />)}</div>
              <Cta onOpen={openLead} source="info-grid">{COPY.gridCta}</Cta>
            </div>
          </section>

          {/* 4. COMPARISON */}
          <section className="container compare-sec">
            <h2 className="sec-title gold-title">Why Customers Love This Scheme <span aria-hidden="true">🧨🎆</span></h2>
            <div className="compare">
              {['bad', 'good'].map((k) => (
                <div className="frame" key={k}>
                  <div className="navy-box">
                    <h3><span aria-hidden="true">{k === 'bad' ? '❌' : '✅'}</span> {COMPARE[k].title}</h3>
                    <ul>
                      {COMPARE[k].items.map((t) => <li key={t}><Mark type={k} /><span>{t}</span></li>)}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
            <Cta onOpen={openLead} source="compare">{COPY.compareCta}</Cta>
          </section>

          {/* 5. TESTIMONIALS */}
          <section className="container testi-sec">
            <h2 className="sec-title amber-title">What Our Happy Customers Say</h2>
            <Carousel label="Customer testimonial videos">
              {TESTIMONIALS.map((id, i) => (
                <YouTubeLite key={id} id={id} vertical title={`Customer testimonial ${i + 1}`} />
              ))}
            </Carousel>
            <Cta onOpen={openLead} source="testimonials">{COPY.testimonialsCta}</Cta>
          </section>

          {/* 6. LOCATION */}
          <section className="container loc-sec">
            <h2 className="sec-title amber-title">Visit Our Store</h2>
            <div className="loc">
              <a className="loc-img" href={MAPS_URL} target="_blank" rel="noopener noreferrer" aria-label="Open A1 Sivakasi Crackers location in Google Maps">
                <img src="/assets/location.webp" alt="Satellite map showing the route from Sri Sangari Mahal to A1 Sivakasi Crackers on Sivakasi - Sattur Road" width="1000" height="1000" loading="lazy" decoding="async" />
                <span className="zoom-hint" aria-hidden="true">📍 Open in Google Maps</span>
              </a>
              <div className="loc-info">
                <p className="addr">📍 {COPY.address}</p>
                <p className="near">{COPY.nearby}</p>
                <div className="call-list">
                  {PHONES.map((p) => (
                    <a key={p.tel} className="btn btn-call" href={`tel:${p.tel}`}>{PHONE_ICON} Call {p.display}</a>
                  ))}
                  <a className="btn btn-wa" href={WHATSAPP.url} target="_blank" rel="noopener noreferrer">{WA_ICON} WhatsApp {WHATSAPP.display}</a>
                  <a className="btn btn-ghost" href={MAPS_URL} target="_blank" rel="noopener noreferrer">Get Directions ↗</a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* 7. FOOTER */}
        <footer className="footer">
          <Logo size={150} />
          <Plaque>FIREWORKS WHOLESALE &amp; RETAIL</Plaque>
          <p className="foot-line">{COPY.footerLine}</p>
          <p className="foot-phones">
            {PHONES.map((p) => <a key={p.tel} href={`tel:${p.tel}`}>{p.display}</a>)}
          </p>
          <p className="copy">© {new Date().getFullYear()} A1 Sivakasi Crackers. All rights reserved.</p>
          <p className="powered">Powered by <a href="https://digital-dude.com/" target="_blank" rel="noopener noreferrer">Digital Dude</a></p>
        </footer>
      </div>

      {/* STICKY MOBILE CTA */}
      <div className="sticky-cta">
        <button type="button" className="btn btn-pulse" onClick={() => openLead('sticky')}>Join The Saving Plan</button>
        <a className="btn btn-call-icon" href={`tel:${PHONES[0].tel}`} aria-label={`Call ${PHONES[0].display}`}>{PHONE_ICON}</a>
      </div>

      <Suspense fallback={null}>
        {modal && <LeadModal source={modal.source} onClose={() => setModal(null)} />}
        {zoom && <Lightbox src="/assets/schemes-poster.jpeg" alt="A1 Sivakasi Crackers 2027 Diwali Saving Scheme poster" onClose={() => setZoom(false)} />}
      </Suspense>
    </>
  );
}
