import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  formatIncidentCategory,
  formatTicketId,
} from '../components/incidentLabels';
import { useAdminIncidents } from '../hooks';
import type {
  Incident,
  IncidentStatus,
  UpdateIncidentStatusRequest,
} from '../types';
import {
  INCIDENT_CATEGORIES,
  INCIDENT_STATUSES,
  formatIncidentStatus,
} from '../utils';
import './AdminPage.css';

interface AdminIncidentItemProps {
  incident: Incident;
  isUpdating: boolean;
  onSave: (
    id: number,
    payload: UpdateIncidentStatusRequest,
  ) => Promise<Incident | null>;
}

function AdminDesktopRow({
  incident,
  isUpdating,
  onSave,
}: AdminIncidentItemProps) {
  const [nextStatus, setNextStatus] = useState<IncidentStatus>(incident.status);
  const [adminNotes, setAdminNotes] = useState(incident.admin_notes ?? '');
  const formId = `admin-row-form-${incident.id}`;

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
        <span className="ticket-id">{formatTicketId(incident.id)}</span>
      </td>
      <td>
        <Link to={`/incidents/${incident.id}`} className="admin-table__title">
          {incident.title}
        </Link>
        <span className="admin-table__category">
          {formatIncidentCategory(incident.category)}
        </span>
      </td>
      <td className="admin-table__address">{incident.address}</td>
      <td>
        <select
          form={formId}
          aria-label={`Stadiu pentru ${incident.title}`}
          className={`form-select admin-status-select admin-status-select--${nextStatus}`}
          value={nextStatus}
          onChange={(event) =>
            setNextStatus(event.target.value as IncidentStatus)
          }
        >
          {INCIDENT_STATUSES.map((st) => (
            <option key={st} value={st}>
              {formatIncidentStatus(st)}
            </option>
          ))}
        </select>
      </td>
      <td>
        <input
          form={formId}
          aria-label={`Observații administrator pentru ${incident.title}`}
          type="text"
          className="form-input admin-notes-input"
          placeholder="Observații (opțional)..."
          value={adminNotes}
          onChange={(event) => setAdminNotes(event.target.value)}
        />
      </td>
      <td>
        <form id={formId} onSubmit={handleSubmit}>
          <button
            type="submit"
            className="btn btn--secondary admin-save-btn"
            disabled={isUpdating}
          >
            {isUpdating ? 'Se salvează...' : 'Salvează'}
          </button>
        </form>
      </td>
    </tr>
  );
}

