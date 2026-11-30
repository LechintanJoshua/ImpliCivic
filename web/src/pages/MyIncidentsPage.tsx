import { Link } from 'react-router-dom';
import { useMyIncidents } from '../hooks';
import { formatDateTime, formatIncidentStatus } from '../utils';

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

  async function handleDelete(id: number, title: string) {
    const confirmed = window.confirm(
      `Sigur vrei să ștergi sesizarea "${title}"?`,
    );
    if (!confirmed) {
      return;
    }
    await removeIncident(id);
  }

  return (
    <section>
      <h1>Tichetele mele</h1>
      <p>
        <Link to="/report">+ Raportează o sesizare nouă</Link>
      </p>

      {deleteError && <p role="alert">{deleteError}</p>}

      {isLoading && <p aria-live="polite">Se încarcă sesizările tale...</p>}

      {!isLoading && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={refetch}>
            Reîncearcă
          </button>
        </div>
      )}

      {!isLoading && !error && incidents.length === 0 && (
        <p>Nu ai trimis încă nicio sesizare.</p>
      )}

      {!isLoading && !error && incidents.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Titlu</th>
              <th>Categorie</th>
              <th>Status</th>
              <th>Note admin</th>
              <th>Creat la</th>
              <th>Acțiuni</th>
            </tr>
          </thead>
          <tbody>
            {incidents.map((incident) => {
              const canDelete = incident.status === 'INREGISTRAT';
              const isDeleting = deletingId === incident.id;

              return (
                <tr key={incident.id}>
                  <td>
                    <Link to={`/incidents/${incident.id}`}>
                      {incident.title}
                    </Link>
                  </td>
                  <td>{incident.category}</td>
                  <td>{formatIncidentStatus(incident.status)}</td>
                  <td>{incident.admin_notes ?? '—'}</td>
                  <td>{formatDateTime(incident.created_at)}</td>
                  <td>
                    {canDelete ? (
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleDelete(incident.id, incident.title)}
                      >
                        {isDeleting ? 'Se șterge...' : 'Șterge'}
                      </button>
                    ) : (
                      <span>Preluat</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}
