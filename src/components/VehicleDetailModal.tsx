import { type SyntheticEvent, useEffect } from 'react';
import { FavoriteButton } from './FavoriteButton';
import { MatchScoreBadge } from './MatchScoreBadge';
import type { VehicleRecommendation } from '../utils/recommendationEngine';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1581862142388-23e1c52ca091?auto=format&fit=crop&w=1200&q=80';

interface VehicleDetailModalProps {
  recommendation: VehicleRecommendation | null;
  alternatives: VehicleRecommendation[];
  isFavorite: boolean;
  onToggleFavorite: (vehicleId: string) => void;
  onClose: () => void;
}

export function VehicleDetailModal({
  recommendation,
  alternatives,
  isFavorite,
  onToggleFavorite,
  onClose,
}: VehicleDetailModalProps) {
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!recommendation) {
    return null;
  }

  const { vehicle } = recommendation;

  const handleImageError = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;

    if (img.src !== FALLBACK_CAR_IMAGE) {
      img.src = FALLBACK_CAR_IMAGE;
    }
  };

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <section className="vehicle-modal" role="dialog" aria-modal="true" aria-label="Vehicle details" onClick={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close details">
          ×
        </button>

        <div className="vehicle-modal__hero">
          <img
            src={vehicle.imageUrl}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            onError={handleImageError}
          />
          <div>
            <p className="section-eyebrow">Vehicle details</p>
            <h2>
              {vehicle.year} {vehicle.make} {vehicle.model}
            </h2>
            <p className="vehicle-modal__trim">{vehicle.trim}</p>
            <div className="vehicle-modal__hero-row">
              <MatchScoreBadge percentage={recommendation.matchPercentage} />
              <FavoriteButton isFavorite={isFavorite} onToggle={() => onToggleFavorite(vehicle.id)} />
            </div>
            <p>{vehicle.description}</p>
          </div>
        </div>

        <div className="vehicle-modal__grid">
          <section>
            <h3>Key specs</h3>
            <ul>
              <li>Estimated used price: ${vehicle.averageUsedPrice.toLocaleString()}</li>
              <li>Horsepower: {vehicle.horsepower} hp</li>
              <li>
                Fuel economy: {vehicle.mpgCity}/{vehicle.mpgHighway} MPG city/highway
              </li>
              <li>Drivetrain: {vehicle.drivetrain.toUpperCase()}</li>
              <li>Fuel type: {vehicle.fuelType}</li>
              <li>Mileage range: {vehicle.mileageRange}</li>
            </ul>
          </section>

          <section>
            <h3 className="flag-title flag-title--good">Green flags</h3>
            <ul className="flag-list flag-list--good">
              {vehicle.pros.map((pro) => (
                <li key={pro}>{pro}</li>
              ))}
            </ul>

            <h3 className="flag-title flag-title--bad">Red flags</h3>
            <ul className="flag-list flag-list--bad">
              {vehicle.cons.map((con) => (
                <li key={con}>{con}</li>
              ))}
            </ul>
          </section>

          <section>
            <h3>Ideal buyer profile</h3>
            <ul>
              {vehicle.bestFor.map((profile) => (
                <li key={profile}>{profile}</li>
              ))}
            </ul>

            <h3>Estimated ownership notes</h3>
            <p>{recommendation.ownershipNotes}</p>
          </section>

          <section>
            <h3>Why this matches you</h3>
            <ul>
              {recommendation.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>

            <h3>Comparable alternatives</h3>
            <ul>
              {alternatives.length === 0 ? (
                <li>No close alternatives available.</li>
              ) : (
                alternatives.map((alternative) => (
                  <li key={alternative.vehicle.id}>
                    {alternative.vehicle.year} {alternative.vehicle.make} {alternative.vehicle.model} ({alternative.matchPercentage}% match)
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      </section>
    </div>
  );
}
