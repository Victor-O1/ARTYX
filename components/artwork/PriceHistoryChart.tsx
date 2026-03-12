"use client";
import { useEffect, useState, useRef } from "react";
import { supabase, PriceHistoryRow } from "@/lib/supabase/client";
import { fetchPriceHistory } from "@/lib/supabase/queries";
import { TrendingUp, TrendingDown, Minus, Activity } from "lucide-react";

interface PriceHistoryChartProps {
  artworkId: string;
  basePrice: number;
  currentPrice: number;
}

const EVENT_LABELS: Record<string, string> = {
  init: "Listed",
  view: "Viewed",
  engaged_view: "Opened",
  wishlist: "Wishlisted",
  cart: "Added to Cart",
  purchase: "Purchased",
  repeat_view: "Return Visit",
};

const EVENT_COLORS: Record<string, string> = {
  init: "#4a4540",
  view: "#6b6355",
  engaged_view: "#7a9a8a",
  wishlist: "#c9a96e",
  cart: "#e8a430",
  purchase: "#4ade80",
  repeat_view: "#9a7a9a",
};

export function PriceHistoryChart({ artworkId, basePrice, currentPrice }: PriceHistoryChartProps) {
  const [history, setHistory] = useState<PriceHistoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Load initial history
  useEffect(() => {
    let mounted = true;
    fetchPriceHistory(artworkId, 60).then(rows => {
      if (mounted) { setHistory(rows); setLoading(false); }
    }).catch(() => setLoading(false));
    return () => { mounted = false; };
  }, [artworkId]);

  // Subscribe to new price_history rows via Realtime
  useEffect(() => {
    const channel = supabase
      .channel(`price_history:${artworkId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "price_history",
          filter: `artwork_id=eq.${artworkId}`,
        },
        (payload) => {
          setHistory(prev => [...prev.slice(-59), payload.new as PriceHistoryRow]);
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [artworkId]);

  if (loading) {
    return (
      <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6 flex items-center justify-center h-48">
        <div className="flex items-center gap-2 text-[#4a4540] text-xs tracking-widest uppercase">
          <Activity size={14} className="animate-pulse text-[#c9a96e]" />
          Loading price history...
        </div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6">
        <div className="flex items-center gap-2 mb-3">
          <p className="text-[9px] tracking-[0.25em] uppercase text-[#6b6355]">Price History</p>
          <div className="flex items-center gap-1 text-[10px] text-[#4ade80]">
            <Activity size={10} className="animate-pulse" />
            <span className="tracking-widest uppercase">Live</span>
          </div>
        </div>
        <p className="text-[#4a4540] text-sm text-center py-8 font-serif">
          Interact with this artwork to generate price history
        </p>
        <p className="text-[#3a3530] text-xs text-center">
          Wishlist, cart, or purchase events will appear here in real time
        </p>
      </div>
    );
  }

  // Build chart data
  const prices = history.map(h => h.price);
  const minP = Math.min(...prices, basePrice) * 0.97;
  const maxP = Math.max(...prices, currentPrice) * 1.03;
  const range = maxP - minP || 1;

  const W = 600;
  const H = 140;
  const PAD = { top: 12, right: 16, bottom: 20, left: 60 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  const toX = (i: number) => PAD.left + (i / Math.max(history.length - 1, 1)) * chartW;
  const toY = (p: number) => PAD.top + (1 - (p - minP) / range) * chartH;

  // Build SVG path
  const pathD = history.map((h, i) =>
    `${i === 0 ? "M" : "L"} ${toX(i).toFixed(1)} ${toY(h.price).toFixed(1)}`
  ).join(" ");

  // Area fill path
  const areaD = pathD +
    ` L ${toX(history.length - 1).toFixed(1)} ${(PAD.top + chartH).toFixed(1)}` +
    ` L ${toX(0).toFixed(1)} ${(PAD.top + chartH).toFixed(1)} Z`;

  const priceChange = history.length >= 2
    ? ((history[history.length - 1].price - history[0].price) / history[0].price) * 100
    : 0;
  const isUp = priceChange >= 0;

  // Y-axis labels
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(t => ({
    y: PAD.top + (1 - t) * chartH,
    label: `$${Math.round(minP + t * range).toLocaleString()}`,
  }));

  const hovered = hoveredIdx !== null ? history[hoveredIdx] : null;

  return (
    <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <p className="text-[9px] tracking-[0.25em] uppercase text-[#6b6355]">Price History</p>
          <div className="flex items-center gap-1 text-[10px] text-[#4ade80]">
            <Activity size={10} className="animate-pulse" />
            <span className="tracking-widest uppercase">Live</span>
          </div>
        </div>
        <div className={`flex items-center gap-1 text-sm font-medium ${isUp ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
          {isUp ? <TrendingUp size={14} /> : priceChange < 0 ? <TrendingDown size={14} /> : <Minus size={14} />}
          <span>{isUp ? "+" : ""}{priceChange.toFixed(1)}%</span>
          <span className="text-[#4a4540] text-xs font-normal ml-1">since first event</span>
        </div>
      </div>

      {/* SVG Chart */}
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          style={{ height: "160px" }}
          onMouseLeave={() => setHoveredIdx(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * W;
            const chartX = x - PAD.left;
            const idx = Math.round((chartX / chartW) * (history.length - 1));
            setHoveredIdx(Math.max(0, Math.min(history.length - 1, idx)));
          }}
        >
          <defs>
            <linearGradient id={`grad-${artworkId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isUp ? "#4ade80" : "#ef4444"} stopOpacity="0.15" />
              <stop offset="100%" stopColor={isUp ? "#4ade80" : "#ef4444"} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {yTicks.map(tick => (
            <g key={tick.label}>
              <line
                x1={PAD.left} y1={tick.y} x2={W - PAD.right} y2={tick.y}
                stroke="#1a1a1a" strokeWidth="1"
              />
              <text x={PAD.left - 6} y={tick.y + 4} textAnchor="end"
                fill="#3a3530" fontSize="9" fontFamily="Montserrat,sans-serif">
                {tick.label}
              </text>
            </g>
          ))}

          {/* Base price reference line */}
          <line
            x1={PAD.left} y1={toY(basePrice)}
            x2={W - PAD.right} y2={toY(basePrice)}
            stroke="#c9a96e" strokeWidth="1" strokeDasharray="4,4" opacity="0.4"
          />
          <text x={W - PAD.right + 4} y={toY(basePrice) + 4}
            fill="#c9a96e" fontSize="8" fontFamily="Montserrat,sans-serif" opacity="0.6">
            base
          </text>

          {/* Area fill */}
          <path d={areaD} fill={`url(#grad-${artworkId})`} />

          {/* Line */}
          <path
            d={pathD}
            fill="none"
            stroke={isUp ? "#4ade80" : "#ef4444"}
            strokeWidth="1.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Event dots */}
          {history.map((h, i) => {
            const isHovered = hoveredIdx === i;
            const color = EVENT_COLORS[h.trigger_event] ?? "#c9a96e";
            return (
              <circle
                key={h.id}
                cx={toX(i)}
                cy={toY(h.price)}
                r={isHovered ? 5 : h.trigger_event === "purchase" || h.trigger_event === "cart" ? 3.5 : 2.5}
                fill={isHovered ? color : "#0e0e0e"}
                stroke={color}
                strokeWidth={isHovered ? 2 : 1.5}
                style={{ transition: "r 0.15s ease" }}
              />
            );
          })}

          {/* Hover vertical line */}
          {hoveredIdx !== null && (
            <line
              x1={toX(hoveredIdx)} y1={PAD.top}
              x2={toX(hoveredIdx)} y2={PAD.top + chartH}
              stroke="#c9a96e" strokeWidth="1" strokeDasharray="3,3" opacity="0.5"
            />
          )}
        </svg>

        {/* Hover tooltip */}
        {hovered && hoveredIdx !== null && (
          <div
            className="absolute pointer-events-none bg-[#111111] border border-[#2a2a2a] rounded-sm px-3 py-2 text-xs shadow-2xl z-10"
            style={{
              left: `${Math.min(75, (hoveredIdx / Math.max(history.length - 1, 1)) * 100)}%`,
              top: "4px",
              transform: hoveredIdx > history.length * 0.75 ? "translateX(-110%)" : "translateX(8px)",
            }}
          >
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: EVENT_COLORS[hovered.trigger_event] ?? "#c9a96e" }}
              />
              <span className="text-[#8a7a6a] tracking-widest uppercase text-[9px]">
                {EVENT_LABELS[hovered.trigger_event] ?? hovered.trigger_event}
              </span>
            </div>
            <p className="font-serif text-[#c9a96e] text-base">${Number(hovered.price).toLocaleString()}</p>
            <p className="text-[#4a4540] text-[9px] mt-0.5">{hovered.multiplier}× multiplier</p>
            <p className="text-[#3a3530] text-[9px]">
              {new Date(hovered.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        )}
      </div>

      {/* Event legend */}
      <div className="flex flex-wrap gap-3 pt-2 border-t border-[#141414]">
        {Object.entries(EVENT_LABELS).filter(([k]) => k !== "view" && k !== "init").map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: EVENT_COLORS[key] }} />
            <span className="text-[9px] tracking-widest uppercase text-[#4a4540]">{label}</span>
          </div>
        ))}
      </div>

      {/* Recent events list */}
      {history.length > 0 && (
        <div className="space-y-1 max-h-32 overflow-y-auto pt-2 border-t border-[#141414]">
          {[...history].reverse().slice(0, 8).map((h) => (
            <div key={h.id} className="flex items-center justify-between text-xs py-0.5">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: EVENT_COLORS[h.trigger_event] ?? "#c9a96e" }} />
                <span className="text-[#6b6355] tracking-wider">
                  {EVENT_LABELS[h.trigger_event] ?? h.trigger_event}
                </span>
              </div>
              <div className="flex items-center gap-3 text-right">
                <span className="font-serif text-[#c9a96e]">${Number(h.price).toLocaleString()}</span>
                <span className="text-[#3a3530] text-[10px]">
                  {new Date(h.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
