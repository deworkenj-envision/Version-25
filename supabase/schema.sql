create table if not exists public.users (
  id text primary key,
  name text not null,
  email text not null unique,
  "passwordHash" text not null,
  role text not null check (role in ('customer','admin')),
  "createdAt" timestamptz not null default now()
);

create table if not exists public.sessions (
  token text primary key,
  "userId" text not null references public.users(id) on delete cascade,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.quotes (
  id text primary key,
  "userId" text not null references public.users(id) on delete cascade,
  product text not null,
  quantity integer not null,
  total numeric(10,2) not null,
  turnaround text not null,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  "userId" text not null references public.users(id) on delete cascade,
  product text not null,
  total numeric(10,2) not null,
  status text not null,
  eta text not null,
  "designId" text,
  customer text,
  "shippingMethod" text,
  "paymentMethod" text,
  address text,
  "stripeCheckoutSessionId" text,
  "stripePaymentIntentId" text,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.assets (
  id text primary key,
  "userId" text not null references public.users(id) on delete cascade,
  name text not null,
  "dataUrl" text not null,
  kind text not null check (kind in ('logo','image')),
  "createdAt" timestamptz not null default now()
);

create table if not exists public.designs (
  id text primary key,
  "userId" text not null references public.users(id) on delete cascade,
  name text not null,
  product text not null,
  prompt text not null,
  svg text not null,
  "previewDataUrl" text,
  palette jsonb not null default '[]'::jsonb,
  "assetId" text,
  versions jsonb not null default '[]'::jsonb,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

create index if not exists idx_quotes_user_id on public.quotes("userId");
create index if not exists idx_orders_user_id on public.orders("userId");
create index if not exists idx_assets_user_id on public.assets("userId");
create index if not exists idx_designs_user_id on public.designs("userId");
create index if not exists idx_orders_stripe_session on public.orders("stripeCheckoutSessionId");
