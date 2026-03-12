import Link from "next/link";
import { artworks } from "@/lib/artworks";
import { ArtworkCard } from "@/components/artwork/ArtworkCard";
import { ChevronRight, ArrowDown } from "lucide-react";

export default function HomePage() {
  const featured = artworks.filter(a => a.featured).slice(0, 3);
  const recent = artworks.slice(0, 6);

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
        {/* Background art collage */}
        <div className="absolute inset-0 grid grid-cols-3 gap-0 opacity-20">
          {[artworks[0], artworks[4], artworks[8]].map((aw, i) => (
            <div key={i} className="relative overflow-hidden">
              <img
                src={aw.image}
                alt=""
                className="w-full h-full object-cover scale-110"
                style={{ filter: "grayscale(60%) contrast(120%)" }}
              />
            </div>
          ))}
        </div>
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/60 via-[#0a0a0a]/40 to-[#0a0a0a]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-transparent to-[#0a0a0a]/90" />

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 pt-32">
          <div className="max-w-3xl">
            <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-8 animate-fade-up">
              The World's Premier Art Marketplace
            </p>
            <h1 className="font-serif text-6xl lg:text-8xl text-[#e8e0d4] leading-[0.9] mb-8 animate-fade-up stagger-1">
              Art Priced by<br />
              <span className="text-gold-gradient italic">Desire</span>
            </h1>
            <p className="text-[#8a7a6a] text-base lg:text-lg font-light leading-relaxed max-w-xl mb-12 animate-fade-up stagger-2">
              Every price on ARTYX is determined in real time by collector demand — 
              views, wishlists, cart activity, and acquisitions. The market speaks. 
              We listen.
            </p>
            <div className="flex flex-wrap items-center gap-6 animate-fade-up stagger-3">
              <Link href="/gallery" className="btn-gold text-[#0a0a0a] font-semibold py-4 px-10 text-xs tracking-[0.25em] uppercase inline-block">
                Enter Gallery
              </Link>
              <a href="#featured" className="flex items-center gap-2 text-[#8a7a6a] hover:text-[#c9a96e] transition-colors text-xs tracking-widest uppercase">
                View Featured <ChevronRight size={14} />
              </a>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <ArrowDown size={16} className="text-[#3a3530]" />
        </div>

        {/* Live pricing ticker */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-[#1e1e1e] bg-[#0a0a0a]/80 backdrop-blur-md py-3 overflow-hidden">
          <div className="flex items-center gap-8 text-[10px] tracking-widest text-[#6b6355] animate-none" style={{ animation: "none" }}>
            <div className="flex items-center gap-8 whitespace-nowrap px-8">
              <span className="text-[#c9a96e]">◆ LIVE PRICING</span>
              {artworks.slice(0, 4).map(aw => (
                <span key={aw.id}>
                  {aw.title} — <span className="text-[#e8e0d4]">${aw.basePrice.toLocaleString()}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured section */}
      <section id="featured" className="py-32 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-16">
          <div>
            <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Curated Selection</p>
            <h2 className="font-serif text-5xl text-[#e8e0d4]">Featured Works</h2>
          </div>
          <Link href="/gallery" className="hidden md:flex items-center gap-2 text-[#6b6355] hover:text-[#c9a96e] transition-colors text-xs tracking-widest uppercase">
            View All <ChevronRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((aw, i) => (
            <ArtworkCard key={aw.id} artwork={aw} index={i} />
          ))}
        </div>
      </section>

      {/* How pricing works */}
      <section className="py-24 border-t border-[#1a1a1a] bg-[#0d0d0d]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Intelligence</p>
            <h2 className="font-serif text-4xl text-[#e8e0d4]">How Prices Move</h2>
            <p className="text-[#6b6355] text-sm mt-4 max-w-xl mx-auto font-light leading-relaxed">
              ARTYX monitors eight behavioral signals in real time. Every view, wishlist, and cart addition 
              influences the market price — because collector attention is the ultimate signal.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: "👁", label: "Views", desc: "Total and repeat viewing patterns signal sustained interest" },
              { icon: "♡", label: "Wishlists", desc: "Collector saves reveal latent demand before it converts" },
              { icon: "◈", label: "Cart Activity", desc: "Active consideration drives upward price pressure" },
              { icon: "◆", label: "Acquisitions", desc: "Each purchase reduces supply and increases scarcity premium" },
              { icon: "⏱", label: "Time Spent", desc: "Deep engagement time indicates serious collector interest" },
              { icon: "↺", label: "Return Views", desc: "Repeat visitors signal contemplation and growing desire" },
              { icon: "◉", label: "Scarcity", desc: "Available units relative to total editions affects premium" },
              { icon: "◎", label: "Freshness", desc: "Market momentum of new vs. established listings" },
            ].map((item, i) => (
              <div key={i} className={`p-6 border border-[#1a1a1a] rounded-sm hover:border-[#c9a96e]/30 transition-colors animate-fade-up stagger-${(i % 6) + 1}`}>
                <div className="text-2xl mb-3">{item.icon}</div>
                <h3 className="font-serif text-base text-[#c9a96e] mb-2">{item.label}</h3>
                <p className="text-[#6b6355] text-xs leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent works */}
      <section className="py-32 px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-16">
          <div>
            <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Current Market</p>
            <h2 className="font-serif text-5xl text-[#e8e0d4]">All Works</h2>
          </div>
          <Link href="/gallery" className="hidden md:flex items-center gap-2 text-[#6b6355] hover:text-[#c9a96e] transition-colors text-xs tracking-widest uppercase">
            Full Gallery <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {recent.map((aw, i) => (
            <ArtworkCard key={aw.id} artwork={aw} index={i} />
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 border-t border-b border-[#1a1a1a]" style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #111008 50%, #0a0a0a 100%)" }}>
        <div className="max-w-3xl mx-auto text-center px-6">
          <h2 className="font-serif text-5xl text-[#e8e0d4] mb-6">
            Every Second,<br />
            <span className="text-gold-gradient">Prices Respond</span>
          </h2>
          <p className="text-[#6b6355] font-light leading-relaxed mb-10">
            The moment you view a piece, the market knows. The moment you save it, prices stir. 
            This is not a gallery. This is a living market for extraordinary art.
          </p>
          <Link href="/gallery" className="btn-gold text-[#0a0a0a] font-semibold py-5 px-12 text-xs tracking-[0.3em] uppercase inline-block">
            Explore the Collection
          </Link>
        </div>
      </section>
    </div>
  );
}
