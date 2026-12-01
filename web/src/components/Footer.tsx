import './Footer.css';

export function Footer() {
  return (
    <footer className="app-footer">
      <div className="container app-footer__inner">
        <p className="app-footer__brand">
          <strong>ImpliCivic · Timișoara</strong>
          <span className="app-footer__sep" aria-hidden="true">
            /
          </span>
          <span className="app-footer__meta">Prototip • Date demonstrative</span>
        </p>
        <p className="app-footer__tagline">Date deschise. Implicare locală.</p>
      </div>
    </footer>
  );
}
