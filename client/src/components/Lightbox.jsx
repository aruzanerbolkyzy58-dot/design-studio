import { useEffect } from 'react';

export default function Lightbox({ images, activeIndex, title, onClose, onChange }) {
  useEffect(() => {
    if (activeIndex === null) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChange((activeIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight') {
        onChange((activeIndex + 1) % images.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, images.length, onClose, onChange]);

  if (activeIndex === null || !images[activeIndex]) return null;

  return (
    <div
      className="lightbox-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`Просмотр изображения ${activeIndex + 1} из ${images.length}`}
      onClick={onClose}
    >
      <button
        type="button"
        className="lightbox-btn lightbox-close"
        aria-label="Закрыть просмотр"
        onClick={onClose}
      >
        ✕
      </button>

      {images.length > 1 && (
        <button
          type="button"
          className="lightbox-btn lightbox-prev"
          aria-label="Предыдущее изображение"
          onClick={(e) => {
            e.stopPropagation();
            onChange((activeIndex - 1 + images.length) % images.length);
          }}
        >
          ←
        </button>
      )}

      <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
        <img
          src={images[activeIndex]}
          alt={`${title} — кадр ${activeIndex + 1}`}
          className="lightbox-image"
        />
      </div>

      {images.length > 1 && (
        <button
          type="button"
          className="lightbox-btn lightbox-next"
          aria-label="Следующее изображение"
          onClick={(e) => {
            e.stopPropagation();
            onChange((activeIndex + 1) % images.length);
          }}
        >
          →
        </button>
      )}

      <div className="lightbox-counter">
        {activeIndex + 1} / {images.length}
      </div>
    </div>
  );
}
