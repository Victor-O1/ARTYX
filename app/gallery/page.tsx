"use client";
import { useState } from "react";
import { artworks, categories } from "@/lib/artworks";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function GalleryContent() {
  const searchParams = useSearchParams();
  const defaultCategory = searchParams.get("category") ?? "all";
  const [activeCategory, setActiveCategory] = useState(defaultCategory);
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default");

  let filtered = activeCategory === "all" 
    ? artworks 
    : artworks.filter(a => a.category === activeCategory);

  if (sortBy === "price-asc") filtered = [...filtered].sort((a, b) => a.basePrice - b.basePrice);
  if (sortBy === "price-desc") filtered = [...filtered].sort((a, b) => b.basePrice - a.basePrice);

  return (
    <div className="min-h-screen pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="mb-16">
          <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">The Collection</p>
          <h1 className="font-serif text-6xl text-[#e8e0d4] mb-4">Gallery</h1>
          <p className="text-[#6b6355] font-light max-w-xl">
            {filtered.length} works · Prices update in real time based on collector demand
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-6 mb-12 pb-8 border-b border-[#1a1a1a]">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2 flex-1">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`text-[10px] tracking-[0.15em] uppercase px-4 py-2 border transition-all duration-200 ${
                  activeCategory === cat.id
                    ? "border-[#c9a96e] text-[#c9a96e] bg-[#c9a96e]/5"
                    : "border-[#1e1e1e] text-[#6b6355] hover:border-[#3a3530] hover:text-[#8a7a6a]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          {/* Sort */}
          <div className="flex items-center gap-3">
            <span className="text-[#6b6355] text-[10px] tracking-widest uppercase">Sort:</span>
            {[
              { value: "default", label: "Featured" },
              { value: "price-asc", label: "Price ↑" },
              { value: "price-desc", label: "Price ↓" },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value as typeof sortBy)}
                className={`text-[10px] tracking-widest uppercase px-3 py-1.5 transition-colors ${
                  sortBy === opt.value ? "text-[#c9a96e]" : "text-[#6b6355] hover:text-[#8a7a6a]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-8">
          {filtered.map((aw, i) => (
            <ArtworkCard key={aw.id} artwork={aw} index={i} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-24">
            <p className="font-serif text-2xl text-[#3a3530]">No works in this category</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 flex items-center justify-center"><div className="text-[#c9a96e] font-serif text-2xl">Loading Collection...</div></div>}>
      <GalleryContent />
    </Suspense>
  );
}
