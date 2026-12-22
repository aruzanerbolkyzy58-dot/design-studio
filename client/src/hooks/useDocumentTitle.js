import { useEffect } from 'react';

/**
 * Устанавливает title, meta description и OpenGraph-теги для текущей страницы.
 */
export function useDocumentTitle(title, description) {
  useEffect(() => {
    const fullTitle = title ? `${title} — Модуль` : 'Модуль — Дизайн-студия';
    document.title = fullTitle;

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);
    }
  }, [title, description]);
}
