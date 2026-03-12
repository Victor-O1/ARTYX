-- ============================================================
-- ARTYX Supabase Schema  (v3 — full realtime + price history)
-- Run this entire file in Supabase SQL Editor
-- ============================================================

-- ─── ARTWORKS TABLE ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS artworks (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  artist          TEXT NOT NULL,
  artist_bio      TEXT NOT NULL DEFAULT '',
  category        TEXT NOT NULL CHECK (category IN (
    'painting','sculpture','textile','photography','digital','ceramics','jewelry','installation'
  )),
  base_price      NUMERIC(12,2) NOT NULL CHECK (base_price > 0),
  image           TEXT NOT NULL,
  images          TEXT[] NOT NULL DEFAULT '{}',
  story           TEXT NOT NULL DEFAULT '',
  medium          TEXT NOT NULL DEFAULT '',
  dimensions      TEXT NOT NULL DEFAULT '',
  year            INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM NOW()),
  edition         TEXT NOT NULL DEFAULT 'Unique',
  total_units     INTEGER NOT NULL DEFAULT 1 CHECK (total_units > 0),
  available_units INTEGER NOT NULL DEFAULT 1 CHECK (available_units >= 0),
  tags            TEXT[] NOT NULL DEFAULT '{}',
  featured        BOOLEAN NOT NULL DEFAULT FALSE,
  published       BOOLEAN NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── BEHAVIORAL METRICS TABLE ────────────────────────────────
