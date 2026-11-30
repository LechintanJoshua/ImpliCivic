import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError, createIncident } from '../api';
import {
  INCIDENT_CATEGORIES,
  hasValidationErrors,
  parseOptionalCoordinate,
  unicodeLength,
  validateIncidentForm,
  type ValidationErrors,
} from '../utils';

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
        setSubmitError('Nu s-a putut trimite sesizarea.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section>
      <h1>Raportează o sesizare</h1>

      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="incident-title">
            Titlu ({unicodeLength(title.trim())}/200)
          </label>
          <input
            id="incident-title"
            type="text"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          {fieldErrors.title && <p role="alert">{fieldErrors.title}</p>}
        </div>

        <div>
          <label htmlFor="incident-category">Categorie</label>
          <select
            id="incident-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            {INCIDENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {fieldErrors.category && <p role="alert">{fieldErrors.category}</p>}
        </div>

        <div>
          <label htmlFor="incident-address">Adresă / Locație</label>
          <input
            id="incident-address"
            type="text"
            maxLength={255}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />
          {fieldErrors.address && <p role="alert">{fieldErrors.address}</p>}
        </div>

        <div>
          <label htmlFor="incident-description">Descriere</label>
          <textarea
            id="incident-description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          {fieldErrors.description && (
            <p role="alert">{fieldErrors.description}</p>
          )}
        </div>

        <div>
          <label htmlFor="incident-latitude">Latitudine (opțional)</label>
          <input
            id="incident-latitude"
            type="text"
            inputMode="decimal"
            placeholder="ex: 45.753720"
            value={latitude}
            onChange={(e) => setLatitude(e.target.value)}
          />
          {fieldErrors.latitude && <p role="alert">{fieldErrors.latitude}</p>}
        </div>

        <div>
          <label htmlFor="incident-longitude">Longitudine (opțional)</label>
          <input
            id="incident-longitude"
            type="text"
            inputMode="decimal"
            placeholder="ex: 21.225710"
            value={longitude}
            onChange={(e) => setLongitude(e.target.value)}
          />
          {fieldErrors.longitude && (
            <p role="alert">{fieldErrors.longitude}</p>
          )}
        </div>

        {submitError && <p role="alert">{submitError}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Se trimite...' : 'Trimite sesizarea'}
        </button>
      </form>
    </section>
  );
}
