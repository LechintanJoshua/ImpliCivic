import { Link } from 'react-router-dom';
import { useIncidents } from '../hooks';
import type { IncidentStatus } from '../types';
import {
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  formatDateTime,
  formatIncidentStatus,
} from '../utils';

export function IncidentsPage() {
  const {
    incidents,
    isLoading,
    error,
    status,
    category,
    setStatus,
    setCategory,
    refetch,
  } = useIncidents();

  return (
    <section>
      <h1>Sesizări Urbane</h1>

      <div className="filters-bar">
        <div>
          <label htmlFor="incidents-status">Status</label>
          <select
            id="incidents-status"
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
          <label htmlFor="incidents-category">Categorie</label>
          <select
            id="incidents-category"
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
      </div>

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
              <th>Status</th>
              <th>Data raportării</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => (
              <tr key={incident.id}>
                <td>
                  <Link to={`/incidents/${incident.id}`}>
                    {incident.title}
                  </Link>
                </td>
                <td>{incident.category}</td>
                <td>{incident.address}</td>
                <td>{formatIncidentStatus(incident.status)}</td>
                <td>{formatDateTime(incident.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
