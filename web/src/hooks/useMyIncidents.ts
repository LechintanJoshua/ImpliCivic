import { useCallback, useEffect, useState } from 'react';
import { ApiError, deleteIncident, getMyIncidents } from '../api';
import type { Incident } from '../types';

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}

export function useMyIncidents() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    getMyIncidents(controller.signal)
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
          setError('Nu s-au putut încărca sesizările tale.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const removeIncident = useCallback(async (id: number): Promise<boolean> => {
    setDeletingId(id);
    setDeleteError(null);

    try {
      await deleteIncident(id);
      setIncidents((prev) => prev.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setDeleteError(err.message);
      } else {
        setDeleteError('Nu s-a putut șterge sesizarea.');
      }
      return false;
    } finally {
      setDeletingId(null);
    }
  }, []);

  return {
    incidents,
    isLoading,
    error,
    deletingId,
    deleteError,
    removeIncident,
    refetch,
  };
}
