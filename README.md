# MVP LIVE SELLING (Phase 1)

## Run
1. Install Node 20 or later, then run `npm install`.
2. Run `npm run dev`. With no keys configured, the app starts in DEMO MODE.

## Connect Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. Run `supabase/migrations/001_phase1.sql` in the SQL Editor.
3. Copy `.env.example` to `.env` and add the project URL (`VITE_SUPABASE_URL`) and anon key (`VITE_SUPABASE_ANON_KEY`). Never use the `service_role` key here.

## Deploy
Push to GitHub, import in Vercel, and add the two environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`). Set your Vercel URL as the Site URL in Supabase Auth.
Check the current terms of Vercel's free plan: it is meant for non-commercial use.

## Check before Phase 2
- Menu opens and closes on a phone.
- Sign up, sign in, sign out.
- Add, edit, delete, restock, and upload an image.
- A second account cannot see the first account's products.

## Not yet built
Streaming, Facebook, orders, payments, admin, and the remaining database tables.
Stock is stored on `products`; an inventory ledger comes with orders.