CREATE TABLE IF NOT EXISTS behavioral_metrics (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id         UUID NOT NULL REFERENCES artworks(id) ON DELETE CASCADE UNIQUE,
  views              INTEGER NOT NULL DEFAULT 0,
  engaged_views      INTEGER NOT NULL DEFAULT 0,   -- opened detail page / spent >10s
  wishlist_adds      INTEGER NOT NULL DEFAULT 0,
  cart_adds          INTEGER NOT NULL DEFAULT 0,
  purchases          INTEGER NOT NULL DEFAULT 0,
  avg_time_on_page   NUMERIC(8,2) NOT NULL DEFAULT 0,
  repeat_views       INTEGER NOT NULL DEFAULT 0,
  days_since_release INTEGER NOT NULL DEFAULT 0,
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── PRICE HISTORY TABLE ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS price_history (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artwork_id   UUID NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
  price        NUMERIC(12,2) NOT NULL,
  multiplier   NUMERIC(6,4) NOT NULL,
  trigger_event TEXT NOT NULL CHECK (trigger_event IN (
    'view','engaged_view','wishlist','cart','purchase','repeat_view','init'
  )),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS price_history_artwork_id_idx ON price_history(artwork_id, created_at DESC);

-- ─── ADMIN USERS TABLE ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_users (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── ORDERS TABLE ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email   TEXT NOT NULL,
  artwork_id   UUID NOT NULL REFERENCES artworks(id),
  price_paid   NUMERIC(12,2) NOT NULL,
  multiplier   NUMERIC(6,4) NOT NULL,
  status       TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending','completed','cancelled')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── AUTO-UPDATE TIMESTAMP ───────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS artworks_updated_at ON artworks;
CREATE TRIGGER artworks_updated_at
  BEFORE UPDATE ON artworks FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS metrics_updated_at ON behavioral_metrics;
CREATE TRIGGER metrics_updated_at
  BEFORE UPDATE ON behavioral_metrics FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── AUTO-CREATE METRICS WHEN ARTWORK INSERTED ───────────────
CREATE OR REPLACE FUNCTION create_default_metrics()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO behavioral_metrics (artwork_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS artwork_create_metrics ON artworks;
CREATE TRIGGER artwork_create_metrics
  AFTER INSERT ON artworks FOR EACH ROW EXECUTE FUNCTION create_default_metrics();

-- ─── ATOMIC INCREMENT RPC ────────────────────────────────────
-- Safe concurrent increments — no read-then-write race condition
CREATE OR REPLACE FUNCTION increment_metric(
  p_artwork_id  UUID,
  p_field       TEXT,
  p_amount      INTEGER DEFAULT 1
)
RETURNS void AS $$
BEGIN
  IF p_field = 'views' THEN
    UPDATE behavioral_metrics SET views = views + p_amount WHERE artwork_id = p_artwork_id;
  ELSIF p_field = 'engaged_views' THEN
    UPDATE behavioral_metrics SET engaged_views = engaged_views + p_amount WHERE artwork_id = p_artwork_id;
  ELSIF p_field = 'wishlist_adds' THEN
    UPDATE behavioral_metrics SET wishlist_adds = wishlist_adds + p_amount WHERE artwork_id = p_artwork_id;
  ELSIF p_field = 'cart_adds' THEN
    UPDATE behavioral_metrics SET cart_adds = cart_adds + p_amount WHERE artwork_id = p_artwork_id;
  ELSIF p_field = 'purchases' THEN
    UPDATE behavioral_metrics
    SET purchases = purchases + p_amount
    WHERE artwork_id = p_artwork_id;
    -- Also decrement available_units on the artwork
    UPDATE artworks
    SET available_units = GREATEST(0, available_units - p_amount)
    WHERE id = p_artwork_id;
  ELSIF p_field = 'repeat_views' THEN
    UPDATE behavioral_metrics SET repeat_views = repeat_views + p_amount WHERE artwork_id = p_artwork_id;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant public access to the RPC (anon key can call it)
GRANT EXECUTE ON FUNCTION increment_metric TO anon, authenticated;

-- ─── RECORD PRICE HISTORY RPC ────────────────────────────────
CREATE OR REPLACE FUNCTION record_price(
  p_artwork_id    UUID,
  p_price         NUMERIC,
  p_multiplier    NUMERIC,
  p_trigger_event TEXT
)
RETURNS void AS $$
BEGIN
  INSERT INTO price_history (artwork_id, price, multiplier, trigger_event)
  VALUES (p_artwork_id, p_price, p_multiplier, p_trigger_event);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION record_price TO anon, authenticated;

-- ─── ROW LEVEL SECURITY ──────────────────────────────────────
ALTER TABLE artworks ENABLE ROW LEVEL SECURITY;
ALTER TABLE behavioral_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_history ENABLE ROW LEVEL SECURITY;

-- Public read published artworks
DROP POLICY IF EXISTS "Public read artworks" ON artworks;
CREATE POLICY "Public read artworks" ON artworks FOR SELECT USING (published = TRUE);

-- Public read metrics
DROP POLICY IF EXISTS "Public read metrics" ON behavioral_metrics;
CREATE POLICY "Public read metrics" ON behavioral_metrics FOR SELECT USING (TRUE);

-- Public read price history
DROP POLICY IF EXISTS "Public read price_history" ON price_history;
CREATE POLICY "Public read price_history" ON price_history FOR SELECT USING (TRUE);

-- Public insert orders
DROP POLICY IF EXISTS "Public insert orders" ON orders;
CREATE POLICY "Public insert orders" ON orders FOR INSERT WITH CHECK (TRUE);

-- Admin full access
DROP POLICY IF EXISTS "Admin full artworks" ON artworks;
CREATE POLICY "Admin full artworks" ON artworks FOR ALL
  USING (auth.uid() IN (SELECT id FROM admin_users));

DROP POLICY IF EXISTS "Admin full metrics" ON behavioral_metrics;
CREATE POLICY "Admin full metrics" ON behavioral_metrics FOR ALL
  USING (auth.uid() IN (SELECT id FROM admin_users));

DROP POLICY IF EXISTS "Admin read admins" ON admin_users;
CREATE POLICY "Admin read admins" ON admin_users FOR SELECT
  USING (auth.uid() IN (SELECT id FROM admin_users));

-- ─── ENABLE REALTIME ─────────────────────────────────────────
-- Run these to add tables to the realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE behavioral_metrics;
ALTER PUBLICATION supabase_realtime ADD TABLE price_history;

-- ─── SEED: INSERT YOUR FIRST ADMIN ───────────────────────────
-- After creating a Supabase auth user, run:
-- INSERT INTO admin_users (id, email) VALUES ('YOUR-UUID', 'admin@artyx.com');

-- ─── SEED: SAMPLE ARTWORKS ───────────────────────────────────
INSERT INTO artworks (title, artist, artist_bio, category, base_price, image, images, story, medium, dimensions, year, edition, total_units, available_units, tags, featured, published)
VALUES
('Crimson Dissolution','Elena Vasquez','Born in Valencia, Elena Vasquez trained at the Royal Academy of Fine Arts before relocating to New York.','painting',48000,'https://images.unsplash.com/photo-1541367777708-7905fe3296c0?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1541367777708-7905fe3296c0?w=1200&q=90'],'Created during a period of intense personal transformation, Crimson Dissolution represents the artist''s confrontation with impermanence.','Oil and gold leaf on linen','180 × 240 cm',2023,'Unique',1,1,ARRAY['abstract','expressionist','large-scale'],TRUE,TRUE),
('Void Between Stars','Kenji Morimoto','Tokyo-born Kenji Morimoto merges traditional Japanese ink techniques with contemporary digital processes.','painting',32000,'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=90'],'Morimoto spent three years documenting astronomical photographs before translating them into this monumental work.','Sumi ink and platinum pigment on washi','150 × 200 cm',2024,'Unique',1,1,ARRAY['minimalist','celestial','ink'],TRUE,TRUE),
('Obsidian Requiem','Marcus Webb','London-based sculptor Marcus Webb works exclusively with volcanic materials.','sculpture',95000,'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90'],'Carved from a single piece of Icelandic obsidian weighing 340kg, Obsidian Requiem took four years.','Icelandic obsidian, hand-carved','85 × 45 × 40 cm',2022,'Unique',1,1,ARRAY['sculpture','volcanic','monumental'],TRUE,TRUE),
('Gilded Disruption','Yuna Park','Seoul-born Yuna Park creates wearable art that challenges the boundaries between fashion and sculpture.','jewelry',28000,'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200&q=90'],'This collar-sculpture was commissioned for the closing ceremony of the Venice Biennale.','22k gold, conflict-free diamonds, titanium armature','Wearable / Display: 40 × 35 cm',2024,'Unique',1,1,ARRAY['jewelry','wearable','gold'],TRUE,TRUE),
('Sovereign Threads','Amara Diallo','Senegalese textile artist Amara Diallo elevates traditional West African weaving into contemporary haute art.','textile',22000,'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=1200&q=90'],'Each Sovereign Threads piece takes 18 months to complete.','Hand-spun silk, 24k gold thread, natural indigo','120 × 180 cm',2024,'1 of 3',3,2,ARRAY['textile','woven','cultural heritage'],FALSE,TRUE),
('Meridian Coat','House of Velez','The House of Velez is a Madrid-based atelier blending haute couture with fine art traditions.','textile',38000,'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1200&q=90'],'The Meridian Coat took 11 artisans 8 months to create.','Mongolian cashmere, platinum thread, natural dyes','Wearable / Framed: 180 × 120 cm',2023,'Unique',1,1,ARRAY['fashion','wearable','couture'],TRUE,TRUE),
('Terra Memoria','Lucia Mendez','Mexican ceramicist Lucia Mendez trained under masters in Oaxaca before developing her signature technique.','ceramics',14000,'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=1200&q=90'],'Each Terra Memoria vessel is fired three times: with mesquite wood, meteorite fragments, then rare earth oxides.','Hand-thrown stoneware, meteorite dust, rare earth oxides','35 × 22 cm',2024,'1 of 7',7,4,ARRAY['ceramics','vessel','earth materials'],FALSE,TRUE),
('The Weight of Memory','Sasha Okonkwo','Nigerian-British installation artist Sasha Okonkwo creates immersive environments.','installation',145000,'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&q=80',ARRAY['https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=1200&q=90'],'Originally installed at the Tate Modern for six months, this piece comprises 2,400 suspended glass spheres.','Mouth-blown glass, archival correspondence, stainless steel armature','Variable (min 6×6×4m)',2021,'Unique',1,1,ARRAY['installation','immersive','sound'],TRUE,TRUE)
ON CONFLICT DO NOTHING;
