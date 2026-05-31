import { useMemo, useState } from 'react';
import {
  CLIMATE_OPTIONS,
  DEFAULT_PREFERENCES,
  MUST_HAVE_FEATURE_OPTIONS,
  PRIMARY_GOAL_OPTIONS,
} from '../types/preferences';
import type {
  ClimateConsideration,
  MileagePreference,
  MustHaveFeature,
  OwnershipPlan,
  PrimaryGoal,
  UserPreferences,
  VehicleCondition,
} from '../types/preferences';
import type { BodyStyle, FuelType, PriceRange } from '../types/vehicle';

interface PreferenceQuizProps {
  initialPreferences?: UserPreferences | null;
  availableBrands: string[];
  onSubmit: (preferences: UserPreferences) => void;
}

const BODY_STYLE_OPTIONS: BodyStyle[] = ['sedan', 'coupe', 'suv', 'truck', 'hatchback', 'wagon', 'crossover'];
const BUDGET_OPTIONS: Array<{ value: PriceRange; label: string }> = [
  { value: 'under-25k', label: 'Under $25k' },
  { value: '25k-35k', label: '$25k - $35k' },
  { value: '35k-50k', label: '$35k - $50k' },
  { value: '50k-100k', label: '$50k - $100k' },
  { value: '100k-plus', label: '$100k+' },
];
const CONDITION_OPTIONS: VehicleCondition[] = ['new', 'used', 'either'];
const OWNERSHIP_PLAN_OPTIONS: OwnershipPlan[] = ['buy', 'lease'];
const FUEL_OPTIONS: Array<FuelType | 'any'> = ['any', 'gas', 'hybrid', 'plug-in hybrid', 'electric', 'diesel'];
const MILEAGE_OPTIONS: MileagePreference[] = ['low mileage', 'balanced', 'value mileage'];

function toggleArrayValue<T extends string>(items: T[], value: T): T[] {
  return items.includes(value) ? items.filter((item) => item !== value) : [...items, value];
}

interface PrioritySliderProps {
  label: string;
  value: number;
  onChange: (nextValue: number) => void;
}

function PrioritySlider({ label, value, onChange }: PrioritySliderProps) {
  return (
    <label className="priority-slider">
      <span>{label}</span>
      <div>
        <input type="range" min={1} max={5} value={value} onChange={(event) => onChange(Number(event.target.value))} />
        <strong>{value}</strong>
      </div>
    </label>
  );
}

interface ChipToggleGroupProps<T extends string> {
  options: readonly T[];
  value: T[];
  onToggle: (value: T) => void;
}

