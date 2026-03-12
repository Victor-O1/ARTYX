export interface BehavioralMetrics {
  views: number;           // total impressions (volume signal only)
  engagedViews: number;    // views > 10s — used as denominator for all rates
  wishlistAdds: number;
  cartAdds: number;
  purchases: number;
  avgTimeOnPage: number;   // seconds
  repeatViews: number;
  availableUnits: number;
  totalUnits: number;
  daysSinceRelease: number;
}

export interface PricingFeatures {
  views_norm: number;
  wishlist_rate: number;
  cart_rate: number;
  purchase_rate: number;
  avg_time_norm: number;
  repeat_views_ratio: number;
  available_units_ratio: number;
  days_since_release_norm: number;
}

export interface PricingResult {
  multiplier: number;
  currentPrice: number;
  basePrice: number;
  percentageChange: number;
  features: PricingFeatures;
  signals: PriceSignal[];
  badge: "hot" | "bestseller" | "rising" | "exclusive" | null;
  demandLevel: "low" | "moderate" | "high" | "extreme";
}

export interface PriceSignal {
  label: string;
  value: string;
  impact: "positive" | "negative" | "neutral";
  weight: number;
}

function normalize(value: number, min: number, max: number): number {
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

export function computePricing(
  basePrice: number,
  metrics: BehavioralMetrics
): PricingResult {
  const {
    views,
    engagedViews,
    wishlistAdds,
    cartAdds,
    purchases,
    avgTimeOnPage,
    repeatViews,
    availableUnits,
    totalUnits,
    daysSinceRelease,
  } = metrics;

  // Use engagedViews as denominator for rates — so raw hover views never dilute them
  const rateBase = Math.max(engagedViews, 1);

  const views_norm = normalize(views, 0, 5000);
  const wishlist_rate = Math.min(1, wishlistAdds / rateBase);
  const cart_rate = Math.min(1, cartAdds / rateBase);
  const purchase_rate = Math.min(1, purchases / rateBase);
  const avg_time_norm = normalize(avgTimeOnPage, 0, 600);
  const repeat_views_ratio = Math.min(1, repeatViews / Math.max(views, 1));
  const available_units_ratio = totalUnits > 0 ? availableUnits / totalUnits : 1;
  const days_since_release_norm = normalize(daysSinceRelease, 0, 365);

  const features: PricingFeatures = {
    views_norm,
    wishlist_rate,
    cart_rate,
    purchase_rate,
    avg_time_norm,
    repeat_views_ratio,
    available_units_ratio,
    days_since_release_norm,
  };

  const demandScore =
    views_norm * 0.12 +
    wishlist_rate * 0.18 +
    cart_rate * 0.20 +
    purchase_rate * 0.25 +
    avg_time_norm * 0.10 +
    repeat_views_ratio * 0.08 +
    (1 - available_units_ratio) * 0.07;

  const freshnessFactor = daysSinceRelease < 30 ? 1.1 : daysSinceRelease < 90 ? 1.05 : 1.0;
  const scarcityMultiplier = available_units_ratio < 0.2 ? 1.35 : available_units_ratio < 0.5 ? 1.15 : 1.0;

  const rawMultiplier = 1.0 + (demandScore * 2.8 * freshnessFactor * scarcityMultiplier);
  const multiplier = Math.max(0.85, Math.min(2.8, rawMultiplier));

  const currentPrice = Math.round(basePrice * multiplier);
  const percentageChange = Math.round((multiplier - 1) * 100);

  let demandLevel: PricingResult["demandLevel"];
  if (demandScore < 0.15) demandLevel = "low";
  else if (demandScore < 0.35) demandLevel = "moderate";
  else if (demandScore < 0.6) demandLevel = "high";
  else demandLevel = "extreme";

  let badge: PricingResult["badge"] = null;
  if (purchase_rate > 0.08 && views > 500) badge = "bestseller";
  else if (cart_rate > 0.12 || wishlist_rate > 0.2) badge = "hot";
  else if (views_norm > 0.6 && repeat_views_ratio > 0.3) badge = "rising";
  else if (available_units_ratio < 0.25 || totalUnits === 1) badge = "exclusive";

  const signals: PriceSignal[] = [
    {
      label: "Collector Interest",
      value: `${wishlistAdds} wishlists (${(wishlist_rate * 100).toFixed(1)}% of engaged views)`,
      impact: wishlist_rate > 0.1 ? "positive" : wishlist_rate > 0.04 ? "neutral" : "negative",
      weight: Math.round(wishlist_rate * 100),
    },
    {
      label: "Cart Activity",
      value: `${cartAdds} cart additions (${(cart_rate * 100).toFixed(1)}% conversion)`,
      impact: cart_rate > 0.06 ? "positive" : cart_rate > 0.02 ? "neutral" : "negative",
      weight: Math.round(cart_rate * 100),
    },
    {
      label: "Acquisition Rate",
      value: `${purchases} purchases (${(purchase_rate * 100).toFixed(1)}% of engaged views)`,
      impact: purchase_rate > 0.04 ? "positive" : purchase_rate > 0.01 ? "neutral" : "negative",
      weight: Math.round(purchase_rate * 100),
    },
    {
      label: "Engagement Depth",
      value: `${avgTimeOnPage}s avg. viewing time`,
      impact: avgTimeOnPage > 180 ? "positive" : avgTimeOnPage > 60 ? "neutral" : "negative",
      weight: Math.round(avg_time_norm * 100),
    },
    {
      label: "Return Viewership",
      value: `${(repeat_views_ratio * 100).toFixed(0)}% of visitors returned`,
      impact: repeat_views_ratio > 0.25 ? "positive" : repeat_views_ratio > 0.1 ? "neutral" : "negative",
      weight: Math.round(repeat_views_ratio * 100),
    },
    {
      label: "Scarcity Index",
      value: `${availableUnits} of ${totalUnits} remaining`,
      impact: available_units_ratio < 0.4 ? "positive" : available_units_ratio < 0.7 ? "neutral" : "negative",
      weight: Math.round((1 - available_units_ratio) * 100),
    },
    {
      label: "Market Velocity",
      value: `${views.toLocaleString()} impressions`,
      impact: views > 1000 ? "positive" : views > 300 ? "neutral" : "negative",
      weight: Math.round(views_norm * 100),
    },
    {
      label: "Release Freshness",
      value: `${daysSinceRelease} days since listing`,
      impact: daysSinceRelease < 30 ? "positive" : daysSinceRelease < 90 ? "neutral" : "negative",
      weight: Math.round((1 - days_since_release_norm) * 100),
    },
  ];

  return {
    multiplier,
    currentPrice,
    basePrice,
    percentageChange,
    features,
    signals,
    badge,
    demandLevel,
  };
}

// Seed metrics — engagedViews seeded proportionally to views
export function generateInitialMetrics(artworkId: string, totalUnits: number, availableUnits: number, year: number): BehavioralMetrics {
  const seed = artworkId.charCodeAt(artworkId.length - 1);
  const daysSinceRelease = Math.max(1, Math.floor((2024 - year) * 365 + (seed % 180)));
  const views = Math.floor(200 + seed * 15);
  // engagedViews = ~40% of total views (realistic engaged session rate)
  const engagedViews = Math.floor(views * 0.4);

  return {
    views,
    engagedViews,
    wishlistAdds: Math.floor(8 + seed * 1.2),
    cartAdds: Math.floor(3 + seed * 0.6),
    purchases: Math.floor(1 + seed * 0.2),
    avgTimeOnPage: Math.floor(45 + seed * 2.5),
    repeatViews: Math.floor(20 + seed * 3),
    availableUnits,
    totalUnits,
    daysSinceRelease,
  };
}

export function formatPrice(price: number): string {
  if (price >= 100000) return `$${(price / 1000).toFixed(0)}K`;
  return `$${price.toLocaleString()}`;
}
