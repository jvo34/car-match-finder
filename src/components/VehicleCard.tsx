import type { SyntheticEvent } from 'react';
import { FavoriteButton } from './FavoriteButton';
import { MatchScoreBadge } from './MatchScoreBadge';
import type { VehicleRecommendation } from '../utils/recommendationEngine';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1581862142388-23e1c52ca091?auto=format&fit=crop&w=1200&q=80';

interface VehicleCardProps {
  recommendation: VehicleRecommendation;
  isFavorite: boolean;
  onToggleFavorite: (vehicleId: string) => void;
  onViewDetails: (recommendation: VehicleRecommendation) => void;
  showCompare?: boolean;
  isCompared?: boolean;
  compareDisabled?: boolean;
  onToggleCompare?: (vehicleId: string) => void;
}

export function VehicleCard({
  recommendation,
  isFavorite,
  onToggleFavorite,
  onViewDetails,
  showCompare = false,
  isCompared = false,
  compareDisabled = false,
  onToggleCompare,
}: VehicleCardProps) {
  const { vehicle } = recommendation;

  const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;

    if (img.src !== FALLBACK_CAR_IMAGE) {
      img.src = FALLBACK_CAR_IMAGE;
    }
  };

  return (
    <article className="vehicle-card">
      <div className="vehicle-card__image-wrap">
        <img
          src={vehicle.imageUrl}
          alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
          className="vehicle-card__image"
          onError={handleImageError}
        />
        <MatchScoreBadge percentage={recommendation.matchPercentage} />
      </div>

      <div className="vehicle-card__body">
        <header className="vehicle-card__header">
          <div>
            <p className="vehicle-card__eyebrow">{vehicle.make}</p>
            <h3>
              {vehicle.year} {vehicle.model}
            </h3>
            <p className="vehicle-card__trim">{vehicle.trim}</p>
          </div>

          <FavoriteButton isFavorite={isFavorite} onToggle={() => onToggleFavorite(vehicle.id)} />
        </header>

        <p className="vehicle-card__price">Estimated used price: ${vehicle.averageUsedPrice.toLocaleString()}</p>

        <ul className="vehicle-card__specs" aria-label="Key specs">
          <li>{vehicle.bodyStyle.toUpperCase()}</li>
          <li>{vehicle.horsepower} hp</li>
          <li>{vehicle.drivetrain.toUpperCase()}</li>
          <li>
            {vehicle.mpgCity}/{vehicle.mpgHighway} MPG
          </li>
        </ul>

        <p className="vehicle-card__description">{vehicle.description}</p>

        <div className="vehicle-card__match">
          <h4>Why this matches</h4>
          <ul>
            {recommendation.reasons.slice(0, 2).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>

        <div className="vehicle-card__pros-cons">
          <div>
            <h5 className="flag-title flag-title--good">Green flags</h5>
            <ul className="flag-list flag-list--good">
              {vehicle.pros.slice(0, 2).map((pro) => (
                <li key={pro}>{pro}</li>
              ))}
            </ul>
          </div>

          <div>
            <h5 className="flag-title flag-title--bad">Red flags</h5>
            <ul className="flag-list flag-list--bad">
              {vehicle.cons.slice(0, 2).map((con) => (
                <li key={con}>{con}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="vehicle-card__tags" aria-label="Vehicle tags">
          {vehicle.tags.slice(0, 5).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>

        <div className="vehicle-card__actions">
          <button type="button" className="button button--primary" onClick={() => onViewDetails(recommendation)}>
            View details
          </button>

          {showCompare ? (
            <button
              type="button"
              className={`button ${isCompared ? 'button--accent' : 'button--ghost'}`}
              disabled={!isCompared && compareDisabled}
              onClick={() => onToggleCompare?.(vehicle.id)}
            >
              {isCompared ? 'Remove compare' : 'Compare'}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
