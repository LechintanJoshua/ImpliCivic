import { useEffect, useRef } from 'react';
import type { PublicDataset } from '../types';
import { formatCoordinates, formatDateTime } from '../utils';

interface DatasetDetailsModalProps {
  dataset: PublicDataset | null;
  categoryLabel: string;
  onClose: () => void;
}

export function DatasetDetailsModal({
  dataset,
  categoryLabel,
  onClose,
}: DatasetDetailsModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!dataset) {
      return;
    }

    const previousFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocused?.focus();
    };
  }, [dataset, onClose]);

  if (!dataset) {
    return null;
  }

  return (
    <div
      className="dataset-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="dataset-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dataset-modal-title"
      >
        <div className="dataset-modal__header">
          <div>
            <span className="dataset-modal__eyebrow">{categoryLabel}</span>
            <h3 id="dataset-modal-title" className="dataset-modal__title">
              {dataset.name}
            </h3>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="dataset-modal__close"
            onClick={onClose}
            aria-label="Închide detaliile punctului de interes"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </button>
        </div>

        <div className="dataset-modal__body">
          <dl className="dataset-modal__list">
            <div className="dataset-modal__row">
              <dt>Categorie</dt>
              <dd>{categoryLabel}</dd>
            </div>
            <div className="dataset-modal__row">
              <dt>Adresă / Reper</dt>
              <dd>{dataset.address ?? 'Nespecificată'}</dd>
            </div>
            <div className="dataset-modal__row">
              <dt>Coordonate GPS</dt>
              <dd>{formatCoordinates(dataset.latitude, dataset.longitude)}</dd>
            </div>
            <div className="dataset-modal__row">
              <dt>Sursă CSV</dt>
              <dd>
                <code>{dataset.dataset_name}</code>
              </dd>
            </div>
            <div className="dataset-modal__row">
              <dt>Importat la</dt>
              <dd>{formatDateTime(dataset.imported_at)}</dd>
            </div>
          </dl>
        </div>

        <div className="dataset-modal__footer">
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Închide
          </button>
        </div>
      </div>
    </div>
  );
}
