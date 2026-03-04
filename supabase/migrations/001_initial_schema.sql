-- =============================================================
-- Retro Drop — Complete Database Migration
-- Run in Supabase SQL Editor
-- =============================================================

-- ==================== EXTENSIONS ====================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==================== USERS ====================
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        TEXT NOT NULL DEFAULT 'tienda' CHECK (role IN ('admin', 'tienda')),
  full_name   TEXT,
  phone       TEXT,
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Auto-create user profile on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.users (id, role, full_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'tienda'),
    NEW.raw_user_meta_data->>'full_name'
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==================== STORES ====================
CREATE TABLE IF NOT EXISTS public.stores (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  slug         TEXT NOT NULL UNIQUE,
  description  TEXT,
  instagram    TEXT,
  whatsapp     TEXT NOT NULL,
  logo_url     TEXT,
  plan         TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'premium')),
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'suspended')),
  created_at   TIMESTAMPTZ DEFAULT now(),
  approved_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_stores_slug   ON public.stores(slug);
CREATE INDEX IF NOT EXISTS idx_stores_status ON public.stores(status);
CREATE INDEX IF NOT EXISTS idx_stores_plan   ON public.stores(plan);

-- ==================== DROPS ====================
CREATE TABLE IF NOT EXISTS public.drops (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id       UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,
  slug           TEXT NOT NULL,
  description    TEXT,
  cover_url      TEXT,
  status         TEXT NOT NULL DEFAULT 'draft'
                   CHECK (status IN ('draft', 'scheduled', 'active', 'finished')),
  scheduled_at   TIMESTAMPTZ,
  expires_at     TIMESTAMPTZ,
  featured_until TIMESTAMPTZ,
  created_at     TIMESTAMPTZ DEFAULT now(),
  UNIQUE(store_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_drops_store_id     ON public.drops(store_id);
CREATE INDEX IF NOT EXISTS idx_drops_status       ON public.drops(status);
CREATE INDEX IF NOT EXISTS idx_drops_scheduled_at ON public.drops(scheduled_at) WHERE status = 'scheduled';
CREATE INDEX IF NOT EXISTS idx_drops_expires_at   ON public.drops(expires_at)   WHERE status = 'active';
CREATE INDEX IF NOT EXISTS idx_drops_featured     ON public.drops(featured_until DESC NULLS LAST) WHERE status = 'active';

-- ==================== PRODUCTS ====================
CREATE TABLE IF NOT EXISTS public.products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drop_id     UUID NOT NULL REFERENCES public.drops(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  size        TEXT,
  brand       TEXT,
  condition   TEXT CHECK (condition IN ('excellent', 'good', 'fair')),
  image_urls  TEXT[] DEFAULT '{}',
  status      TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_drop_id ON public.products(drop_id);
CREATE INDEX IF NOT EXISTS idx_products_status  ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_size    ON public.products(size);
CREATE INDEX IF NOT EXISTS idx_products_price   ON public.products(price);

-- ==================== WHATSAPP CLICKS ====================
CREATE TABLE IF NOT EXISTS public.whatsapp_clicks (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID REFERENCES public.products(id) ON DELETE SET NULL,
  drop_id     UUID REFERENCES public.drops(id) ON DELETE SET NULL,
  store_id    UUID REFERENCES public.stores(id) ON DELETE SET NULL,
  clicked_at  TIMESTAMPTZ DEFAULT now(),
  user_agent  TEXT,
  referrer    TEXT
);

CREATE INDEX IF NOT EXISTS idx_wa_clicks_product_id ON public.whatsapp_clicks(product_id);
CREATE INDEX IF NOT EXISTS idx_wa_clicks_store_id   ON public.whatsapp_clicks(store_id);
CREATE INDEX IF NOT EXISTS idx_wa_clicks_drop_id    ON public.whatsapp_clicks(drop_id);
CREATE INDEX IF NOT EXISTS idx_wa_clicks_clicked_at ON public.whatsapp_clicks(clicked_at DESC);

-- ==================== STORE SUBSCRIPTIONS ====================
CREATE TABLE IF NOT EXISTS public.store_subscriptions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id    UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  plan        TEXT NOT NULL CHECK (plan IN ('free', 'premium')),
  started_at  TIMESTAMPTZ DEFAULT now(),
  expires_at  TIMESTAMPTZ,
  notes       TEXT,
  created_by  UUID REFERENCES public.users(id)
);

CREATE INDEX IF NOT EXISTS idx_subs_store_id ON public.store_subscriptions(store_id);

-- ==================== ADMIN LOGS ====================
CREATE TABLE IF NOT EXISTS public.admin_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id    UUID NOT NULL REFERENCES public.users(id),
  action      TEXT NOT NULL,
  target_type TEXT,
  target_id   UUID,
  metadata    JSONB,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_logs_created_at ON public.admin_logs(created_at DESC);

-- ==================== PG_CRON: AUTO EXPIRE / ACTIVATE DROPS ====================
-- Enable pg_cron extension (run separately if needed: CREATE EXTENSION pg_cron;)
-- These require Supabase Pro or pg_cron enabled project

-- SELECT cron.schedule('activate-drops', '*/5 * * * *',
--   $$ UPDATE public.drops SET status = 'active'
--      WHERE status = 'scheduled' AND scheduled_at <= now(); $$);

-- SELECT cron.schedule('expire-drops', '*/5 * * * *',
--   $$ UPDATE public.drops SET status = 'finished'
--      WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= now(); $$);

-- ==================== ROW LEVEL SECURITY ====================

-- USERS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users: own row" ON public.users
  FOR ALL USING (id = auth.uid());

CREATE POLICY "admin: full access to users" ON public.users
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- STORES
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "stores: owner" ON public.stores
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "stores: admin full access" ON public.stores
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

CREATE POLICY "stores: public read approved" ON public.stores
  FOR SELECT USING (status = 'approved');

-- DROPS
ALTER TABLE public.drops ENABLE ROW LEVEL SECURITY;

CREATE POLICY "drops: store owner" ON public.drops
  FOR ALL USING (
    store_id IN (SELECT id FROM public.stores WHERE user_id = auth.uid())
  )
  WITH CHECK (
    store_id IN (SELECT id FROM public.stores WHERE user_id = auth.uid())
  );

CREATE POLICY "drops: admin full access" ON public.drops
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

CREATE POLICY "drops: public read active" ON public.drops
  FOR SELECT USING (
    status = 'active'
    AND store_id IN (SELECT id FROM public.stores WHERE status = 'approved')
  );

-- PRODUCTS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products: store owner" ON public.products
  FOR ALL USING (
    drop_id IN (
      SELECT d.id FROM public.drops d
      JOIN public.stores s ON s.id = d.store_id
      WHERE s.user_id = auth.uid()
    )
  );

CREATE POLICY "products: admin full access" ON public.products
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

CREATE POLICY "products: public read from active drops" ON public.products
  FOR SELECT USING (
    drop_id IN (SELECT id FROM public.drops WHERE status = 'active')
  );

-- WHATSAPP CLICKS
ALTER TABLE public.whatsapp_clicks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "wa_clicks: public insert" ON public.whatsapp_clicks
  FOR INSERT WITH CHECK (true);

CREATE POLICY "wa_clicks: store reads own" ON public.whatsapp_clicks
  FOR SELECT USING (
    store_id IN (SELECT id FROM public.stores WHERE user_id = auth.uid())
  );

CREATE POLICY "wa_clicks: admin reads all" ON public.whatsapp_clicks
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- STORE SUBSCRIPTIONS
ALTER TABLE public.store_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "subs: store reads own" ON public.store_subscriptions
  FOR SELECT USING (
    store_id IN (SELECT id FROM public.stores WHERE user_id = auth.uid())
  );

CREATE POLICY "subs: admin full access" ON public.store_subscriptions
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- ADMIN LOGS
ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_logs: admin only" ON public.admin_logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
  );

-- ==================== STATS FUNCTION (premium metrics) ====================
CREATE OR REPLACE FUNCTION public.get_store_stats(p_store_id UUID)
RETURNS JSON LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN json_build_object(
    'total_clicks', (
      SELECT COUNT(*) FROM public.whatsapp_clicks
      WHERE store_id = p_store_id
    ),
    'clicks_last_30_days', (
      SELECT COUNT(*) FROM public.whatsapp_clicks
      WHERE store_id = p_store_id
        AND clicked_at >= now() - INTERVAL '30 days'
    ),
    'clicks_by_drop', (
      SELECT COALESCE(json_agg(t ORDER BY t.clicks DESC), '[]'::json)
      FROM (
        SELECT
          wc.drop_id,
          d.title AS drop_title,
          COUNT(*) AS clicks
        FROM public.whatsapp_clicks wc
        LEFT JOIN public.drops d ON d.id = wc.drop_id
        WHERE wc.store_id = p_store_id
        GROUP BY wc.drop_id, d.title
      ) t
    ),
    'clicks_by_product', (
      SELECT COALESCE(json_agg(t ORDER BY t.clicks DESC), '[]'::json)
      FROM (
        SELECT
          wc.product_id,
          p.name AS product_name,
          COUNT(*) AS clicks
        FROM public.whatsapp_clicks wc
        LEFT JOIN public.products p ON p.id = wc.product_id
        WHERE wc.store_id = p_store_id
        GROUP BY wc.product_id, p.name
      ) t
    )
  );
END;
$$;
