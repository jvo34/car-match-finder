import { FEATURED_VEHICLE_IDS } from './vehicles';

function image(photoId: string): string {
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1400&q=80`;
}

export type FeaturedVehicleId = (typeof FEATURED_VEHICLE_IDS)[number];

export interface FeaturedSpotlight {
  whyFeatured: string;
  whyYouMightLikeIt: string[];
  standoutNotes: string[];
  galleryImageUrls: string[];
}

export const FEATURED_SPOTLIGHTS: Record<FeaturedVehicleId, FeaturedSpotlight> = {
  'toyota-rav4-hybrid-xle-2021': {
    whyFeatured:
      'The RAV4 Hybrid is a standout for real-world value: excellent fuel economy, proven reliability, and practical family space without luxury-SUV ownership costs.',
    whyYouMightLikeIt: [
      'You get SUV cargo flexibility with hybrid fuel savings for day-to-day driving.',
      'Toyota reliability and resale value make long-term ownership less stressful.',
      'It balances comfort, safety tech, and utility better than many similarly priced options.',
    ],
    standoutNotes: [
      '41 city MPG is exceptional for a compact SUV class vehicle.',
      'AWD support and high safety score make it strong for all-season commuting.',
      'Roomy rear cargo area makes it practical for family and weekend hauling.',
    ],
    galleryImageUrls: [
      image('photo-1613859492095-85d9944f09f6'),
      image('photo-1622210642960-0f6a2cdbdc9f'),
      image('photo-1654168441839-410635603c3d'),
      image('photo-1603094543704-64cdce2d2532'),
    ],
  },
  'bmw-330i-m-sport-2021': {
    whyFeatured:
      'The 330i M Sport is featured because it represents the sport-luxury sweet spot: engaging handling, premium materials, and modern tech in a daily-drivable package.',
    whyYouMightLikeIt: [
      'It feels quick and precise without giving up comfort for everyday commuting.',
      'The cabin and infotainment experience are premium and driver-focused.',
      'You get strong efficiency for a performance-leaning luxury sedan.',
    ],
    standoutNotes: [
      '255 hp plus balanced chassis tuning gives it confident real-world pace.',
      'High tech and safety scores support both commuting and highway travel.',
      'One of the more complete entry luxury sedans for mixed city/highway use.',
    ],
    galleryImageUrls: [
      image('photo-1593648153282-4a8d4df995ea'),
      image('photo-1534791108293-e080c7d856e7'),
      image('photo-1641423377188-b6f67e0cd781'),
      image('photo-1643793019410-b6ff1112da9b'),
    ],
  },
  'tesla-model3-longrange-2022': {
    whyFeatured:
      'The Model 3 Long Range is featured for EV shoppers who want a compelling blend of acceleration, charging convenience, and low maintenance ownership.',
    whyYouMightLikeIt: [
      'It offers very quick performance while still feeling efficient as a daily driver.',
      'Routine maintenance needs are lower than many gas competitors.',
      'The tech-forward cabin and software features appeal to modern buyers.',
    ],
    standoutNotes: [
      'High performance and safety scores make it competitive in multiple buyer priorities.',
      'Strong charging network support improves road-trip practicality.',
      'Excellent efficiency metrics help reduce running costs over time.',
    ],
    galleryImageUrls: [
      image('photo-1571987502227-9231b837d92a'),
      image('photo-1617788138017-80ad40651399'),
      image('photo-1715271170529-2f3329d7b182'),
      image('photo-1606016159991-dfe4f2746ad5'),
    ],
  },
  'ford-f150-lariat-2021': {
    whyFeatured:
      'The F-150 Lariat is featured because it covers both work and family roles unusually well, combining towing strength with solid comfort and cabin tech.',
    whyYouMightLikeIt: [
      'If you need towing or hauling, it gives far more capability than crossovers.',
      'It still works as a comfortable daily vehicle with modern interior features.',
      'The broad ecosystem of trims and accessories lets you tailor it to your use case.',
    ],
    standoutNotes: [
      'Strong practicality and utility scores make it one of the most versatile picks.',
      '4WD capability supports outdoor, weather, and job-site scenarios.',
      'Cabin tech and space make long drives and family duty more comfortable.',
    ],
    galleryImageUrls: [
      image('photo-1620310289900-5c34a0c687f7'),
      image('photo-1704222961369-bf5738613878'),
      image('photo-1564435147636-8ca0966b0275'),
      image('photo-1567788701545-850832a506b8'),
    ],
  },
};
