import { supabase, createServiceClient, ArtworkRow, MetricsRow, PriceHistoryRow } from "./client";
import { BehavioralMetrics } from "@/lib/pricing";

// ─── LOCAL SLUG → DB UUID CACHE ──────────────────────────────
// Local artwork IDs are "aw-001", "aw-002" etc.
// Supabase rows use auto-generated UUIDs.
// This cache resolves one to the other, populated on first use.

const slugToUuid = new Map<string, string>();
const uuidToSlug = new Map<string, string>();

function looksLikeUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

/** Resolves a local slug ("aw-001") to its Supabase UUID.
 *  If the id is already a UUID, returns it unchanged.
 *  Returns null if the artwork isn't found in DB yet. */
export async function resolveUuid(id: string): Promise<string | null> {
  if (looksLikeUuid(id)) return id;

  const cached = slugToUuid.get(id);
  if (cached) return cached;

  // Ask DB via the resolve_artwork_uuid RPC
  const { data, error } = await supabase.rpc("resolve_artwork_uuid", { p_slug: id });
  if (error || !data) return null;

  const uuid = data as string;
  slugToUuid.set(id, uuid);
  uuidToSlug.set(uuid, id);
  return uuid;
}

/** Given a DB UUID, returns the local slug if known (for Realtime payloads). */
export function getSlugFromUuid(uuid: string): string | null {
  return uuidToSlug.get(uuid) ?? null;
}

/** Pre-warm the cache by fetching slug→uuid for all known local IDs at once. */
export async function warmSlugCache(slugs: string[]): Promise<void> {
  const uncached = slugs.filter(s => !looksLikeUuid(s) && !slugToUuid.has(s));
  if (uncached.length === 0) return;

  const { data } = await supabase
    .from("artworks")
    .select("id, slug")
    .in("slug", uncached);

  (data ?? []).forEach((row: { id: string; slug: string }) => {
    if (row.slug) {
      slugToUuid.set(row.slug, row.id);
      uuidToSlug.set(row.id, row.slug);
    }
  });
}

// ─── ARTWORKS ────────────────────────────────────────────────

export async function fetchPublishedArtworks(): Promise<ArtworkRow[]> {
  const { data, error } = await supabase
    .from("artworks").select("*")
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;

  // Warm slug cache from results
  (data ?? []).forEach((row: ArtworkRow & { slug?: string }) => {
    if (row.slug) { slugToUuid.set(row.slug, row.id); uuidToSlug.set(row.id, row.slug); }
  });

  return data ?? [];
}

export async function fetchArtworkById(id: string): Promise<ArtworkRow | null> {
  const uuid = await resolveUuid(id);
  if (!uuid) return null;
  const { data } = await supabase
    .from("artworks").select("*")
    .eq("id", uuid).eq("published", true).single();
  return data;
}

