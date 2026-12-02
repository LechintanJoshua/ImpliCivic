import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { DatasetDetailsModal } from '../components/DatasetDetailsModal';
import { useAuth } from '../context';
import { useDatasets } from '../hooks';
import type { PublicDataset } from '../types';
import { DATASET_CATEGORIES } from '../utils';
import './DatasetsPage.css';

const DATASET_CATEGORY_LABELS: Record<string, string> = {
  parcare: 'Parcări publice',
  reciclare: 'Locații reciclare',
  transport: 'Stații transport',
};

function getCategoryLabel(category: string): string {
  return DATASET_CATEGORY_LABELS[category] ?? category;
}

export function DatasetsPage() {
  const { isAuthenticated, isAdmin } = useAuth();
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
  } = useDatasets(10);

  const [searchInput, setSearchInput] = useState('');
  const [selectedDataset, setSelectedDataset] = useState<PublicDataset | null>(
    null,
  );

  const currentPage = Math.floor(offset / limit) + 1;
  const rangeStart = datasets.length > 0 ? offset + 1 : 0;
  const rangeEnd = offset + datasets.length;
  const hasActiveFilters = Boolean(category || search || searchInput.trim());

  function handleFilterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchInput.trim());
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearch('');
    setCategory('');
  }

  return (
    <div className="datasets-page">
      <section className="datasets-hero" aria-labelledby="datasets-hero-title">
        <div className="datasets-hero__grid">
          <div className="datasets-hero__content">
            <span className="eyebrow">Date deschise / Timișoara</span>
            <h1 id="datasets-hero-title" className="datasets-hero__title">
              Orașul tău, în date.
            </h1>
            <p className="datasets-hero__subtitle">
              {isAuthenticated
                ? 'Explorează puncte de interes și informații locale actualizate din Timișoara.'
                : 'Explorează puncte de interes și informații locale, fără să ai nevoie de un cont.'}
            </p>
            <div className="datasets-hero__actions">
              <a href="#catalog-date" className="btn btn--primary">
                Explorează datele <span aria-hidden="true">↓</span>
              </a>
              <Link
                to={isAdmin ? '/admin' : '/report'}
                className="datasets-hero__secondary"
              >
                {isAdmin ? 'Gestionare sesizări' : 'Raportează un incident'}{' '}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className="datasets-hero__media">
            <img
              src="/images/timisoara-catedrala.jpg"
              alt="Catedrala Mitropolitană din Timișoara"
              className="datasets-hero__img"
            />
            <span className="datasets-hero__caption">
              Timișoara / Imagine ilustrativă
            </span>
          </div>
        </div>
      </section>

      <section className="datasets-stats" aria-label="Indicatori date publice">
        <div className="container datasets-stats__grid">
          <div className="datasets-stats__item">
            <span className="datasets-stats__value">
              {isLoading
                ? '—'
                : `${datasets.length}${hasNextPage ? '+' : ''}`}
            </span>
            <span className="datasets-stats__label">
              {hasActiveFilters
                ? 'puncte potrivite pe pagină'
                : 'puncte de interes'}
            </span>
          </div>

          <div className="datasets-stats__item">
            <span className="datasets-stats__value">
              {DATASET_CATEGORIES.length}
            </span>
            <span className="datasets-stats__label">categorii de date</span>
          </div>

          <div className="datasets-stats__item">
            <span className="datasets-stats__value">
              {isAuthenticated ? 'Conectat' : 'Fără cont'}
            </span>
            <span className="datasets-stats__label">
              {isAuthenticated
                ? isAdmin
                  ? 'cont administrator'
                  : 'cont cetățean'
                : 'acces la date publice'}
            </span>
          </div>
        </div>
      </section>

      <section
        id="catalog-date"
        className="container datasets-catalog"
        aria-labelledby="datasets-list-heading"
      >
        <form
          className="datasets-filters"
          onSubmit={handleFilterSubmit}
          aria-label="Filtrare puncte de interes"
        >
          <div className="form-field">
            <label htmlFor="dataset-search" className="form-label">
              Caută după stradă sau denumire
            </label>
            <input
              id="dataset-search"
              type="search"
              className="form-input"
              placeholder="Ex: Calea Șagului, Martirilor, Piața 700..."
              value={searchInput}
              onChange={(event) => {
                const nextValue = event.target.value;
                setSearchInput(nextValue);
                if (nextValue.trim() === '' && search !== '') {
                  setSearch('');
                }
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="dataset-category" className="form-label">
              Categorie
            </label>
            <select
              id="dataset-category"
              className="form-select"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="">Toate categoriile</option>
              {DATASET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {getCategoryLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          <div className="datasets-filters__actions">
            <button
              type="submit"
              className="btn btn--primary datasets-filters__submit"
            >
              Caută
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={handleResetFilters}
              >
                Resetează
              </button>
            )}
          </div>
        </form>

        <div className="datasets-results__header">
          <h2 id="datasets-list-heading">Puncte de interes</h2>
          {!isLoading && !error && (
            <span className="datasets-results__count" aria-live="polite">
              {datasets.length === 0
                ? '0 rezultate'
                : `${rangeStart}–${rangeEnd} afișate (pagina ${currentPage})`}
            </span>
          )}
        </div>

        {isLoading && (
          <div className="datasets-state" aria-live="polite">
            <p className="datasets-state__desc">Se încarcă datele publice...</p>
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

        {!isLoading && !error && datasets.length === 0 && (
          <div className="datasets-state" aria-live="polite">
            <h3 className="datasets-state__title">
              {hasPrevPage && !hasActiveFilters
                ? 'Ai ajuns la finalul listei de date publice.'
                : 'Nu s-au găsit date conform filtrelor.'}
            </h3>
            <p className="datasets-state__desc">
              {hasPrevPage && !hasActiveFilters
                ? 'Nu mai există alte puncte de interes pe această pagină.'
                : 'Încearcă un alt termen de căutare sau selectează toate categoriile disponibile.'}
            </p>
            {hasPrevPage && !hasActiveFilters ? (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={prevPage}
              >
                Înapoi la pagina anterioară
              </button>
            ) : (
              hasActiveFilters && (
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={handleResetFilters}
                >
                  Afișează toate datele
                </button>
              )
            )}
          </div>
        )}

        {!isLoading && !error && datasets.length > 0 && (
          <>
            <div className="data-table-wrapper datasets-table-container">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Denumire punct</th>
                    <th scope="col">Categorie</th>
                    <th scope="col">Adresă / Reper</th>
                    <th scope="col" className="datasets-table__action-col">
                      Acțiune
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {datasets.map((item) => (
                    <tr key={item.id}>
                      <td className="datasets-table__name">{item.name}</td>
                      <td className="datasets-table__category">
                        {getCategoryLabel(item.category)}
                      </td>
                      <td className="datasets-table__address">
                        {item.address ?? 'Nespecificată'}
                      </td>
                      <td className="datasets-table__action-cell">
                        <button
                          type="button"
                          className="datasets-detail-btn"
                          onClick={() => setSelectedDataset(item)}
                        >
                          Detalii <span aria-hidden="true">→</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="datasets-cards">
              {datasets.map((item) => (
                <article key={item.id} className="dataset-card">
                  <span className="dataset-card__category">
                    {getCategoryLabel(item.category)}
                  </span>
                  <h3 className="dataset-card__title">{item.name}</h3>
                  <p className="dataset-card__address">
                    {item.address ?? 'Adresă nespecificată'}
                  </p>
                  <div className="dataset-card__footer">
                    <button
                      type="button"
                      className="datasets-detail-btn"
                      onClick={() => setSelectedDataset(item)}
                    >
                      Detalii <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {!isLoading && !error && (datasets.length > 0 || hasPrevPage) && (
          <nav
            className="datasets-pagination"
            aria-label="Paginare date publice"
          >
            <span className="datasets-pagination__summary">
              {datasets.length > 0
                ? `${rangeStart}–${rangeEnd} rezultate · Pagina ${currentPage}`
                : `Pagina ${currentPage}`}
            </span>

            <div className="datasets-pagination__controls">
              <button
                type="button"
                className="datasets-pagination__btn"
                onClick={prevPage}
                disabled={!hasPrevPage}
                aria-label="Pagina anterioară"
              >
                ‹ Anterior
              </button>
              <span
                className="datasets-pagination__page"
                aria-current="page"
              >
                {currentPage}
              </span>
              <button
                type="button"
                className="datasets-pagination__btn"
                onClick={nextPage}
                disabled={!hasNextPage}
                aria-label="Pagina următoare"
              >
                Următor ›
              </button>
            </div>
          </nav>
        )}

        <aside className="callout datasets-callout" aria-label="Notă sursă date">
          <strong>Acces liber</strong>
          <span>
            Seturi CSV demonstrative · Nu reprezintă date oficiale ale Primăriei
            Timișoara.
          </span>
        </aside>

        <section
          className="datasets-cta-banner"
          aria-labelledby="datasets-cta-heading"
        >
          <div>
            <h2 id="datasets-cta-heading" className="datasets-cta-banner__title">
              Ai observat o problemă?
            </h2>
            <p className="datasets-cta-banner__subtitle">
              Ajută la îmbunătățirea orașului.
            </p>
          </div>
          <Link to="/report" className="btn btn--primary">
            Raportează un incident <span aria-hidden="true">→</span>
          </Link>
        </section>
      </section>

      <DatasetDetailsModal
        dataset={selectedDataset}
        categoryLabel={
          selectedDataset ? getCategoryLabel(selectedDataset.category) : ''
        }
        onClose={() => setSelectedDataset(null)}
      />
    </div>
  );
}
