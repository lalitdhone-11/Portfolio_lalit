import { useState, useEffect, useCallback } from 'react';
import { fetchVisibleSkills } from '../services/publicApi';

export function useSkills() {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => setReloadTick((n) => n + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    fetchVisibleSkills({ signal: controller.signal })
      .then((data) => {
        if (active) setSkills(data);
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
  }, [reloadTick]);

  return { skills, loading, error, refetch };
}
