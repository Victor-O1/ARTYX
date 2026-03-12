"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Artwork } from "@/lib/artworks";
import { Heart, TrendingUp } from "lucide-react";

interface ArtworkCardProps {
  artwork: Artwork;
  index?: number;
}

const badgeLabels = {
  hot: "🔥 HOT",
  bestseller: "★ BESTSELLER",
  rising: "↑ RISING",
  exclusive: "◆ EXCLUSIVE",
};

export function ArtworkCard({ artwork, index = 0 }: ArtworkCardProps) {
  const initializeArtwork = useStore(s => s.initializeArtwork);
  const getPricing = useStore(s => s.getPricing);
  const toggleWishlist = useStore(s => s.toggleWishlist);
  const isWishlisted = useStore(s => s.isWishlisted);
  const recordView = useStore(s => s.recordView);
  
  const [pricing, setPricing] = useState(getPricing(artwork.id));
  const [priceAnimating, setPriceAnimating] = useState(false);
  const prevPriceRef = useRef<number | null>(null);
  const hasRecordedView = useRef(false);

  useEffect(() => {
    initializeArtwork(artwork.id).catch(() => {});
  }, [artwork.id, initializeArtwork]);

  // Subscribe to pricing changes
  useEffect(() => {
    const interval = setInterval(() => {
      const p = getPricing(artwork.id);
      if (p) {
        if (prevPriceRef.current !== null && prevPriceRef.current !== p.currentPrice) {
          setPriceAnimating(true);
          setTimeout(() => setPriceAnimating(false), 700);
        }
        prevPriceRef.current = p.currentPrice;
        setPricing(p);
      }
    }, 200);
    return () => clearInterval(interval);
  }, [artwork.id, getPricing]);

  const handleMouseEnter = () => {
    if (!hasRecordedView.current) {
      hasRecordedView.current = true;
      recordView(artwork.id);
    }
  };

  const wishlisted = isWishlisted(artwork.id);

  const delayClass = ["stagger-1","stagger-2","stagger-3","stagger-4","stagger-5","stagger-6"][index % 6];

  return (
    <div
      className={`art-card group animate-fade-up ${delayClass}`}
      onMouseEnter={handleMouseEnter}
    >
      <Link href={`/artwork/${artwork.id}`} className="block">
        {/* Image */}
        <div className="relative img-reveal aspect-[3/4] bg-[#111111] rounded-sm overflow-hidden">
          <img
            src={artwork.image}
            alt={artwork.title}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {/* Badge */}
          {pricing?.badge && (
            <div className={`absolute top-3 left-3 text-[9px] font-bold tracking-[0.15em] px-2 py-1 rounded-sm text-white ${
              pricing.badge === "hot" ? "badge-hot" :
              pricing.badge === "bestseller" ? "badge-bestseller" :
              pricing.badge === "rising" ? "badge-rising" : "badge-exclusive"
            }`}>
              {badgeLabels[pricing.badge]}
            </div>
          )}

          {/* Price spike indicator */}
          {pricing && pricing.percentageChange > 5 && (
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-[#0a0a0a]/80 backdrop-blur-sm px-2 py-1 rounded-sm">
              <TrendingUp size={10} className="text-[#4ade80]" />
              <span className="text-[#4ade80] text-[9px] font-bold">+{pricing.percentageChange}%</span>
            </div>
          )}

          {/* Wishlist button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist(artwork.id);
            }}
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-[#0a0a0a]/80 backdrop-blur-sm p-2 rounded-full"
          >
            <Heart
              size={14}
              className={wishlisted ? "fill-[#c9a96e] text-[#c9a96e]" : "text-[#8a7a6a]"}
            />
          </button>
        </div>
      </Link>

      {/* Info */}
      <div className="mt-4 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/artwork/${artwork.id}`}>
              <h3 className="font-serif text-base text-[#e8e0d4] hover:text-[#c9a96e] transition-colors truncate">
                {artwork.title}
              </h3>
            </Link>
            <p className="text-[#6b6355] text-[11px] tracking-[0.15em] uppercase">{artwork.artist}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className={`font-serif text-base text-[#c9a96e] ${priceAnimating ? "price-change" : ""}`}>
              ${pricing?.currentPrice.toLocaleString() ?? artwork.basePrice.toLocaleString()}
            </p>
            {pricing && pricing.percentageChange !== 0 && (
              <p className={`text-[10px] font-medium ${pricing.percentageChange > 0 ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                {pricing.percentageChange > 0 ? "+" : ""}{pricing.percentageChange}%
              </p>
            )}
          </div>
        </div>
        <p className="text-[#4a4540] text-[11px] capitalize tracking-wider">{artwork.category} · {artwork.edition}</p>
      </div>
    </div>
  );
}
