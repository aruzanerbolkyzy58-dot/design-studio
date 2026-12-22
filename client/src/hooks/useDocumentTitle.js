import { useEffect } from 'react';

/**
 * Устанавливает title и meta description для текущей страницы.
 */
export function useDocumentTitle(title, description) {
  useEffect(() => {
    if (title) {
      document.title = `${title} — Модуль`;
    }
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'description';
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}
