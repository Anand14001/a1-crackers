import { useModalA11y } from '../hooks.js';

export default function Lightbox({ src, alt, onClose }) {
  const ref = useModalA11y(true, onClose);
  return (
    <div className="overlay lightbox" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={alt} className="lb-inner">
        <button type="button" className="modal-x" data-autofocus onClick={onClose} aria-label="Close image">×</button>
        <img src={src} alt={alt} />
      </div>
    </div>
  );
}
