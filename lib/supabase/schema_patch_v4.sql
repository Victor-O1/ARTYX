-- ============================================================
-- ARTYX Schema Patch v4 — slug column for local ID resolution
-- Run this in Supabase SQL Editor (in addition to schema.sql)
-- OR just use the full schema.sql v4 below
-- ============================================================

-- Add slug column to artworks so local IDs like "aw-001" map to DB UUIDs
ALTER TABLE artworks ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE;

-- Update existing seeded rows with their slugs
-- (titles match the seed in schema.sql)
UPDATE artworks SET slug = 'aw-001' WHERE title = 'Crimson Dissolution';
UPDATE artworks SET slug = 'aw-002' WHERE title = 'Void Between Stars';
UPDATE artworks SET slug = 'aw-003' WHERE title = 'Sovereign Threads';
UPDATE artworks SET slug = 'aw-004' WHERE title = 'Fractured Light Study No. 7';
UPDATE artworks SET slug = 'aw-005' WHERE title = 'Obsidian Requiem';
UPDATE artworks SET slug = 'aw-006' WHERE title = 'Gilded Disruption';
UPDATE artworks SET slug = 'aw-007' WHERE title = 'Terra Memoria';
UPDATE artworks SET slug = 'aw-008' WHERE title = 'Atmosphere Series: Dusk';
UPDATE artworks SET slug = 'aw-009' WHERE title = 'The Weight of Memory';
UPDATE artworks SET slug = 'aw-010' WHERE title = 'Meridian Coat';
UPDATE artworks SET slug = 'aw-011' WHERE title = 'Luminous Decay';
UPDATE artworks SET slug = 'aw-012' WHERE title = 'Sacred Geometry Ring Set';

-- ─── RPC: resolve slug to UUID ───────────────────────────────
-- Allows the browser to safely look up a UUID from a local slug
CREATE OR REPLACE FUNCTION resolve_artwork_uuid(p_slug TEXT)
RETURNS UUID AS $$
  SELECT id FROM artworks WHERE slug = p_slug LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

GRANT EXECUTE ON FUNCTION resolve_artwork_uuid TO anon, authenticated;

-- ─── Update increment_metric and record_price RPCs to also
--     accept slug strings (fallback) ─────────────────────────
-- Actually easier: just resolve on the client side before calling.
-- The client resolver in queries.ts handles this transparently.
