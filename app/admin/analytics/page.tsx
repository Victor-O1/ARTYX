"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { artworks } from "@/lib/artworks";
import { TrendingUp, TrendingDown, Minus, Activity } from "lucide-react";

export default function AdminAnalyticsPage() {
  const artworkStates = useStore(s => s.artworkStates);
  const initializeArtwork = useStore(s => s.initializeArtwork);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    artworks.forEach(aw => initializeArtwork(aw.id));
    const interval = setInterval(() => setTick(t => t + 1), 500);
    return () => clearInterval(interval);
  }, [initializeArtwork]);

  const rows = artworks.map(aw => {
    const state = artworkStates[aw.id];
    const p = state?.pricing;
    const m = state?.metrics;
    return { aw, p, m };
  }).filter(r => r.p != null);

  const totalMarketValue = rows.reduce((s, r) => s + (r.p?.currentPrice ?? 0), 0);
  const avgMultiplier = rows.length > 0
    ? rows.reduce((s, r) => s + (r.p?.multiplier ?? 1), 0) / rows.length
    : 1;

  return (
    <div className="p-10 space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[#6b6355] text-[10px] tracking-[0.3em] uppercase mb-1">Live Intelligence</p>
          <h1 className="font-serif text-4xl text-[#e8e0d4]">Pricing Analytics</h1>
        </div>
        <div className="flex items-center gap-2 text-[#4ade80] text-xs">
          <Activity size={12} className="animate-pulse" />
          <span className="tracking-widest uppercase">Live</span>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Market Value", value: `$${totalMarketValue.toLocaleString()}` },
          { label: "Avg. Multiplier", value: `${avgMultiplier.toFixed(2)}×` },
          { label: "Hot Items", value: rows.filter(r => r.p?.badge === "hot" || r.p?.badge === "bestseller").length },
          { label: "High Demand", value: rows.filter(r => r.p?.demandLevel === "high" || r.p?.demandLevel === "extreme").length },
        ].map(({ label, value }) => (
          <div key={label} className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-5">
            <p className="font-serif text-2xl text-[#c9a96e]">{value}</p>
            <p className="text-[#4a4540] text-[10px] tracking-widest uppercase mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Full analytics table */}
      <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm overflow-hidden">
        <div className="p-6 border-b border-[#1a1a1a]">
          <h2 className="font-serif text-xl text-[#e8e0d4]">Live Pricing Matrix</h2>
          <p className="text-[#4a4540] text-xs mt-1">All 8 behavioral signals for every artwork, updating in real time</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#141414]">
                {["Artwork", "Base", "Current", "Multiplier", "Δ%", "Views", "Wishlist%", "Cart%", "Purchase%", "Scarcity", "Demand", "Badge"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-[9px] tracking-[0.15em] uppercase text-[#3a3530] whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ aw, p, m }) => {
                if (!p || !m) return null;
                const pct = p.percentageChange;
                return (
                  <tr key={aw.id} className="border-b border-[#0e0e0e] hover:bg-[#111111] transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={aw.image} alt="" className="w-8 h-8 object-cover rounded-sm flex-shrink-0" />
                        <span className="font-serif text-[#e8e0d4] text-xs whitespace-nowrap max-w-[120px] truncate">{aw.title}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#6b6355]">${aw.basePrice.toLocaleString()}</td>
                    <td className="px-4 py-3 font-serif text-[#c9a96e]">${p.currentPrice.toLocaleString()}</td>
                    <td className="px-4 py-3 text-[#e8e0d4]">{p.multiplier.toFixed(3)}×</td>
                    <td className="px-4 py-3">
                      <div className={`flex items-center gap-1 ${pct > 0 ? "text-[#4ade80]" : pct < 0 ? "text-[#ef4444]" : "text-[#6b6355]"}`}>
                        {pct > 0 ? <TrendingUp size={10} /> : pct < 0 ? <TrendingDown size={10} /> : <Minus size={10} />}
                        <span className="font-medium">{pct > 0 ? "+" : ""}{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[#8a7a6a]">{m.views.toLocaleString()}</td>
                    <td className="px-4 py-3 text-[#8a7a6a]">{(p.features.wishlist_rate * 100).toFixed(1)}%</td>
                    <td className="px-4 py-3 text-[#8a7a6a]">{(p.features.cart_rate * 100).toFixed(1)}%</td>
                    <td className="px-4 py-3 text-[#8a7a6a]">{(p.features.purchase_rate * 100).toFixed(1)}%</td>
                    <td className="px-4 py-3">
                      <div className="w-16 h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#c9a96e] rounded-full"
                          style={{ width: `${Math.round((1 - p.features.available_units_ratio) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-sm ${
                        p.demandLevel === "extreme" ? "bg-[#c0392b]/20 text-[#c0392b]" :
                        p.demandLevel === "high" ? "bg-[#c9a96e]/20 text-[#c9a96e]" :
                        p.demandLevel === "moderate" ? "bg-[#6b9a6e]/20 text-[#6b9a6e]" :
                        "bg-[#1a1a1a] text-[#4a4540]"
                      }`}>
                        {p.demandLevel}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.badge ? (
                        <span className={`text-[9px] tracking-widest uppercase px-2 py-0.5 rounded-sm text-white ${
                          p.badge === "hot" ? "badge-hot" :
                          p.badge === "bestseller" ? "badge-bestseller" :
                          p.badge === "rising" ? "badge-rising" : "badge-exclusive"
                        }`}>
                          {p.badge}
                        </span>
                      ) : (
                        <span className="text-[#2a2a2a]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feature weight explanation */}
      <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6">
        <h2 className="font-serif text-xl text-[#e8e0d4] mb-4">Pricing Engine Weights</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Purchase Rate", weight: 25, color: "bg-[#c9a96e]" },
            { label: "Cart Rate", weight: 20, color: "bg-[#a07840]" },
            { label: "Wishlist Rate", weight: 18, color: "bg-[#8a6a30]" },
            { label: "View Volume", weight: 12, color: "bg-[#6b5a2a]" },
            { label: "Avg. Time", weight: 10, color: "bg-[#4a4020]" },
            { label: "Return Views", weight: 8, color: "bg-[#3a3018]" },
            { label: "Scarcity", weight: 7, color: "bg-[#2a2010]" },
            { label: "Freshness", weight: "modifier", color: "bg-[#1a1a1a]" },
          ].map(({ label, weight, color }) => (
            <div key={label} className="space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-[#8a7a6a]">{label}</span>
                <span className="text-[#c9a96e]">{weight}{typeof weight === "number" ? "%" : ""}</span>
              </div>
              <div className="h-1 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${color}`}
                  style={{ width: typeof weight === "number" ? `${weight * 4}%` : "20%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
