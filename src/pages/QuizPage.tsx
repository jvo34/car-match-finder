import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PreferenceQuiz } from '../components/PreferenceQuiz';
import { VEHICLES } from '../data/vehicles';
import { readSavedPreferences, savePreferences } from '../utils/localStorage';
import type { UserPreferences } from '../types/preferences';

export function QuizPage() {
  const navigate = useNavigate();

  const brands = useMemo(() => {
    return [...new Set(VEHICLES.map((vehicle) => vehicle.make))].sort((left, right) => left.localeCompare(right));
  }, []);

  const initialPreferences = useMemo(() => readSavedPreferences(), []);

  function handleSubmit(preferences: UserPreferences) {
    savePreferences(preferences);
    navigate('/results');
  }

  return (
    <main className="page-shell">
      <PreferenceQuiz initialPreferences={initialPreferences} availableBrands={brands} onSubmit={handleSubmit} />
    </main>
  );
}
