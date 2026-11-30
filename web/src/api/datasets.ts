import { apiRequest, buildQueryString } from './client';
import type { DatasetFilters, PublicDataset } from '../types';

export function getDatasets(
  filters: DatasetFilters = {},
  signal?: AbortSignal,
): Promise<PublicDataset[]> {
  const query = buildQueryString({
    category: filters.category,
    search: filters.search,
    limit: filters.limit,
    offset: filters.offset,
  });

  return apiRequest<PublicDataset[]>(`/api/datasets${query}`, { signal });
}
