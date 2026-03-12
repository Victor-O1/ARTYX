"use client";
import { useParams } from "next/navigation";
import { ArtworkForm } from "@/components/admin/ArtworkForm";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getArtworkById } from "@/lib/artworks";

export default function EditArtworkPage() {
  const { id } = useParams<{ id: string }>();
  const artwork = getArtworkById(id);

  if (!artwork) {
    return (
      <div className="p-10">
        <p className="font-serif text-2xl text-[#3a3530]">Artwork not found</p>
        <Link href="/admin/artworks" className="text-[#c9a96e] text-sm mt-4 block">← Back</Link>
      </div>
    );
  }

  const initial = {
    title: artwork.title,
    artist: artwork.artist,
    artist_bio: artwork.artistBio,
    category: artwork.category,
    base_price: artwork.basePrice.toString(),
    image: artwork.image,
    images: artwork.images,
    story: artwork.story,
    medium: artwork.medium,
    dimensions: artwork.dimensions,
    year: artwork.year.toString(),
    edition: artwork.edition,
    total_units: artwork.totalUnits.toString(),
    available_units: artwork.availableUnits.toString(),
    tags: artwork.tags.join(", "),
    featured: artwork.featured,
    published: true,
  };

  return (
    <div className="p-10 max-w-4xl space-y-8">
      <div>
        <Link href="/admin/artworks" className="flex items-center gap-1 text-[#6b6355] hover:text-[#c9a96e] text-xs tracking-widest uppercase mb-6 transition-colors">
          <ChevronLeft size={12} /> Back to Artworks
        </Link>
        <p className="text-[#6b6355] text-[10px] tracking-[0.3em] uppercase mb-1">Edit</p>
        <h1 className="font-serif text-4xl text-[#e8e0d4]">{artwork.title}</h1>
      </div>
      <ArtworkForm mode="edit" artworkId={id} initial={initial} />
    </div>
  );
}
