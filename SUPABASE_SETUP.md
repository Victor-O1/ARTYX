# Supabase Setup Guide for ARTYX

## What you need to do (takes ~15 minutes)

---

## Step 1 — Create a Supabase Project

1. Go to **https://supabase.com** and sign up / log in
2. Click **"New Project"**
3. Choose your organization, pick a project name (e.g. `artyx`), set a database password, select a region closest to you
4. Click **"Create new project"** — takes ~2 minutes to provision

---

## Step 2 — Get Your API Keys

1. In your Supabase dashboard, go to **Settings → API**
2. You need three values:
   - **Project URL** → looks like `https://abcdefghijkl.supabase.co`
   - **anon public key** → the long `eyJ...` key under "Project API keys"
   - **service_role key** → below that, click to reveal — keep this secret!

---

## Step 3 — Run the Schema

1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New query"**
3. Open the file: `lib/supabase/schema.sql` from the project
4. Paste the entire contents into the SQL editor
5. Click **"Run"**

This creates:
- `artworks` table (with all your artwork data)
- `behavioral_metrics` table (auto-created for each artwork)
- `admin_users` table (for role-based access)
- `orders` table
- Row Level Security policies
- Triggers for auto-timestamps and auto-metrics

---

## Step 4 — Create Your Admin Account

### Option A: Create via Supabase Auth (recommended)

1. Go to **Authentication → Users** in Supabase dashboard
2. Click **"Invite user"** or **"Add user"**
3. Enter your admin email (e.g. `admin@artyx.com`) and a password
4. After the user is created, copy their **UUID** (shown in the users list)
5. Go to **SQL Editor** and run:
   ```sql
   INSERT INTO admin_users (id, email)
   VALUES ('YOUR-UUID-HERE', 'admin@artyx.com');
   ```

### Option B: Use credentials login (simpler for dev)

The credentials provider in NextAuth accepts any email/password.
Just add your email to the `ADMIN_EMAILS` env variable and you'll get admin access.

---

## Step 5 — Update Your .env.local

Open `.env.local` and fill in the values from Step 2:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-random-32-char-string-here

# From Supabase → Settings → API
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Comma-separated list of admin emails
ADMIN_EMAILS=admin@artyx.com,you@yourdomain.com

# Optional: Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

To generate a secure NEXTAUTH_SECRET, run:
```bash
openssl rand -base64 32
```

---

## Step 6 — Wire Up the API Routes (optional but recommended)

The API routes at `/app/api/artworks/route.ts` and `/app/api/artworks/[id]/route.ts` 
currently include commented-out Supabase calls. To activate them:

1. Open `app/api/artworks/route.ts`
2. Uncomment the import at the top:
   ```ts
   import { fetchAllArtworksAdmin, createArtwork } from "@/lib/supabase/queries";
   ```
3. Uncomment the Supabase code blocks inside the handlers
4. Delete or comment out the demo return statement

Same for `app/api/artworks/[id]/route.ts`.

---

## Step 7 — Wire Up the Gallery to Use Supabase Data

Currently the gallery uses `lib/artworks.ts` (local data). To switch to Supabase:

In `app/gallery/page.tsx`, replace the local import:
```ts
// Remove:
import { artworks, categories } from "@/lib/artworks";

// Add:
import { fetchPublishedArtworks } from "@/lib/supabase/queries";
// Then use: const artworks = await fetchPublishedArtworks(); (make it async)
```

---

## Step 8 — Wire Up Behavioral Metrics to Supabase

Currently metrics live in Zustand (in-memory, resets on refresh). To persist them:

In `lib/store.ts`, in the `recordView`, `recordWishlist`, etc. functions, 
call the Supabase increment after the local state update:

```ts
import { incrementMetric } from "@/lib/supabase/queries";

recordView: (artworkId) => {
  // existing local state update...
  incrementMetric(artworkId, "views"); // fire and forget to Supabase
},
```

---

## Step 9 — Set Up Google OAuth (optional)

1. Go to **https://console.cloud.google.com**
2. Create a new project → Enable **"Google OAuth 2.0 API"**
3. Go to **Credentials → Create Credentials → OAuth 2.0 Client ID**
4. Application type: **Web application**
5. Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
   (add your production URL too when deploying)