function ChipToggleGroup<T extends string>({ options, value, onToggle }: ChipToggleGroupProps<T>) {
  return (
    <div className="chip-group">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          className={`chip ${value.includes(option) ? 'chip--active' : ''}`}
          onClick={() => onToggle(option)}
          aria-pressed={value.includes(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export function PreferenceQuiz({ initialPreferences, availableBrands, onSubmit }: PreferenceQuizProps) {
  const [preferences, setPreferences] = useState<UserPreferences>(initialPreferences ?? DEFAULT_PREFERENCES);

  const completionPercent = useMemo(() => {
    let score = 4;

    if (preferences.bodyStyles.length > 0) {
      score += 2;
    }

    if (preferences.primaryGoals.length > 0) {
      score += 2;
    }

    if (preferences.preferredBrands.length > 0) {
      score += 1;
    }

    if (preferences.mustHaveFeatures.length > 0) {
      score += 2;
    }

    if (preferences.locationClimate.length > 0) {
      score += 1;
    }

    return Math.round((score / 12) * 100);
  }, [preferences]);

  function updatePreference<K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) {
    setPreferences((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(preferences);
  }

  return (
    <form className="quiz-form" onSubmit={handleSubmit}>
      <header className="quiz-form__header">
        <div>
          <p className="section-eyebrow">Personalized Quiz</p>
          <h1>Tell us what matters most in your next car</h1>
          <p>We score every vehicle against your needs and rank your strongest matches.</p>
        </div>

        <div className="quiz-progress" role="status" aria-live="polite">
          <span>Profile completeness</span>
          <strong>{completionPercent}%</strong>
        </div>
      </header>

      <section className="quiz-section" id="ownership-profile">
        <h2>Budget and ownership profile</h2>

        <label>
          Budget range
          <select
            value={preferences.budgetRange}
            onChange={(event) => updatePreference('budgetRange', event.target.value as PriceRange)}
          >
            {BUDGET_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend>Ownership plan</legend>
          <div className="inline-options">
            {OWNERSHIP_PLAN_OPTIONS.map((plan) => (
              <label key={plan}>
                <input
                  type="radio"
                  name="ownershipPlan"
                  value={plan}
                  checked={preferences.ownershipPlan === plan}
                  onChange={(event) => updatePreference('ownershipPlan', event.target.value as OwnershipPlan)}
                />
                {plan}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>New or used?</legend>
          <div className="inline-options">
            {CONDITION_OPTIONS.map((condition) => (
              <label key={condition}>
                <input
                  type="radio"
                  name="condition"
                  value={condition}
                  checked={preferences.condition === condition}
                  onChange={(event) => updatePreference('condition', event.target.value as VehicleCondition)}
                />
                {condition}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="quiz-section">
        <h2>What kind of vehicle are you looking for?</h2>
        <p>Select one or several body styles.</p>

        <ChipToggleGroup
          options={BODY_STYLE_OPTIONS}
          value={preferences.bodyStyles}
          onToggle={(bodyStyle) => updatePreference('bodyStyles', toggleArrayValue(preferences.bodyStyles, bodyStyle))}
        />
      </section>

      <section className="quiz-section">
        <h2>Goals and feature priorities</h2>
        <p>Pick your major goals and must-haves.</p>

        <h3>Primary goals</h3>
        <ChipToggleGroup
          options={PRIMARY_GOAL_OPTIONS}
          value={preferences.primaryGoals}
          onToggle={(goal) => updatePreference('primaryGoals', toggleArrayValue<PrimaryGoal>(preferences.primaryGoals, goal))}
        />

        <h3>Must-have features</h3>
        <ChipToggleGroup
          options={MUST_HAVE_FEATURE_OPTIONS}
          value={preferences.mustHaveFeatures}
          onToggle={(feature) =>
            updatePreference('mustHaveFeatures', toggleArrayValue<MustHaveFeature>(preferences.mustHaveFeatures, feature))
          }
        />
      </section>

      <section className="quiz-section">
        <h2>Brand, fuel, seating, and mileage</h2>

        <h3>Preferred brands</h3>
        <ChipToggleGroup
          options={availableBrands}
          value={preferences.preferredBrands}
          onToggle={(brand) => updatePreference('preferredBrands', toggleArrayValue(preferences.preferredBrands, brand))}
        />

        <label>
          Fuel type preference
          <select
            value={preferences.fuelTypePreference}
            onChange={(event) => updatePreference('fuelTypePreference', event.target.value as FuelType | 'any')}
          >
            {FUEL_OPTIONS.map((fuelType) => (
              <option key={fuelType} value={fuelType}>
                {fuelType}
              </option>
            ))}
          </select>
        </label>

        <label>
          Seating needs
          <select
            value={preferences.seatingNeeds}
            onChange={(event) => updatePreference('seatingNeeds', Number(event.target.value))}
          >
            <option value={2}>2 seats</option>
            <option value={4}>4 seats</option>
            <option value={5}>5 seats</option>
            <option value={7}>7+ seats</option>
          </select>
        </label>

        <fieldset>
          <legend>Mileage preference</legend>
          <div className="inline-options">
            {MILEAGE_OPTIONS.map((option) => (
              <label key={option}>
                <input
                  type="radio"
                  name="mileagePreference"
                  value={option}
                  checked={preferences.mileagePreference === option}
                  onChange={(event) => updatePreference('mileagePreference', event.target.value as MileagePreference)}
                />
                {option}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="quiz-section">
        <h2>Importance sliders</h2>
        <p>Set how important each area is to your decision (1 low, 5 high).</p>

        <PrioritySlider
          label="Performance importance"
          value={preferences.performanceImportance}
          onChange={(value) => updatePreference('performanceImportance', value)}
        />
        <PrioritySlider
          label="Reliability importance"
          value={preferences.reliabilityImportance}
          onChange={(value) => updatePreference('reliabilityImportance', value)}
        />
        <PrioritySlider
          label="Luxury importance"
          value={preferences.luxuryImportance}
          onChange={(value) => updatePreference('luxuryImportance', value)}
        />
        <PrioritySlider
          label="Budget importance"
          value={preferences.budgetImportance}
          onChange={(value) => updatePreference('budgetImportance', value)}
        />
        <PrioritySlider
          label="Maintenance cost importance"
          value={preferences.maintenanceCostImportance}
          onChange={(value) => updatePreference('maintenanceCostImportance', value)}
        />
        <PrioritySlider
          label="Practicality importance"
          value={preferences.practicalityImportance}
          onChange={(value) => updatePreference('practicalityImportance', value)}
        />
      </section>

      <section className="quiz-section">
        <h2>Location and climate</h2>
        <p>Choose all that apply.</p>

        <ChipToggleGroup
          options={CLIMATE_OPTIONS}
          value={preferences.locationClimate}
          onToggle={(climate) =>
            updatePreference(
              'locationClimate',
              toggleArrayValue<ClimateConsideration>(preferences.locationClimate, climate),
            )
          }
        />
      </section>

      <footer className="quiz-form__footer">
        <button type="submit" className="button button--primary button--large">
          Find My Match
        </button>
      </footer>
    </form>
  );
}
