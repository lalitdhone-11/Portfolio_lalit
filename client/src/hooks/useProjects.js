import { useState, useEffect, useCallback } from 'react';
import { fetchPublishedProjects } from '../services/publicApi';

export function useProjects({ category = 'All', featured, page = 1, limit = 12 } = {}) {
  const [projects, setProjects] = useState([]);
  const [pagination, setPagination] = useState({ page, limit, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetchPublishedProjects({ category, featured, page, limit }, { signal: controller.signal })
      .then((data) => {
        if (!active) return;
        setProjects(data.projects);
        setPagination(data.pagination);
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
  }, [category, featured, page, limit, reloadTick]);

  return { projects, pagination, loading, error, refetch };
}
