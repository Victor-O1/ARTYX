"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Plus, X, AlertCircle, CheckCircle2 } from "lucide-react";

interface ArtworkFormData {
  title: string;
  artist: string;
  artist_bio: string;
  category: string;
  base_price: string;
  image: string;
  images: string[];
  story: string;
  medium: string;
  dimensions: string;
  year: string;
  edition: string;
  total_units: string;
  available_units: string;
  tags: string;
  featured: boolean;
  published: boolean;
}

const CATEGORIES = [
  "painting", "sculpture", "textile", "photography",
  "digital", "ceramics", "jewelry", "installation"
];

const defaultForm: ArtworkFormData = {
  title: "",
  artist: "",
  artist_bio: "",
  category: "painting",
  base_price: "",
  image: "",
  images: [],
  story: "",
  medium: "",
  dimensions: "",
  year: new Date().getFullYear().toString(),
  edition: "Unique",
  total_units: "1",
  available_units: "1",
  tags: "",
  featured: false,
  published: true,
};

interface ArtworkFormProps {
  initial?: Partial<ArtworkFormData>;
  artworkId?: string;
  mode?: "create" | "edit";
}

export function ArtworkForm({ initial, artworkId, mode = "create" }: ArtworkFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<ArtworkFormData>({ ...defaultForm, ...initial });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [newImage, setNewImage] = useState("");

  const set = (key: keyof ArtworkFormData, value: any) => setForm(f => ({ ...f, [key]: value }));

  const addImage = () => {
    if (!newImage.trim()) return;
    set("images", [...form.images, newImage.trim()]);
    setNewImage("");
  };

  const removeImage = (i: number) => {
    set("images", form.images.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");

    try {
      const payload = {
        title: form.title,
        artist: form.artist,
        artist_bio: form.artist_bio,
        category: form.category,
        base_price: parseFloat(form.base_price),
        image: form.image,
        images: form.images.length > 0 ? form.images : [form.image],
        story: form.story,
        medium: form.medium,
        dimensions: form.dimensions,
        year: parseInt(form.year),
        edition: form.edition,
        total_units: parseInt(form.total_units),
        available_units: parseInt(form.available_units),
        tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
        featured: form.featured,
        published: form.published,
      };

      const url = mode === "create" ? "/api/artworks" : `/api/artworks/${artworkId}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to save artwork");
      }

      setStatus("success");
      setTimeout(() => router.push("/admin/artworks"), 1500);
    } catch (err: any) {
      setStatus("error");
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputCls = "w-full bg-[#111111] border border-[#1e1e1e] rounded-sm px-4 py-3 text-[#e8e0d4] text-sm placeholder-[#3a3530] focus:outline-none focus:border-[#c9a96e] transition-colors";
  const labelCls = "block text-[10px] tracking-[0.2em] uppercase text-[#6b6355] mb-2";
  const sectionCls = "space-y-4 bg-[#0e0e0e] border border-[#1a1a1a] rounded-sm p-6";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Status messages */}
      {status === "success" && (
        <div className="flex items-center gap-3 bg-[#1a3a1a] border border-[#2a4a2a] rounded-sm p-4">
          <CheckCircle2 size={16} className="text-[#6b9a6e]" />
          <span className="text-[#6b9a6e] text-sm">Artwork saved successfully. Redirecting...</span>
        </div>
      )}
      {status === "error" && (
        <div className="flex items-center gap-3 bg-[#2a1a1a] border border-[#4a2a2a] rounded-sm p-4">
          <AlertCircle size={16} className="text-[#c0392b]" />
          <span className="text-[#c0392b] text-sm">{errorMsg}</span>
        </div>
      )}

      {/* Basic Info */}
      <div className={sectionCls}>
        <h2 className="font-serif text-lg text-[#c9a96e] mb-4">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className={labelCls}>Title *</label>
            <input value={form.title} onChange={e => set("title", e.target.value)} className={inputCls} placeholder="Crimson Dissolution" required />
          </div>
          <div>
            <label className={labelCls}>Artist *</label>
            <input value={form.artist} onChange={e => set("artist", e.target.value)} className={inputCls} placeholder="Elena Vasquez" required />
          </div>
          <div>
            <label className={labelCls}>Category *</label>
            <select value={form.category} onChange={e => set("category", e.target.value)} className={inputCls}>
              {CATEGORIES.map(c => (
                <option key={c} value={c} className="bg-[#111111] capitalize">{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Artist Biography</label>
            <textarea
              value={form.artist_bio}
              onChange={e => set("artist_bio", e.target.value)}
              className={`${inputCls} resize-none`}
              rows={3}
              placeholder="Born in Valencia, Spain..."
            />
          </div>
        </div>
      </div>

      {/* Pricing & Edition */}
      <div className={sectionCls}>
        <h2 className="font-serif text-lg text-[#c9a96e] mb-4">Pricing & Edition</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="col-span-2">
            <label className={labelCls}>Base Price (USD) *</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6b6355] text-sm">$</span>
              <input
                type="number"
                value={form.base_price}
                onChange={e => set("base_price", e.target.value)}
                className={`${inputCls} pl-8`}
                placeholder="48000"
                min="1"
                step="0.01"
                required
              />
            </div>
            <p className="text-[#4a4540] text-[10px] mt-1.5">This is the floor price. Dynamic pricing will multiply from here.</p>
          </div>
          <div>
            <label className={labelCls}>Year</label>
            <input type="number" value={form.year} onChange={e => set("year", e.target.value)} className={inputCls} min="1800" max={new Date().getFullYear()} />
          </div>
          <div>
            <label className={labelCls}>Edition</label>
            <input value={form.edition} onChange={e => set("edition", e.target.value)} className={inputCls} placeholder="Unique" />
          </div>
          <div>
            <label className={labelCls}>Total Units</label>
            <input type="number" value={form.total_units} onChange={e => set("total_units", e.target.value)} className={inputCls} min="1" />
          </div>
          <div>
            <label className={labelCls}>Available Units</label>
            <input type="number" value={form.available_units} onChange={e => set("available_units", e.target.value)} className={inputCls} min="0" />
          </div>
        </div>
      </div>

      {/* Physical Details */}
      <div className={sectionCls}>
        <h2 className="font-serif text-lg text-[#c9a96e] mb-4">Physical Details</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Medium</label>
            <input value={form.medium} onChange={e => set("medium", e.target.value)} className={inputCls} placeholder="Oil and gold leaf on linen" />
          </div>
          <div>
            <label className={labelCls}>Dimensions</label>
            <input value={form.dimensions} onChange={e => set("dimensions", e.target.value)} className={inputCls} placeholder="180 × 240 cm" />
          </div>
          <div className="col-span-2">
            <label className={labelCls}>Tags (comma-separated)</label>
            <input value={form.tags} onChange={e => set("tags", e.target.value)} className={inputCls} placeholder="abstract, expressionist, large-scale" />
          </div>
        </div>
      </div>

      {/* Images */}
      <div className={sectionCls}>
        <h2 className="font-serif text-lg text-[#c9a96e] mb-4">Images</h2>
        <div className="space-y-4">
          <div>
            <label className={labelCls}>Primary Image URL *</label>
            <input value={form.image} onChange={e => set("image", e.target.value)} className={inputCls} placeholder="https://images.unsplash.com/photo-...?w=800&q=80" required />
            {form.image && (
              <div className="mt-2 w-24 h-24 rounded-sm overflow-hidden">
                <img src={form.image} alt="Preview" className="w-full h-full object-cover" onError={e => (e.currentTarget.src = "")} />
              </div>
            )}
          </div>
          <div>
            <label className={labelCls}>Additional Images</label>
            <div className="flex gap-2">
              <input value={newImage} onChange={e => setNewImage(e.target.value)} className={`${inputCls} flex-1`} placeholder="https://..." onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addImage())} />
              <button type="button" onClick={addImage} className="px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] text-[#c9a96e] hover:bg-[#2a2a2a] transition-colors rounded-sm">
                <Plus size={16} />
              </button>
            </div>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {form.images.map((img, i) => (
                  <div key={i} className="relative group">
                    <img src={img} alt="" className="w-16 h-16 object-cover rounded-sm" />
                    <button
                      type="button"
                      onClick={() => removeImage(i)}
                      className="absolute -top-1 -right-1 bg-[#c0392b] rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} className="text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Story */}
      <div className={sectionCls}>
        <h2 className="font-serif text-lg text-[#c9a96e] mb-4">Artwork Story</h2>
        <div>
          <label className={labelCls}>Story / Description</label>
          <textarea
            value={form.story}
            onChange={e => set("story", e.target.value)}
            className={`${inputCls} resize-none`}
            rows={6}
            placeholder="Tell the story behind this work — its creation, meaning, history, and significance..."
          />
        </div>
      </div>

      {/* Visibility */}
      <div className={sectionCls}>
        <h2 className="font-serif text-lg text-[#c9a96e] mb-4">Visibility</h2>
        <div className="flex gap-8">
          {[
            { key: "published" as const, label: "Published", desc: "Visible in public gallery" },
            { key: "featured" as const, label: "Featured", desc: "Shown on homepage" },
          ].map(({ key, label, desc }) => (
            <label key={key} className="flex items-start gap-3 cursor-pointer group">
              <div
                onClick={() => set(key, !form[key])}
                className={`w-5 h-5 rounded-sm border flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${
                  form[key] ? "bg-[#c9a96e] border-[#c9a96e]" : "border-[#2a2a2a] group-hover:border-[#c9a96e]/50"
                }`}
              >
                {form[key] && <span className="text-[#0a0a0a] text-xs font-bold">✓</span>}
              </div>
              <div>
                <p className="text-[#e8e0d4] text-sm">{label}</p>
                <p className="text-[#4a4540] text-xs mt-0.5">{desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center gap-4 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="btn-gold text-[#0a0a0a] font-semibold py-4 px-10 text-xs tracking-[0.25em] uppercase disabled:opacity-50"
        >
          {loading ? "Saving..." : mode === "create" ? "Create Artwork" : "Update Artwork"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/artworks")}
          className="py-4 px-6 border border-[#1e1e1e] text-[#6b6355] hover:text-[#8a7a6a] hover:border-[#2a2a2a] text-xs tracking-widest uppercase transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
