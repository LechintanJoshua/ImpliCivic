import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ApiError } from '../api';
import { useAuth } from '../context';
import {
  hasValidationErrors,
  validateRegisterForm,
  type ValidationErrors,
} from '../utils';
import './AuthPages.css';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setApiError(null);

    const validationErrors = validateRegisterForm({
      username,
      email,
      password,
    });
    setFieldErrors(validationErrors);
    if (hasValidationErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        username: username.trim(),
        email: email.trim(),
        password,
      });
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setApiError(
            'Există deja un cont înregistrat cu acest email sau nume de utilizator.',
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
        <aside className="auth-intro" aria-labelledby="register-heading">
          <span className="eyebrow">Cont cetățean / Timișoara</span>
          <h1 id="register-heading" className="auth-intro__title">
            Creează un cont
          </h1>
          <p className="auth-intro__subtitle">
            Înregistrează-te gratuit pentru a semnala probleme din oraș și a
            primi actualizări direct pe tichetele tale.
          </p>
          <div className="auth-intro__divider" aria-hidden="true" />

          <div className="auth-benefits">
            <h2 className="auth-benefits__title">Informații despre cont</h2>
            <ul className="auth-benefits__list">
              <li>Conturile noi primesc automat rol de cetățean.</li>
              <li>Parola este protejată criptografic pe server.</li>
              <li>
                Poți șterge o sesizare proprie cât timp are statusul Înregistrat.
              </li>
            </ul>
          </div>
        </aside>

        <div>
          <section
            className="card auth-card"
            aria-labelledby="register-form-title"
          >
            <div className="auth-card__header">
              <h2 id="register-form-title" className="auth-card__title">
                Date cont nou
              </h2>
              <p className="auth-card__note">
                Câmpurile marcate cu * sunt obligatorii.
              </p>
            </div>

            <div aria-live="polite">
              {apiError && (
                <div className="alert alert--error" role="alert">
                  {apiError}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-field">
                <label htmlFor="register-username" className="form-label">
                  Nume de utilizator
                  <span className="form-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="register-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  maxLength={50}
                  className="form-input"
                  placeholder="Ex: andrei.tm"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    if (fieldErrors.username) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        username: undefined,
                      }));
                    }
                  }}
                  aria-invalid={Boolean(fieldErrors.username)}
                  aria-describedby={
                    fieldErrors.username
                      ? 'register-username-error'
                      : 'register-username-hint'
                  }
                  required
                />
                {fieldErrors.username ? (
                  <span id="register-username-error" className="form-error">
                    {fieldErrors.username}
                  </span>
                ) : (
                  <span id="register-username-hint" className="form-hint">
                    Maximum 50 de caractere.
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="register-email" className="form-label">
                  Adresă de email
                  <span className="form-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="register-email"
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
                    fieldErrors.email ? 'register-email-error' : undefined
                  }
                  required
                />
                {fieldErrors.email && (
                  <span id="register-email-error" className="form-error">
                    {fieldErrors.email}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="register-password" className="form-label">
                  Parolă
                  <span className="form-required" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  maxLength={72}
                  className="form-input"
                  placeholder="Minim 6 caractere"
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
                    fieldErrors.password
                      ? 'register-password-error'
                      : 'register-password-hint'
                  }
                  required
                />
                {fieldErrors.password ? (
                  <span id="register-password-error" className="form-error">
                    {fieldErrors.password}
                  </span>
                ) : (
                  <span id="register-password-hint" className="form-hint">
                    Între 6 și 72 de caractere.
                  </span>
                )}
              </div>

              <div className="auth-form__actions">
                <button
                  type="submit"
                  className="btn btn--primary auth-form__submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Se creează contul...' : 'Creează cont'}
                </button>
              </div>
            </form>

            <div className="auth-card__footer">
              <span>Ai deja un cont?</span>
              <Link to="/login" className="auth-card__switch">
                Autentifică-te <span aria-hidden="true">→</span>
              </Link>
            </div>
          </section>

          <p className="callout auth-note-banner">
            <strong>Acces public:</strong> poți explora{' '}
            <Link to="/datasets">Datele Publice</Link> și fără să creezi cont.
          </p>
        </div>
      </div>
    </div>
  );
}
