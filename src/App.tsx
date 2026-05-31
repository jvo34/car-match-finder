import { NavLink, Route, Routes } from 'react-router-dom';
import { FavoritesPage } from './pages/FavoritesPage';
import { FeaturedVehiclePage } from './pages/FeaturedVehiclePage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { QuizPage } from './pages/QuizPage';
import { ResultsPage } from './pages/ResultsPage';

function App() {
  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav__brand">
          <span className="top-nav__badge">CMF</span>
          <div>
            <h1>Car Match Finder</h1>
          </div>
        </div>

        <nav aria-label="Main navigation" className="top-nav__links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/quiz">Quiz</NavLink>
          <NavLink to="/results">Results</NavLink>
          <NavLink to="/favorites">Favorites</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/featured/:vehicleId" element={<FeaturedVehiclePage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/results" element={<ResultsPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}

export default App;
