import type { BodyStyle, FuelType, PriceRange } from './vehicle';

export type VehicleCondition = 'new' | 'used' | 'either';

export type OwnershipPlan = 'buy' | 'lease';

export type PrimaryGoal =
  | 'fast'
  | 'luxury'
  | 'reliable'
  | 'cheap'
  | 'fuel efficient'
  | 'low mileage'
  | 'family-friendly'
  | 'sporty'
  | 'off-road'
  | 'daily driver'
  | 'tech-focused';

export type MustHaveFeature =
  | 'AWD'
  | 'Apple CarPlay'
  | 'Heated seats'
  | 'Safety tech'
  | 'Cargo space'
  | 'Towing'
  | 'Hybrid or electric'
  | 'Manual transmission'
  | 'Premium interior';

export type MileagePreference = 'low mileage' | 'balanced' | 'value mileage';

export type ClimateConsideration = 'snow' | 'city' | 'mountains' | 'long commute';

export interface UserPreferences {
  budgetRange: PriceRange;
  ownershipPlan: OwnershipPlan;
  condition: VehicleCondition;
  bodyStyles: BodyStyle[];
  primaryGoals: PrimaryGoal[];
  preferredBrands: string[];
  mustHaveFeatures: MustHaveFeature[];
  fuelTypePreference: FuelType | 'any';
  seatingNeeds: number;
  mileagePreference: MileagePreference;
  performanceImportance: number;
  reliabilityImportance: number;
  luxuryImportance: number;
  budgetImportance: number;
  maintenanceCostImportance: number;
  practicalityImportance: number;
  locationClimate: ClimateConsideration[];
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  budgetRange: '25k-35k',
  ownershipPlan: 'buy',
  condition: 'used',
  bodyStyles: [],
  primaryGoals: ['daily driver'],
  preferredBrands: [],
  mustHaveFeatures: [],
  fuelTypePreference: 'any',
  seatingNeeds: 5,
  mileagePreference: 'balanced',
  performanceImportance: 3,
  reliabilityImportance: 4,
  luxuryImportance: 2,
  budgetImportance: 4,
  maintenanceCostImportance: 4,
  practicalityImportance: 4,
  locationClimate: [],
};

export const PRIMARY_GOAL_OPTIONS: PrimaryGoal[] = [
  'fast',
  'luxury',
  'reliable',
  'cheap',
  'fuel efficient',
  'low mileage',
  'family-friendly',
  'sporty',
  'off-road',
  'daily driver',
  'tech-focused',
];

export const MUST_HAVE_FEATURE_OPTIONS: MustHaveFeature[] = [
  'AWD',
  'Apple CarPlay',
  'Heated seats',
  'Safety tech',
  'Cargo space',
  'Towing',
  'Hybrid or electric',
  'Manual transmission',
  'Premium interior',
];

export const CLIMATE_OPTIONS: ClimateConsideration[] = ['snow', 'city', 'mountains', 'long commute'];
