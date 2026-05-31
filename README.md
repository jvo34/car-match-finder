# Car Match Finder

Car Match Finder is a recommendation web app that matches vehicles to user priorities rather than relying on basic static filtering.

Users complete a structured quiz covering budget, lifestyle, performance preferences, feature requirements, and ownership priorities. The app then scores each vehicle, ranks the best matches, explains why each recommendation was selected, and supports compare + favorites workflows.

## Why I Built This

I wanted to showcase product-focused frontend engineering with realistic decision logic:

- Turning vague user intent into structured preference data
- Designing a transparent recommendation algorithm users can understand
- Building reusable React + TypeScript components for a multi-page flow
- Creating a polished UX that feels like an actual automotive product

## Core Features

### 1) Landing Page

- Automotive-style hero section
- Clear CTA: **Find My Match**
- Product flow explanation
- Featured vehicle preview cards

### 2) Preference Quiz

Captures user preferences including:

- Budget range
- Ownership plan (buy vs lease)
- New vs used
- Body styles
- Primary goals (fast, luxury, reliable, cheap, fuel efficient, low mileage, family-friendly, sporty, off-road, daily driver, tech-focused)
- Preferred brands
- Must-have features (AWD, Apple CarPlay, heated seats, safety tech, cargo space, towing, hybrid/electric, manual, premium interior)
- Fuel type preference
- Seating needs
- Mileage preference
- Importance sliders for performance, reliability, luxury, budget, maintenance, practicality
- Climate/lifestyle context (snow, city, mountains, long commute)

### 3) Recommendation Engine

- Scores all vehicles against user preferences
- Outputs ranked recommendations with match percentages
- Provides reasons for each recommendation
- Includes transparent scoring breakdown and ownership notes

### 4) Results Experience

- Ranked recommendation cards
- Match badge and explanation
- Key specs, green/red flags, tags, and estimated price
- View details modal with deeper insights
- Favorite/save with localStorage
- In-app scoring explainer panel with top weighted priorities

### 5) Featured Vehicle Spotlights

- Clickable featured cards on home page
- Dedicated spotlight page per featured vehicle
- Multi-image gallery
- "Why this is featured" and "Why you might like it" sections
- Related featured picks for quick exploration

### 6) Filters and Sorting

- Sorting by match, price, horsepower, reliability, luxury, fuel efficiency
- Filtering by body style, brand, fuel type

### 7) Compare Feature

- Compare up to 3 vehicles side by side
- Metrics include price, horsepower, MPG, reliability, luxury, maintenance, practicality, and best use case

### 8) Favorites

- Save/remove vehicles from favorites
- Favorites persist in localStorage
- Dedicated favorites page

## Tech Stack

- React
- TypeScript
- Vite
- React Router
- Custom CSS (responsive, component-oriented styling)
- Local mock vehicle dataset (no backend for MVP)

## Project Structure

```txt
src/
  components/
    CompareTable.tsx
    FavoriteButton.tsx
    FilterBar.tsx
    LoadingState.tsx
    MatchScoreBadge.tsx
    PreferenceQuiz.tsx
    VehicleCard.tsx
    VehicleDetailModal.tsx
  data/
    featuredSpotlights.ts
    vehicles.ts
  pages/
    FavoritesPage.tsx
    FeaturedVehiclePage.tsx
    HomePage.tsx
    NotFoundPage.tsx
    QuizPage.tsx
    ResultsPage.tsx
  types/
    preferences.ts
    vehicle.ts
  utils/
    localStorage.ts
    recommendationEngine.ts
  App.tsx
  index.css
  main.tsx
```

## Seed Data

The app includes **20 vehicles** across sedans, coupes, crossovers, SUVs, trucks, and wagons, including:

- Toyota Camry
- Honda Accord
- Mazda CX-5
- Toyota RAV4
- Honda CR-V
- Lexus IS 350
- Lexus RX
- BMW 330i
- Audi A4
- Mercedes-Benz C-Class
- Toyota Supra
- Ford Mustang GT
- Subaru WRX
- Volkswagen Golf GTI
- Tesla Model 3
- Hyundai Ioniq 5
- Ford F-150
- Toyota Tacoma
- Subaru Outback
- Porsche Macan

> Note: pricing/specs/scores are sample portfolio data for demonstration and not intended as live market advice.

## Recommendation Algorithm Overview

The recommendation engine is implemented in `src/utils/recommendationEngine.ts` and follows a weighted scoring model:

1. Normalize each fit category to a `0..1` score:
- Budget fit
- Body style fit
- Feature match
- Performance fit
- Luxury fit
- Reliability fit
- Practicality fit
- Fuel efficiency fit
- Maintenance cost fit
- Lifestyle/climate fit
- Brand fit
- Condition fit
- Mileage fit
- Seating fit
- Goal fit
- Fuel type fit

2. Convert user slider importance values into dynamic weights.

3. Apply ownership-plan adjustments:
- **Buy mode** weights long-term reliability and maintenance higher.
- **Lease mode** softens long-term repair-risk penalties and increases short-horizon fit bias.

4. Compute weighted composite score and convert to a match percentage.

5. Generate human-readable reasons from top scoring dimensions and matched must-have features.

This keeps recommendations personalized while still transparent and explainable.

## Screenshots

### Home

![Home page](docs/screenshots/home.png)

### Quiz

![Quiz page](docs/screenshots/quiz.png)

### Results + Scoring Explainer

![Results page](docs/screenshots/results.png)

### Featured Spotlight Detail

![Featured spotlight page](docs/screenshots/spotlight.png)

### Favorites

![Favorites page](docs/screenshots/favorites.png)

## Run Locally

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
```

Run tests:

```bash
npm test
```

## What This Project Demonstrates

- Product thinking translated into frontend architecture
- Strong TypeScript domain modeling
- Data-driven recommendation UX
- Reusable component design
- Clean separation between UI and scoring logic
- Responsive layout and polished interaction states
- Local persistence patterns using localStorage
- Automated scoring tests for ownership-mode and budget-tier behavior

## Future Improvements

- Real vehicle API integration
- User accounts and authentication
- Saved searches and profile presets
- Dealer inventory integration
- More accurate pricing by location
- AI-powered recommendation explanations
- Loan/payment calculator
- Insurance estimate module
- Maintenance cost estimator
- EV charging range planner
