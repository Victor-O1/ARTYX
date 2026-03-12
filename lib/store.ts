import { create } from "zustand";
import { BehavioralMetrics, PricingResult, computePricing, generateInitialMetrics } from "./pricing";
import { artworks } from "./artworks";
import {
  incrementMetricRPC,
  recordPriceRPC,
  fetchMetrics,
  metricsRowToBehavioral,
  resolveUuid,
} from "./supabase/queries";
import { supabase, MetricsRow } from "./supabase/client";

export interface CartItem {
  artworkId: string;
  quantity: number;
  priceAtAdd: number;
}

interface ArtworkState {
  metrics: BehavioralMetrics;
  pricing: PricingResult;
  dbSynced: boolean; // true once we've loaded from DB
}

interface StoreState {
  // Cart
  cart: CartItem[];
  addToCart: (artworkId: string, price: number) => void;
  removeFromCart: (artworkId: string) => void;
  clearCart: () => void;
  cartTotal: () => number;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (artworkId: string) => void;
  isWishlisted: (artworkId: string) => boolean;

  // Artwork states + pricing
  artworkStates: Record<string, ArtworkState>;
  realtimeChannels: Record<string, boolean>; // track subscribed artwork IDs

  initializeArtwork: (artworkId: string) => Promise<void>;
  getPricing: (artworkId: string) => PricingResult | null;

  // Actions — each writes to DB + updates local state
  recordView: (artworkId: string) => void;
  recordEngagedView: (artworkId: string) => void;
  recordTimeSpent: (artworkId: string, seconds: number) => void;
  recordRepeatView: (artworkId: string) => void;
  recordWishlist: (artworkId: string) => void;
  recordCartAdd: (artworkId: string) => void;
  recordPurchase: (artworkId: string) => void;

  // Called by Realtime subscription when DB row changes
  _applyMetricsRow: (artworkId: string, row: MetricsRow) => void;

  // Price alerts for toast
  priceAlerts: Record<string, { from: number; to: number; timestamp: number }>;
}

// ── Helpers ──────────────────────────────────────────────────

function getArtwork(artworkId: string) {
  return artworks.find(a => a.id === artworkId);
}

function recompute(artworkId: string, metrics: BehavioralMetrics): PricingResult {
  const artwork = getArtwork(artworkId);
  if (!artwork) throw new Error(`Artwork ${artworkId} not found`);
  return computePricing(artwork.basePrice, metrics);
}

// ── Store ─────────────────────────────────────────────────────

