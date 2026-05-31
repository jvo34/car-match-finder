import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <main className="page-shell empty-state-page">
      <section className="empty-state-card">
        <p className="section-eyebrow">404</p>
        <h1>Page not found</h1>
        <p>The route you opened does not exist in Car Match Finder.</p>
        <Link className="button button--primary" to="/">
          Return home
        </Link>
      </section>
    </main>
  );
}
