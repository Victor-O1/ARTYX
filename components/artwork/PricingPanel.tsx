"use client";
import { PricingResult } from "@/lib/pricing";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface PricingPanelProps {
  pricing: PricingResult;
}

export function PricingPanel({ pricing }: PricingPanelProps) {
  const { signals, features, demandLevel, badge, percentageChange, multiplier } = pricing;

  const demandColors = {
    low: { bar: "bg-[#4a4540]", text: "text-[#6b6355]", label: "LOW DEMAND" },
    moderate: { bar: "bg-[#6b7a5f]", text: "text-[#8a9a6e]", label: "MODERATE" },
    high: { bar: "bg-[#c9a96e]", text: "text-[#c9a96e]", label: "HIGH DEMAND" },
    extreme: { bar: "bg-gradient-to-r from-[#c9a96e] to-[#ef4444]", text: "text-[#ef4444]", label: "EXTREME DEMAND" },
  };

  const dc = demandColors[demandLevel];

  const demandPercent = Math.min(100, Math.round(
    (features.wishlist_rate * 20 + features.cart_rate * 25 + features.purchase_rate * 30 + features.views_norm * 15 + features.repeat_views_ratio * 10) * 100
  ));

  return (
    <div className="bg-[#0e0e0e] border border-[#1e1e1e] rounded-sm p-6 space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h3 className="text-[10px] tracking-[0.25em] uppercase text-[#6b6355]">Live Market Intelligence</h3>
          <div className={`text-[9px] font-bold tracking-[0.2em] px-2 py-0.5 rounded-sm ${
            badge === "hot" ? "badge-hot text-white" :
            badge === "bestseller" ? "badge-bestseller text-white" :
            badge === "rising" ? "badge-rising text-white" :
            badge === "exclusive" ? "badge-exclusive text-white" :
            "bg-[#1a1a1a] text-[#6b6355]"
          }`}>
            {badge ? badge.toUpperCase() : "LISTED"}
          </div>
        </div>
        <div className="divider-gold mt-3" />
      </div>

      {/* Price multiplier display */}
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1 bg-[#111111] rounded-sm p-3 text-center">
          <p className="text-[#6b6355] text-[9px] tracking-widest uppercase mb-1">Multiplier</p>
          <p className="font-serif text-xl text-[#c9a96e]">{multiplier.toFixed(2)}×</p>
        </div>
        <div className="col-span-1 bg-[#111111] rounded-sm p-3 text-center">
          <p className="text-[#6b6355] text-[9px] tracking-widest uppercase mb-1">Vs. Base</p>
          <div className="flex items-center justify-center gap-1">
            {percentageChange > 0 ? (
              <TrendingUp size={12} className="text-[#4ade80]" />
            ) : percentageChange < 0 ? (
              <TrendingDown size={12} className="text-[#ef4444]" />
            ) : (
              <Minus size={12} className="text-[#6b6355]" />
            )}
            <p className={`font-serif text-xl ${percentageChange > 0 ? "text-[#4ade80]" : percentageChange < 0 ? "text-[#ef4444]" : "text-[#6b6355]"}`}>
              {percentageChange > 0 ? "+" : ""}{percentageChange}%
            </p>
          </div>
        </div>
        <div className="col-span-1 bg-[#111111] rounded-sm p-3 text-center">
          <p className="text-[#6b6355] text-[9px] tracking-widest uppercase mb-1">Demand</p>
          <p className={`font-serif text-sm font-medium ${dc.text}`}>{dc.label}</p>
        </div>
      </div>

      {/* Demand meter */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-[9px] tracking-widest uppercase text-[#6b6355]">Demand Index</span>
          <span className="text-[#c9a96e] text-xs font-medium">{demandPercent}%</span>
        </div>
        <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full demand-bar transition-all duration-1000 ${dc.bar}`}
            style={{ width: `${demandPercent}%` }}
          />
        </div>
      </div>

      {/* Feature bars - all 8 */}
      <div className="space-y-3">
        <h4 className="text-[9px] tracking-[0.25em] uppercase text-[#6b6355]">Behavioral Analytics</h4>
        {[
          { key: "views_norm", label: "View Volume", value: features.views_norm },
          { key: "wishlist_rate", label: "Wishlist Rate", value: features.wishlist_rate },
          { key: "cart_rate", label: "Cart Conversion", value: features.cart_rate },
          { key: "purchase_rate", label: "Purchase Rate", value: features.purchase_rate },
          { key: "avg_time_norm", label: "Engagement Depth", value: features.avg_time_norm },
          { key: "repeat_views_ratio", label: "Return Viewership", value: features.repeat_views_ratio },
          { key: "available_units_ratio", label: "Scarcity (inv.)", value: 1 - features.available_units_ratio },
          { key: "days_since_release_norm", label: "Freshness (inv.)", value: 1 - features.days_since_release_norm },
        ].map(f => (
          <div key={f.key}>
            <div className="flex justify-between items-center mb-1">
              <span className="text-[#8a7a6a] text-[10px]">{f.label}</span>
              <span className="text-[#c9a96e] text-[10px] font-medium">{Math.round(f.value * 100)}%</span>
            </div>
            <div className="h-0.5 bg-[#1a1a1a] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#c9a96e]/50 to-[#c9a96e] rounded-full demand-bar"
                style={{ width: `${Math.round(f.value * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Signals */}
      <div className="space-y-2">
        <h4 className="text-[9px] tracking-[0.25em] uppercase text-[#6b6355]">Market Signals</h4>
        {signals.map(signal => (
          <div key={signal.label} className="flex items-start justify-between gap-4 py-2 border-b border-[#141414]">
            <div className="flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                signal.impact === "positive" ? "bg-[#4ade80]" :
                signal.impact === "negative" ? "bg-[#ef4444]" : "bg-[#6b6355]"
              }`} />
              <span className="text-[#8a7a6a] text-[11px]">{signal.label}</span>
            </div>
            <span className="text-[#e8e0d4] text-[11px] text-right flex-shrink-0">{signal.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
