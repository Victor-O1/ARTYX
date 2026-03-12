import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

// In production, import from Supabase queries:
// import { fetchAllArtworksAdmin, createArtwork } from "@/lib/supabase/queries";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "admin@artyx.com").split(",").map(e => e.trim());

async function requireAdmin(req: NextRequest) {
  const session = await getServerSession();
  if (!session?.user?.email) return false;
  return ADMIN_EMAILS.includes(session.user.email) || (session.user as any).isAdmin === true;
}

export async function GET(req: NextRequest) {
  try {
    // In production: const artworks = await fetchAllArtworksAdmin();
    // For now returning empty — client uses local data
    return NextResponse.json({ artworks: [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const isAdmin = await requireAdmin(req);
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    // Validate required fields
    if (!body.title || !body.artist || !body.base_price || !body.image || !body.category) {
      return NextResponse.json({ error: "Missing required fields: title, artist, base_price, image, category" }, { status: 400 });
    }

    if (isNaN(body.base_price) || body.base_price <= 0) {
      return NextResponse.json({ error: "base_price must be a positive number" }, { status: 400 });
    }

    // In production with Supabase:
    // const artwork = await createArtwork({
    //   title: body.title,
    //   artist: body.artist,
    //   artist_bio: body.artist_bio ?? "",
    //   category: body.category,
    //   base_price: body.base_price,
    //   image: body.image,
    //   images: body.images ?? [body.image],
    //   story: body.story ?? "",
    //   medium: body.medium ?? "",
    //   dimensions: body.dimensions ?? "",
    //   year: body.year ?? new Date().getFullYear(),
    //   edition: body.edition ?? "Unique",
    //   total_units: body.total_units ?? 1,
    //   available_units: body.available_units ?? 1,
    //   tags: body.tags ?? [],
    //   featured: body.featured ?? false,
    //   published: body.published ?? true,
    // });
    // return NextResponse.json({ artwork });

    // Demo response without DB
    return NextResponse.json({
      artwork: { id: `new-${Date.now()}`, ...body },
      message: "Artwork created (demo mode — connect Supabase to persist)",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
