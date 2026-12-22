import { useState, useEffect, useCallback } from 'react';
import { fetchPublishedPage } from '../services/publicApi';

export function usePageContent(pageKey) {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetchPublishedPage(pageKey, { signal: controller.signal })
      .then((data) => {
        if (active) setPage(data);
      })
      .catch((err) => {
        if (err.name === 'AbortError' || !active) return;
        setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [pageKey, reloadTick]);

  return { page, loading, error, refetch };
}
