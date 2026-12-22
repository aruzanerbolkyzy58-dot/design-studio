import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';

let cachedStudio = null;

/**
 * Загружает данные студии (услуги, команду, контакты, бюджеты) и кеширует их в памяти.
 */
export function useStudioData() {
  const [data, setData] = useState(cachedStudio);
  const [loading, setLoading] = useState(!cachedStudio);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cachedStudio) return;
    let active = true;

    apiFetch('/api/studio')
      .then((res) => {
        if (!active) return;
        cachedStudio = res;
        setData(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { data, loading, error };
}