export const useStore = create<StoreState>((set, get) => ({
  cart: [],
  wishlist: [],
  artworkStates: {},
  realtimeChannels: {},
  priceAlerts: {},

  // ── Cart ──
  addToCart: (artworkId, price) => {
    set(s => {
      if (s.cart.find(i => i.artworkId === artworkId)) return s;
      return { cart: [...s.cart, { artworkId, quantity: 1, priceAtAdd: price }] };
    });
    get().recordCartAdd(artworkId);
  },
  removeFromCart: (artworkId) =>
    set(s => ({ cart: s.cart.filter(i => i.artworkId !== artworkId) })),
  clearCart: () => set({ cart: [] }),
  cartTotal: () => {
    const { cart, artworkStates } = get();
    return cart.reduce((total, item) => {
      const price = artworkStates[item.artworkId]?.pricing.currentPrice ?? item.priceAtAdd;
      return total + price;
    }, 0);
  },

  // ── Wishlist ──
  toggleWishlist: (artworkId) => {
    const { wishlist, recordWishlist } = get();
    const isIn = wishlist.includes(artworkId);
    set({ wishlist: isIn ? wishlist.filter(id => id !== artworkId) : [...wishlist, artworkId] });
    if (!isIn) recordWishlist(artworkId);
  },
  isWishlisted: (artworkId) => get().wishlist.includes(artworkId),

  // ── Initialize: load from DB, fall back to seed, subscribe to Realtime ──
  initializeArtwork: async (artworkId) => {
    const { artworkStates, realtimeChannels } = get();
    if (artworkStates[artworkId]?.dbSynced) return;

    const artwork = getArtwork(artworkId);
    if (!artwork) return;

    // 1. Try to load from DB
    let metrics: BehavioralMetrics;
    let dbSynced = false;

    try {
      const row = await fetchMetrics(artworkId);
      if (row) {
        metrics = metricsRowToBehavioral(row, artwork.totalUnits, artwork.availableUnits);
        dbSynced = true;
      } else {
        // Artwork exists in local data but not yet in DB — use seed
        metrics = generateInitialMetrics(artworkId, artwork.totalUnits, artwork.availableUnits, artwork.year);
      }
    } catch {
      // Supabase not configured — use seed data
      metrics = generateInitialMetrics(artworkId, artwork.totalUnits, artwork.availableUnits, artwork.year);
    }

    const pricing = recompute(artworkId, metrics);

    set(s => ({
      artworkStates: {
        ...s.artworkStates,
        [artworkId]: { metrics, pricing, dbSynced },
      },
    }));

    // 2. Subscribe to Realtime using the resolved DB UUID (not the local slug)
    if (!realtimeChannels[artworkId]) {
      set(s => ({ realtimeChannels: { ...s.realtimeChannels, [artworkId]: true } }));

      // resolveUuid handles "aw-001" → actual UUID; no-ops if already a UUID
      resolveUuid(artworkId).then(uuid => {
        if (!uuid) return; // Supabase not configured
        supabase
          .channel(`metrics:${artworkId}`)
          .on(
            "postgres_changes",
            {
              event: "UPDATE",
              schema: "public",
              table: "behavioral_metrics",
              filter: `artwork_id=eq.${uuid}`,  // ← real UUID, not "aw-011"
            },
            (payload) => {
              get()._applyMetricsRow(artworkId, payload.new as MetricsRow);
            }
          )
          .subscribe();
      });
    }
  },

  // ── Apply a metrics row from Realtime (another tab wrote to DB) ──
  _applyMetricsRow: (artworkId, row) => {
    const artwork = getArtwork(artworkId);
    if (!artwork) return;
    const prev = get().artworkStates[artworkId];
    const oldPrice = prev?.pricing.currentPrice ?? null;

    const metrics = metricsRowToBehavioral(row, artwork.totalUnits, row.purchases > 0
      ? Math.max(0, artwork.availableUnits - row.purchases)
      : artwork.availableUnits);
    const pricing = recompute(artworkId, metrics);

    const alerts = { ...get().priceAlerts };
    if (oldPrice !== null && Math.abs(pricing.currentPrice - oldPrice) > oldPrice * 0.003) {
      alerts[artworkId] = { from: oldPrice, to: pricing.currentPrice, timestamp: Date.now() };
    }

    set(s => ({
      artworkStates: {
        ...s.artworkStates,
        [artworkId]: { metrics, pricing, dbSynced: true },
      },
      priceAlerts: alerts,
    }));
  },

  getPricing: (artworkId) => get().artworkStates[artworkId]?.pricing ?? null,

  // ── Event recorders — local-first + async DB write ──────────

  recordView: (artworkId) => {
    // Local update immediately
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const newMetrics = { ...prev.metrics, views: prev.metrics.views + 1 };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: recompute(artworkId, newMetrics) },
        },
      };
    });
    // Async write to DB — Realtime will propagate to other tabs
    incrementMetricRPC(artworkId, "views");
  },

  recordEngagedView: (artworkId) => {
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const newMetrics = { ...prev.metrics, engagedViews: prev.metrics.engagedViews + 1 };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: recompute(artworkId, newMetrics) },
        },
      };
    });
    incrementMetricRPC(artworkId, "engaged_views");
  },

  recordTimeSpent: (artworkId, seconds) => {
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const total = prev.metrics.avgTimeOnPage * Math.max(prev.metrics.engagedViews, 1);
      const newAvg = Math.round((total + seconds) / Math.max(prev.metrics.engagedViews, 1));
      const newMetrics = { ...prev.metrics, avgTimeOnPage: newAvg };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: recompute(artworkId, newMetrics) },
        },
      };
    });
    // avg_time is harder to atomically increment — use a full upsert
    const prev = get().artworkStates[artworkId];
    if (prev) {
      supabase.from("behavioral_metrics").update({
        avg_time_on_page: prev.metrics.avgTimeOnPage,
      }).eq("artwork_id", artworkId).then(({ error }) => {
        if (error) console.error("[recordTimeSpent]", error.message);
      });
    }
  },

  recordRepeatView: (artworkId) => {
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const newMetrics = { ...prev.metrics, repeatViews: prev.metrics.repeatViews + 1 };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: recompute(artworkId, newMetrics) },
        },
      };
    });
    incrementMetricRPC(artworkId, "repeat_views");
  },

  recordWishlist: (artworkId) => {
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const newMetrics = { ...prev.metrics, wishlistAdds: prev.metrics.wishlistAdds + 1 };
      const newPricing = recompute(artworkId, newMetrics);
      const alerts = { ...s.priceAlerts };
      alerts[artworkId] = { from: prev.pricing.currentPrice, to: newPricing.currentPrice, timestamp: Date.now() };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: newPricing },
        },
        priceAlerts: alerts,
      };
    });
    incrementMetricRPC(artworkId, "wishlist_adds");
    // Record price snapshot to history
    const state = get().artworkStates[artworkId];
    if (state) recordPriceRPC(artworkId, state.pricing.currentPrice, state.pricing.multiplier, "wishlist");
  },

  recordCartAdd: (artworkId) => {
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const newMetrics = { ...prev.metrics, cartAdds: prev.metrics.cartAdds + 1 };
      const newPricing = recompute(artworkId, newMetrics);
      const alerts = { ...s.priceAlerts };
      alerts[artworkId] = { from: prev.pricing.currentPrice, to: newPricing.currentPrice, timestamp: Date.now() };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: newPricing },
        },
        priceAlerts: alerts,
      };
    });
    incrementMetricRPC(artworkId, "cart_adds");
    const state = get().artworkStates[artworkId];
    if (state) recordPriceRPC(artworkId, state.pricing.currentPrice, state.pricing.multiplier, "cart");
  },

  recordPurchase: (artworkId) => {
    set(s => {
      const prev = s.artworkStates[artworkId];
      if (!prev) return s;
      const newMetrics = {
        ...prev.metrics,
        purchases: prev.metrics.purchases + 1,
        availableUnits: Math.max(0, prev.metrics.availableUnits - 1),
      };
      const newPricing = recompute(artworkId, newMetrics);
      const alerts = { ...s.priceAlerts };
      alerts[artworkId] = { from: prev.pricing.currentPrice, to: newPricing.currentPrice, timestamp: Date.now() };
      return {
        artworkStates: {
          ...s.artworkStates,
          [artworkId]: { ...prev, metrics: newMetrics, pricing: newPricing },
        },
        priceAlerts: alerts,
      };
    });
    // purchase RPC also decrements available_units on artworks table
    incrementMetricRPC(artworkId, "purchases");
    const state = get().artworkStates[artworkId];
    if (state) recordPriceRPC(artworkId, state.pricing.currentPrice, state.pricing.multiplier, "purchase");
  },
}));
