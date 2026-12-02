import { useEffect, useRef, useState } from 'react';

/** Scroll-snap carousel: native swipe on touch, arrows + dots, keyboard operable. */
export default function Carousel({ children, label }) {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const [dots, setDots] = useState(1);
  const items = Array.isArray(children) ? children : [children];

  const slideW = () => track.current?.firstElementChild?.getBoundingClientRect().width || 1;
  const perView = () => Math.max(1, Math.round(track.current.clientWidth / slideW()));
  const maxIndex = () => Math.max(0, items.length - perView());
  const goTo = (i) => track.current.scrollTo({ left: Math.max(0, Math.min(i, maxIndex())) * slideW(), behavior: 'smooth' });

  useEffect(() => {
    const el = track.current;
    const onScroll = () => setIndex(Math.min(maxIndex(), Math.round(el.scrollLeft / slideW())));
    const onResize = () => setDots(maxIndex() + 1);
    onResize();
    el.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => { el.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); };
  }, [items.length]);

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
  };

  return (
    <div className="carousel" role="region" aria-roledescription="carousel" aria-label={label}>
      <button type="button" className="car-arrow prev" onClick={() => goTo(index - 1)} aria-label="Previous video" disabled={index <= 0}>‹</button>
      <div className="car-track" ref={track} tabIndex={0} onKeyDown={onKey}>
        {items.map((c, i) => (
          <div className="car-slide" key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${items.length}`}>{c}</div>
        ))}
      </div>
      <button type="button" className="car-arrow next" onClick={() => goTo(index + 1)} aria-label="Next video" disabled={index >= dots - 1}>›</button>
      {dots > 1 && (
        <div className="car-dots">
          {Array.from({ length: dots }).map((_, i) => (
            <button key={i} type="button" className={i === index ? 'on' : ''} onClick={() => goTo(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} />
          ))}
        </div>
      )}
    </div>
  );
}
