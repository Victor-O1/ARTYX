"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { computePricing, BehavioralMetrics, PricingResult } from "@/lib/pricing";
import { TrendingUp, TrendingDown, Eye, Heart, ShoppingBag, DollarSign, Clock, RefreshCw, Package, Calendar } from "lucide-react";

const BASE_PRICE = 48000;

const defaultMetrics: BehavioralMetrics = {
  views: 120,
  wishlistAdds: 8,
  cartAdds: 3,
  purchases: 1,
  avgTimeOnPage: 65,
  repeatViews: 15,
  availableUnits: 1,
  totalUnits: 1,
  daysSinceRelease: 45,
};

const signals = [
  {
    key: "views" as const,
    icon: Eye,
    label: "View Volume",
    feature: "views_norm",
    weight: "12%",
    desc: "Every collector who views an artwork signals market attention. High view counts indicate broad interest and drive baseline demand scores upward.",
    min: 0, max: 3000, step: 10,
    unit: "views",
    color: "#8a9a6e",
  },
  {
    key: "wishlistAdds" as const,
    icon: Heart,
    label: "Wishlist Rate",
    feature: "wishlist_rate",
    weight: "18%",
    desc: "Saving an artwork represents latent demand — collectors who haven't committed but are deeply interested. High wishlist ratios predict future purchase activity.",
    min: 0, max: 200, step: 1,
    unit: "saves",
    color: "#c9a96e",
  },
  {
    key: "cartAdds" as const,
    icon: ShoppingBag,
    label: "Cart Conversion",
    feature: "cart_rate",
    weight: "20%",
    desc: "Adding to cart is serious intent. This signal carries heavy weight because it represents a collector moving from interest to active consideration of acquisition.",
    min: 0, max: 100, step: 1,
    unit: "cart adds",
    color: "#c9a96e",
  },
  {
    key: "purchases" as const,
    icon: DollarSign,
    label: "Purchase Rate",
    feature: "purchase_rate",
    weight: "25%",
    desc: "The strongest single signal. Each acquisition validates the artwork's market value, reduces available supply, and creates upward price pressure through both demand and scarcity.",
    min: 0, max: 50, step: 1,
    unit: "sales",
    color: "#e8c97a",
  },
  {
    key: "avgTimeOnPage" as const,
    icon: Clock,
    label: "Engagement Depth",
    feature: "avg_time_norm",
    weight: "10%",
    desc: "Time spent with an artwork reveals the depth of collector engagement. Extended viewing sessions — often over 3 minutes — indicate serious contemplation rather than casual browsing.",
    min: 5, max: 600, step: 5,
    unit: "seconds avg",
    color: "#7a9a8a",
  },
  {
    key: "repeatViews" as const,
    icon: RefreshCw,
    label: "Return Viewership",
    feature: "repeat_views_ratio",
    weight: "8%",
    desc: "Collectors who return to view the same work multiple times are engaged in a decision process. Repeat viewership is a strong predictor of eventual acquisition.",
    min: 0, max: 150, step: 1,
    unit: "return visits",
    color: "#9a7a8e",
  },
  {
    key: "availableUnits" as const,
    icon: Package,
    label: "Scarcity Index",
    feature: "available_units_ratio",
    weight: "7%",
    desc: "Low remaining availability creates urgency and scarcity premium. When fewer than 25% of units remain, the pricing engine applies a significant scarcity multiplier.",
    min: 0, max: defaultMetrics.totalUnits, step: 1,
    unit: "units left",
    color: "#c0392b",
  },
  {
    key: "daysSinceRelease" as const,
    icon: Calendar,
    label: "Freshness",
    feature: "days_since_release_norm",
    weight: "modifier",
    desc: "New listings carry a freshness premium. Works listed within 30 days receive a 1.1× freshness boost. This rewards momentum and creates urgency around new acquisitions.",
    min: 1, max: 365, step: 1,
    unit: "days since listing",
    color: "#6b7a9e",
  },
];

