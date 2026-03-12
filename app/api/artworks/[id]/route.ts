import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS ?? "admin@artyx.com").split(",").map(e => e.trim());

async function requireAdmin() {
  const session = await getServerSession();
  if (!session?.user?.email) return false;
  return ADMIN_EMAILS.includes(session.user.email) || (session.user as any).isAdmin === true;
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    // In production: const artwork = await updateArtwork(params.id, body);
    return NextResponse.json({ artwork: { id: params.id, ...body }, message: "Updated (connect Supabase to persist)" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const isAdmin = await requireAdmin();
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    // In production: await deleteArtwork(params.id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
