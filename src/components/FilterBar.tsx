import type { BodyStyle, FuelType } from '../types/vehicle';
import type { RecommendationFilters, SortOption } from '../utils/recommendationEngine';

interface FilterBarProps {
  filters: RecommendationFilters;
  sortBy: SortOption;
  availableBodyStyles: BodyStyle[];
  availableMakes: string[];
  availableFuelTypes: FuelType[];
  onFiltersChange: (nextFilters: RecommendationFilters) => void;
  onSortChange: (nextSort: SortOption) => void;
  onReset: () => void;
}

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'match', label: 'Best match' },
  { value: 'price-low-to-high', label: 'Price: low to high' },
  { value: 'horsepower', label: 'Horsepower' },
  { value: 'reliability', label: 'Reliability score' },
  { value: 'luxury', label: 'Luxury score' },
  { value: 'fuel-efficiency', label: 'Fuel efficiency' },
];

export function FilterBar({
  filters,
  sortBy,
  availableBodyStyles,
  availableMakes,
  availableFuelTypes,
  onFiltersChange,
  onSortChange,
  onReset,
}: FilterBarProps) {
  return (
    <section className="filter-bar" aria-label="Filter and sort vehicle recommendations">
      <label>
        Sort by
        <select value={sortBy} onChange={(event) => onSortChange(event.target.value as SortOption)}>
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label>
        Body style
        <select
          value={filters.bodyStyle}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              bodyStyle: event.target.value as RecommendationFilters['bodyStyle'],
            })
          }
        >
          <option value="all">All body styles</option>
          {availableBodyStyles.map((bodyStyle) => (
            <option key={bodyStyle} value={bodyStyle}>
              {bodyStyle}
            </option>
          ))}
        </select>
      </label>

      <label>
        Brand
        <select
          value={filters.make}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              make: event.target.value,
            })
          }
        >
          <option value="all">All brands</option>
          {availableMakes.map((make) => (
            <option key={make} value={make}>
              {make}
            </option>
          ))}
        </select>
      </label>

      <label>
        Fuel type
        <select
          value={filters.fuelType}
          onChange={(event) =>
            onFiltersChange({
              ...filters,
              fuelType: event.target.value as RecommendationFilters['fuelType'],
            })
          }
        >
          <option value="all">All fuel types</option>
          {availableFuelTypes.map((fuelType) => (
            <option key={fuelType} value={fuelType}>
              {fuelType}
            </option>
          ))}
        </select>
      </label>

      <button type="button" className="button button--ghost" onClick={onReset}>
        Reset filters
      </button>
    </section>
  );
}
