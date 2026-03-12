"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { TrendingUp, TrendingDown } from "lucide-react";
import { artworks } from "@/lib/artworks";

interface Alert {
  id: string;
  artworkId: string;
  from: number;
  to: number;
  pct: number;
  timestamp: number;
}

export function PriceAlertToast() {
  const priceAlerts = useStore(s => s.priceAlerts);
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    Object.entries(priceAlerts).forEach(([artworkId, alert]) => {
      const pct = Math.round(((alert.to - alert.from) / alert.from) * 100);
      if (Math.abs(pct) < 1) return;
      
      const id = `${artworkId}-${alert.timestamp}`;
      setActiveAlerts(prev => {
        if (prev.find(a => a.id === id)) return prev;
        return [...prev.slice(-2), { id, artworkId, from: alert.from, to: alert.to, pct, timestamp: alert.timestamp }];
      });

      setTimeout(() => {
        setActiveAlerts(prev => prev.filter(a => a.id !== id));
      }, 5000);
    });
  }, [priceAlerts]);

  if (activeAlerts.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-6 z-50 space-y-3">
      {activeAlerts.map(alert => {
        const artwork = artworks.find(a => a.id === alert.artworkId);
        const isUp = alert.pct > 0;
        return (
          <div
            key={alert.id}
            className="animate-slide-right bg-[#111111] border border-[#2a2a2a] rounded-sm p-4 max-w-sm shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 ${isUp ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                {isUp ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
              </div>
              <div className="flex-1">
                <p className="text-xs tracking-widest uppercase text-[#8a7a6a] mb-1">Live Price Update</p>
                <p className="font-serif text-sm text-[#e8e0d4]">{artwork?.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[#6b6355] text-xs line-through">${alert.from.toLocaleString()}</span>
                  <span className={`font-semibold text-sm ${isUp ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                    ${alert.to.toLocaleString()}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${isUp ? "bg-[#4ade80]/10 text-[#4ade80]" : "bg-[#ef4444]/10 text-[#ef4444]"}`}>
                    {isUp ? "+" : ""}{alert.pct}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