function PriceGauge({ multiplier }: { multiplier: number }) {
  const pct = Math.min(100, Math.max(0, ((multiplier - 0.85) / (2.8 - 0.85)) * 100));
  const color = multiplier > 2 ? "#ef4444" : multiplier > 1.5 ? "#c9a96e" : multiplier > 1.1 ? "#6b9a6e" : "#6b6355";

  return (
    <div className="relative">
      <div className="flex justify-between text-[9px] tracking-widest uppercase text-[#4a4540] mb-2">
        <span>0.85×</span>
        <span>Price Multiplier</span>
        <span>2.80×</span>
      </div>
      <div className="h-3 bg-[#1a1a1a] rounded-full overflow-hidden relative">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{
            width: `${pct}%`,
            background: `linear-gradient(90deg, #6b6355, ${color})`,
          }}
        />
      </div>
      <div
        className="absolute top-5 -translate-x-1/2 transition-all duration-700"
        style={{ left: `${Math.max(5, Math.min(95, pct))}%` }}
      >
        <div className="w-px h-4 bg-[#c9a96e] mx-auto" />
        <div className="bg-[#c9a96e] text-[#0a0a0a] text-[10px] font-bold px-2 py-0.5 rounded-sm whitespace-nowrap -translate-x-1/2 mt-0.5">
          {multiplier.toFixed(2)}×
        </div>
      </div>
    </div>
  );
}