export async function fetchAllArtworksAdmin(): Promise<ArtworkRow[]> {
  const svc = createServiceClient();
  const { data, error } = await svc.from("artworks").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createArtwork(payload: Omit<ArtworkRow, "id" | "created_at" | "updated_at">) {
  const svc = createServiceClient();
  const { data, error } = await svc.from("artworks").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateArtwork(id: string, payload: Partial<ArtworkRow>) {
  const uuid = await resolveUuid(id);
  if (!uuid) throw new Error(`Cannot resolve UUID for: ${id}`);
  const svc = createServiceClient();
  const { data, error } = await svc.from("artworks").update(payload).eq("id", uuid).select().single();
  if (error) throw error;
  return data;
}

export async function deleteArtwork(id: string) {
  const uuid = await resolveUuid(id);
  if (!uuid) throw new Error(`Cannot resolve UUID for: ${id}`);
  const svc = createServiceClient();
  const { error } = await svc.from("artworks").delete().eq("id", uuid);
  if (error) throw error;
}

// ─── METRICS ─────────────────────────────────────────────────

export async function fetchMetrics(artworkId: string): Promise<MetricsRow | null> {
  const uuid = await resolveUuid(artworkId);
  if (!uuid) return null;
  const { data } = await supabase
    .from("behavioral_metrics").select("*")
    .eq("artwork_id", uuid).single();
  return data;
}

export async function fetchAllMetrics(): Promise<MetricsRow[]> {
  const { data } = await supabase.from("behavioral_metrics").select("*");
  return data ?? [];
}

// Atomic increment via RPC — resolves slug to UUID first
export async function incrementMetricRPC(
  artworkId: string,
  field: "views" | "engaged_views" | "wishlist_adds" | "cart_adds" | "purchases" | "repeat_views",
  amount = 1
) {
  const uuid = await resolveUuid(artworkId);
  if (!uuid) {
    // Supabase not connected or artwork not yet seeded — silently skip
    return;
  }
  const { error } = await supabase.rpc("increment_metric", {
    p_artwork_id: uuid,
    p_field: field,
    p_amount: amount,
  });
  if (error) console.error(`[incrementMetricRPC] ${field}:`, error.message);
}

// Record a price snapshot to history
export async function recordPriceRPC(
  artworkId: string,
  price: number,
  multiplier: number,
  triggerEvent: "view" | "engaged_view" | "wishlist" | "cart" | "purchase" | "repeat_view" | "init"
) {
  const uuid = await resolveUuid(artworkId);
  if (!uuid) return;
  const { error } = await supabase.rpc("record_price", {
    p_artwork_id: uuid,
    p_price: price,
    p_multiplier: multiplier,
    p_trigger_event: triggerEvent,
  });
  if (error) console.error("[recordPriceRPC]", error.message);
}

// ─── PRICE HISTORY ───────────────────────────────────────────

export async function fetchPriceHistory(artworkId: string, limit = 50): Promise<PriceHistoryRow[]> {
  const uuid = await resolveUuid(artworkId);
  if (!uuid) return [];
  const { data } = await supabase
    .from("price_history").select("*")
    .eq("artwork_id", uuid)
    .order("created_at", { ascending: true })
    .limit(limit);
  return data ?? [];
}

// ─── CONVERT ROW → BehavioralMetrics ─────────────────────────

export function metricsRowToBehavioral(
  row: MetricsRow,
  totalUnits: number,
  availableUnits: number
): BehavioralMetrics {
  return {
    views: row.views,
    engagedViews: row.engaged_views,
    wishlistAdds: row.wishlist_adds,
    cartAdds: row.cart_adds,
    purchases: row.purchases,
    avgTimeOnPage: row.avg_time_on_page,
    repeatViews: row.repeat_views,
    availableUnits,
    totalUnits,
    daysSinceRelease: row.days_since_release,
  };
}

// ─── ADMIN ───────────────────────────────────────────────────

export async function isAdminEmail(email: string): Promise<boolean> {
  const svc = createServiceClient();
  const { data } = await svc.from("admin_users").select("id").eq("email", email).single();
  return !!data;
}

export async function fetchAdminStats() {
  const svc = createServiceClient();
  const [artworksRes, ordersRes] = await Promise.all([
    svc.from("artworks").select("id, title, base_price, available_units, total_units, published, featured, category"),
    svc.from("orders").select("price_paid, created_at, artwork_id"),
  ]);
  const artworks = artworksRes.data ?? [];
  const orders = ordersRes.data ?? [];
  const totalRevenue = orders.reduce((s: number, o: any) => s + Number(o.price_paid), 0);
  return {
    artworks, orders, totalRevenue,
    publishedCount: artworks.filter((a: any) => a.published).length,
    totalArtworks: artworks.length,
  };
}

// ─── ORDERS ──────────────────────────────────────────────────

export async function createOrder(payload: {
  user_email: string;
  artwork_id: string;  // local slug — resolved to UUID below
  price_paid: number;
  multiplier: number;
}) {
  const uuid = await resolveUuid(payload.artwork_id);
  if (!uuid) throw new Error(`Cannot resolve artwork ID: ${payload.artwork_id}`);
  const { error } = await supabase.from("orders").insert({ ...payload, artwork_id: uuid });
  if (error) throw error;
}
