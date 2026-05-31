import { type SyntheticEvent, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FavoriteButton } from '../components/FavoriteButton';
import { MatchScoreBadge } from '../components/MatchScoreBadge';
import { FEATURED_SPOTLIGHTS, type FeaturedVehicleId } from '../data/featuredSpotlights';
import { FEATURED_VEHICLE_IDS, VEHICLES } from '../data/vehicles';
import { DEFAULT_PREFERENCES } from '../types/preferences';
import { readFavoriteVehicleIds, readSavedPreferences, toggleFavoriteVehicleId } from '../utils/localStorage';
import { recommendVehicles } from '../utils/recommendationEngine';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1581862142388-23e1c52ca091?auto=format&fit=crop&w=1200&q=80';

function isFeaturedVehicleId(vehicleId: string): vehicleId is FeaturedVehicleId {
  return FEATURED_VEHICLE_IDS.some((id) => id === vehicleId);
}

export function FeaturedVehiclePage() {
  const { vehicleId } = useParams<{ vehicleId: string }>();
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavoriteVehicleIds());
  const [savedPreferences] = useState(() => readSavedPreferences());

  const featuredVehicleId = vehicleId && isFeaturedVehicleId(vehicleId) ? vehicleId : null;

  const vehicle = useMemo(() => {
    if (!featuredVehicleId) {
      return null;
    }

    return VEHICLES.find((item) => item.id === featuredVehicleId) ?? null;
  }, [featuredVehicleId]);

  const spotlight = featuredVehicleId ? FEATURED_SPOTLIGHTS[featuredVehicleId] : null;

  const recommendations = useMemo(() => {
    return recommendVehicles(VEHICLES, savedPreferences ?? DEFAULT_PREFERENCES);
  }, [savedPreferences]);

  const recommendation = useMemo(() => {
    if (!vehicle) {
      return null;
    }

    return recommendations.find((item) => item.vehicle.id === vehicle.id) ?? null;
  }, [recommendations, vehicle]);

  const galleryImages = useMemo(() => {
    if (!vehicle || !spotlight) {
      return [];
    }

    return [vehicle.imageUrl, ...spotlight.galleryImageUrls].filter(
      (imageUrl, index, list) => list.indexOf(imageUrl) === index,
    );
  }, [spotlight, vehicle]);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const activeImage =
    selectedImage && galleryImages.includes(selectedImage)
      ? selectedImage
      : galleryImages[0] ?? FALLBACK_CAR_IMAGE;

  const similarFeaturedVehicles = useMemo(() => {
    if (!vehicle) {
      return [];
    }

    const currentVehicleId = vehicle.id;

    return FEATURED_VEHICLE_IDS.map((id) => VEHICLES.find((item) => item.id === id))
      .filter((item): item is (typeof VEHICLES)[number] => Boolean(item))
      .filter((item) => item.id !== currentVehicleId)
      .slice(0, 3);
  }, [vehicle]);

  const whyYouMightLikeIt =
    savedPreferences && recommendation ? recommendation.reasons.slice(0, 4) : spotlight?.whyYouMightLikeIt ?? [];

  const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;

    if (img.src !== FALLBACK_CAR_IMAGE) {
      img.src = FALLBACK_CAR_IMAGE;
    }
  };

  if (!vehicle || !spotlight) {
    return (
      <main className="page-shell empty-state-page">
        <section className="empty-state-card">
          <h1>Featured vehicle not found</h1>
          <p>That spotlight is unavailable. Return home to browse available featured vehicles.</p>
          <Link className="button button--primary" to="/">
            Back to home
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell spotlight-page">
      <header className="spotlight-hero">
        <div>
          <p className="section-eyebrow">Featured vehicle spotlight</p>
          <h1>
            {vehicle.year} {vehicle.make} {vehicle.model}
          </h1>
          <p className="spotlight-hero__trim">{vehicle.trim}</p>
          <p className="spotlight-hero__description">{vehicle.description}</p>

          <ul className="spotlight-hero__stats" aria-label="Vehicle quick stats">
            <li>{vehicle.bodyStyle.toUpperCase()}</li>
            <li>{vehicle.horsepower} HP</li>
            <li>
              {vehicle.mpgCity}/{vehicle.mpgHighway} MPG
            </li>
            <li>{vehicle.drivetrain.toUpperCase()}</li>
          </ul>

          <p className="spotlight-hero__price">Estimated used price: ${vehicle.averageUsedPrice.toLocaleString()}</p>
        </div>

        <div className="spotlight-hero__actions">
          <Link className="button button--ghost" to="/">
            Back to featured list
          </Link>
          <Link className="button button--ghost" to="/results">
            View all recommendations
          </Link>
          <FavoriteButton
            isFavorite={favoriteIds.includes(vehicle.id)}
            onToggle={() => setFavoriteIds(toggleFavoriteVehicleId(vehicle.id))}
          />
        </div>
      </header>

      <section className="spotlight-layout">
        <article className="spotlight-gallery" aria-label="Vehicle photo gallery">
          <div className="spotlight-gallery__main-wrap">
            <img
              src={activeImage || vehicle.imageUrl}
              alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
              className="spotlight-gallery__main"
              onError={handleImageError}
            />
            {savedPreferences && recommendation ? <MatchScoreBadge percentage={recommendation.matchPercentage} /> : null}
          </div>

          <div className="spotlight-gallery__thumbs">
            {galleryImages.map((imageUrl, index) => (
              <button
                key={imageUrl}
                type="button"
                className={`spotlight-thumb ${activeImage === imageUrl ? 'spotlight-thumb--active' : ''}`}
                onClick={() => setSelectedImage(imageUrl)}
                aria-label={`View photo ${index + 1}`}
              >
                <img
                  src={imageUrl}
                  alt={`${vehicle.year} ${vehicle.make} ${vehicle.model} view ${index + 1}`}
                  onError={handleImageError}
                />
              </button>
            ))}
          </div>
        </article>

        <aside className="spotlight-side">
          <section className="spotlight-panel">
            <h2>Why this is featured</h2>
            <p>{spotlight.whyFeatured}</p>
          </section>

          <section className="spotlight-panel">
            <h2>{savedPreferences ? 'Why you might like it (from your quiz)' : 'Why buyers like this pick'}</h2>
            <ul>
              {whyYouMightLikeIt.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </section>

          <section className="spotlight-panel">
            <h2>Standout details</h2>
            <ul>
              {spotlight.standoutNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
        </aside>
      </section>

      <section className="spotlight-grid" aria-label="Vehicle details">
        <article className="spotlight-panel">
          <h3 className="flag-title flag-title--good">Green flags</h3>
          <ul className="flag-list flag-list--good">
            {vehicle.pros.map((pro) => (
              <li key={pro}>{pro}</li>
            ))}
          </ul>
        </article>

        <article className="spotlight-panel">
          <h3 className="flag-title flag-title--bad">Red flags</h3>
          <ul className="flag-list flag-list--bad">
            {vehicle.cons.map((con) => (
              <li key={con}>{con}</li>
            ))}
          </ul>
        </article>

        <article className="spotlight-panel">
          <h3>Who this fits best</h3>
          <ul>
            {vehicle.bestFor.map((profile) => (
              <li key={profile}>{profile}</li>
            ))}
          </ul>
        </article>

        <article className="spotlight-panel">
          <h3>Feature tags</h3>
          <div className="vehicle-card__tags" aria-label="Feature tags">
            {vehicle.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </article>
      </section>

      <section className="featured-section spotlight-related" aria-label="Other featured vehicles">
        <div className="section-head">
          <h2>Explore other featured picks</h2>
          <p>Browse more handpicked vehicles and jump into each spotlight profile.</p>
        </div>

        <div className="featured-grid">
          {similarFeaturedVehicles.map((item) => (
            <Link key={item.id} className="featured-card spotlight-related__card" to={`/featured/${item.id}`}>
              <img
                src={item.imageUrl}
                alt={`${item.year} ${item.make} ${item.model}`}
                onError={handleImageError}
              />
              <div>
                <p className="featured-card__label">{item.bodyStyle.toUpperCase()}</p>
                <h3>
                  {item.year} {item.make} {item.model}
                </h3>
                <p>{item.description}</p>
                <p className="featured-card__price">From about ${item.averageUsedPrice.toLocaleString()} used</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
