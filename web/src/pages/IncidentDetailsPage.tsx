import { Link, useParams } from 'react-router-dom';
import {
  formatIncidentCategory,
  formatTicketId,
} from '../components/incidentLabels';
import { useIncidentDetails } from '../hooks';
import {
  formatCoordinates,
  formatDateTime,
  formatIncidentStatus,
} from '../utils';
import './IncidentsPages.css';

export function IncidentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { incident, isLoading, error, refetch } = useIncidentDetails(id);

  return (
    <div className="incident-details-page">
      <div className="container">
        <Link to="/incidents" className="incident-details__back">
          <span aria-hidden="true">←</span> Înapoi la sesizări
        </Link>

        {isLoading && (
          <div className="incident-empty" aria-live="polite">
            <p className="incident-empty__desc">
              Se încarcă detaliile sesizării...
            </p>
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

        {!isLoading && !error && incident && (
          <article
            className={`card incident-details-card status-accent--${incident.status}`}
          >
            <div className="incident-details-card__top">
              <div className="ticket-card__meta">
                <span className="ticket-id">{formatTicketId(incident.id)}</span>
                <span aria-hidden="true">·</span>
                <span>{formatIncidentCategory(incident.category)}</span>
              </div>
              <span className={`status-badge status-badge--${incident.status}`}>
                {formatIncidentStatus(incident.status)}
              </span>
            </div>

            <h1 className="incident-details-card__title">{incident.title}</h1>

            <p className="incident-details-card__desc">{incident.description}</p>

            <dl className="incident-details-meta">
              <div className="incident-details-meta__item">
                <dt>Adresă / Reper stradal</dt>
                <dd>{incident.address}</dd>
              </div>

              <div className="incident-details-meta__item">
                <dt>Coordonate GPS</dt>
                <dd>
                  {formatCoordinates(incident.latitude, incident.longitude)}
                </dd>
              </div>

              <div className="incident-details-meta__item">
                <dt>Trimis la</dt>
                <dd>{formatDateTime(incident.created_at)}</dd>
              </div>

              <div className="incident-details-meta__item">
                <dt>Ultima actualizare</dt>
                <dd>{formatDateTime(incident.updated_at)}</dd>
              </div>
            </dl>

            {incident.admin_notes && (
              <aside className="callout incident-admin-notes">
                <span className="incident-admin-notes__label">
                  Observații administrator
                </span>
                <p>{incident.admin_notes}</p>
              </aside>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
