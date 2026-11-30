import { apiDownloadBlob, apiRequest, buildQueryString } from './client';
import type {
  Incident,
  IncidentFilters,
  UpdateIncidentStatusRequest,
} from '../types';

export function updateIncidentStatus(
  id: number,
  payload: UpdateIncidentStatusRequest,
): Promise<Incident> {
  return apiRequest<Incident>(`/api/admin/incidents/${id}`, {
    method: 'PATCH',
    body: payload,
    auth: true,
  });
}

export async function exportIncidentsCsv(
  filters: IncidentFilters = {},
  signal?: AbortSignal,
): Promise<void> {
  const query = buildQueryString({
    status: filters.status,
    category: filters.category,
  });

  const { blob, filename } = await apiDownloadBlob(
    `/api/admin/incidents/export${query}`,
    signal,
  );

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
