import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { SessionProvider } from "@/components/layout/SessionProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { PriceAlertToast } from "@/components/artwork/PriceAlertToast";

export const metadata: Metadata = {
  title: "ARTYX — Collector's Marketplace",
  description: "The world's premier platform for extraordinary art. Real-time market pricing driven by collector demand.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Montserrat:wght@300;400;500;600&family=Playfair+Display:ital,wght@0,400;0,500;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0a0a0a] text-[#e8e0d4] antialiased">
        <SessionProvider>
          <Navbar />
          <CartDrawer />
          <PriceAlertToast />
          <main>{children}</main>
          <footer className="border-t border-[#1e1e1e] mt-32 py-16 px-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
              <div className="col-span-1 md:col-span-2">
                <div className="font-serif text-3xl tracking-[0.2em] text-[#c9a96e] mb-4">ARTYX</div>
                <p className="text-[#6b6355] text-sm leading-relaxed font-light max-w-sm">
                  The world's most exclusive marketplace for extraordinary works of art. 
                  Pricing is determined in real time by collector demand.
                </p>
              </div>
              <div>
                <div className="text-[#8a7a6a] text-xs tracking-[0.2em] uppercase mb-4">Platform</div>
                <ul className="space-y-2 text-sm text-[#6b6355] font-light">
                  <li><a href="/gallery" className="hover:text-[#c9a96e] transition-colors">Gallery</a></li>
                  <li><a href="#" className="hover:text-[#c9a96e] transition-colors">How Pricing Works</a></li>
                  <li><a href="#" className="hover:text-[#c9a96e] transition-colors">Artist Applications</a></li>
                </ul>
              </div>
              <div>
                <div className="text-[#8a7a6a] text-xs tracking-[0.2em] uppercase mb-4">Collectors</div>
                <ul className="space-y-2 text-sm text-[#6b6355] font-light">
                  <li><a href="#" className="hover:text-[#c9a96e] transition-colors">Private Sales</a></li>
                  <li><a href="#" className="hover:text-[#c9a96e] transition-colors">Concierge Service</a></li>
                  <li><a href="/profile" className="hover:text-[#c9a96e] transition-colors">My Collection</a></li>
                </ul>
              </div>
            </div>
            <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[#1a1a1a] flex justify-between items-center">
              <p className="text-[#3a3530] text-xs">© 2024 ARTYX. All rights reserved.</p>
              <p className="text-[#3a3530] text-xs">Prices change in real time based on collector demand.</p>
            </div>
          </footer>
        </SessionProvider>
      </body>
    </html>
  );
}
