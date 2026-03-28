# PrintLuxe V25 Live

This version wires the app to:
- a real hosted database via Supabase REST
- live Stripe Checkout
- a signed Stripe webhook that marks orders paid

## Environment variables
Copy `.env.example` into your deployment environment.

## Supabase setup
1. Create a Supabase project.
2. Open the SQL editor and run `supabase/schema.sql`.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel.

## Stripe setup
1. Create a Stripe product or let Checkout create inline price data.
2. Add `STRIPE_SECRET_KEY` in Vercel.
3. Add a webhook endpoint pointing to `/api/stripe/webhook`.
4. Subscribe to `checkout.session.completed` and `checkout.session.expired`.
5. Add the resulting `STRIPE_WEBHOOK_SECRET` in Vercel.

## Notes
- The app auto-seeds demo users when the users table is empty.
- Sessions remain cookie-based but are persisted in Supabase.
- Assets and designs are stored in the database for now as data URLs / JSON.
