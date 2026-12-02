import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError, createIncident } from '../api';
import { formatIncidentCategory } from '../components/incidentLabels';
import {
  INCIDENT_CATEGORIES,
  hasValidationErrors,
  parseOptionalCoordinate,
  unicodeLength,
  validateIncidentForm,
  type ValidationErrors,
} from '../utils';
import './IncidentsPages.css';

export function ReportIncidentPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(INCIDENT_CATEGORIES[0]);
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleLength = unicodeLength(title.trim());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const errors = validateIncidentForm({
      title,
      category,
      address,
      description,
      latitude,
      longitude,
    });
    setFieldErrors(errors);

    if (hasValidationErrors(errors)) {
      return;
    }

    const latParsed = parseOptionalCoordinate(latitude, -90, 90, 'Latitudinea');
    const lngParsed = parseOptionalCoordinate(
      longitude,
      -180,
      180,
      'Longitudinea',
    );

    setIsSubmitting(true);
    try {
      await createIncident({
        title: title.trim(),
        category: category.trim(),
        address: address.trim(),
        description: description.trim(),
        latitude: latParsed.value,
        longitude: lngParsed.value,
      });
      navigate('/my-incidents');
    } catch (err) {
      if (err instanceof ApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Nu s-a putut trimite sesizarea. Încearcă din nou.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="report-page">
      <section
        className="page-banner report-mobile-banner"
        aria-label="Raportare incident"
      >
        <div className="container">
          <span className="eyebrow">Sesizări / Raportare</span>
          <p className="report-mobile-banner__title">Semnalează o problemă</p>
          <p className="page-banner__subtitle">
            O sesizare clară este primul pas spre un oraș mai bun.
          </p>
        </div>
      </section>

      <div className="container report-content">
        <div className="report-grid">
          <aside className="report-intro" aria-labelledby="report-heading">
            <span className="eyebrow">Sesizări / Raportare</span>
            <h1 id="report-heading" className="report-intro__title">
              Semnalează o problemă
            </h1>
            <p className="report-intro__subtitle">
              O sesizare clară este primul pas spre un oraș mai bun.
            </p>
            <div className="report-intro__divider" aria-hidden="true" />
            <div className="report-intro__media">
              <img
                src="/images/timisoara-regimentul-5.jpg"
                alt="Strada Regimentul 5 Vânători și Piața Unirii din Timișoara"
                className="report-intro__img"
              />
            </div>
          </aside>

          <div>
            <section
              className="card report-card"
              aria-labelledby="report-form-title"
            >
              <div className="report-card__header">
                <h2 id="report-form-title" className="report-card__title">
                  Detalii incident
                </h2>
                <p className="report-card__note">
                  Câmpurile marcate cu * sunt obligatorii.
                </p>
              </div>

              <div aria-live="polite">
                {submitError && (
                  <div className="alert alert--error" role="alert">
                    {submitError}
                  </div>
                )}
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <div className="report-label-row">
                    <label htmlFor="incident-title" className="form-label">
                      Titlu incident
                      <span className="form-required" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <span
                      className={`report-char-count${titleLength >= 200 ? ' report-char-count--limit' : ''}`}
                      aria-live="polite"
                    >
                      {titleLength}/200
                    </span>
                  </div>
                  <input
                    id="incident-title"
                    name="title"
                    type="text"
                    maxLength={200}
                    className="form-input"
                    placeholder="Ex: Groapă adâncă pe banda 1"
                    value={title}
                    onChange={(event) => {
                      setTitle(event.target.value);
                      if (fieldErrors.title) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          title: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.title)}
                    aria-describedby={
                      fieldErrors.title ? 'incident-title-error' : undefined
                    }
                    required
                  />
                  {fieldErrors.title && (
                    <span id="incident-title-error" className="form-error">
                      {fieldErrors.title}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="incident-category" className="form-label">
                    Categorie problemă
                    <span className="form-required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    id="incident-category"
                    name="category"
                    className="form-select"
                    value={category}
                    onChange={(event) => {
                      setCategory(event.target.value);
                      if (fieldErrors.category) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          category: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.category)}
                    aria-describedby={
                      fieldErrors.category
                        ? 'incident-category-error'
                        : undefined
                    }
                    required
                  >
                    {INCIDENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {formatIncidentCategory(cat)}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.category && (
                    <span id="incident-category-error" className="form-error">
                      {fieldErrors.category}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="incident-address" className="form-label">
                    Adresă sau reper stradal
                    <span className="form-required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id="incident-address"
                    name="address"
                    type="text"
                    maxLength={255}
                    className="form-input"
                    placeholder="Ex: Bd. Liviu Rebreanu, nr. 12"
                    value={address}
                    onChange={(event) => {
                      setAddress(event.target.value);
                      if (fieldErrors.address) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          address: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.address)}
                    aria-describedby={
                      fieldErrors.address ? 'incident-address-error' : undefined
                    }
                    required
                  />
                  {fieldErrors.address && (
                    <span id="incident-address-error" className="form-error">
                      {fieldErrors.address}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="incident-description" className="form-label">
                    Descriere detaliată a situației
                    <span className="form-required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    id="incident-description"
                    name="description"
                    rows={4}
                    className="form-textarea"
                    placeholder="Descrie pe scurt problema, impactul și eventuale repere din zonă."
                    value={description}
                    onChange={(event) => {
                      setDescription(event.target.value);
                      if (fieldErrors.description) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          description: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(fieldErrors.description)}
                    aria-describedby={
                      fieldErrors.description
                        ? 'incident-description-error'
                        : undefined
                    }
                    required
                  />
                  {fieldErrors.description && (
                    <span
                      id="incident-description-error"
                      className="form-error"
                    >
                      {fieldErrors.description}
                    </span>
                  )}
                </div>

                <fieldset className="report-gps">
                  <legend className="report-gps__legend">
                    Localizare GPS
                  </legend>
                  <p className="report-gps__hint">
                    Opțional · Completează coordonatele dacă le cunoști.
                  </p>

                  <div className="report-gps__grid">
                    <div className="form-field">
                      <label htmlFor="incident-latitude" className="form-label">
                        Latitudine
                      </label>
                      <input
                        id="incident-latitude"
                        name="latitude"
                        type="text"
                        inputMode="decimal"
                        className="form-input"
                        placeholder="Ex: 45.7489"
                        value={latitude}
                        onChange={(event) => {
                          setLatitude(event.target.value);
                          if (fieldErrors.latitude) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              latitude: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.latitude)}
                        aria-describedby={
                          fieldErrors.latitude
                            ? 'incident-latitude-error'
                            : undefined
                        }
                      />
                      {fieldErrors.latitude && (
                        <span
                          id="incident-latitude-error"
                          className="form-error"
                        >
                          {fieldErrors.latitude}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        htmlFor="incident-longitude"
                        className="form-label"
                      >
                        Longitudine
                      </label>
                      <input
                        id="incident-longitude"
                        name="longitude"
                        type="text"
                        inputMode="decimal"
                        className="form-input"
                        placeholder="Ex: 21.2087"
                        value={longitude}
                        onChange={(event) => {
                          setLongitude(event.target.value);
                          if (fieldErrors.longitude) {
                            setFieldErrors((prev) => ({
                              ...prev,
                              longitude: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(fieldErrors.longitude)}
                        aria-describedby={
                          fieldErrors.longitude
                            ? 'incident-longitude-error'
                            : undefined
                        }
                      />
                      {fieldErrors.longitude && (
                        <span
                          id="incident-longitude-error"
                          className="form-error"
                        >
                          {fieldErrors.longitude}
                        </span>
                      )}
                    </div>
                  </div>
                </fieldset>

                <div className="report-form__actions">
                  <Link to="/my-incidents" className="btn btn--secondary">
                    Anulează
                  </Link>
                  <button
                    type="submit"
                    className="btn btn--primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Se trimite...' : 'Trimite sesizarea'}
                  </button>
                </div>
              </form>
            </section>

            <aside className="callout report-callout">
              <strong>După trimitere:</strong> primești un număr de tichet și
              urmărești stadiul în „Tichetele mele”.
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
