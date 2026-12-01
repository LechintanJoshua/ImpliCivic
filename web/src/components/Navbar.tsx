import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context';
import './Navbar.css';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement>(null);

  const isDatasetsActive = pathname === '/' || pathname === '/datasets';
  const isIncidentsActive =
    pathname === '/incidents' ||
    pathname.startsWith('/incidents/') ||
    pathname === '/report';

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleButtonRef.current?.focus();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate('/');
  }

  return (
    <header className="app-header">
      <div className="container navbar">
        <div className="navbar__left">
          <Link to="/" className="navbar__brand">
            <span className="navbar__logo">ImpliCivic</span>
            <span className="navbar__city">TIMIȘOARA</span>
          </Link>

          <nav className="navbar__nav" aria-label="Navigație principală">
            <ul className="navbar__list">
              <li>
                <NavLink
                  to="/datasets"
                  className={`navbar__link${isDatasetsActive ? ' navbar__link--active' : ''}`}
                  aria-current={isDatasetsActive ? 'page' : undefined}
                >
                  Date Publice
                </NavLink>
              </li>

              {!isAdmin && (
                <li>
                  <NavLink
                    to="/incidents"
                    className={`navbar__link${isIncidentsActive ? ' navbar__link--active' : ''}`}
                    aria-current={isIncidentsActive ? 'page' : undefined}
                  >
                    Sesizări
                  </NavLink>
                </li>
              )}

              {isAuthenticated && !isAdmin && (
                <li>
                  <NavLink
                    to="/my-incidents"
                    className={({ isActive }) =>
                      `navbar__link${isActive ? ' navbar__link--active' : ''}`
                    }
                  >
                    Tichetele mele
                  </NavLink>
                </li>
              )}

              {isAuthenticated && isAdmin && (
                <li>
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `navbar__link${isActive ? ' navbar__link--active' : ''}`
                    }
                  >
                    Administrare
                  </NavLink>
                </li>
              )}
            </ul>
          </nav>
        </div>

        <div className="navbar__actions">
          {isAuthenticated && user ? (
            <>
              {isAdmin && <span className="navbar__role-badge">Admin</span>}
              <span
                className="navbar__user"
                title={isAdmin ? 'Profil administrator' : 'Profilul meu'}
              >
                {user.username}
              </span>
              <button
                type="button"
                className="navbar__logout"
                onClick={handleLogout}
              >
                Ieșire
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn--primary navbar__cta">
              Autentificare / Înregistrare
            </Link>
          )}
        </div>

        <div className="navbar__mobile-controls">
          {isAuthenticated && isAdmin && (
            <span className="navbar__role-badge">Admin</span>
          )}
          <button
            ref={toggleButtonRef}
            type="button"
            className="navbar__toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={
              menuOpen
                ? 'Închide meniul de navigare'
                : 'Deschide meniul de navigare'
            }
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <svg
                width="22"
                height="22"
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
            ) : (
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-menu"
        className={`navbar__mobile-menu${menuOpen ? ' navbar__mobile-menu--open' : ''}`}
        hidden={!menuOpen}
      >
        <nav
          className="container navbar__mobile-nav"
          aria-label="Navigație mobilă"
        >
          <ul className="navbar__mobile-list">
            <li>
              <NavLink
                to="/datasets"
                className={`navbar__mobile-link${isDatasetsActive ? ' navbar__mobile-link--active' : ''}`}
                aria-current={isDatasetsActive ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                Date Publice
              </NavLink>
            </li>

            {!isAdmin && (
              <li>
                <NavLink
                  to="/incidents"
                  className={`navbar__mobile-link${isIncidentsActive ? ' navbar__mobile-link--active' : ''}`}
                  aria-current={isIncidentsActive ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  Sesizări
                </NavLink>
              </li>
            )}

            {isAuthenticated && !isAdmin && (
              <>
                <li>
                  <NavLink
                    to="/report"
                    className={({ isActive }) =>
                      `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    Raportează un incident
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/my-incidents"
                    className={({ isActive }) =>
                      `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
                    }
                    onClick={() => setMenuOpen(false)}
                  >
                    Tichetele mele
                  </NavLink>
                </li>
              </>
            )}

            {isAuthenticated && isAdmin && (
              <li>
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `navbar__mobile-link${isActive ? ' navbar__mobile-link--active' : ''}`
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  Administrare
                </NavLink>
              </li>
            )}
          </ul>

          <div className="navbar__mobile-footer">
            {isAuthenticated && user ? (
              <div className="navbar__mobile-account">
                <div className="navbar__mobile-user">
                  <span className="navbar__mobile-user-label">
                    {isAdmin ? 'Profil admin' : 'Profilul meu'}
                  </span>
                  <strong className="navbar__mobile-username">
                    {user.username}
                  </strong>
                </div>
                <button
                  type="button"
                  className="btn btn--secondary navbar__mobile-logout"
                  onClick={handleLogout}
                >
                  Ieșire
                </button>
              </div>
            ) : (
              <div className="navbar__mobile-auth">
                <Link
                  to="/login"
                  className="btn btn--primary"
                  onClick={() => setMenuOpen(false)}
                >
                  Autentificare
                </Link>
                <Link
                  to="/register"
                  className="btn btn--secondary"
                  onClick={() => setMenuOpen(false)}
                >
                  Înregistrare
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
