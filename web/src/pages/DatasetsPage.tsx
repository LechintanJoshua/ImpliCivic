import { useEffect, useState } from 'react';
import { useDatasets } from '../hooks';
import { DATASET_CATEGORIES, formatCoordinates } from '../utils';

export function DatasetsPage() {
  const {
    datasets,
    isLoading,
    error,
    category,
    search,
    limit,
    offset,
    hasPrevPage,
    hasNextPage,
    setCategory,
    setSearch,
    nextPage,
    prevPage,
    refetch,
  } = useDatasets(20);

  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) {
      return;
    }

    const timer = window.setTimeout(() => {
      setSearch(trimmed);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput, search, setSearch]);

  return (
    <section>
      <h1>Date Publice Deschise — Timișoara</h1>

      <div className="filters-bar">
        <div>
          <label htmlFor="dataset-category">Categorie</label>
          <select
            id="dataset-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">Toate categoriile</option>
            {DATASET_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="dataset-search">Caută după nume sau adresă</label>
          <input
            id="dataset-search"
            type="search"
            placeholder="ex: Martirilor, Piața 700..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
      </div>

      {isLoading && <p aria-live="polite">Se încarcă datele publice...</p>}

      {!isLoading && error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={refetch}>
            Reîncearcă
          </button>
        </div>
      )}

      {!isLoading && !error && datasets.length === 0 && (
        <p>Nu s-au găsit date conform filtrelor.</p>
      )}

      {!isLoading && !error && datasets.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Nume</th>
              <th>Categorie</th>
              <th>Adresă</th>
              <th>Coordonate GPS</th>
              <th>Sursă CSV</th>
            </tr>
          </thead>
          <tbody>
            {datasets.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{item.address ?? 'Nespecificată'}</td>
                <td>{formatCoordinates(item.latitude, item.longitude)}</td>
                <td>{item.dataset_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!isLoading && !error && (datasets.length > 0 || hasPrevPage) && (
        <div className="pagination-bar">
          <button type="button" onClick={prevPage} disabled={!hasPrevPage}>
            Anterior
          </button>
          <span>Pagina {Math.floor(offset / limit) + 1}</span>
          <button type="button" onClick={nextPage} disabled={!hasNextPage}>
            Următor
          </button>
        </div>
      )}
    </section>
  );
}
