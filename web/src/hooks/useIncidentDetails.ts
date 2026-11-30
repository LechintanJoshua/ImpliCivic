import { useCallback, useEffect, useState } from 'react';
import { ApiError, getIncidentById } from '../api';
import type { Incident } from '../types';

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}

export function useIncidentDetails(rawId: string | undefined) {
  const [incident, setIncident] = useState<Incident | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const parsedId = Number(rawId);
    if (!rawId || !Number.isInteger(parsedId) || parsedId <= 0) {
      setIncident(null);
      setError('Identificatorul sesizării este invalid.');
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    getIncidentById(parsedId, controller.signal)
      .then((data) => {
        setIncident(data);
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) {
          return;
        }
        setIncident(null);
        if (err instanceof ApiError) {
          setError(
            err.status === 404
              ? 'Sesizarea nu a fost găsită.'
              : err.message,
          );
        } else {
          setError('Nu s-au putut încărca detaliile sesizării.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [rawId, reloadKey]);

  return {
    incident,
    isLoading,
    error,
    refetch,
  };
}
