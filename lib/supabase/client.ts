import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Singleton browser client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: { params: { eventsPerSecond: 20 } },
});

// Server-only service role client (never exposed to browser)
export function createServiceClient() {
  return createClient(
    supabaseUrl,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false } }
  );
}

// ─── Types ───────────────────────────────────────────────────

export interface ArtworkRow {
  id: string;
  title: string;
  artist: string;
  artist_bio: string;
  category: string;
  base_price: number;
  image: string;
  images: string[];
  story: string;
  medium: string;
  dimensions: string;
  year: number;
  edition: string;
  total_units: number;
  available_units: number;
  tags: string[];
  featured: boolean;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export type ArtworkInsert = Omit<ArtworkRow, "id" | "created_at" | "updated_at">;

export interface MetricsRow {
  id: string;
  artwork_id: string;
  views: number;
  engaged_views: number;
  wishlist_adds: number;
  cart_adds: number;
  purchases: number;
  avg_time_on_page: number;
  repeat_views: number;
  days_since_release: number;
  updated_at: string;
}

export interface PriceHistoryRow {
  id: string;
  artwork_id: string;
  price: number;
  multiplier: number;
  trigger_event: string;
  created_at: string;
}
