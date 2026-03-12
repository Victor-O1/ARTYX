"use client";
import { useSession } from "next-auth/react";
import { useStore } from "@/lib/store";
import { artworks } from "@/lib/artworks";
import Link from "next/link";
import { redirect } from "next/navigation";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const wishlist = useStore(s => s.wishlist);
  const cart = useStore(s => s.cart);
  const artworkStates = useStore(s => s.artworkStates);

  if (status === "loading") {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-[#c9a96e] font-serif text-2xl">Loading...</div>
      </div>
    );
  }

  const wishlistedArtworks = artworks.filter(a => wishlist.includes(a.id));

  return (
    <div className="min-h-screen pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-16">
          <div>
            <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-4">Private Account</p>
            <h1 className="font-serif text-5xl text-[#e8e0d4] mb-2">
              {session?.user?.name ?? "Anonymous Collector"}
            </h1>
            <p className="text-[#6b6355] text-sm">{session?.user?.email ?? "Guest"}</p>
          </div>
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#c9a96e]/30">
            {session?.user?.image ? (
              <img src={session.user.image} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#1a1a1a] flex items-center justify-center text-[#c9a96e] font-serif text-2xl">
                {(session?.user?.name ?? "A")[0]}
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-16">
          {[
            { label: "Saved Works", value: wishlist.length },
            { label: "In Collection", value: cart.length },
            { label: "Works Viewed", value: Object.keys(artworkStates).length },
          ].map(({ label, value }) => (
            <div key={label} className="bg-[#0e0e0e] border border-[#1e1e1e] rounded-sm p-6 text-center">
              <p className="font-serif text-4xl text-[#c9a96e] mb-2">{value}</p>
              <p className="text-[9px] tracking-[0.2em] uppercase text-[#6b6355]">{label}</p>
            </div>
          ))}
        </div>

        {/* Wishlist */}
        <div>
          <div className="divider-gold mb-10" />
          <h2 className="font-serif text-3xl text-[#e8e0d4] mb-8">Saved Works</h2>
          {wishlistedArtworks.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-serif text-xl text-[#3a3530] mb-4">No saved works yet</p>
              <Link href="/gallery" className="text-[#c9a96e] text-xs tracking-widest uppercase hover:text-[#e8c97a] transition-colors">
                Browse Gallery
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {wishlistedArtworks.map((aw, i) => {
                const state = artworkStates[aw.id];
                const price = state?.pricing?.currentPrice ?? aw.basePrice;
                return (
                  <Link key={aw.id} href={`/artwork/${aw.id}`} className="group">
                    <div className="aspect-[3/4] img-reveal bg-[#111111] rounded-sm overflow-hidden mb-3">
                      <img src={aw.image} alt={aw.title} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="font-serif text-sm text-[#e8e0d4] group-hover:text-[#c9a96e] transition-colors">{aw.title}</h3>
                    <p className="text-[#6b6355] text-xs mt-0.5">{aw.artist}</p>
                    <p className="text-[#c9a96e] font-serif text-sm mt-1">${price.toLocaleString()}</p>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
