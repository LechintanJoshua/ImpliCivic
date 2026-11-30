import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAdminIncidents } from '../hooks';
import type {
  Incident,
  IncidentStatus,
  UpdateIncidentStatusRequest,
} from '../types';
import {
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  formatDateTime,
  formatIncidentStatus,
} from '../utils';

interface AdminIncidentRowProps {
  incident: Incident;
  isUpdating: boolean;
  onSave: (id: number, payload: UpdateIncidentStatusRequest) => Promise<Incident | null>;
}

function AdminIncidentRow({
  incident,
  isUpdating,
  onSave,
}: AdminIncidentRowProps) {
  const [nextStatus, setNextStatus] = useState<IncidentStatus>(incident.status);
  const [adminNotes, setAdminNotes] = useState(incident.admin_notes ?? '');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedNotes = adminNotes.trim();
    await onSave(incident.id, {
      status: nextStatus,
      admin_notes: trimmedNotes === '' ? null : trimmedNotes,
    });
  }

  return (
    <tr>
      <td>
        <Link to={`/incidents/${incident.id}`}>{incident.title}</Link>
      </td>
      <td>{incident.category}</td>
      <td>{incident.address}</td>
      <td>{formatDateTime(incident.created_at)}</td>
      <td>
        <form onSubmit={handleSubmit} className="inline-form">
          <select
            aria-label={`Status pentru ${incident.title}`}
            value={nextStatus}
            onChange={(e) => setNextStatus(e.target.value as IncidentStatus)}
          >
            {INCIDENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {formatIncidentStatus(st)}
              </option>
            ))}
          </select>
          <input
            aria-label={`Observații pentru ${incident.title}`}
            type="text"
            placeholder="Observații administrator..."
            value={adminNotes}
            onChange={(e) => setAdminNotes(e.target.value)}
          />
          <button type="submit" disabled={isUpdating}>
            {isUpdating ? 'Se salvează...' : 'Salvează'}
          </button>
        </form>
      </td>
    </tr>
  );
}

export function AdminPage() {
  const {
    incidents,
    isLoading,
    error,
    status,
    category,
    updatingId,
    actionError,
    isExporting,
    setStatus,
    setCategory,
    moderateIncident,
    exportCsv,
    refetch,
  } = useAdminIncidents();

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleModerate(
    id: number,
    payload: UpdateIncidentStatusRequest,
  ): Promise<Incident | null> {
    setSuccessMessage(null);
    const updated = await moderateIncident(id, payload);
    if (updated) {
      setSuccessMessage(
        `Sesizarea #${updated.id} a fost actualizată la "${formatIncidentStatus(updated.status)}".`,
      );
    }
    return updated;
  }

  return (
    <section>
      <h1>Panou Administrare</h1>

      <div className="filters-bar">
        <div>
          <label htmlFor="admin-status">Filtrează după status</label>
          <select
            id="admin-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as IncidentStatus | '')}
          >
            <option value="">Toate statusurile</option>
            {INCIDENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {formatIncidentStatus(st)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="admin-category">Filtrează după categorie</label>
          <select
            id="admin-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Toate categoriile</option>
            {INCIDENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <button type="button" onClick={exportCsv} disabled={isExporting}>
            {isExporting ? 'Se exportă...' : 'Exportă CSV'}
          </button>
        </div>
      </div>

      {actionError && <p role="alert">{actionError}</p>}
      {successMessage && <p role="status">{successMessage}</p>}

      {isLoading && <p aria-live="polite">Se încarcă sesizările...</p>}

      {!isLoading && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={refetch}>
            Reîncearcă
          </button>
        </div>
      )}

      {!isLoading && !error && incidents.length === 0 && (
        <p>Nu există sesizări pentru filtrele selectate.</p>
      )}

      {!isLoading && !error && incidents.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Titlu</th>
              <th>Categorie</th>
              <th>Adresă</th>
              <th>Creat la</th>
              <th>Moderare (Status & Observații)</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => (
              <AdminIncidentRow
                key={`${incident.id}-${incident.updated_at}`}
                incident={incident}
                isUpdating={updatingId === incident.id}
                onSave={handleModerate}
              />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
