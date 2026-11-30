import type { IncidentStatus } from '../types';

export const INCIDENT_STATUS_LABELS: Record<IncidentStatus, string> = {
  INREGISTRAT: 'Înregistrat',
  IN_LUCRU: 'În lucru',
  REZOLVAT: 'Rezolvat',
  RESPINS: 'Respins',
};

export const INCIDENT_STATUSES: IncidentStatus[] = [
  'INREGISTRAT',
  'IN_LUCRU',
  'REZOLVAT',
  'RESPINS',
];

export const DATASET_CATEGORIES = ['parcare', 'reciclare', 'transport'] as const;

export const INCIDENT_CATEGORIES = [
  'infrastructura',
  'carosabil',
  'deseuri',
  'iluminat',
  'parcare',
  'transport',
  'spatii_verzi',
] as const;

export function formatIncidentStatus(status: IncidentStatus): string {
  return INCIDENT_STATUS_LABELS[status] ?? status;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }

  return new Intl.DateTimeFormat('ro-RO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatCoordinates(
  lat: number | null,
  lng: number | null,
): string {
  if (lat === null || lng === null) {
    return 'Nespecificate';
  }
  return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
}
