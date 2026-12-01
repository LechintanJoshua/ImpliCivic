import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ApiError } from '../api';
import { useAuth } from '../context';
import {
  hasValidationErrors,
  validateLoginForm,
  type ValidationErrors,
} from '../utils';
import './AuthPages.css';

interface LocationState {
  from?: { pathname?: string };
  registered?: boolean;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const redirectFrom = state?.from?.pathname;
  const justRegistered = Boolean(state?.registered);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError(null);

    const validationErrors = validateLoginForm({ email, password });
    setFieldErrors(validationErrors);
    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      const destination =
        redirectFrom || (user.role === 'admin' ? '/admin' : '/my-incidents');
      navigate(destination, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          setApiError(
            'Adresa de email sau parola este incorectă. Verifică datele introduse.',
          );
        } else {
          setApiError(err.message);
        }
      } else {
        setApiError('Nu s-a putut contacta serverul. Încearcă din nou.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="container auth-grid">
        <aside className="auth-intro" aria-labelledby="login-heading">
          <span className="eyebrow">Acces în cont / Timișoara</span>
          <h1 id="login-heading" className="auth-intro__title">
            Autentificare
          </h1>
          <p className="auth-intro__subtitle">
            Intră în contul tău ImpliCivic pentru a raporta probleme din oraș și
            a urmări stadiul sesizărilor tale.
          </p>
          <div className="auth-intro__divider" aria-hidden="true" />

          <div className="auth-benefits">
            <h2 className="auth-benefits__title">Ce poți face cu un cont</h2>
            <ul className="auth-benefits__list">
              <li>Trimite sesizări urbane cu adresă și coordonate GPS.</li>
              <li>Urmărește actualizările de status în „Tichetele mele”.</li>
              <li>
                Consultarea datelor publice rămâne deschisă și fără
                autentificare.
              </li>
            </ul>
          </div>
        </aside>

        <div>
          <section className="card auth-card" aria-labelledby="login-form-title">
            <div className="auth-card__header">
              <h2 id="login-form-title" className="auth-card__title">
                Intră în cont
              </h2>
              <p className="auth-card__note">
                Câmpurile marcate cu * sunt obligatorii.
              </p>
            </div>

            {justRegistered && (
              <div className="alert alert--success" aria-live="polite">
                Contul a fost creat cu succes. Te poți autentifica acum.
              </div>
            )}

            <div aria-live="polite">
              {apiError && (
                <div className="alert alert--error" role="alert">
                  {apiError}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="login-email" className="form-label">
                  Adresă de email
                  <span className="form-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="form-input"
                  placeholder="Ex: nume@exemplu.ro"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? 'login-email-error' : undefined
                  }
                  required
                />
                {fieldErrors.email && (
                  <span id="login-email-error" className="form-error">
                    {fieldErrors.email}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="login-password" className="form-label">
                  Parolă
                  <span className="form-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className="form-input"
                  placeholder="Introdu parola contului"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'login-password-error' : undefined
                  }
                  required
                />
                {fieldErrors.password && (
                  <span id="login-password-error" className="form-error">
                    {fieldErrors.password}
                  </span>
                )}
              </div>

              <div className="auth-form__actions">
                <button
                  type="submit"
                  className="btn btn--primary auth-form__submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Se autentifică...' : 'Intră în cont'}
                </button>
              </div>
            </form>

            <div className="auth-card__footer">
              <span>Nu ai încă un cont ImpliCivic?</span>
              <Link to="/register" className="auth-card__switch">
                Creează un cont nou <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>

          <p className="callout auth-note-banner">
            <strong>Acces public:</strong> poți consulta oricând{' '}
            <Link to="/datasets">Datele Publice</Link> fără să te autentifici.
          </p>
        </div>
      </div>
    </div>
  );
}
