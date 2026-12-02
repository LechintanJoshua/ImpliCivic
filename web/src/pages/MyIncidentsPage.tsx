import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  formatIncidentCategory,
  formatTicketId,
} from '../components/incidentLabels';
import { useMyIncidents } from '../hooks';
import type { IncidentStatus } from '../types';
import {
  INCIDENT_STATUSES,
  formatDateTime,
  formatIncidentStatus,
} from '../utils';
import './IncidentsPages.css';

type StatusFilter = IncidentStatus | 'ALL';

export function MyIncidentsPage() {
  const {
    incidents,
    isLoading,
    error,
    deletingId,
    deleteError,
    removeIncident,
    refetch,
  } = useMyIncidents();

  const [activeStatus, setActiveStatus] = useState<StatusFilter>('ALL');

  const statusCounts = useMemo(() => {
    const counts: Record<IncidentStatus, number> = {
      INREGISTRAT: 0,
      IN_LUCRU: 0,
      REZOLVAT: 0,
      RESPINS: 0,
    };
    for (const item of incidents) {
      counts[item.status] += 1;
    }
    return counts;
  }, [incidents]);

  const filteredIncidents = useMemo(() => {
    if (activeStatus === 'ALL') {
      return incidents;
    }
    return incidents.filter((item) => item.status === activeStatus);
  }, [incidents, activeStatus]);

  async function handleDelete(id: number, title: string) {
    const confirmed = window.confirm(
      `Sigur vrei să ștergi sesizarea „${title}”?`,
    );
    if (!confirmed) {
      return;
    }
    await removeIncident(id);
  }

  return (
    <div className="my-incidents-page">
      <section className="page-banner" aria-labelledby="my-incidents-heading">
        <div className="container page-banner__inner">
          <div>
            <span className="eyebrow">Contul meu / Sesizări</span>
            <h1 id="my-incidents-heading">Tichetele mele</h1>
            <p className="page-banner__subtitle">
              Urmărește ce se întâmplă cu problemele semnalate.
            </p>
          </div>
          <Link to="/report" className="btn btn--primary">
            + Sesizare nouă
          </Link>
        </div>
      </section>

      <section
        className="container my-incidents-content"
        aria-label="Istoricul sesizărilor mele"
      >
        <div
          className="status-filters"
          role="group"
          aria-label="Filtrează tichetele după status"
        >
          <button
            type="button"
            className={`status-filter-btn${activeStatus === 'ALL' ? ' status-filter-btn--active' : ''}`}
            aria-pressed={activeStatus === 'ALL'}
            onClick={() => setActiveStatus('ALL')}
          >
            Toate · {incidents.length}
          </button>

          {INCIDENT_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              className={`status-filter-btn${activeStatus === st ? ' status-filter-btn--active' : ''}`}
              aria-pressed={activeStatus === st}
              onClick={() => setActiveStatus(st)}
            >
              {formatIncidentStatus(st)} · {statusCounts[st]}
            </button>
          ))}
        </div>

        <div aria-live="polite">
          {deleteError && (
            <div className="alert alert--error" role="alert">
              {deleteError}
            </div>
          )}
        </div>

        {isLoading && (
          <div className="incident-empty" aria-live="polite">
            <p className="incident-empty__desc">Se încarcă sesizările tale...</p>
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
              Nu ai trimis încă nicio sesizare.
            </h2>
            <p className="incident-empty__desc">
              Semnalează o problemă din oraș pentru a primi un număr de tichet
              și a urmări rezolvarea ei.
            </p>
            <Link to="/report" className="btn btn--primary">
              + Trimite prima sesizare
            </Link>
          </div>
        )}

        {!isLoading &&
          !error &&
          incidents.length > 0 &&
          filteredIncidents.length === 0 && (
            <div className="incident-empty" aria-live="polite">
              <h2 className="incident-empty__title">
                Niciun tichet cu statusul „{activeStatus !== 'ALL' ? formatIncidentStatus(activeStatus) : ''}”.
              </h2>
              <p className="incident-empty__desc">
                Selectează un alt status sau afișează toate tichetele tale.
              </p>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setActiveStatus('ALL')}
              >
                Afișează toate tichetele
              </button>
            </div>
          )}

        {!isLoading && !error && filteredIncidents.length > 0 && (
          <div className="ticket-list">
            {filteredIncidents.map((incident) => {
              const canDelete = incident.status === 'INREGISTRAT';
              const isDeleting = deletingId === incident.id;

              return (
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
                      <span>Trimis la {formatDateTime(incident.created_at)}</span>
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

                  {incident.admin_notes ? (
                    <p className="ticket-card__notes">
                      <strong>Observații administrator:</strong>{' '}
                      {incident.admin_notes}
                    </p>
                  ) : (
                    <p className="ticket-card__placeholder">
                      Actualizările de stadiu vor apărea aici.
                    </p>
                  )}

                  <div className="ticket-card__footer">
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="ticket-card__link"
                    >
                      Vezi detalii <span aria-hidden="true">→</span>
                    </Link>

                    {canDelete && (
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        disabled={isDeleting}
                        onClick={() =>
                          handleDelete(incident.id, incident.title)
                        }
                      >
                        {isDeleting ? 'Se șterge...' : 'Șterge sesizarea'}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="my-incidents-footnote">
          Statusul este actualizat de un administrator.
        </p>
      </section>
    </div>
  );
}
