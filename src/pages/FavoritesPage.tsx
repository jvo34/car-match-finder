import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { VehicleCard } from '../components/VehicleCard';
import { VehicleDetailModal } from '../components/VehicleDetailModal';
import { VEHICLES } from '../data/vehicles';
import { DEFAULT_PREFERENCES } from '../types/preferences';
import { readFavoriteVehicleIds, readSavedPreferences, toggleFavoriteVehicleId } from '../utils/localStorage';
import { recommendVehicles, type VehicleRecommendation } from '../utils/recommendationEngine';

export function FavoritesPage() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavoriteVehicleIds());
  const [activeRecommendation, setActiveRecommendation] = useState<VehicleRecommendation | null>(null);

  const preferences = readSavedPreferences() ?? DEFAULT_PREFERENCES;

  const recommendations = useMemo(() => {
    return recommendVehicles(VEHICLES, preferences);
  }, [preferences]);

  const favoriteRecommendations = useMemo(() => {
    return recommendations.filter((recommendation) => favoriteIds.includes(recommendation.vehicle.id));
  }, [favoriteIds, recommendations]);

  const modalAlternatives = useMemo(() => {
    if (!activeRecommendation) {
      return [];
    }

    return recommendations
      .filter(
        (recommendation) =>
          recommendation.vehicle.id !== activeRecommendation.vehicle.id &&
          recommendation.vehicle.bodyStyle === activeRecommendation.vehicle.bodyStyle,
      )
      .slice(0, 3);
  }, [activeRecommendation, recommendations]);

  function handleToggleFavorite(vehicleId: string) {
    const next = toggleFavoriteVehicleId(vehicleId);
    setFavoriteIds(next);

    if (activeRecommendation && activeRecommendation.vehicle.id === vehicleId && !next.includes(vehicleId)) {
      setActiveRecommendation(null);
    }
  }

  return (
    <main className="page-shell">
      <header className="results-header">
        <div>
          <p className="section-eyebrow">Saved shortlist</p>
          <h1>Your favorite vehicles</h1>
          <p>Favorites are saved in localStorage, so your shortlist stays available between sessions.</p>
        </div>

        <div className="results-header__actions">
          <Link className="button button--ghost" to="/results">
            Back to results
          </Link>
          <Link className="button button--primary" to="/quiz">
            Update preferences
          </Link>
        </div>
      </header>

      {favoriteRecommendations.length === 0 ? (
        <section className="empty-state-card">
          <h2>No favorites saved yet</h2>
          <p>Save cars from your recommendation results to build a shortlist.</p>
          <Link className="button button--primary" to="/results">
            Explore recommendations
          </Link>
        </section>
      ) : (
        <section className="vehicle-grid" aria-label="Favorite vehicles">
          {favoriteRecommendations.map((recommendation) => (
            <VehicleCard
              key={recommendation.vehicle.id}
              recommendation={recommendation}
              isFavorite={favoriteIds.includes(recommendation.vehicle.id)}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={setActiveRecommendation}
            />
          ))}
        </section>
      )}

      <VehicleDetailModal
        recommendation={activeRecommendation}
        alternatives={modalAlternatives}
        isFavorite={Boolean(activeRecommendation && favoriteIds.includes(activeRecommendation.vehicle.id))}
        onToggleFavorite={handleToggleFavorite}
        onClose={() => setActiveRecommendation(null)}
      />
    </main>
  );
}
