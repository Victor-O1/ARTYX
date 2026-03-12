# ARTYX — AI-Driven Dynamic Pricing Art Marketplace

## How to Run

### 1. Install
```bash
npm install
```

### 2. Set Up Environment
`.env.local` is included. For Google OAuth, add your real keys. For demo: leave as-is.

### 3. Start Dev Server
```bash
npm run dev
```
Visit `http://localhost:3000`

### 4. Production Build
```bash
npm run build && npm start
```

---

## How Dynamic Pricing Works

### 8 Behavioral Signals
| Feature | Weight |
|---------|--------|
| views_norm | 12% |
| wishlist_rate | 18% |
| cart_rate | 20% |
| purchase_rate | 25% |
| avg_time_norm | 10% |
| repeat_views_ratio | 8% |
| available_units_ratio (scarcity) | 7% |
| days_since_release_norm (freshness) | modifier |

### Formula
```
demandScore = weighted_sum(8_features)
multiplier = clamp(1.0 + demandScore × 2.8 × scarcityMod × freshnessMod, 0.85, 2.80)
currentPrice = basePrice × multiplier
```

### Real-Time Triggers
- Viewing artwork page → view count increases → price nudges up
- Wishlisting → wishlist_rate increases → moderate price jump
- Adding to cart → cart_rate increases → noticeable price jump
- Purchase → purchase_rate + scarcity → largest price jump
- All changes show as toast alerts + percentage badges

---

## Badges Logic
- BESTSELLER: purchase_rate > 8% AND views > 500
- HOT: cart_rate > 12% OR wishlist_rate > 20%
- RISING: high views + high repeat view ratio
- EXCLUSIVE: < 25% units remaining OR unique edition

---

## Adding Real Stripe
1. `npm install stripe @stripe/stripe-js`
2. Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env.local
3. Create /app/api/checkout/route.ts for PaymentIntent
4. Replace mock form in checkout/page.tsx

---

## Adding Google OAuth
1. Google Cloud Console → Create OAuth App
2. Redirect URI: http://localhost:3000/api/auth/callback/google
3. Add keys to .env.local

---

## Demo
1. Run dev server
2. Browse any artwork — viewing triggers pricing
3. Wishlist/cart any piece — watch prices jump
4. Sign in: any email + any password
5. Price alerts appear bottom-left
