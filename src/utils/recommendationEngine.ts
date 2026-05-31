import type {
  ClimateConsideration,
  MileagePreference,
  MustHaveFeature,
  PrimaryGoal,
  UserPreferences,
} from '../types/preferences';
import type { BodyStyle, FuelType, Vehicle } from '../types/vehicle';

export interface ScoreBreakdown {
  budgetFit: number;
  bodyStyleFit: number;
  featureMatch: number;
  performanceFit: number;
  luxuryFit: number;
  reliabilityFit: number;
  practicalityFit: number;
  fuelEfficiencyFit: number;
  maintenanceCostFit: number;
  lifestyleFit: number;
  brandFit: number;
  conditionFit: number;
  mileageFit: number;
  seatingFit: number;
  goalFit: number;
  fuelTypeFit: number;
}

export interface VehicleRecommendation {
  vehicle: Vehicle;
  score: number;
  matchPercentage: number;
  reasons: string[];
  matchedFeatures: string[];
  scoreBreakdown: ScoreBreakdown;
  ownershipNotes: string;
}

export type SortOption =
  | 'match'
  | 'price-low-to-high'
  | 'horsepower'
  | 'reliability'
  | 'luxury'
  | 'fuel-efficiency';

export interface RecommendationFilters {
  bodyStyle: BodyStyle | 'all';
  make: string | 'all';
  fuelType: FuelType | 'all';
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function importanceWeight(value: number): number {
  return 0.75 + value * 0.25;
}

function getBudgetBounds(range: UserPreferences['budgetRange']): { min: number; max: number } {
  switch (range) {
    case 'under-25k':
      return { min: 0, max: 25000 };
    case '25k-35k':
      return { min: 25000, max: 35000 };
    case '35k-50k':
      return { min: 35000, max: 50000 };
    case '50k-100k':
      return { min: 50000, max: 100000 };
    case '100k-plus':
      return { min: 100000, max: 220000 };
    default:
      return { min: 0, max: 120000 };
  }
}

function parseMileageRange(range: string): { low: number; high: number } {
  const values = range.match(/\d+/g)?.map((value) => Number(value) * 1000) ?? [0, 0];
  return {
    low: values[0] ?? 0,
    high: values[1] ?? values[0] ?? 0,
  };
}

function expectedSeats(bodyStyle: BodyStyle): number {
  switch (bodyStyle) {
    case 'coupe':
      return 4;
    case 'truck':
      return 5;
    case 'suv':
      return 7;
    default:
      return 5;
  }
}

function efficiencyScore(vehicle: Vehicle): number {
  const averageMpg = (vehicle.mpgCity + vehicle.mpgHighway) / 2;
  return clamp(averageMpg / 120, 0, 1);
}

function hasFeature(vehicle: Vehicle, feature: MustHaveFeature): boolean {
  const tagsLower = vehicle.tags.map((tag) => tag.toLowerCase());

  switch (feature) {
    case 'AWD':
      return vehicle.drivetrain === 'awd' || vehicle.drivetrain === '4wd' || tagsLower.includes('awd');
    case 'Apple CarPlay':
      return tagsLower.includes('apple carplay') || vehicle.techScore >= 7.8;
    case 'Heated seats':
      return tagsLower.includes('heated seats') || vehicle.luxuryScore >= 7.4;
    case 'Safety tech':
      return tagsLower.includes('safety tech') || vehicle.safetyScore >= 8.3;
    case 'Cargo space':
      return tagsLower.includes('cargo space') || vehicle.practicalityScore >= 8.2;
    case 'Towing':
      return tagsLower.includes('towing') || vehicle.bodyStyle === 'truck';
    case 'Hybrid or electric':
      return vehicle.fuelType === 'hybrid' || vehicle.fuelType === 'plug-in hybrid' || vehicle.fuelType === 'electric';
    case 'Manual transmission':
      return tagsLower.includes('manual transmission');
    case 'Premium interior':
      return tagsLower.includes('premium interior') || vehicle.luxuryScore >= 8.0;
    default:
      return false;
  }
}

function scoreGoal(goal: PrimaryGoal, vehicle: Vehicle): number {
  switch (goal) {
    case 'fast':
      return clamp((vehicle.performanceScore + vehicle.horsepower / 60) / 20, 0, 1);
    case 'luxury':
      return vehicle.luxuryScore / 10;
    case 'reliable':
      return vehicle.reliabilityScore / 10;
    case 'cheap':
      return clamp((vehicle.maintenanceCostScore + (50000 - vehicle.averageUsedPrice) / 5000) / 12, 0, 1);
    case 'fuel efficient':
      return efficiencyScore(vehicle);
    case 'low mileage': {
      const mileage = parseMileageRange(vehicle.mileageRange);
      return clamp(1 - mileage.high / 120000, 0, 1);
    }
    case 'family-friendly':
      return clamp((vehicle.practicalityScore + vehicle.safetyScore) / 20, 0, 1);
    case 'sporty':
      return vehicle.performanceScore / 10;
    case 'off-road':
      return vehicle.drivetrain === '4wd' || vehicle.tags.includes('Off-road') ? 1 : 0.25;
    case 'daily driver':
      return clamp((vehicle.reliabilityScore + vehicle.maintenanceCostScore + vehicle.practicalityScore) / 30, 0, 1);
    case 'tech-focused':
      return vehicle.techScore / 10;
    default:
      return 0.5;
  }
}

function scoreLifestyle(climates: ClimateConsideration[], vehicle: Vehicle, comfortFallback: number): number {
  if (climates.length === 0) {
    return 0.75;
  }

  const scores = climates.map((climate) => {
    switch (climate) {
      case 'snow':
        return vehicle.drivetrain === 'awd' || vehicle.drivetrain === '4wd' ? 1 : 0.35;
      case 'city':
        return vehicle.bodyStyle === 'truck' ? 0.35 : clamp((efficiencyScore(vehicle) + vehicle.practicalityScore / 10) / 2, 0, 1);
      case 'mountains':
        return vehicle.drivetrain === 'awd' || vehicle.drivetrain === '4wd'
          ? clamp((vehicle.performanceScore + vehicle.practicalityScore) / 20, 0.45, 1)
          : 0.35;
      case 'long commute':
        return clamp((efficiencyScore(vehicle) + vehicle.reliabilityScore / 10 + comfortFallback) / 3, 0, 1);
      default:
        return 0.5;
    }
  });

  return scores.reduce((sum, value) => sum + value, 0) / scores.length;
}

function getComfortFallback(vehicle: Vehicle): number {
  return clamp((vehicle.luxuryScore + vehicle.practicalityScore) / 20, 0, 1);
}

function buildOwnershipNotes(vehicle: Vehicle, preferences: UserPreferences): string {
  if (preferences.ownershipPlan === 'lease') {
    if (vehicle.maintenanceCostScore < 6.5 || vehicle.reliabilityScore < 7.5) {
      return 'Lease mode lowers long-term repair-risk exposure, which can make this vehicle more practical on a shorter ownership horizon.';
    }

    if (vehicle.fuelType === 'electric') {
      return 'Lease profile fits well here: low routine maintenance plus short-horizon ownership can pair nicely with fast-evolving EV tech.';
    }

    return 'Lease profile is favorable with balanced comfort, features, and predictable short-term ownership expectations.';
  }

  if (vehicle.maintenanceCostScore >= 8.5 && vehicle.reliabilityScore >= 8.5) {
    return 'Expected to be low-stress to own with predictable maintenance and strong long-term durability.';
  }

  if (vehicle.maintenanceCostScore < 6.5) {
    return 'Budget for above-average service and wear-item costs, especially if driven hard.';
  }

  if (vehicle.fuelType === 'electric') {
    return 'Very low routine maintenance; ownership experience depends heavily on your charging access.';
  }

  return 'Moderate ownership profile with a balance of routine service costs and dependable day-to-day usability.';
}

function formatFeatureReason(features: string[]): string | null {
  if (features.length === 0) {
    return null;
  }

  return `Matches your must-have features: ${features.slice(0, 3).join(', ')}${features.length > 3 ? '...' : ''}.`;
}

function topReasons(breakdown: ScoreBreakdown, vehicle: Vehicle): string[] {
  const reasonMap: Array<{ key: keyof ScoreBreakdown; text: string; score: number }> = [
    { key: 'budgetFit', text: `Price lands near your target range at about $${vehicle.averageUsedPrice.toLocaleString()}.`, score: breakdown.budgetFit },
    { key: 'bodyStyleFit', text: `Body style aligns with your preference for ${vehicle.bodyStyle.toUpperCase()} options.`, score: breakdown.bodyStyleFit },
    { key: 'reliabilityFit', text: `Reliability profile is strong (${vehicle.reliabilityScore.toFixed(1)}/10).`, score: breakdown.reliabilityFit },
    { key: 'performanceFit', text: `Performance and power output (${vehicle.horsepower} hp) align with your priorities.`, score: breakdown.performanceFit },
    { key: 'luxuryFit', text: `Luxury and cabin quality are a good fit (${vehicle.luxuryScore.toFixed(1)}/10).`, score: breakdown.luxuryFit },
    { key: 'practicalityFit', text: `Practicality score supports your day-to-day needs (${vehicle.practicalityScore.toFixed(1)}/10).`, score: breakdown.practicalityFit },
    { key: 'fuelEfficiencyFit', text: `Fuel efficiency is a strong match (${vehicle.mpgCity}/${vehicle.mpgHighway} MPG city/highway).`, score: breakdown.fuelEfficiencyFit },
    { key: 'maintenanceCostFit', text: `Ownership cost profile is favorable (${vehicle.maintenanceCostScore.toFixed(1)}/10 maintenance score).`, score: breakdown.maintenanceCostFit },
    { key: 'lifestyleFit', text: `This vehicle suits your climate/lifestyle usage patterns.`, score: breakdown.lifestyleFit },
    { key: 'goalFit', text: `Its character aligns with your selected goals (${vehicle.bestFor.slice(0, 2).join(' + ')}).`, score: breakdown.goalFit },
  ];

  return reasonMap
    .toSorted((a, b) => b.score - a.score)
    .filter((reason) => reason.score >= 0.6)
    .slice(0, 3)
    .map((reason) => reason.text);
}

function scoreMileagePreference(preference: MileagePreference, mileageRange: string): number {
  const mileage = parseMileageRange(mileageRange);
  const averageMileage = (mileage.low + mileage.high) / 2;

  switch (preference) {
    case 'low mileage':
      return clamp(1 - averageMileage / 110000, 0, 1);
    case 'value mileage':
      return averageMileage <= 90000 ? 1 : clamp(1 - (averageMileage - 90000) / 50000, 0, 1);
    case 'balanced':
      return averageMileage <= 85000 ? 0.95 : clamp(1 - (averageMileage - 85000) / 70000, 0, 1);
    default:
      return 0.7;
  }
}

function scoreConditionFit(
  condition: UserPreferences['condition'],
  vehicleYear: number,
  ownershipPlan: UserPreferences['ownershipPlan'],
): number {
  if (ownershipPlan === 'lease') {
    const leaseAgeFit = vehicleYear >= 2023 ? 1 : vehicleYear >= 2021 ? 0.78 : 0.5;

    if (condition === 'either') {
      return leaseAgeFit;
    }

    if (condition === 'new') {
      return leaseAgeFit;
    }

    return vehicleYear <= 2022 ? 1 : 0.72;
  }

  if (condition === 'either') {
    return 1;
  }

  if (condition === 'used') {
    return vehicleYear <= 2022 ? 1 : 0.85;
  }

  return vehicleYear >= 2023 ? 1 : 0.55;
}

/**
 * Core recommendation algorithm:
 * 1) Calculate normalized 0-1 fit scores across dimensions (budget, style, features, priorities, lifestyle).
 * 2) Convert user importance sliders into dynamic weights so personalization changes ranking behavior.
 * 3) Build a weighted composite score and expose transparent reasons + breakdown per vehicle.
 */
export function recommendVehicles(vehicles: Vehicle[], preferences: UserPreferences): VehicleRecommendation[] {
  const budget = getBudgetBounds(preferences.budgetRange);
  const leaseMode = preferences.ownershipPlan === 'lease';
  const commuteBoost = preferences.locationClimate.includes('long commute') || preferences.primaryGoals.includes('fuel efficient') ? 1.4 : 1;

  return vehicles
    .map((vehicle) => {
      const matchedFeatures = preferences.mustHaveFeatures.filter((feature) => hasFeature(vehicle, feature));

      const budgetFit =
        vehicle.averageUsedPrice >= budget.min && vehicle.averageUsedPrice <= budget.max
          ? 1
          : vehicle.averageUsedPrice > budget.max
            ? clamp(1 - (vehicle.averageUsedPrice - budget.max) / budget.max, 0, 1)
            : clamp(1 - ((budget.min - vehicle.averageUsedPrice) / Math.max(budget.min, 1)) * 0.6, 0, 1);

      const bodyStyleFit = preferences.bodyStyles.length === 0 ? 0.75 : preferences.bodyStyles.includes(vehicle.bodyStyle) ? 1 : 0.2;
      const featureMatch = preferences.mustHaveFeatures.length === 0 ? 0.8 : matchedFeatures.length / preferences.mustHaveFeatures.length;
      const performanceFit = vehicle.performanceScore / 10;
      const luxuryFit = vehicle.luxuryScore / 10;
      const rawReliabilityFit = vehicle.reliabilityScore / 10;
      const reliabilityFit = leaseMode ? clamp(rawReliabilityFit * 0.6 + 0.4, 0, 1) : rawReliabilityFit;
      const practicalityFit = vehicle.practicalityScore / 10;
      const fuelEfficiencyFit = efficiencyScore(vehicle);
      const rawMaintenanceCostFit = vehicle.maintenanceCostScore / 10;
      const maintenanceCostFit = leaseMode ? clamp(rawMaintenanceCostFit * 0.55 + 0.45, 0, 1) : rawMaintenanceCostFit;
      const lifestyleFit = scoreLifestyle(preferences.locationClimate, vehicle, getComfortFallback(vehicle));
      const brandFit = preferences.preferredBrands.length === 0 ? 0.75 : preferences.preferredBrands.includes(vehicle.make) ? 1 : 0.35;
      const conditionFit = scoreConditionFit(preferences.condition, vehicle.year, preferences.ownershipPlan);
      const mileageFit = scoreMileagePreference(preferences.mileagePreference, vehicle.mileageRange);
      const seatingFit = expectedSeats(vehicle.bodyStyle) >= preferences.seatingNeeds ? 1 : 0.3;
      const goalFit =
        preferences.primaryGoals.length === 0
          ? 0.75
          : preferences.primaryGoals.reduce((sum, goal) => sum + scoreGoal(goal, vehicle), 0) / preferences.primaryGoals.length;
      const fuelTypeFit =
        preferences.fuelTypePreference === 'any' || preferences.fuelTypePreference === vehicle.fuelType ? 1 : 0.25;

      const breakdown: ScoreBreakdown = {
        budgetFit,
        bodyStyleFit,
        featureMatch,
        performanceFit,
        luxuryFit,
        reliabilityFit,
        practicalityFit,
        fuelEfficiencyFit,
        maintenanceCostFit,
        lifestyleFit,
        brandFit,
        conditionFit,
        mileageFit,
        seatingFit,
        goalFit,
        fuelTypeFit,
      };

      const weights: Record<keyof ScoreBreakdown, number> = {
        budgetFit: 1.2 * importanceWeight(preferences.budgetImportance),
        bodyStyleFit: 1.0,
        featureMatch: 1.0,
        performanceFit: (leaseMode ? 1.05 : 0.9) * importanceWeight(preferences.performanceImportance),
        luxuryFit: (leaseMode ? 1.0 : 0.9) * importanceWeight(preferences.luxuryImportance),
        reliabilityFit: (leaseMode ? 0.5 : 1.05) * importanceWeight(preferences.reliabilityImportance),
        practicalityFit: 1.0 * importanceWeight(preferences.practicalityImportance),
        fuelEfficiencyFit: 0.9 * commuteBoost,
        maintenanceCostFit: (leaseMode ? 0.45 : 0.95) * importanceWeight(preferences.maintenanceCostImportance),
        lifestyleFit: 1.0,
        brandFit: 0.45,
        conditionFit: leaseMode ? 0.7 : 0.45,
        mileageFit: 0.45,
        seatingFit: 0.55,
        goalFit: 0.85,
        fuelTypeFit: 0.55,
      };

      const weightedSum = (Object.keys(breakdown) as Array<keyof ScoreBreakdown>).reduce(
        (sum, key) => sum + breakdown[key] * weights[key],
        0,
      );

      const totalWeight = (Object.keys(weights) as Array<keyof ScoreBreakdown>).reduce((sum, key) => sum + weights[key], 0);
      const score = clamp(weightedSum / totalWeight, 0, 1);
      const matchPercentage = Math.round(score * 100);
      const featureReason = formatFeatureReason(matchedFeatures);
      const leaseReason =
        preferences.ownershipPlan === 'lease'
          ? vehicle.maintenanceCostScore < 6.8 || vehicle.reliabilityScore < 7.8
            ? 'Lease mode softens long-term repair exposure, so this vehicle can still be a strong short-term fit.'
            : 'Lease mode rewards strong short-horizon value, and this vehicle performs well on that profile.'
          : null;

      const reasons = [...topReasons(breakdown, vehicle), ...(featureReason ? [featureReason] : []), ...(leaseReason ? [leaseReason] : [])].slice(0, 4);

      return {
        vehicle,
        score,
        matchPercentage,
        reasons,
        matchedFeatures,
        scoreBreakdown: breakdown,
        ownershipNotes: buildOwnershipNotes(vehicle, preferences),
      } satisfies VehicleRecommendation;
    })
    .toSorted((a, b) => b.matchPercentage - a.matchPercentage);
}

export function filterRecommendations(
  recommendations: VehicleRecommendation[],
  filters: RecommendationFilters,
): VehicleRecommendation[] {
  return recommendations.filter((recommendation) => {
    if (filters.bodyStyle !== 'all' && recommendation.vehicle.bodyStyle !== filters.bodyStyle) {
      return false;
    }

    if (filters.make !== 'all' && recommendation.vehicle.make !== filters.make) {
      return false;
    }

    if (filters.fuelType !== 'all' && recommendation.vehicle.fuelType !== filters.fuelType) {
      return false;
    }

    return true;
  });
}

export function sortRecommendations(
  recommendations: VehicleRecommendation[],
  sortBy: SortOption,
): VehicleRecommendation[] {
  const sorted = [...recommendations];

  switch (sortBy) {
    case 'price-low-to-high':
      sorted.sort((a, b) => a.vehicle.averageUsedPrice - b.vehicle.averageUsedPrice);
      break;
    case 'horsepower':
      sorted.sort((a, b) => b.vehicle.horsepower - a.vehicle.horsepower);
      break;
    case 'reliability':
      sorted.sort((a, b) => b.vehicle.reliabilityScore - a.vehicle.reliabilityScore);
      break;
    case 'luxury':
      sorted.sort((a, b) => b.vehicle.luxuryScore - a.vehicle.luxuryScore);
      break;
    case 'fuel-efficiency':
      sorted.sort((a, b) => (b.vehicle.mpgCity + b.vehicle.mpgHighway) / 2 - (a.vehicle.mpgCity + a.vehicle.mpgHighway) / 2);
      break;
    case 'match':
    default:
      sorted.sort((a, b) => b.matchPercentage - a.matchPercentage);
      break;
  }

  return sorted;
}
