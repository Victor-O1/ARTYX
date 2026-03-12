"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { artworks } from "@/lib/artworks";
import { X, ShoppingBag, Trash2 } from "lucide-react";

export function CartDrawer() {
  const [open, setOpen] = useState(false);
  const cart = useStore(s => s.cart);
  const removeFromCart = useStore(s => s.removeFromCart);
  const artworkStates = useStore(s => s.artworkStates);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("openCart", handler);
    return () => window.removeEventListener("openCart", handler);
  }, []);

  const total = cart.reduce((sum, item) => {
    const state = artworkStates[item.artworkId];
    const price = state?.pricing?.currentPrice ?? item.priceAtAdd;
    return sum + price;
  }, 0);

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 animate-fade-in"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-[#0e0e0e] border-l border-[#1e1e1e] z-50 flex flex-col transition-transform duration-500 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-8 border-b border-[#1e1e1e]">
          <div>
            <h2 className="font-serif text-2xl text-[#c9a96e]">Your Collection</h2>
            <p className="text-[#6b6355] text-xs tracking-widest uppercase mt-1">{cart.length} {cart.length === 1 ? "work" : "works"} selected</p>
          </div>
          <button onClick={() => setOpen(false)} className="text-[#6b6355] hover:text-[#c9a96e] transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-6 text-center">
              <ShoppingBag size={48} strokeWidth={0.8} className="text-[#2a2a2a]" />
              <div>
                <p className="font-serif text-xl text-[#4a4a4a]">Your collection is empty</p>
                <p className="text-[#3a3530] text-sm mt-2">Discover extraordinary works in our gallery</p>
              </div>
              <Link
                href="/gallery"
                onClick={() => setOpen(false)}
                className="btn-gold text-[#0a0a0a] font-semibold py-3 px-8 text-xs tracking-[0.2em] uppercase"
              >
                Explore Gallery
              </Link>
            </div>
          ) : (
            cart.map(item => {
              const artwork = artworks.find(a => a.id === item.artworkId);
              const state = artworkStates[item.artworkId];
              const currentPrice = state?.pricing?.currentPrice ?? item.priceAtAdd;
              const priceChanged = currentPrice !== item.priceAtAdd;
              if (!artwork) return null;

              return (
                <div key={item.artworkId} className="flex gap-4 p-4 bg-[#111111] border border-[#1e1e1e] rounded-sm">
                  <div className="w-20 h-20 flex-shrink-0 img-reveal rounded-sm overflow-hidden">
                    <img src={artwork.image} alt={artwork.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-base text-[#e8e0d4] truncate">{artwork.title}</h3>
                    <p className="text-[#6b6355] text-xs tracking-widest uppercase mt-0.5">{artwork.artist}</p>
                    <div className="flex items-end justify-between mt-2">
                      <div>
                        <span className="font-serif text-lg text-[#c9a96e]">
                          ${currentPrice.toLocaleString()}
                        </span>
                        {priceChanged && (
                          <span className="text-xs text-[#6b6355] line-through ml-2">
                            ${item.priceAtAdd.toLocaleString()}
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => removeFromCart(item.artworkId)}
                        className="text-[#3a3530] hover:text-[#c0392b] transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-8 border-t border-[#1e1e1e] space-y-4">
            <div className="flex justify-between items-end">
              <span className="text-[#6b6355] text-xs tracking-widest uppercase">Total</span>
              <span className="font-serif text-2xl text-[#c9a96e]">${total.toLocaleString()}</span>
            </div>
            <p className="text-[#3a3530] text-xs">Prices reflect current market demand. Final price confirmed at checkout.</p>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="btn-gold block text-center text-[#0a0a0a] font-semibold py-4 text-xs tracking-[0.2em] uppercase w-full"
            >
              Proceed to Acquisition
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
