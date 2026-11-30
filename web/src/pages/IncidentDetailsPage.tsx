import { useParams } from 'react-router-dom';

export function IncidentDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <section>
      <h1>Detalii sesizare #{id}</h1>
      <p>
        Detaliile incidentului vor fi încărcate din{' '}
        <code>GET /api/incidents/{id}</code>.
      </p>
    </section>
  );
}
