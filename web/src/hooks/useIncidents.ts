import { useCallback, useEffect, useState } from 'react';
import { ApiError, getIncidents } from '../api';
import type { Incident, IncidentStatus } from '../types';

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}

export function useIncidents() {
  const [status, setStatus] = useState<IncidentStatus | ''>('');
  const [category, setCategory] = useState('');

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    getIncidents({ status, category }, controller.signal)
      .then((data) => {
        setIncidents(data);
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) {
          return;
        }
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Nu s-au putut încărca sesizările.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [status, category, reloadKey]);

  return {
    incidents,
    isLoading,
    error,
    status,
    category,
    setStatus,
    setCategory,
    refetch,
  };
}
