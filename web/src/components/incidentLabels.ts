export const INCIDENT_CATEGORY_LABELS: Record<string, string> = {
  infrastructura: 'Infrastructură drumuri',
  carosabil: 'Carosabil / Gropi',
  deseuri: 'Deșeuri / Salubritate',
  iluminat: 'Iluminat public defect',
  parcare: 'Parcări neregulamentare',
  transport: 'Transport public',
  spatii_verzi: 'Spații verzi',
};

export function formatIncidentCategory(category: string): string {
  return INCIDENT_CATEGORY_LABELS[category] ?? category;
}

export function formatTicketId(id: number): string {
  return `#IC-${id}`;
}