export default function HowPricingWorksPage() {
  const [metrics, setMetrics] = useState<BehavioralMetrics>(defaultMetrics);
  const [result, setResult] = useState<PricingResult>(computePricing(BASE_PRICE, defaultMetrics));
  const [prevPrice, setPrevPrice] = useState(result.currentPrice);
  const [priceDir, setPriceDir] = useState<"up" | "down" | "none">("none");
  const prevRef = useRef(result.currentPrice);

  useEffect(() => {
    const newResult = computePricing(BASE_PRICE, metrics);
    const oldPrice = prevRef.current;
    if (Math.abs(newResult.currentPrice - oldPrice) > 10) {
      setPriceDir(newResult.currentPrice > oldPrice ? "up" : "down");
      setTimeout(() => setPriceDir("none"), 800);
    }
    setPrevPrice(oldPrice);
    prevRef.current = newResult.currentPrice;
    setResult(newResult);
  }, [metrics]);

  const setMetric = (key: keyof BehavioralMetrics, val: number) => {
    setMetrics(m => ({ ...m, [key]: val }));
  };

  const reset = () => {
    setMetrics(defaultMetrics);
  };

  return (
    <div className="min-h-screen pt-24 pb-32">
      {/* Hero */}
      <section className="relative py-24 px-6 lg:px-8 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f0c06] to-[#0a0a0a]" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-6 animate-fade-up">Intelligence</p>
          <h1 className="font-serif text-6xl lg:text-7xl text-[#e8e0d4] leading-tight mb-6 animate-fade-up stagger-1">
            How ARTYX<br />
            <span className="text-gold-gradient italic">Prices Art</span>
          </h1>
          <p className="text-[#8a7a6a] text-lg font-light leading-relaxed animate-fade-up stagger-2">
            Every price on ARTYX is a living number — calculated in real time from eight 
            behavioral signals. No auctions, no arbitrary markups. Just pure market intelligence.
          </p>
        </div>
      </section>

      {/* Interactive Simulator */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 mb-32">
        <div className="text-center mb-12">
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Interactive</p>
          <h2 className="font-serif text-4xl text-[#e8e0d4] mb-3">Live Price Simulator</h2>
          <p className="text-[#6b6355] font-light">Move the sliders and watch the price respond in real time</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sliders */}
          <div className="lg:col-span-7 space-y-5">
            {signals.map(sig => {
              const val = metrics[sig.key] as number;
              const pct = ((val - sig.min) / (sig.max - sig.min)) * 100;
              const Icon = sig.icon;
              const featureVal = (result.features as any)[sig.feature];
              const featurePct = sig.key === "availableUnits"
                ? Math.round((1 - (result.features as any).available_units_ratio) * 100)
                : sig.key === "daysSinceRelease"
                  ? Math.round((1 - (result.features as any).days_since_release_norm) * 100)
                  : Math.round((featureVal ?? 0) * 100);

              return (
                <div key={sig.key} className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-5 hover:border-[#2a2a2a] transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-sm flex items-center justify-center" style={{ background: `${sig.color}15`, border: `1px solid ${sig.color}30` }}>
                        <Icon size={14} style={{ color: sig.color }} strokeWidth={1.5} />
                      </div>
                      <div>
                        <span className="text-[#e8e0d4] text-sm font-medium">{sig.label}</span>
                        <span className="ml-2 text-[9px] tracking-widest uppercase px-1.5 py-0.5 rounded-sm bg-[#1a1a1a] text-[#6b6355]">
                          Weight: {sig.weight}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-serif text-lg" style={{ color: sig.color }}>{val.toLocaleString()}</span>
                      <span className="text-[#4a4540] text-xs ml-1">{sig.unit}</span>
                    </div>
                  </div>

                  {/* Slider */}
                  <div className="relative mb-2">
                    <input
                      type="range"
                      min={sig.min}
                      max={sig.max}
                      step={sig.step}
                      value={val}
                      onChange={e => setMetric(sig.key, Number(e.target.value))}
                      className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(90deg, ${sig.color} ${pct}%, #1a1a1a ${pct}%)`,
                      }}
                    />
                  </div>

                  {/* Feature impact */}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[9px] tracking-widest uppercase text-[#4a4540]">Signal strength</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-0.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{ width: `${featurePct}%`, background: sig.color }}
                        />
                      </div>
                      <span className="text-[10px]" style={{ color: sig.color }}>{featurePct}%</span>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              onClick={reset}
              className="text-[#6b6355] hover:text-[#c9a96e] text-xs tracking-widest uppercase transition-colors flex items-center gap-2"
            >
              <RefreshCw size={12} />
              Reset to defaults
            </button>
          </div>

          {/* Price display */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5 self-start">
            {/* Main price card */}
            <div className="bg-[#0e0e0e] border border-[#1e1e1e] rounded-sm p-8 text-center">
              <p className="text-[9px] tracking-[0.3em] uppercase text-[#6b6355] mb-2">Live Calculated Price</p>
              <div className={`font-serif text-5xl mb-2 transition-all duration-300 ${
                priceDir === "up" ? "text-[#4ade80]" :
                priceDir === "down" ? "text-[#ef4444]" : "text-[#c9a96e]"
              }`}>
                ${result.currentPrice.toLocaleString()}
              </div>
              <div className="flex items-center justify-center gap-3 mt-2">
                <span className="text-[#4a4540] text-xs line-through">${BASE_PRICE.toLocaleString()} base</span>
                {result.percentageChange !== 0 && (
                  <span className={`flex items-center gap-1 text-sm font-bold ${result.percentageChange > 0 ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                    {result.percentageChange > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {result.percentageChange > 0 ? "+" : ""}{result.percentageChange}%
                  </span>
                )}
              </div>

              {/* Gauge */}
              <div className="mt-8">
                <PriceGauge multiplier={result.multiplier} />
              </div>
            </div>

            {/* Demand level */}
            <div className={`rounded-sm p-4 border text-center ${
              result.demandLevel === "extreme" ? "bg-[#c0392b]/10 border-[#c0392b]/30" :
              result.demandLevel === "high" ? "bg-[#c9a96e]/10 border-[#c9a96e]/30" :
              result.demandLevel === "moderate" ? "bg-[#6b9a6e]/10 border-[#6b9a6e]/30" :
              "bg-[#1a1a1a] border-[#2a2a2a]"
            }`}>
              <p className="text-[9px] tracking-[0.3em] uppercase text-[#6b6355] mb-1">Demand Level</p>
              <p className={`font-serif text-2xl font-medium ${
                result.demandLevel === "extreme" ? "text-[#ef4444]" :
                result.demandLevel === "high" ? "text-[#c9a96e]" :
                result.demandLevel === "moderate" ? "text-[#6b9a6e]" : "text-[#4a4540]"
              }`}>
                {result.demandLevel.charAt(0).toUpperCase() + result.demandLevel.slice(1)}
              </p>
            </div>

            {/* Badge */}
            {result.badge && (
              <div className={`rounded-sm p-4 text-center text-white text-sm tracking-widest uppercase font-bold ${
                result.badge === "hot" ? "badge-hot" :
                result.badge === "bestseller" ? "badge-bestseller" :
                result.badge === "rising" ? "badge-rising" : "badge-exclusive"
              }`}>
                {result.badge === "hot" ? "🔥 Hot" :
                 result.badge === "bestseller" ? "★ Bestseller" :
                 result.badge === "rising" ? "↑ Rising" : "◆ Exclusive"}
              </div>
            )}

            {/* Feature breakdown */}
            <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-5 space-y-3">
              <p className="text-[9px] tracking-[0.3em] uppercase text-[#6b6355] mb-3">Signal Breakdown</p>
              {[
                { label: "Views", val: result.features.views_norm },
                { label: "Wishlist Rate", val: result.features.wishlist_rate },
                { label: "Cart Rate", val: result.features.cart_rate },
                { label: "Purchase Rate", val: result.features.purchase_rate },
                { label: "Engagement", val: result.features.avg_time_norm },
                { label: "Return Views", val: result.features.repeat_views_ratio },
                { label: "Scarcity", val: 1 - result.features.available_units_ratio },
                { label: "Freshness", val: 1 - result.features.days_since_release_norm },
              ].map(f => (
                <div key={f.label}>
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-[#8a7a6a]">{f.label}</span>
                    <span className="text-[#c9a96e]">{Math.round(f.val * 100)}%</span>
                  </div>
                  <div className="h-0.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#c9a96e]/50 to-[#c9a96e] rounded-full transition-all duration-500"
                      style={{ width: `${Math.round(f.val * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Explanation sections */}
      <section className="max-w-5xl mx-auto px-6 lg:px-8 space-y-24">
        {/* Formula */}
        <div className="text-center">
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">The Formula</p>
          <h2 className="font-serif text-4xl text-[#e8e0d4] mb-8">How It's Calculated</h2>
          <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-sm p-8 text-left space-y-4 font-mono text-sm">
            <div className="text-[#6b6355]">{/* Pricing Engine */}</div>
            <div>
              <span className="text-[#8a9a6e]">demand_score</span>
              <span className="text-[#6b6355]"> = </span>
              <span className="text-[#c9a96e]">views</span><span className="text-[#4a4540]">×0.12</span>
              <span className="text-[#4a4540]"> + </span>
              <span className="text-[#c9a96e]">wishlist_rate</span><span className="text-[#4a4540]">×0.18</span>
              <span className="text-[#4a4540]"> + </span>
              <span className="text-[#c9a96e]">cart_rate</span><span className="text-[#4a4540]">×0.20</span>
              <span className="text-[#4a4540]"> + <br className="hidden md:block" />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; </span>
              <span className="text-[#c9a96e]">purchase_rate</span><span className="text-[#4a4540]">×0.25</span>
              <span className="text-[#4a4540]"> + </span>
              <span className="text-[#c9a96e]">avg_time</span><span className="text-[#4a4540]">×0.10</span>
              <span className="text-[#4a4540]"> + </span>
              <span className="text-[#c9a96e]">repeat_views</span><span className="text-[#4a4540]">×0.08</span>
              <span className="text-[#4a4540]"> + </span>
              <span className="text-[#c9a96e]">scarcity</span><span className="text-[#4a4540]">×0.07</span>
            </div>
            <div className="pt-2 border-t border-[#1a1a1a]">
              <span className="text-[#8a9a6e]">multiplier</span>
              <span className="text-[#6b6355]"> = </span>
              <span className="text-[#e8e0d4]">clamp(</span>
              <span className="text-[#8a7a6a]">1.0 + demand_score × 2.8 × scarcity_mod × freshness_mod</span>
              <span className="text-[#e8e0d4]">, </span>
              <span className="text-[#6b9a6e]">0.85</span>
              <span className="text-[#e8e0d4]">, </span>
              <span className="text-[#c0392b]">2.80</span>
              <span className="text-[#e8e0d4]">)</span>
            </div>
            <div>
              <span className="text-[#8a9a6e]">final_price</span>
              <span className="text-[#6b6355]"> = </span>
              <span className="text-[#e8e0d4]">base_price × multiplier</span>
            </div>
          </div>
        </div>

        {/* Signal deep-dives */}
        <div>
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4 text-center">The Signals</p>
          <h2 className="font-serif text-4xl text-[#e8e0d4] mb-12 text-center">What Moves the Price</h2>
          <div className="space-y-6">
            {signals.map((sig, i) => {
              const Icon = sig.icon;
              return (
                <div key={sig.key} className={`grid grid-cols-12 gap-6 items-start p-6 border border-[#1a1a1a] rounded-sm hover:border-[#2a2a2a] transition-colors animate-fade-up stagger-${(i % 6) + 1}`}>
                  <div className="col-span-1 flex justify-center pt-1">
                    <div className="w-10 h-10 rounded-sm flex items-center justify-center flex-shrink-0" style={{ background: `${sig.color}15`, border: `1px solid ${sig.color}30` }}>
                      <Icon size={16} style={{ color: sig.color }} strokeWidth={1.5} />
                    </div>
                  </div>
                  <div className="col-span-11">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-serif text-lg text-[#e8e0d4]">{sig.label}</h3>
                      <span className="text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-sm bg-[#1a1a1a] text-[#6b6355]">
                        {sig.weight} weight
                      </span>
                      <code className="text-[10px] text-[#6b6355] font-mono">{sig.feature}</code>
                    </div>
                    <p className="text-[#8a7a6a] font-light leading-relaxed text-sm">{sig.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Badge system */}
        <div>
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4 text-center">Recognition</p>
          <h2 className="font-serif text-4xl text-[#e8e0d4] mb-12 text-center">Badge System</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                badge: "BESTSELLER", cls: "badge-bestseller",
                label: "★ Bestseller",
                desc: "Awarded when purchase_rate exceeds 8% with 500+ total views. The work is actively selling and validating its market value through acquisitions.",
                condition: "purchase_rate > 8% AND views > 500",
              },
              {
                badge: "HOT", cls: "badge-hot",
                label: "🔥 Hot",
                desc: "Triggered by very high cart or wishlist activity, indicating intense collector attention even before formal acquisition. Expect rapid price increases.",
                condition: "cart_rate > 12% OR wishlist_rate > 20%",
              },
              {
                badge: "RISING", cls: "badge-rising",
                label: "↑ Rising",
                desc: "Signals growing momentum: high view volume combined with significant return viewership suggests collectors are in an active deliberation phase.",
                condition: "views_norm > 60% AND repeat_views_ratio > 30%",
              },
              {
                badge: "EXCLUSIVE", cls: "badge-exclusive",
                label: "◆ Exclusive",
                desc: "Applied to unique editions or works with less than 25% of units remaining. Scarcity is itself a price driver — what cannot be replicated appreciates.",
                condition: "available_units < 25% OR edition = Unique",
              },
            ].map(({ badge, cls, label, desc, condition }) => (
              <div key={badge} className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6 space-y-4">
                <div className={`inline-block text-[10px] font-bold tracking-[0.15em] px-3 py-1.5 rounded-sm text-white ${cls}`}>
                  {label}
                </div>
                <p className="text-[#8a7a6a] font-light leading-relaxed text-sm">{desc}</p>
                <div className="border-t border-[#1a1a1a] pt-3">
                  <p className="text-[9px] tracking-widest uppercase text-[#4a4540] mb-1">Trigger condition</p>
                  <code className="text-[11px] text-[#6b6355] font-mono">{condition}</code>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Multiplier range */}
        <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-sm p-10 text-center">
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Boundaries</p>
          <h2 className="font-serif text-4xl text-[#e8e0d4] mb-8">Price Range</h2>
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <p className="font-serif text-4xl text-[#6b6355]">0.85×</p>
              <p className="text-[#4a4540] text-xs tracking-widest uppercase mt-2">Floor</p>
              <p className="text-[#3a3530] text-xs mt-1">No work drops below 85% of base</p>
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-[#6b6355] via-[#c9a96e] to-[#ef4444]" />
            <div className="text-center">
              <p className="font-serif text-4xl text-[#c0392b]">2.80×</p>
              <p className="text-[#4a4540] text-xs tracking-widest uppercase mt-2">Ceiling</p>
              <p className="text-[#3a3530] text-xs mt-1">Maximum 2.8× the base price</p>
            </div>
          </div>
          <p className="text-[#4a4540] text-sm mt-8 max-w-lg mx-auto font-light">
            These guardrails protect both collectors and artists. A work can never be priced into inaccessibility, 
            and it can never be undersold below market floor.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center space-y-6">
          <h2 className="font-serif text-4xl text-[#e8e0d4]">See It in Action</h2>
          <p className="text-[#6b6355] font-light">Every artwork in our gallery has live pricing. The moment you view it, the market responds.</p>
          <Link href="/gallery" className="btn-gold inline-block text-[#0a0a0a] font-semibold py-5 px-12 text-xs tracking-[0.3em] uppercase">
            Enter the Gallery
          </Link>
        </div>
      </section>
    </div>
  );
}
