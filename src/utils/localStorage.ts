import { DEFAULT_PREFERENCES, type UserPreferences } from '../types/preferences';

const FAVORITES_KEY = 'car-match-finder/favorites';
const PREFERENCES_KEY = 'car-match-finder/preferences';

function safeParse<T>(value: string | null, fallback: T): T {
  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function normalizeSavedPreferences(preferences: Partial<UserPreferences> | null): UserPreferences | null {
  if (!preferences) {
    return null;
  }

  const savedBudgetRange = preferences.budgetRange as string | undefined;
  const normalizedBudgetRange =
    savedBudgetRange === '50k-plus' ? '50k-100k' : (preferences.budgetRange ?? DEFAULT_PREFERENCES.budgetRange);

  return {
    ...DEFAULT_PREFERENCES,
    ...preferences,
    budgetRange: normalizedBudgetRange,
    bodyStyles: Array.isArray(preferences.bodyStyles) ? preferences.bodyStyles : DEFAULT_PREFERENCES.bodyStyles,
    primaryGoals: Array.isArray(preferences.primaryGoals) ? preferences.primaryGoals : DEFAULT_PREFERENCES.primaryGoals,
    preferredBrands: Array.isArray(preferences.preferredBrands)
      ? preferences.preferredBrands
      : DEFAULT_PREFERENCES.preferredBrands,
    mustHaveFeatures: Array.isArray(preferences.mustHaveFeatures)
      ? preferences.mustHaveFeatures
      : DEFAULT_PREFERENCES.mustHaveFeatures,
    locationClimate: Array.isArray(preferences.locationClimate)
      ? preferences.locationClimate
      : DEFAULT_PREFERENCES.locationClimate,
  };
}

export function readFavoriteVehicleIds(): string[] {
  if (typeof window === 'undefined') {
    return [];
  }

  return safeParse<string[]>(window.localStorage.getItem(FAVORITES_KEY), []);
}

export function writeFavoriteVehicleIds(ids: string[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
}

export function toggleFavoriteVehicleId(vehicleId: string): string[] {
  const current = readFavoriteVehicleIds();
  const next = current.includes(vehicleId)
    ? current.filter((id) => id !== vehicleId)
    : [...current, vehicleId];

  writeFavoriteVehicleIds(next);
  return next;
}

export function readSavedPreferences(): UserPreferences | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const parsed = safeParse<Partial<UserPreferences> | null>(window.localStorage.getItem(PREFERENCES_KEY), null);
  return normalizeSavedPreferences(parsed);
}

export function savePreferences(preferences: UserPreferences): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}