6. Copy Client ID and Secret to `.env.local`
7. In `app/api/auth/[...nextauth]/route.ts`, uncomment the Google provider import and entry

---

## Step 10 — Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Then in Vercel dashboard → your project → **Settings → Environment Variables**,
add all the keys from `.env.local`.

Change `NEXTAUTH_URL` to your production Vercel URL.
In Supabase → Authentication → URL Configuration, add your Vercel URL to allowed sites.

---

## Admin Login Instructions

Once set up, access the admin at: `http://localhost:3000/admin`

Sign in credentials:
- Email: `admin@artyx.com` (or whatever you set in ADMIN_EMAILS)
- Password: anything (demo mode) or your actual password (if using Supabase auth)

After login you'll see the **◆ Admin Console** link in the navbar user menu.

---

## Project Structure Reference

```
artyx/
├── app/
│   ├── page.tsx                    # Homepage
│   ├── gallery/page.tsx            # Gallery with filters
│   ├── artwork/[id]/page.tsx       # Detail + buy
│   ├── how-pricing-works/page.tsx  # 🆕 Pricing explainer + simulator
│   ├── checkout/page.tsx           # Checkout
│   ├── profile/page.tsx            # Collector profile
│   ├── auth/signin/page.tsx        # Sign in
│   ├── admin/                      # 🆕 Admin panel
│   │   ├── layout.tsx              # Sidebar layout (auth-guarded)
│   │   ├── page.tsx                # Dashboard
│   │   ├── artworks/page.tsx       # Artwork list
│   │   ├── artworks/new/page.tsx   # Create artwork
│   │   ├── artworks/[id]/page.tsx  # Edit artwork
│   │   └── analytics/page.tsx      # Live pricing matrix
│   └── api/
│       ├── auth/[...nextauth]/     # Auth
│       └── artworks/               # 🆕 REST CRUD
├── components/
│   ├── admin/ArtworkForm.tsx       # 🆕 Full artwork form
│   ├── artwork/                    # Cards, panels, toasts
│   ├── cart/CartDrawer.tsx
│   └── layout/Navbar.tsx
└── lib/
    ├── artworks.ts                 # Local seed data
    ├── pricing.ts                  # Pricing engine
    ├── store.ts                    # Zustand state
    └── supabase/                   # 🆕
        ├── client.ts               # Supabase client + types
        ├── queries.ts              # All DB operations
        └── schema.sql              # Run this in Supabase SQL editor
```

---

## v3 Changes — Realtime Sync + Price History

### What's new
- **`price_history` table** — every wishlist/cart/purchase event writes a timestamped price snapshot
- **`engaged_views` column** in `behavioral_metrics` — separates raw impressions from real engagement (fixes price-on-hover bug)
- **Atomic `increment_metric` RPC** — concurrent writes from multiple tabs never cause race conditions
- **`record_price` RPC** — writes price snapshots safely from the browser
- **Supabase Realtime** — `behavioral_metrics` and `price_history` tables are in the realtime publication; every tab subscribes and recomputes price when another tab triggers a change

### Extra SQL to run (already in schema.sql v3)
The schema now includes:
```sql
ALTER PUBLICATION supabase_realtime ADD TABLE behavioral_metrics;
ALTER PUBLICATION supabase_realtime ADD TABLE price_history;
```
And two RPCs: `increment_metric` and `record_price` with `GRANT EXECUTE` to anon/authenticated.

### Enabling Realtime in Supabase Dashboard
1. Go to **Database → Replication**
2. Make sure `behavioral_metrics` and `price_history` are toggled ON under the `supabase_realtime` publication
3. Alternatively the schema.sql ALTER PUBLICATION commands handle this automatically

### How cross-tab sync works
1. Tab A wishlists an artwork
2. Store calls `incrementMetricRPC(artworkId, "wishlist_adds")` — atomic DB write
3. Store calls `recordPriceRPC(artworkId, price, multiplier, "wishlist")` — price snapshot saved
4. Supabase broadcasts the `behavioral_metrics` UPDATE to all subscribers
5. Tab B's Realtime channel fires `_applyMetricsRow` — recomputes price from the new DB values
6. Tab B's price updates and price history chart gains a new point — all in ~100-200ms
