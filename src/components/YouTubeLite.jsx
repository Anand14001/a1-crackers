import { useState } from 'react';

/** Click-to-load YouTube embed: thumbnail first, iframe only after click. */
export default function YouTubeLite({ id, title, vertical = false }) {
  const [play, setPlay] = useState(false);
  const watchUrl = vertical ? `https://youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;
  return (
    <div className={`yt ${vertical ? 'yt-vertical' : 'yt-wide'}`}>
      {play ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <>
          <button type="button" className="yt-btn" onClick={() => setPlay(true)} aria-label={`Play video: ${title}`}>
            <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" width="480" height="360" />
            <span className="yt-play" aria-hidden="true">
              <svg viewBox="0 0 68 48" width="68" height="48"><path d="M66.5 7.7a8.5 8.5 0 0 0-6-6C55.2.2 34 .2 34 .2S12.8.2 7.5 1.7a8.5 8.5 0 0 0-6 6C0 13 0 24 0 24s0 11 1.5 16.3a8.5 8.5 0 0 0 6 6C12.8 47.8 34 47.8 34 47.8s21.2 0 26.5-1.5a8.5 8.5 0 0 0 6-6C68 35 68 24 68 24s0-11-1.5-16.3z" fill="#f39c12" /><path d="M45 24 27 14v20" fill="#1a0505" /></svg>
            </span>
          </button>
          {vertical && <a className="yt-link" href={watchUrl} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>}
        </>
      )}
    </div>
  );
}
