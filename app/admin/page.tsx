"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { TrendingUp, Package, DollarSign, Eye, PlusCircle, ArrowUpRight } from "lucide-react";
import { artworks as localArtworks } from "@/lib/artworks";

// In production this would fetch from Supabase; using local data for build compatibility
export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalArtworks: localArtworks.length,
    publishedCount: localArtworks.filter(a => a.featured).length,
    totalRevenue: 0,
    totalOrders: 0,
  });

  const topArtworks = localArtworks.slice(0, 5);

  return (
    <div className="p-10 space-y-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[#6b6355] text-[10px] tracking-[0.3em] uppercase mb-1">Overview</p>
          <h1 className="font-serif text-4xl text-[#e8e0d4]">Dashboard</h1>
        </div>
        <Link
          href="/admin/artworks/new"
          className="btn-gold flex items-center gap-2 text-[#0a0a0a] font-semibold py-3 px-6 text-xs tracking-[0.2em] uppercase"
        >
          <PlusCircle size={14} />
          Add Artwork
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Artworks", value: stats.totalArtworks, icon: Package, color: "text-[#c9a96e]" },
          { label: "Featured Works", value: stats.publishedCount, icon: Eye, color: "text-[#6b9a6e]" },
          { label: "Total Revenue", value: `$${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "text-[#c9a96e]" },
          { label: "Total Orders", value: stats.totalOrders, icon: TrendingUp, color: "text-[#9a7a9a]" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6">
            <div className="flex items-start justify-between mb-4">
              <Icon size={16} className={color} strokeWidth={1.5} />
              <ArrowUpRight size={12} className="text-[#2a2a2a]" />
            </div>
            <p className={`font-serif text-3xl ${color} mb-1`}>{value}</p>
            <p className="text-[#4a4540] text-[10px] tracking-widest uppercase">{label}</p>
          </div>
        ))}
      </div>

      {/* Artworks table */}
      <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm overflow-hidden">
        <div className="p-6 border-b border-[#1a1a1a] flex items-center justify-between">
          <h2 className="font-serif text-xl text-[#e8e0d4]">Artworks</h2>
          <Link href="/admin/artworks" className="text-[#c9a96e] text-xs tracking-widest uppercase hover:text-[#e8c97a] transition-colors">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#1a1a1a]">
                {["Title", "Artist", "Category", "Base Price", "Available", "Status"].map(h => (
                  <th key={h} className="text-left px-6 py-3 text-[9px] tracking-[0.2em] uppercase text-[#4a4540]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topArtworks.map(aw => (
                <tr key={aw.id} className="border-b border-[#141414] hover:bg-[#111111] transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={aw.image} alt={aw.title} className="w-10 h-10 object-cover rounded-sm" />
                      <span className="font-serif text-sm text-[#e8e0d4]">{aw.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-[#8a7a6a] text-xs">{aw.artist}</td>
                  <td className="px-6 py-4 text-[#6b6355] text-xs capitalize">{aw.category}</td>
                  <td className="px-6 py-4 text-[#c9a96e] font-serif text-sm">${aw.basePrice.toLocaleString()}</td>
                  <td className="px-6 py-4 text-[#8a7a6a] text-xs">{aw.availableUnits}/{aw.totalUnits}</td>
                  <td className="px-6 py-4">
                    <span className={`text-[9px] tracking-widest uppercase px-2 py-1 rounded-sm ${
                      aw.featured
                        ? "bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/20"
                        : "bg-[#1a1a1a] text-[#4a4540]"
                    }`}>
                      {aw.featured ? "Featured" : "Listed"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Add New Artwork", desc: "Upload and configure a new piece", href: "/admin/artworks/new", cta: "Create →" },
          { label: "View Analytics", desc: "Monitor pricing and demand signals", href: "/admin/analytics", cta: "View →" },
          { label: "Browse Gallery", desc: "See the public-facing marketplace", href: "/gallery", cta: "Open ↗" },
        ].map(({ label, desc, href, cta }) => (
          <Link key={label} href={href} className="group bg-[#0e0e0e] border border-[#1a1a1a] hover:border-[#c9a96e]/30 rounded-sm p-6 transition-all">
            <h3 className="font-serif text-base text-[#e8e0d4] group-hover:text-[#c9a96e] transition-colors mb-2">{label}</h3>
            <p className="text-[#4a4540] text-xs leading-relaxed mb-4">{desc}</p>
            <span className="text-[#c9a96e] text-xs tracking-widest uppercase">{cta}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
