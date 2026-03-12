import { ArtworkForm } from "@/components/admin/ArtworkForm";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default function NewArtworkPage() {
  return (
    <div className="p-10 max-w-4xl space-y-8">
      <div>
        <Link href="/admin/artworks" className="flex items-center gap-1 text-[#6b6355] hover:text-[#c9a96e] text-xs tracking-widest uppercase mb-6 transition-colors">
          <ChevronLeft size={12} /> Back to Artworks
        </Link>
        <p className="text-[#6b6355] text-[10px] tracking-[0.3em] uppercase mb-1">Catalogue</p>
        <h1 className="font-serif text-4xl text-[#e8e0d4]">Add New Artwork</h1>
        <p className="text-[#4a4540] text-sm mt-2">Fill in the details below. Base price is the floor — dynamic pricing will apply a multiplier.</p>
      </div>
      <ArtworkForm mode="create" />
    </div>
  );
}
