import { useCallback, useEffect, useState } from 'react';
import { ApiError, getDatasets } from '../api';
import type { PublicDataset } from '../types';

const DEFAULT_LIMIT = 20;

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}

export function useDatasets(initialLimit = DEFAULT_LIMIT) {
  const [category, setCategoryState] = useState('');
  const [search, setSearchState] = useState('');
  const [limit] = useState(initialLimit);
  const [offset, setOffset] = useState(0);

  const [datasets, setDatasets] = useState<PublicDataset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const setCategory = useCallback((nextCategory: string) => {
    setCategoryState(nextCategory);
    setOffset(0);
  }, []);

  const setSearch = useCallback((nextSearch: string) => {
    setSearchState(nextSearch);
    setOffset(0);
  }, []);

  const nextPage = useCallback(() => {
    setOffset((prev) => prev + limit);
  }, [limit]);

  const prevPage = useCallback(() => {
    setOffset((prev) => Math.max(0, prev - limit));
  }, [limit]);

  const refetch = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    getDatasets({ category, search, limit, offset }, controller.signal)
      .then((data) => {
        setDatasets(data);
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) {
          return;
        }
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError('Nu s-au putut încărca datele publice.');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [category, search, limit, offset, reloadKey]);

  return {
    datasets,
    isLoading,
    error,
    category,
    search,
    limit,
    offset,
    hasPrevPage: offset > 0,
    hasNextPage: datasets.length === limit,
    setCategory,
    setSearch,
    nextPage,
    prevPage,
    refetch,
  };
}
