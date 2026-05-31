import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CompareTable } from '../components/CompareTable';
import { FilterBar } from '../components/FilterBar';
import { LoadingState } from '../components/LoadingState';
import { VehicleCard } from '../components/VehicleCard';
import { VehicleDetailModal } from '../components/VehicleDetailModal';
import { VEHICLES } from '../data/vehicles';
import type { UserPreferences } from '../types/preferences';
import { readFavoriteVehicleIds, readSavedPreferences, toggleFavoriteVehicleId } from '../utils/localStorage';
import {
  filterRecommendations,
  recommendVehicles,
  sortRecommendations,
  type RecommendationFilters,
  type SortOption,
  type VehicleRecommendation,
} from '../utils/recommendationEngine';

const DEFAULT_FILTERS: RecommendationFilters = {
  bodyStyle: 'all',
  make: 'all',
  fuelType: 'all',
};

export function ResultsPage() {
  const navigate = useNavigate();

  const [preferences] = useState<UserPreferences | null>(() => readSavedPreferences());
  const [sortBy, setSortBy] = useState<SortOption>('match');
  const [filters, setFilters] = useState<RecommendationFilters>(DEFAULT_FILTERS);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavoriteVehicleIds());
  const [isCalculating, setIsCalculating] = useState<boolean>(() => Boolean(preferences));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareNotice, setCompareNotice] = useState('');
  const [activeRecommendation, setActiveRecommendation] = useState<VehicleRecommendation | null>(null);

  useEffect(() => {
    if (!preferences) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setIsCalculating(false);
    }, 900);

    return () => window.clearTimeout(timerId);
  }, [preferences]);

  useEffect(() => {
    if (!compareNotice) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setCompareNotice('');
    }, 2200);

    return () => window.clearTimeout(timerId);
  }, [compareNotice]);

  const recommendations = useMemo(() => {
    if (!preferences) {
      return [];
    }

    return recommendVehicles(VEHICLES, preferences);
  }, [preferences]);

  const filteredRecommendations = useMemo(() => {
    return filterRecommendations(recommendations, filters);
  }, [filters, recommendations]);

  const sortedRecommendations = useMemo(() => {
    return sortRecommendations(filteredRecommendations, sortBy);
  }, [filteredRecommendations, sortBy]);

  const compareRecommendations = useMemo(() => {
    if (compareIds.length === 0) {
      return [];
    }

    const recommendationMap = new Map(recommendations.map((recommendation) => [recommendation.vehicle.id, recommendation]));
    return compareIds
      .map((vehicleId) => recommendationMap.get(vehicleId))
      .filter((recommendation): recommendation is VehicleRecommendation => Boolean(recommendation));
  }, [compareIds, recommendations]);

  const modalAlternatives = useMemo(() => {
    if (!activeRecommendation) {
      return [];
    }

    return recommendations
      .filter(
        (recommendation) =>
          recommendation.vehicle.id !== activeRecommendation.vehicle.id &&
          (recommendation.vehicle.bodyStyle === activeRecommendation.vehicle.bodyStyle ||
            recommendation.vehicle.make === activeRecommendation.vehicle.make),
      )
      .slice(0, 3);
  }, [activeRecommendation, recommendations]);

  const availableBodyStyles = useMemo(() => {
    return [...new Set(VEHICLES.map((vehicle) => vehicle.bodyStyle))].sort((left, right) => left.localeCompare(right));
  }, []);

  const availableMakes = useMemo(() => {
    return [...new Set(VEHICLES.map((vehicle) => vehicle.make))].sort((left, right) => left.localeCompare(right));
  }, []);

  const availableFuelTypes = useMemo(() => {
    return [...new Set(VEHICLES.map((vehicle) => vehicle.fuelType))].sort((left, right) => left.localeCompare(right));
  }, []);

  function handleToggleFavorite(vehicleId: string) {
    setFavoriteIds(toggleFavoriteVehicleId(vehicleId));
  }

  function handleToggleCompare(vehicleId: string) {
    setCompareIds((current) => {
      if (current.includes(vehicleId)) {
        return current.filter((id) => id !== vehicleId);
      }

      if (current.length >= 3) {
        setCompareNotice('You can compare up to 3 vehicles at once.');
        return current;
      }

      return [...current, vehicleId];
    });
  }

  function handleResetFilters() {
    setFilters(DEFAULT_FILTERS);
    setSortBy('match');
  }

  if (!preferences) {
    return (
      <main className="page-shell empty-state-page">
        <section className="empty-state-card">
          <h1>No saved preferences yet</h1>
          <p>Take the quiz first so we can generate personalized recommendations.</p>
          <button type="button" className="button button--primary" onClick={() => navigate('/quiz')}>
            Start quiz
          </button>
        </section>
      </main>
    );
  }

  const ownershipModeNotice =
    preferences.ownershipPlan === 'lease'
      ? 'Lease mode active: reliability and long-term maintenance penalties are softened, while short-horizon fit is weighted more.'
      : 'Buy mode active: long-term reliability and maintenance costs are weighted more heavily in your match score.';

  const topPriorityChips = [
    { label: 'Budget fit', value: preferences.budgetImportance },
    { label: 'Reliability', value: preferences.reliabilityImportance },
    { label: 'Maintenance cost', value: preferences.maintenanceCostImportance },
    { label: 'Practicality', value: preferences.practicalityImportance },
    { label: 'Performance', value: preferences.performanceImportance },
    { label: 'Luxury', value: preferences.luxuryImportance },
  ]
    .toSorted((left, right) => right.value - left.value)
    .slice(0, 3);

  return (
    <main className="page-shell">
      <header className="results-header">
        <div>
          <p className="section-eyebrow">Ranked recommendations</p>
          <h1>Your best car matches</h1>
          <p>
            {recommendations.length} vehicles scored based on your profile. Use filters, compare candidates, and save
            favorites.
          </p>
          <Link
            className={`results-mode-note results-mode-note--${preferences.ownershipPlan}`}
            to="/quiz#ownership-profile"
            aria-label="Edit ownership mode in quiz"
          >
            {ownershipModeNotice} Edit in quiz.
          </Link>
        </div>

        <div className="results-header__actions">
          <Link className="button button--ghost" to="/favorites">
            Favorites
          </Link>
          <button type="button" className="button button--ghost" onClick={() => navigate('/quiz')}>
            Retake quiz
          </button>
        </div>
      </header>

      <details className="scoring-explainer">
        <summary className="scoring-explainer__summary">How scoring works</summary>
        <div className="scoring-explainer__content">
          <p>
            Each vehicle receives a weighted match score based on your quiz profile. The engine blends budget, body
            style, feature matches, fuel efficiency, lifestyle fit, and your importance sliders.
          </p>

          <p>
            {preferences.ownershipPlan === 'lease'
              ? 'Lease mode prioritizes short-horizon fit by reducing long-term repair-risk penalties and boosting newer-vehicle bias.'
              : 'Buy mode prioritizes long-term ownership confidence by weighting reliability and maintenance profile more heavily.'}
          </p>

          <div className="scoring-explainer__chips" aria-label="Top weighted priorities">
            {topPriorityChips.map((priority) => (
              <span key={priority.label} className="scoring-chip">
                {priority.label}: {priority.value}/5
              </span>
            ))}
          </div>

          <ul className="scoring-explainer__list">
            <li>Higher match percentages indicate a better overall fit for your selected goals and constraints.</li>
            <li>Filters do not change scoring, they only narrow which ranked vehicles are visible.</li>
            <li>Retake the quiz to quickly compare how score weighting changes under different preferences.</li>
          </ul>
        </div>
      </details>

      <FilterBar
        filters={filters}
        sortBy={sortBy}
        availableBodyStyles={availableBodyStyles}
        availableMakes={availableMakes}
        availableFuelTypes={availableFuelTypes}
        onFiltersChange={setFilters}
        onSortChange={setSortBy}
        onReset={handleResetFilters}
      />

      {compareNotice ? <p className="inline-notice">{compareNotice}</p> : null}

      {isCalculating ? <LoadingState label="Calculating your best vehicle matches..." /> : null}

      {!isCalculating && sortedRecommendations.length === 0 ? (
        <section className="empty-state-card">
          <h2>No vehicles match these filters</h2>
          <p>Try resetting filters or adjusting your quiz preferences.</p>
          <button type="button" className="button button--primary" onClick={handleResetFilters}>
            Reset filters
          </button>
        </section>
      ) : null}

      {!isCalculating ? (
        <section className="vehicle-grid" aria-label="Ranked recommendations">
          {sortedRecommendations.map((recommendation) => (
            <VehicleCard
              key={recommendation.vehicle.id}
              recommendation={recommendation}
              isFavorite={favoriteIds.includes(recommendation.vehicle.id)}
              onToggleFavorite={handleToggleFavorite}
              onViewDetails={setActiveRecommendation}
              showCompare
              isCompared={compareIds.includes(recommendation.vehicle.id)}
              compareDisabled={compareIds.length >= 3}
              onToggleCompare={handleToggleCompare}
            />
          ))}
        </section>
      ) : null}

      <CompareTable
        vehicles={compareRecommendations}
        onRemove={(vehicleId) => setCompareIds((current) => current.filter((id) => id !== vehicleId))}
      />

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
