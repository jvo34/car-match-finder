import { describe, expect, it } from 'vitest';
import { DEFAULT_PREFERENCES, type UserPreferences } from '../types/preferences';
import type { Vehicle } from '../types/vehicle';
import { recommendVehicles } from './recommendationEngine';

function buildVehicle(overrides: Partial<Vehicle>): Vehicle {
  return {
    id: 'vehicle-default',
    make: 'Test',
    model: 'Model',
    year: 2022,
    trim: 'Base',
    bodyStyle: 'sedan',
    priceRange: '35k-50k',
    averageUsedPrice: 42000,
    mileageRange: '10k-50k mi',
    horsepower: 250,
    drivetrain: 'awd',
    fuelType: 'gas',
    mpgCity: 24,
    mpgHighway: 31,
    reliabilityScore: 8.0,
    luxuryScore: 7.2,
    performanceScore: 7.1,
    practicalityScore: 7.5,
    maintenanceCostScore: 7.8,
    safetyScore: 8.8,
    techScore: 8.1,
    imageUrl: 'https://example.com/car.jpg',
    description: 'Test vehicle',
    pros: ['Solid value'],
    cons: ['Average cargo space'],
    bestFor: ['Daily use'],
    tags: ['Daily Driver'],
    ...overrides,
  };
}

function scoreById(recommendations: ReturnType<typeof recommendVehicles>, vehicleId: string): number {
  const recommendation = recommendations.find((item) => item.vehicle.id === vehicleId);

  if (!recommendation) {
    throw new Error(`Vehicle ${vehicleId} not found in recommendations`);
  }

  return recommendation.score;
}

describe('recommendVehicles', () => {
  it('softens reliability and maintenance penalties in lease mode', () => {
    const stable = buildVehicle({
      id: 'stable',
      make: 'Reliable',
      model: 'Steady',
      year: 2021,
      averageUsedPrice: 41800,
      reliabilityScore: 9.4,
      maintenanceCostScore: 9.2,
      performanceScore: 6.2,
      luxuryScore: 6.4,
      horsepower: 210,
      tags: ['Reliable'],
    });

    const flashy = buildVehicle({
      id: 'flashy',
      make: 'Flashy',
      model: 'Turbo',
      year: 2024,
      averageUsedPrice: 43100,
      reliabilityScore: 5.6,
      maintenanceCostScore: 5.4,
      performanceScore: 9.3,
      luxuryScore: 8.9,
      horsepower: 392,
      tags: ['Sporty', 'Tech-focused'],
    });

    const buyPreferences: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      budgetRange: '35k-50k',
      ownershipPlan: 'buy',
      condition: 'either',
      bodyStyles: ['sedan'],
      primaryGoals: ['sporty', 'luxury'],
      performanceImportance: 5,
      luxuryImportance: 4,
      reliabilityImportance: 5,
      maintenanceCostImportance: 5,
      budgetImportance: 3,
      practicalityImportance: 3,
    };

    const leasePreferences: UserPreferences = {
      ...buyPreferences,
      ownershipPlan: 'lease',
    };

    const buyRecommendations = recommendVehicles([stable, flashy], buyPreferences);
    const leaseRecommendations = recommendVehicles([stable, flashy], leasePreferences);

    const buyGap = scoreById(buyRecommendations, 'stable') - scoreById(buyRecommendations, 'flashy');
    const leaseGap = scoreById(leaseRecommendations, 'stable') - scoreById(leaseRecommendations, 'flashy');

    expect(buyGap).toBeGreaterThan(0);
    expect(leaseGap).toBeLessThan(buyGap);

    const flashyLeaseRecommendation = leaseRecommendations.find((item) => item.vehicle.id === 'flashy');

    expect(flashyLeaseRecommendation?.reasons.some((reason) => reason.toLowerCase().includes('lease mode'))).toBe(true);
    expect(flashyLeaseRecommendation?.ownershipNotes.toLowerCase()).toContain('lease');
  });

  it('favors in-band vehicles for the 50k-100k budget range', () => {
    const inBand = buildVehicle({
      id: 'in-band-50-100',
      averageUsedPrice: 62000,
      priceRange: '50k-100k',
    });

    const overBand = buildVehicle({
      id: 'over-band-50-100',
      averageUsedPrice: 130000,
      priceRange: '100k-plus',
    });

    const preferences: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      budgetRange: '50k-100k',
      ownershipPlan: 'buy',
      condition: 'either',
      budgetImportance: 5,
    };

    const recommendations = recommendVehicles([inBand, overBand], preferences);

    expect(scoreById(recommendations, 'in-band-50-100')).toBeGreaterThan(
      scoreById(recommendations, 'over-band-50-100'),
    );
  });

  it('favors high-price vehicles for the 100k-plus budget range', () => {
    const midPrice = buildVehicle({
      id: 'mid-price',
      averageUsedPrice: 62000,
      priceRange: '50k-100k',
    });

    const highPrice = buildVehicle({
      id: 'high-price',
      averageUsedPrice: 130000,
      priceRange: '100k-plus',
    });

    const preferences: UserPreferences = {
      ...DEFAULT_PREFERENCES,
      budgetRange: '100k-plus',
      ownershipPlan: 'buy',
      condition: 'either',
      budgetImportance: 5,
    };

    const recommendations = recommendVehicles([midPrice, highPrice], preferences);

    expect(scoreById(recommendations, 'high-price')).toBeGreaterThan(scoreById(recommendations, 'mid-price'));
  });
});
