import { useState, useEffect, useCallback } from 'react';
import { fetchPublishedProjectBySlug } from '../services/publicApi';

export function useProjectDetail(slug) {
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);
    setNotFound(false);

    fetchPublishedProjectBySlug(slug, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        if (!data) {
          setNotFound(true);
        } else {
          setProject(data);
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError' || !active) return;
        if (err.status === 404) {
          setNotFound(true);
        } else {
          setError(err);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [slug, reloadTick]);

  return { project, loading, notFound, error, refetch };
}
