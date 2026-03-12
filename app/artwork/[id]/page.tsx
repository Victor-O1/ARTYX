"use client";
import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getArtworkById, artworks } from "@/lib/artworks";
import { useStore } from "@/lib/store";
import { PricingPanel } from "@/components/artwork/PricingPanel";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { PricingResult } from "@/lib/pricing";
import { Heart, ShoppingBag, ChevronLeft, TrendingUp, Shield, Truck, Award } from "lucide-react";
import { PriceHistoryChart } from "@/components/artwork/PriceHistoryChart";

export default function ArtworkDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const artwork = getArtworkById(id);

  const initializeArtwork = useStore(s => s.initializeArtwork);
  const getPricing = useStore(s => s.getPricing);
  const recordView = useStore(s => s.recordView);
  const recordEngagedView = useStore(s => s.recordEngagedView);
  const recordRepeatView = useStore(s => s.recordRepeatView);
  const recordTimeSpent = useStore(s => s.recordTimeSpent);
  const addToCart = useStore(s => s.addToCart);
  const toggleWishlist = useStore(s => s.toggleWishlist);
  const isWishlisted = useStore(s => s.isWishlisted);
  const cart = useStore(s => s.cart);

  const [pricing, setPricing] = useState<PricingResult | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [addedToCart, setAddedToCart] = useState(false);
  const [prevPrice, setPrevPrice] = useState<number | null>(null);
  const [priceChanged, setPriceChanged] = useState(false);
  const timeRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const hasViewed = useRef(false);

  useEffect(() => {
    if (!artwork) return;
    initializeArtwork(id);
    
    // Record view
    const alreadyViewed = sessionStorage.getItem(`viewed-${id}`);
    if (alreadyViewed) {
      recordRepeatView(id);
    } else {
      recordView(id);
      recordEngagedView(id); // opening the detail page = engaged view
      sessionStorage.setItem(`viewed-${id}`, "1");
    }
    hasViewed.current = true;
    startTimeRef.current = Date.now();

    return () => {
      // Record time spent on unmount
      const seconds = Math.round((Date.now() - startTimeRef.current) / 1000);
      if (seconds > 3) recordTimeSpent(id, seconds);
    };
  }, [id, artwork]);

  // Poll pricing
  useEffect(() => {
    const interval = setInterval(() => {
      const p = getPricing(id);
      if (p) {
        setPricing(prev => {
          if (prev && prev.currentPrice !== p.currentPrice) {
            setPrevPrice(prev.currentPrice);
            setPriceChanged(true);
            setTimeout(() => setPriceChanged(false), 800);
          }
          return p;
        });
      }
    }, 100);
    return () => clearInterval(interval);
  }, [id, getPricing]);

  useEffect(() => {
    const inCart = cart.some(i => i.artworkId === id);
    setAddedToCart(inCart);
  }, [cart, id]);

  if (!artwork) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="font-serif text-3xl text-[#3a3530] mb-4">Work Not Found</p>
          <Link href="/gallery" className="text-[#c9a96e] text-sm tracking-widest uppercase">Return to Gallery</Link>
        </div>
      </div>
    );
  }

  const wishlisted = isWishlisted(id);
  const related = artworks.filter(a => a.id !== id && (a.category === artwork.category || a.artist === artwork.artist)).slice(0, 4);
  const currentPrice = pricing?.currentPrice ?? artwork.basePrice;

  const handleAddToCart = () => {
    if (addedToCart) {
      const event = new CustomEvent("openCart");
      window.dispatchEvent(event);
    } else {
      addToCart(id, currentPrice);
      setAddedToCart(true);
    }
  };

  const badgeLabels: Record<string, string> = {
    hot: "🔥 HOT",
    bestseller: "★ BESTSELLER",
    rising: "↑ RISING",
    exclusive: "◆ EXCLUSIVE",
  };

  return (
    <div className="min-h-screen pt-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-12 text-xs tracking-widest uppercase">
          <Link href="/gallery" className="flex items-center gap-1 text-[#6b6355] hover:text-[#c9a96e] transition-colors">
            <ChevronLeft size={12} /> Gallery
          </Link>
          <span className="text-[#2a2a2a]">/</span>
          <span className="text-[#c9a96e] capitalize">{artwork.category}</span>
          <span className="text-[#2a2a2a]">/</span>
          <span className="text-[#4a4540]">{artwork.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Images - left */}
          <div className="lg:col-span-7 space-y-4">
            {/* Main image */}
            <div className="relative img-reveal aspect-[4/5] bg-[#111111] rounded-sm overflow-hidden">
              <img
                src={artwork.images[activeImage] ?? artwork.image}
                alt={artwork.title}
                className="w-full h-full object-cover"
              />
              
              {pricing?.badge && (
                <div className={`absolute top-4 left-4 text-[10px] font-bold tracking-[0.15em] px-3 py-1.5 rounded-sm text-white ${
                  pricing.badge === "hot" ? "badge-hot" :
                  pricing.badge === "bestseller" ? "badge-bestseller" :
                  pricing.badge === "rising" ? "badge-rising" : "badge-exclusive"
                }`}>
                  {badgeLabels[pricing.badge]}
                </div>
              )}

              {/* Price spike overlay */}
              {pricing && pricing.percentageChange > 10 && (
                <div className="absolute top-4 right-4 bg-[#0a0a0a]/80 backdrop-blur-sm border border-[#4ade80]/30 px-3 py-2 rounded-sm">
                  <div className="flex items-center gap-1.5">
                    <TrendingUp size={12} className="text-[#4ade80]" />
                    <span className="text-[#4ade80] text-xs font-bold">+{pricing.percentageChange}% vs base</span>
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {artwork.images.length > 1 && (
              <div className="flex gap-3">
                {artwork.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-sm overflow-hidden border-2 transition-all ${
                      activeImage === i ? "border-[#c9a96e]" : "border-transparent opacity-50 hover:opacity-80"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info + Buy - right */}
          <div className="lg:col-span-5 space-y-8">
            {/* Title block */}
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-[#c9a96e] mb-3">{artwork.category} · {artwork.year}</p>
              <h1 className="font-serif text-4xl lg:text-5xl text-[#e8e0d4] leading-tight mb-2">{artwork.title}</h1>
              <p className="text-[#8a7a6a] text-sm tracking-widest uppercase">{artwork.artist}</p>
            </div>

            <div className="divider-gold" />

            {/* Price block */}
            <div className="bg-[#0e0e0e] border border-[#1e1e1e] rounded-sm p-6">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] tracking-[0.3em] uppercase text-[#6b6355] mb-1">Current Market Price</p>
                  <div className={`font-serif text-4xl text-[#c9a96e] ${priceChanged ? "price-change" : ""}`}>
                    ${currentPrice.toLocaleString()}
                  </div>
                </div>
                {pricing && pricing.percentageChange !== 0 && (
                  <div className={`text-right ${pricing.percentageChange > 0 ? "text-[#4ade80]" : "text-[#ef4444]"}`}>
                    <div className="flex items-center gap-1 justify-end">
                      <TrendingUp size={14} />
                      <span className="font-bold text-lg">{pricing.percentageChange > 0 ? "+" : ""}{pricing.percentageChange}%</span>
                    </div>
                    <p className="text-xs opacity-70">vs. base ${artwork.basePrice.toLocaleString()}</p>
                  </div>
                )}
              </div>
              {prevPrice && priceChanged && (
                <p className="text-[#6b6355] text-xs mt-1">
                  Previous: <span className="line-through">${prevPrice.toLocaleString()}</span>
                </p>
              )}
              <p className="text-[#4a4540] text-[10px] mt-3">
                Prices update in real time based on collector demand. Locked at checkout.
              </p>
            </div>

            {/* Edition info */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Edition", value: artwork.edition },
                { label: "Medium", value: artwork.medium },
                { label: "Dimensions", value: artwork.dimensions },
                { label: "Availability", value: `${artwork.availableUnits} of ${artwork.totalUnits}` },
              ].map(({ label, value }) => (
                <div key={label} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-sm p-3">
                  <p className="text-[9px] tracking-[0.2em] uppercase text-[#6b6355] mb-1">{label}</p>
                  <p className="text-[#c9b87a] text-xs font-light">{value}</p>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <button
                onClick={handleAddToCart}
                className={`w-full py-4 text-xs tracking-[0.25em] uppercase font-semibold transition-all flex items-center justify-center gap-3 ${
                  addedToCart
                    ? "bg-[#1a1a1a] border border-[#c9a96e] text-[#c9a96e] hover:bg-[#c9a96e]/10"
                    : "btn-gold text-[#0a0a0a]"
                }`}
              >
                <ShoppingBag size={16} strokeWidth={1.5} />
                {addedToCart ? "View in Collection" : "Acquire This Work"}
              </button>
              <button
                onClick={() => toggleWishlist(id)}
                className={`w-full py-3 border text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-2 transition-all ${
                  wishlisted
                    ? "border-[#c9a96e]/50 text-[#c9a96e] bg-[#c9a96e]/5"
                    : "border-[#1e1e1e] text-[#6b6355] hover:border-[#3a3530] hover:text-[#8a7a6a]"
                }`}
              >
                <Heart size={14} className={wishlisted ? "fill-[#c9a96e]" : ""} />
                {wishlisted ? "Saved to Collection" : "Save to Wishlist"}
              </button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Shield, label: "Authenticated" },
                { icon: Truck, label: "White Glove Delivery" },
                { icon: Award, label: "Certified Provenance" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 text-center">
                  <Icon size={16} className="text-[#c9a96e]" strokeWidth={1.5} />
                  <span className="text-[9px] tracking-widest uppercase text-[#6b6355]">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Story section */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">The Story</p>
              <h2 className="font-serif text-3xl text-[#e8e0d4] mb-6">About This Work</h2>
              <div className="divider-gold mb-8" />
              <p className="text-[#8a7a6a] font-light leading-[1.9] text-base">{artwork.story}</p>
            </div>

            {/* Artist */}
            <div className="border border-[#1a1a1a] rounded-sm p-6">
              <p className="text-[9px] tracking-[0.3em] uppercase text-[#6b6355] mb-3">About the Artist</p>
              <h3 className="font-serif text-xl text-[#c9a96e] mb-3">{artwork.artist}</h3>
              <p className="text-[#8a7a6a] font-light text-sm leading-relaxed">{artwork.artistBio}</p>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {artwork.tags.map(tag => (
                <span key={tag} className="text-[10px] tracking-widest uppercase px-3 py-1.5 border border-[#1e1e1e] text-[#6b6355] rounded-sm">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Pricing panel + history */}
          <div className="lg:col-span-5 space-y-6">
            {pricing && <PricingPanel pricing={pricing} />}
            <PriceHistoryChart
              artworkId={id}
              basePrice={artwork.basePrice}
              currentPrice={pricing?.currentPrice ?? artwork.basePrice}
            />
          </div>
        </div>

        {/* Related works */}
        {related.length > 0 && (
          <div className="mt-32">
            <div className="mb-12">
              <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Discover More</p>
              <h2 className="font-serif text-3xl text-[#e8e0d4]">Related Works</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map((aw, i) => (
                <ArtworkCard key={aw.id} artwork={aw} index={i} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
