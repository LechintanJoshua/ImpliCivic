import { Link } from 'react-router-dom';
import {
  formatIncidentCategory,
  formatTicketId,
} from '../components/incidentLabels';
import { useIncidents } from '../hooks';
import type { IncidentStatus } from '../types';
import {
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  formatDateTime,
  formatIncidentStatus,
} from '../utils';
import './IncidentsPages.css';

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

  const hasActiveFilters = Boolean(status || category);

  function handleResetFilters() {
    setStatus('');
    setCategory('');
  }

  return (
    <div className="incidents-page">
      <section className="page-banner" aria-labelledby="incidents-heading">
        <div className="container page-banner__inner">
          <div>
            <span className="eyebrow">Timișoara / Sesizări publice</span>
            <h1 id="incidents-heading">Sesizări urbane</h1>
            <p className="page-banner__subtitle">
              Consultă problemele semnalate de cetățeni și urmărește stadiul lor
              de soluționare.
            </p>
          </div>
          <Link to="/report" className="btn btn--primary">
            + Raportează un incident
          </Link>
        </div>
      </section>

      <section
        className="container incidents-content"
        aria-label="Lista sesizărilor"
      >
        <div className="incidents-filters">
          <div className="form-field">
            <label htmlFor="incidents-status" className="form-label">
              Filtrează după status
            </label>
            <select
              id="incidents-status"
              className="form-select"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as IncidentStatus | '')
              }
            >
              <option value="">Toate statusurile</option>
              {INCIDENT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {formatIncidentStatus(st)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="incidents-category" className="form-label">
              Filtrează după categorie
            </label>
            <select
              id="incidents-category"
              className="form-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Toate categoriile</option>
              {INCIDENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {formatIncidentCategory(cat)}
                </option>
              ))}
            </select>
          </div>

          <div className="incidents-filters__meta">
            {!isLoading && !error && (
              <span className="incidents-count" aria-live="polite">
                {incidents.length}{' '}
                {incidents.length === 1 ? 'sesizare' : 'sesizări'}
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={handleResetFilters}
              >
                Resetează
              </button>
            )}
          </div>
        </div>

        {isLoading && (
          <div className="incident-empty" aria-live="polite">
            <p className="incident-empty__desc">Se încarcă sesizările...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="alert alert--error" role="alert">
            <p>{error}</p>
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={refetch}
            >
              Reîncearcă
            </button>
          </div>
        )}

        {!isLoading && !error && incidents.length === 0 && (
          <div className="incident-empty" aria-live="polite">
            <h2 className="incident-empty__title">
              Nu există sesizări pentru filtrele selectate.
            </h2>
            <p className="incident-empty__desc">
              Modifică filtrele sau trimite o sesizare nouă dacă ai observat o
              problemă în oraș.
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleResetFilters}
              >
                Afișează toate sesizările
              </button>
            ) : (
              <Link to="/report" className="btn btn--primary">
                Raportează prima sesizare
              </Link>
            )}
          </div>
        )}

        {!isLoading && !error && incidents.length > 0 && (
          <>
            <div className="data-table-wrapper incidents-table-container">
              <table>
                <thead>
                  <tr>
                    <th scope="col">ID tichet</th>
                    <th scope="col">Titlu problemă</th>
                    <th scope="col">Adresă</th>
                    <th scope="col">Stadiu</th>
                    <th scope="col">Data raportării</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((incident) => (
                    <tr key={incident.id}>
                      <td>
                        <span className="ticket-id">
                          {formatTicketId(incident.id)}
                        </span>
                      </td>
                      <td>
                        <Link
                          to={`/incidents/${incident.id}`}
                          className="incidents-table__title"
                        >
                          {incident.title}
                        </Link>
                        <span className="incidents-table__category">
                          {formatIncidentCategory(incident.category)}
                        </span>
                      </td>
                      <td>{incident.address}</td>
                      <td>
                        <span
                          className={`status-badge status-badge--${incident.status}`}
                        >
                          {formatIncidentStatus(incident.status)}
                        </span>
                      </td>
                      <td>{formatDateTime(incident.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="incidents-cards">
              {incidents.map((incident) => (
                <article
                  key={incident.id}
                  className={`ticket-card status-accent--${incident.status}`}
                >
                  <div className="ticket-card__top">
                    <div className="ticket-card__meta">
                      <span className="ticket-id">
                        {formatTicketId(incident.id)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateTime(incident.created_at)}</span>
                    </div>
                    <span
                      className={`status-badge status-badge--${incident.status}`}
                    >
                      {formatIncidentStatus(incident.status)}
                    </span>
                  </div>

                  <h2 className="ticket-card__title">
                    <Link to={`/incidents/${incident.id}`}>
                      {incident.title}
                    </Link>
                  </h2>

                  <p className="ticket-card__address">
                    {incident.address} ·{' '}
                    {formatIncidentCategory(incident.category)}
                  </p>

                  <div className="ticket-card__footer">
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="ticket-card__link"
                    >
                      Vezi detalii <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
