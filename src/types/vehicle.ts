export type BodyStyle =
  | 'sedan'
  | 'coupe'
  | 'suv'
  | 'truck'
  | 'hatchback'
  | 'wagon'
  | 'crossover';

export type PriceRange = 'under-25k' | '25k-35k' | '35k-50k' | '50k-100k' | '100k-plus';

export type FuelType = 'gas' | 'hybrid' | 'plug-in hybrid' | 'electric' | 'diesel';

export type Drivetrain = 'fwd' | 'rwd' | 'awd' | '4wd';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  bodyStyle: BodyStyle;
  priceRange: PriceRange;
  averageUsedPrice: number;
  mileageRange: string;
  horsepower: number;
  drivetrain: Drivetrain;
  fuelType: FuelType;
  mpgCity: number;
  mpgHighway: number;
  reliabilityScore: number;
  luxuryScore: number;
  performanceScore: number;
  practicalityScore: number;
  maintenanceCostScore: number;
  safetyScore: number;
  techScore: number;
  imageUrl: string;
  description: string;
  pros: string[];
  cons: string[];
  bestFor: string[];
  tags: string[];
}
