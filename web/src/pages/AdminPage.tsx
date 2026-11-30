export function AdminPage() {
  return (
    <section>
      <h1>Panou Administrare</h1>
      <p>
        Moderarea statusurilor (<code>PATCH /api/admin/incidents/{'{id}'}</code>)
        și exportul CSV (<code>GET /api/admin/incidents/export</code>) vor fi
        integrate aici.
      </p>
    </section>
  );
}
