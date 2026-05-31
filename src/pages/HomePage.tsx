import type { SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import { FEATURED_VEHICLE_IDS, VEHICLES } from '../data/vehicles';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1581862142388-23e1c52ca091?auto=format&fit=crop&w=1200&q=80';

const FEATURED_VEHICLES = FEATURED_VEHICLE_IDS
  .map((id) => VEHICLES.find((vehicle) => vehicle.id === id))
  .filter((vehicle): vehicle is (typeof VEHICLES)[number] => Boolean(vehicle));

export function HomePage() {
  const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;

    if (img.src !== FALLBACK_CAR_IMAGE) {
      img.src = FALLBACK_CAR_IMAGE;
    }
  };

  return (
    <main className="page-shell home-page">
      <section className="hero-card">
        <p className="section-eyebrow">Smart automotive recommendations</p>
        <h1>Find the right car for your life, budget, and driving goals</h1>
        <p>
          Car Match Finder asks what matters to you, scores each vehicle against those priorities, and returns ranked
          recommendations with clear explanations.
        </p>

        <div className="hero-card__actions">
          <Link className="button button--primary button--large" to="/quiz">
            Find My Match
          </Link>
          <Link className="button button--ghost" to="/favorites">
            View saved favorites
          </Link>
        </div>

        <div className="hero-card__how">
          <article>
            <h3>1. Tell us your priorities</h3>
            <p>Budget, body style, fuel type, features, and what you care most about.</p>
          </article>
          <article>
            <h3>2. We score every vehicle</h3>
            <p>Our recommendation engine calculates fit across cost, reliability, practicality, and lifestyle.</p>
          </article>
          <article>
            <h3>3. Compare and save</h3>
            <p>Sort by what matters, compare side-by-side, and save favorites for later.</p>
          </article>
        </div>
      </section>

      <section className="featured-section" aria-label="Featured vehicles">
        <div className="section-head">
          <h2>Featured vehicles</h2>
          <p>Sample picks across efficient commuters, premium options, and utility-focused builds.</p>
        </div>

        <div className="featured-grid">
          {FEATURED_VEHICLES.map((vehicle) => (
            <Link key={vehicle.id} className="featured-card featured-card--clickable" to={`/featured/${vehicle.id}`}>
              <img
                src={vehicle.imageUrl}
                alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                onError={handleImageError}
              />
              <div>
                <p className="featured-card__label">{vehicle.bodyStyle.toUpperCase()}</p>
                <h3>
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </h3>
                <p>{vehicle.description}</p>
                <p className="featured-card__price">From about ${vehicle.averageUsedPrice.toLocaleString()} used</p>
                <p className="featured-card__cta">Open spotlight</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
