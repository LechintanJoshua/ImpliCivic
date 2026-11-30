import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="app-header">
      <nav className="app-nav" aria-label="Navigație principală">
        <div className="app-nav__links">
          <Link to="/">
            <strong>ImpliCivic</strong>
          </Link>
          <Link to="/datasets">Date publice</Link>
          <Link to="/incidents">Sesizări</Link>
          {isAuthenticated && <Link to="/report">Raportează</Link>}
          {isAuthenticated && <Link to="/my-incidents">Tichetele mele</Link>}
          {isAdmin && <Link to="/admin">Admin</Link>}
        </div>

        <div className="app-nav__links">
          {isAuthenticated && user ? (
            <>
              <span>
                {user.username} ({user.role})
              </span>
              <button type="button" onClick={handleLogout}>
                Deconectare
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Autentificare</Link>
              <Link to="/register">Înregistrare</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
