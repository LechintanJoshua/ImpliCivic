import { Link, useParams } from 'react-router-dom';
import { useIncidentDetails } from '../hooks';
import {
  formatCoordinates,
  formatDateTime,
  formatIncidentStatus,
} from '../utils';

export function IncidentDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { incident, isLoading, error, refetch } = useIncidentDetails(id);

  return (
    <section>
      <p>
        <Link to="/incidents">← Înapoi la sesizări</Link>
      </p>

      {isLoading && <p aria-live="polite">Se încarcă detaliile sesizării...</p>}

      {!isLoading && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={refetch}>
            Reîncearcă
          </button>
        </div>
      )}

      {!isLoading && !error && incident && (
        <article>
          <h1>{incident.title}</h1>

          <dl>
            <dt>Status</dt>
            <dd>{formatIncidentStatus(incident.status)}</dd>

            <dt>Categorie</dt>
            <dd>{incident.category}</dd>

            <dt>Adresă</dt>
            <dd>{incident.address}</dd>

            <dt>Coordonate GPS</dt>
            <dd>{formatCoordinates(incident.latitude, incident.longitude)}</dd>

            <dt>Descriere</dt>
            <dd>{incident.description}</dd>

            {incident.admin_notes && (
              <>
                <dt>Observații administrator</dt>
                <dd>{incident.admin_notes}</dd>
              </>
            )}

            <dt>Creat la</dt>
            <dd>{formatDateTime(incident.created_at)}</dd>

            <dt>Actualizat la</dt>
            <dd>{formatDateTime(incident.updated_at)}</dd>
          </dl>
        </article>
      )}
    </section>
  );
}