function AdminMobileCard({
  incident,
  isUpdating,
  onSave,
}: AdminIncidentItemProps) {
  const [nextStatus, setNextStatus] = useState<IncidentStatus>(incident.status);
  const [adminNotes, setAdminNotes] = useState(incident.admin_notes ?? '');
  const statusId = `admin-card-status-${incident.id}`;
  const notesId = `admin-card-notes-${incident.id}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedNotes = adminNotes.trim();
    await onSave(incident.id, {
      status: nextStatus,
      admin_notes: trimmedNotes === '' ? null : trimmedNotes,
    });
  }

  return (
    <article className={`admin-card status-accent--${nextStatus}`}>
      <span className="ticket-id admin-card__id">
        {formatTicketId(incident.id)}
      </span>
      <h3 className="admin-card__title">
        <Link to={`/incidents/${incident.id}`}>{incident.title}</Link>
      </h3>
      <p className="admin-card__address">{incident.address}</p>
      <p className="admin-card__category">
        {formatIncidentCategory(incident.category)}
      </p>

      <form className="admin-card__form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor={notesId} className="sr-only">
            Observații administrator pentru {incident.title}
          </label>
          <input
            id={notesId}
            type="text"
            className="form-input admin-notes-input"
            placeholder="Observații administrator (opțional)..."
            value={adminNotes}
            onChange={(event) => setAdminNotes(event.target.value)}
          />
        </div>

        <div className="admin-card__controls">
          <label htmlFor={statusId} className="sr-only">
            Stadiu pentru {incident.title}
          </label>
          <select
            id={statusId}
            className={`form-select admin-status-select admin-status-select--${nextStatus}`}
            value={nextStatus}
            onChange={(event) =>
              setNextStatus(event.target.value as IncidentStatus)
            }
          >
            {INCIDENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {formatIncidentStatus(st)}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="btn btn--secondary admin-save-btn"
            disabled={isUpdating}
          >
            {isUpdating ? 'Se salvează...' : 'Salvează'}
          </button>
        </div>
      </form>
    </article>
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
  const hasActiveFilters = Boolean(status || category);

  async function handleModerate(
    id: number,
    payload: UpdateIncidentStatusRequest,
  ): Promise<Incident | null> {
    setSuccessMessage(null);
    const updated = await moderateIncident(id, payload);
    if (updated) {
      setSuccessMessage(
        `Sesizarea ${formatTicketId(updated.id)} a fost actualizată la „${formatIncidentStatus(updated.status)}”.`,
      );
    }
    return updated;
  }

  function handleResetFilters() {
    setStatus('');
    setCategory('');
  }

  return (
    <div className="admin-page">
      <section className="page-banner" aria-labelledby="admin-heading">
        <div className="container page-banner__inner">
          <div>
            <span className="eyebrow">Spațiu administrator</span>
            <h1 id="admin-heading">Gestionarea sesizărilor</h1>
            <p className="page-banner__subtitle">
              Moderează incidentele și exportă rapoarte locale.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--primary"
            onClick={exportCsv}
            disabled={isExporting}
          >
            {isExporting ? 'Se exportă...' : 'Exportă Raport CSV'}
          </button>
        </div>
      </section>

      <section
        className="container admin-content"
        aria-labelledby="admin-list-heading"
      >
        <div className="admin-filters">
          <div className="form-field">
            <label htmlFor="admin-status" className="form-label">
              Filtrează după status
            </label>
            <select
              id="admin-status"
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
            <label htmlFor="admin-category" className="form-label">
              Filtrează după categorie
            </label>
            <select
              id="admin-category"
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

          <div className="admin-filters__summary">
            {!isLoading && !error && (
              <span aria-live="polite">
                {incidents.length}{' '}
                {incidents.length === 1 ? 'sesizare' : 'sesizări'} · exportul
                respectă filtrele active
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

        <div aria-live="polite">
          {actionError && (
            <div className="alert alert--error" role="alert">
              {actionError}
            </div>
          )}
          {successMessage && (
            <div className="alert alert--success" role="status">
              {successMessage}
            </div>
          )}
        </div>

        <div className="admin-section-header">
          <h2 id="admin-list-heading">Sesizări primite</h2>
          {!isLoading && !error && (
            <span className="admin-section-header__count">
              {incidents.length}{' '}
              {incidents.length === 1 ? 'rezultat' : 'rezultate'}
            </span>
          )}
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
            <h3 className="incident-empty__title">
              Nu există sesizări pentru filtrele selectate.
            </h3>
            <p className="incident-empty__desc">
              Modifică filtrele sau exportă lista curentă pentru a genera
              antetul CSV.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleResetFilters}
              >
                Afișează toate sesizările
              </button>
            )}
          </div>
        )}

        {!isLoading && !error && incidents.length > 0 && (
          <>
            <div className="data-table-wrapper admin-table-container">
              <table>
                <thead>
                  <tr>
                    <th scope="col">ID tichet</th>
                    <th scope="col">Titlu problemă</th>
                    <th scope="col">Adresă</th>
                    <th scope="col">Stadiu</th>
                    <th scope="col">Observații</th>
                    <th scope="col">Acțiune</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((incident) => (
                    <AdminDesktopRow
                      key={`${incident.id}-${incident.updated_at}`}
                      incident={incident}
                      isUpdating={updatingId === incident.id}
                      onSave={handleModerate}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-cards">
              {incidents.map((incident) => (
                <AdminMobileCard
                  key={`${incident.id}-${incident.updated_at}`}
                  incident={incident}
                  isUpdating={updatingId === incident.id}
                  onSave={handleModerate}
                />
              ))}
            </div>
          </>
        )}

        <div className="admin-footnote">
          <span>Stadii: Înregistrat / În lucru / Rezolvat / Respins</span>
          <span className="admin-footnote__hint">
            Schimbă stadiul, apoi apasă „Salvează”.
          </span>
        </div>
      </section>
    </div>
  );
}
