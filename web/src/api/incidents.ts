import { apiRequest, buildQueryString } from './client';
import type {
  CreateIncidentRequest,
  Incident,
  IncidentFilters,
} from '../types';

export function getIncidents(
  filters: IncidentFilters = {},
  signal?: AbortSignal,
): Promise<Incident[]> {
  const query = buildQueryString({
    status: filters.status,
    category: filters.category,
  });

  return apiRequest<Incident[]>(`/api/incidents${query}`, { signal });
}

export function getIncidentById(
  id: number,
  signal?: AbortSignal,
): Promise<Incident> {
  return apiRequest<Incident>(`/api/incidents/${id}`, { signal });
}

export function getMyIncidents(signal?: AbortSignal): Promise<Incident[]> {
  return apiRequest<Incident[]>('/api/users/me/incidents', {
    auth: true,
    signal,
  });
}

export function createIncident(
  payload: CreateIncidentRequest,
): Promise<Incident> {
  return apiRequest<Incident>('/api/incidents', {
    method: 'POST',
    body: payload,
    auth: true,
  });
}

export function deleteIncident(id: number): Promise<void> {
  return apiRequest<void>(`/api/incidents/${id}`, {
    method: 'DELETE',
    auth: true,
  });
}
