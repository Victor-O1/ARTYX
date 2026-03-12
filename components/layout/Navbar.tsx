"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useStore } from "@/lib/store";
import { ShoppingBag, User, Search, Menu, X } from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();
  const cart = useStore(s => s.cart);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const openCart = () => {
    const event = new CustomEvent("openCart");
    window.dispatchEvent(event);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#1e1e1e]" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="group">
            <span className="font-serif text-2xl tracking-[0.3em] text-[#c9a96e] group-hover:text-[#e8c97a] transition-colors">
              ARTYX
            </span>
          </Link>

          {/* Center Nav */}
          <nav className="hidden lg:flex items-center gap-10">
            {[
              { href: "/gallery", label: "Gallery" },
              { href: "/gallery?category=painting", label: "Paintings" },
              { href: "/gallery?category=sculpture", label: "Sculpture" },
              { href: "/gallery?category=textile", label: "Textiles" },
              { href: "/how-pricing-works", label: "How Pricing Works" },
            ].map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="text-[11px] tracking-[0.2em] uppercase text-[#8a7a6a] hover:text-[#c9a96e] transition-colors font-light"
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-5">
            <button className="text-[#8a7a6a] hover:text-[#c9a96e] transition-colors">
              <Search size={18} strokeWidth={1.5} />
            </button>

            {session ? (
              <div className="relative group">
                <button className="flex items-center gap-2 text-[#8a7a6a] hover:text-[#c9a96e] transition-colors">
                  <User size={18} strokeWidth={1.5} />
                </button>
                <div className="absolute right-0 top-8 bg-[#111111] border border-[#2a2a2a] rounded-sm py-2 w-44 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-2xl">
                  <Link href="/profile" className="block px-4 py-2 text-xs tracking-widest uppercase text-[#8a7a6a] hover:text-[#c9a96e] hover:bg-[#1a1a1a] transition-colors">
                    My Collection
                  </Link>
                  {(session.user as any)?.isAdmin && (
                    <Link href="/admin" className="block px-4 py-2 text-xs tracking-widest uppercase text-[#c9a96e] hover:text-[#e8c97a] hover:bg-[#1a1a1a] transition-colors border-t border-[#1a1a1a] mt-1">
                      ◆ Admin Console
                    </Link>
                  )}
                  <button
                    onClick={() => signOut()}
                    className="block w-full text-left px-4 py-2 text-xs tracking-widest uppercase text-[#8a7a6a] hover:text-[#c9a96e] hover:bg-[#1a1a1a] transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/auth/signin" className="text-[10px] tracking-[0.2em] uppercase text-[#8a7a6a] hover:text-[#c9a96e] transition-colors">
                Sign In
              </Link>
            )}

            <button onClick={openCart} className="relative text-[#8a7a6a] hover:text-[#c9a96e] transition-colors">
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#c9a96e] text-[#0a0a0a] text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </button>

            <button
              className="lg:hidden text-[#8a7a6a] hover:text-[#c9a96e] transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0a0a0a] border-t border-[#1e1e1e] px-6 py-8 space-y-6">
          {[
            { href: "/gallery", label: "Gallery" },
            { href: "/gallery?category=painting", label: "Paintings" },
            { href: "/gallery?category=sculpture", label: "Sculpture" },
            { href: "/gallery?category=textile", label: "Textiles" },
            { href: "/gallery?category=jewelry", label: "Jewelry" },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm tracking-[0.2em] uppercase text-[#8a7a6a] hover:text-[#c9a96e] transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
