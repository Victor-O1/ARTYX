"use client";
import { useState } from "react";
import Link from "next/link";
import { artworks as localArtworks } from "@/lib/artworks";
import { PlusCircle, Edit2, Trash2, Eye, EyeOff, Star } from "lucide-react";

export default function AdminArtworksPage() {
  // In production: fetch from Supabase. Using local data for build compatibility.
  const [items, setItems] = useState(localArtworks.map(a => ({ ...a, published: true })));
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const togglePublish = (id: string) => {
    setItems(prev => prev.map(a => a.id === id ? { ...a, published: !a.published } : a));
  };

  const toggleFeatured = (id: string) => {
    setItems(prev => prev.map(a => a.id === id ? { ...a, featured: !a.featured } : a));
  };

  const handleDelete = (id: string) => {
    if (deleteConfirm === id) {
      setItems(prev => prev.filter(a => a.id !== id));
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  return (
    <div className="p-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[#6b6355] text-[10px] tracking-[0.3em] uppercase mb-1">Catalogue</p>
          <h1 className="font-serif text-4xl text-[#e8e0d4]">Artworks</h1>
        </div>
        <Link
          href="/admin/artworks/new"
          className="btn-gold flex items-center gap-2 text-[#0a0a0a] font-semibold py-3 px-6 text-xs tracking-[0.2em] uppercase"
        >
          <PlusCircle size={14} />
          Add Artwork
        </Link>
      </div>

      {/* Table */}
      <div className="bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#1a1a1a]">
                {["", "Title", "Category", "Base Price", "Edition", "Stock", "Status", "Actions"].map(h => (
                  <th key={h} className="text-left px-5 py-4 text-[9px] tracking-[0.2em] uppercase text-[#4a4540]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map(aw => (
                <tr key={aw.id} className="border-b border-[#0f0f0f] hover:bg-[#111111] transition-colors group">
                  {/* Image */}
                  <td className="px-5 py-4">
                    <img src={aw.image} alt={aw.title} className="w-12 h-12 object-cover rounded-sm" />
                  </td>
                  {/* Title */}
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-serif text-sm text-[#e8e0d4]">{aw.title}</p>
                      <p className="text-[#6b6355] text-xs mt-0.5">{aw.artist}</p>
                    </div>
                  </td>
                  {/* Category */}
                  <td className="px-5 py-4">
                    <span className="text-[9px] tracking-widest uppercase px-2 py-1 bg-[#1a1a1a] text-[#8a7a6a] rounded-sm capitalize">
                      {aw.category}
                    </span>
                  </td>
                  {/* Price */}
                  <td className="px-5 py-4">
                    <span className="font-serif text-[#c9a96e] text-base">${aw.basePrice.toLocaleString()}</span>
                  </td>
                  {/* Edition */}
                  <td className="px-5 py-4 text-[#8a7a6a] text-xs">{aw.edition}</td>
                  {/* Stock */}
                  <td className="px-5 py-4">
                    <span className={`text-xs font-medium ${
                      aw.availableUnits === 0 ? "text-[#c0392b]" :
                      aw.availableUnits < aw.totalUnits * 0.3 ? "text-[#e8a430]" : "text-[#6b9a6e]"
                    }`}>
                      {aw.availableUnits}/{aw.totalUnits}
                    </span>
                  </td>
                  {/* Status */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] tracking-widest uppercase px-2 py-1 rounded-sm ${
                        aw.published
                          ? "bg-[#1a3a1a] text-[#6b9a6e] border border-[#2a4a2a]"
                          : "bg-[#1a1a1a] text-[#4a4540] border border-[#2a2a2a]"
                      }`}>
                        {aw.published ? "Published" : "Hidden"}
                      </span>
                      {aw.featured && (
                        <span className="text-[9px] tracking-widest uppercase px-2 py-1 rounded-sm bg-[#c9a96e]/10 text-[#c9a96e] border border-[#c9a96e]/20">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  {/* Actions */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link
                        href={`/admin/artworks/${aw.id}`}
                        className="p-2 text-[#6b6355] hover:text-[#c9a96e] hover:bg-[#1a1a1a] rounded-sm transition-all"
                        title="Edit"
                      >
                        <Edit2 size={13} />
                      </Link>
                      <button
                        onClick={() => toggleFeatured(aw.id)}
                        className={`p-2 rounded-sm transition-all ${aw.featured ? "text-[#c9a96e] bg-[#c9a96e]/10" : "text-[#6b6355] hover:text-[#c9a96e] hover:bg-[#1a1a1a]"}`}
                        title="Toggle Featured"
                      >
                        <Star size={13} />
                      </button>
                      <button
                        onClick={() => togglePublish(aw.id)}
                        className="p-2 text-[#6b6355] hover:text-[#8a9a6e] hover:bg-[#1a1a1a] rounded-sm transition-all"
                        title="Toggle Published"
                      >
                        {aw.published ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button
                        onClick={() => handleDelete(aw.id)}
                        className={`p-2 rounded-sm transition-all ${
                          deleteConfirm === aw.id
                            ? "bg-[#c0392b] text-white"
                            : "text-[#6b6355] hover:text-[#c0392b] hover:bg-[#2a1a1a]"
                        }`}
                        title={deleteConfirm === aw.id ? "Click again to confirm" : "Delete"}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {deleteConfirm && (
        <div className="fixed bottom-6 right-6 bg-[#c0392b] text-white text-xs px-4 py-3 rounded-sm shadow-2xl">
          Click delete again to confirm permanent removal
        </div>
      )}
    </div>
  );
}
