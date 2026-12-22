import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Icon } from '../../components/ui/Icon';

export function NotFound() {
  useDocumentTitle('404 — Page Not Found');

  return (
    <section className="max-w-3xl mx-auto px-6 py-24 text-center space-y-6">
      <p className="font-mono text-label-sm uppercase tracking-wider text-primary">Error 404</p>
      <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
        Page not found
      </h1>
      <p className="text-body-lg text-on-surface-variant max-w-xl mx-auto">
        The route or project slug you requested does not exist or is not currently published.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg font-medium hover:bg-primary transition-colors"
        >
          <Icon name="home" size={18} />
          <span>Return Home</span>
        </Link>
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:border-outline transition-colors"
        >
          <Icon name="work" size={18} />
          <span>Browse Projects</span>
        </Link>
      </div>
    </section>
  );
}
