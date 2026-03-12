"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { artworks } from "@/lib/artworks";
import Link from "next/link";
import { Shield, Lock, ChevronLeft, CreditCard, Check } from "lucide-react";

export default function CheckoutPage() {
  const cart = useStore(s => s.cart);
  const artworkStates = useStore(s => s.artworkStates);
  const clearCart = useStore(s => s.clearCart);
  const recordPurchase = useStore(s => s.recordPurchase);

  const [step, setStep] = useState<"review" | "payment" | "success">("review");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    country: "United States",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const total = cart.reduce((sum, item) => {
    const state = artworkStates[item.artworkId];
    const price = state?.pricing?.currentPrice ?? item.priceAtAdd;
    return sum + price;
  }, 0);

  const handlePurchase = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    cart.forEach(item => recordPurchase(item.artworkId));
    clearCart();
    setStep("success");
    setLoading(false);
  };

  if (cart.length === 0 && step !== "success") {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="font-serif text-3xl text-[#3a3530]">Your collection is empty</p>
          <Link href="/gallery" className="text-[#c9a96e] text-xs tracking-widest uppercase hover:text-[#e8c97a] transition-colors">
            Browse Gallery
          </Link>
        </div>
      </div>
    );
  }

  if (step === "success") {
    return (
      <div className="min-h-screen pt-32 flex items-center justify-center">
        <div className="text-center space-y-8 max-w-lg px-6">
          <div className="w-20 h-20 rounded-full bg-[#c9a96e]/10 border border-[#c9a96e]/30 flex items-center justify-center mx-auto pulse-gold">
            <Check size={32} className="text-[#c9a96e]" />
          </div>
          <div>
            <h1 className="font-serif text-4xl text-[#e8e0d4] mb-3">Acquisition Complete</h1>
            <p className="text-[#6b6355] font-light leading-relaxed">
              Your works are authenticated, insured, and will arrive via white-glove delivery within 
              7–14 business days. You will receive provenance certificates and care instructions.
            </p>
          </div>
          <div className="border border-[#1a1a1a] rounded-sm p-6 text-left space-y-3">
            <p className="text-[9px] tracking-[0.3em] uppercase text-[#c9a96e]">Confirmation</p>
            <p className="text-[#8a7a6a] text-sm font-mono">ARTYX-{Math.random().toString(36).slice(2, 10).toUpperCase()}</p>
            <p className="text-[#6b6355] text-xs">A receipt has been sent to your email</p>
          </div>
          <Link href="/gallery" className="btn-gold inline-block text-[#0a0a0a] font-semibold py-4 px-10 text-xs tracking-[0.25em] uppercase">
            Continue Collecting
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-32 pb-24">
      <div className="max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-12">
          <Link href="/gallery" className="flex items-center gap-1 text-[#6b6355] hover:text-[#c9a96e] transition-colors text-xs tracking-widest uppercase">
            <ChevronLeft size={12} /> Gallery
          </Link>
          <span className="text-[#2a2a2a]">/</span>
          <span className="text-[#c9a96e] text-xs tracking-widest uppercase">Checkout</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Form */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-[10px] tracking-[0.4em] uppercase text-[#c9a96e] mb-3">Acquisition</p>
              <h1 className="font-serif text-4xl text-[#e8e0d4]">Complete Purchase</h1>
            </div>

            {/* Collector info */}
            <div className="space-y-4">
              <h2 className="text-[10px] tracking-[0.25em] uppercase text-[#6b6355] pb-3 border-b border-[#1a1a1a]">Collector Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">Full Name</label>
                  <input
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                    placeholder="Alexander Pemberton"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                    placeholder="collector@example.com"
                  />
                </div>
              </div>
            </div>

            {/* Delivery */}
            <div className="space-y-4">
              <h2 className="text-[10px] tracking-[0.25em] uppercase text-[#6b6355] pb-3 border-b border-[#1a1a1a]">Delivery Address</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">Street Address</label>
                  <input
                    value={form.address}
                    onChange={e => setForm({...form, address: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                    placeholder="740 Park Avenue, Apartment 6B"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">City</label>
                  <input
                    value={form.city}
                    onChange={e => setForm({...form, city: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                    placeholder="New York"
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">Country</label>
                  <input
                    value={form.country}
                    onChange={e => setForm({...form, country: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#1a1a1a]">
                <h2 className="text-[10px] tracking-[0.25em] uppercase text-[#6b6355]">Payment</h2>
                <div className="flex items-center gap-1 text-[#6b6355] text-[10px]">
                  <Lock size={10} /> Secured by Stripe
                </div>
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">Card Number</label>
                <input
                  value={form.cardNumber}
                  onChange={e => setForm({...form, cardNumber: e.target.value})}
                  className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors font-mono"
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">Expiry</label>
                  <input
                    value={form.expiry}
                    onChange={e => setForm({...form, expiry: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors font-mono"
                    placeholder="MM/YY"
                    maxLength={5}
                  />
                </div>
                <div>
                  <label className="block text-[10px] tracking-widest uppercase text-[#6b6355] mb-2">CVV</label>
                  <input
                    value={form.cvv}
                    onChange={e => setForm({...form, cvv: e.target.value})}
                    className="w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors font-mono"
                    placeholder="•••"
                    maxLength={4}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handlePurchase}
              disabled={loading}
              className="btn-gold w-full py-5 text-[#0a0a0a] font-semibold text-xs tracking-[0.25em] uppercase disabled:opacity-50 flex items-center justify-center gap-3"
            >
              <CreditCard size={16} strokeWidth={1.5} />
              {loading ? "Processing Acquisition..." : `Complete Purchase — $${total.toLocaleString()}`}
            </button>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-5">
            <div className="bg-[#0e0e0e] border border-[#1e1e1e] rounded-sm p-6 sticky top-28">
              <h2 className="text-[10px] tracking-[0.25em] uppercase text-[#6b6355] mb-6 pb-4 border-b border-[#1a1a1a]">Order Summary</h2>
              <div className="space-y-4 mb-6">
                {cart.map(item => {
                  const artwork = artworks.find(a => a.id === item.artworkId);
                  const state = artworkStates[item.artworkId];
                  const price = state?.pricing?.currentPrice ?? item.priceAtAdd;
                  if (!artwork) return null;
                  return (
                    <div key={item.artworkId} className="flex gap-3">
                      <img src={artwork.image} alt={artwork.title} className="w-16 h-16 object-cover rounded-sm" />
                      <div className="flex-1">
                        <p className="font-serif text-sm text-[#e8e0d4]">{artwork.title}</p>
                        <p className="text-[#6b6355] text-xs">{artwork.artist}</p>
                        <p className="text-[#c9a96e] text-sm font-serif mt-1">${price.toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="divider-gold mb-4" />
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-xs text-[#6b6355]">
                  <span>Subtotal</span>
                  <span>${total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs text-[#6b6355]">
                  <span>White Glove Delivery</span>
                  <span>Complimentary</span>
                </div>
                <div className="flex justify-between text-xs text-[#6b6355]">
                  <span>Insurance</span>
                  <span>Included</span>
                </div>
              </div>
              <div className="flex justify-between items-end pt-4 border-t border-[#1a1a1a]">
                <span className="text-[10px] tracking-widest uppercase text-[#6b6355]">Total</span>
                <span className="font-serif text-2xl text-[#c9a96e]">${total.toLocaleString()}</span>
              </div>
              <div className="mt-6 flex items-start gap-2">
                <Shield size={14} className="text-[#c9a96e] mt-0.5 flex-shrink-0" />
                <p className="text-[#4a4540] text-[10px] leading-relaxed">
                  All works are authenticated, insured for full value during transit, and accompanied by signed provenance certificates.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
