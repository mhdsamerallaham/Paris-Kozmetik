-- Paris Kozmetik: Initial Schema, RLS Policies, Storage, and Atomic Order Functions
-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Admins table
CREATE TABLE IF NOT EXISTS public.admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Helper: check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admins
    WHERE user_id = (SELECT auth.uid())
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- 2. Categories table
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_ar text NOT NULL,
  name_tr text NOT NULL,
  description_ar text,
  description_tr text,
  icon_name text NOT NULL DEFAULT 'Sparkles',
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_categories_active_sort ON public.categories (is_active, sort_order);

-- 3. Products table
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  slug text NOT NULL UNIQUE,
  name_ar text NOT NULL,
  name_tr text NOT NULL,
  short_description_ar text,
  short_description_tr text,
  description_ar text,
  description_tr text,
  usage_ar text,
  usage_tr text,
  seo_title_ar text,
  seo_title_tr text,
  seo_description_ar text,
  seo_description_tr text,
  price_try numeric(10, 2) NOT NULL CHECK (price_try >= 0),
  price_verified boolean NOT NULL DEFAULT false,
  stock integer NOT NULL DEFAULT 10 CHECK (stock >= 0),
  is_bestseller boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT true,
  is_archived boolean NOT NULL DEFAULT false,
  needs_review boolean NOT NULL DEFAULT false,
  review_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_published_stock ON public.products (is_published, is_archived, stock);
CREATE INDEX IF NOT EXISTS idx_products_bestseller ON public.products (is_bestseller) WHERE is_published = true AND is_archived = false;

-- 4. Product Images table
CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt_ar text,
  alt_tr text,
  sort_order integer NOT NULL DEFAULT 0,
  is_cover boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_product_images_product_sort ON public.product_images (product_id, sort_order);

-- 5. Customers table
CREATE TABLE IF NOT EXISTS public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  city text,
  address text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON public.customers (phone);

-- 6. Orders table
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  summary_token text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  locale text NOT NULL DEFAULT 'ar' CHECK (locale IN ('ar', 'tr')),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled')),
  subtotal_try numeric(10, 2) NOT NULL CHECK (subtotal_try >= 0),
  shipping_fee_try numeric(10, 2) NOT NULL DEFAULT 0 CHECK (shipping_fee_try >= 0),
  total_try numeric(10, 2) NOT NULL CHECK (total_try >= 0),
  has_unverified_prices boolean NOT NULL DEFAULT false,
  customer_note text,
  admin_note text,
  stock_deducted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON public.orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders (status, created_at DESC);

-- 7. Order Items table
CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  product_name_ar text NOT NULL,
  product_name_tr text NOT NULL,
  product_image_url text,
  unit_price_try numeric(10, 2) NOT NULL CHECK (unit_price_try >= 0),
  price_verified boolean NOT NULL DEFAULT false,
  quantity integer NOT NULL CHECK (quantity > 0),
  line_total_try numeric(10, 2) NOT NULL CHECK (line_total_try >= 0)
);

CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON public.order_items (product_id);

-- 8. Store Settings table (singleton)
CREATE TABLE IF NOT EXISTS public.store_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name_tr text NOT NULL DEFAULT 'Paris Kozmetik',
  brand_name_ar text NOT NULL DEFAULT 'باريس كوزمتيك',
  whatsapp_number text NOT NULL DEFAULT '905305733994',
  tiktok_url text NOT NULL DEFAULT 'https://www.tiktok.com/@paris.kozmetik',
  email text NOT NULL DEFAULT 'parisledyat@gmail.com',
  address_tr text NOT NULL DEFAULT 'Akşemsettin, Akşemsettin Cd. No:41, 34080 Fatih / İstanbul',
  address_ar text NOT NULL DEFAULT 'بالقرب من مطعم فلافل على كيف كيفك، أكشمس الدين، شارع أكشمس الدين رقم 41، الفاتح / إسطنبول',
  free_shipping_threshold_try numeric(10, 2) NOT NULL DEFAULT 3000,
  shipping_fee_try numeric(10, 2) NOT NULL DEFAULT 150,
  delivery_days integer NOT NULL DEFAULT 3,
  returns_policy_tr text NOT NULL DEFAULT 'Ürünlerimizde iade yoktur.',
  returns_policy_ar text NOT NULL DEFAULT 'لا يوجد استرجاع للمنتجات.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 9. Blog Posts table (for bilingual GEO guides)
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_ar text NOT NULL,
  title_tr text NOT NULL,
  excerpt_ar text,
  excerpt_tr text,
  content_ar text,
  content_tr text,
  cover_image_url text,
  is_published boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['categories', 'products', 'customers', 'orders', 'store_settings', 'blog_posts']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_updated_at ON public.%I', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%s_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', tbl, tbl);
  END LOOP;
END $$;

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

-- Admins: only admins can read admins table
CREATE POLICY "admins_select_self_or_admin"
  ON public.admins FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_admin());

-- Categories: public reads active; admin manages all
CREATE POLICY "categories_public_read"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

CREATE POLICY "categories_admin_insert"
  ON public.categories FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_update"
  ON public.categories FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "categories_admin_delete"
  ON public.categories FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Products: public reads published & non-archived; admin manages all
CREATE POLICY "products_public_read"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING ((is_published = true AND is_archived = false) OR public.is_admin());

CREATE POLICY "products_admin_insert"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_update"
  ON public.products FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_delete"
  ON public.products FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Product images: public reads images of published products; admin manages all
CREATE POLICY "product_images_public_read"
  ON public.product_images FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_images.product_id
        AND p.is_published = true
        AND p.is_archived = false
    )
  );

CREATE POLICY "product_images_admin_insert"
  ON public.product_images FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "product_images_admin_update"
  ON public.product_images FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "product_images_admin_delete"
  ON public.product_images FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- Customers: strictly admin only (no anon/public read or write)
CREATE POLICY "customers_admin_all"
  ON public.customers FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Orders: strictly admin only (anon creates via RPC and views summary via token RPC)
CREATE POLICY "orders_admin_all"
  ON public.orders FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Order items: strictly admin only
CREATE POLICY "order_items_admin_all"
  ON public.order_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Store settings: public read, admin update
CREATE POLICY "store_settings_public_read"
  ON public.store_settings FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "store_settings_admin_update"
  ON public.store_settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Blog posts: public reads published; admin manages all
CREATE POLICY "blog_posts_public_read"
  ON public.blog_posts FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

CREATE POLICY "blog_posts_admin_all"
  ON public.blog_posts FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ==========================================
-- SECURE ORDER & ATOMIC STOCK FUNCTIONS
-- ==========================================

-- Create WhatsApp order from server-validated cart items (verifies price & stock from DB)
CREATE OR REPLACE FUNCTION public.create_whatsapp_order(
  p_full_name text,
  p_phone text,
  p_city text,
  p_address text,
  p_customer_note text,
  p_locale text,
  p_items jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_summary_token text;
  v_subtotal numeric(10, 2) := 0;
  v_shipping_fee numeric(10, 2) := 0;
  v_free_threshold numeric(10, 2) := 3000;
  v_flat_fee numeric(10, 2) := 150;
  v_total numeric(10, 2) := 0;
  v_has_unverified boolean := false;
  v_item jsonb;
  v_product record;
  v_cover_url text;
  v_qty integer;
  v_line_total numeric(10, 2);
  v_result_items jsonb := '[]'::jsonb;
BEGIN
  IF p_full_name IS NULL OR length(trim(p_full_name)) < 2 THEN
    RAISE EXCEPTION 'INVALID_NAME';
  END IF;
  IF p_phone IS NULL OR length(trim(p_phone)) < 7 THEN
    RAISE EXCEPTION 'INVALID_PHONE';
  END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'EMPTY_CART';
  END IF;

  SELECT free_shipping_threshold_try, shipping_fee_try
  INTO v_free_threshold, v_flat_fee
  FROM public.store_settings
  WHERE id = 1;

  -- Upsert or insert customer by normalized phone
  SELECT id INTO v_customer_id
  FROM public.customers
  WHERE phone = trim(p_phone)
  LIMIT 1;

  IF v_customer_id IS NULL THEN
    INSERT INTO public.customers (full_name, phone, city, address)
    VALUES (trim(p_full_name), trim(p_phone), nullif(trim(coalesce(p_city, '')), ''), nullif(trim(coalesce(p_address, '')), ''))
    RETURNING id INTO v_customer_id;
  ELSE
    UPDATE public.customers
    SET full_name = trim(p_full_name),
        city = coalesce(nullif(trim(coalesce(p_city, '')), ''), city),
        address = coalesce(nullif(trim(coalesce(p_address, '')), ''), address)
    WHERE id = v_customer_id;
  END IF;

  v_order_number := 'PK-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(encode(extensions.gen_random_bytes(3), 'hex') from 1 for 5));
  v_summary_token := encode(extensions.gen_random_bytes(24), 'hex');

  INSERT INTO public.orders (
    order_number, summary_token, customer_id, locale, status,
    subtotal_try, shipping_fee_try, total_try, has_unverified_prices, customer_note
  )
  VALUES (
    v_order_number, v_summary_token, v_customer_id,
    CASE WHEN p_locale IN ('ar', 'tr') THEN p_locale ELSE 'ar' END,
    'new', 0, 0, 0, false, nullif(trim(coalesce(p_customer_note, '')), '')
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_qty := (v_item->>'quantity')::integer;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'INVALID_QUANTITY';
    END IF;

    SELECT id, name_ar, name_tr, price_try, price_verified, stock, is_published, is_archived
    INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid;

    IF v_product IS NULL OR NOT v_product.is_published OR v_product.is_archived THEN
      RAISE EXCEPTION 'PRODUCT_NOT_AVAILABLE';
    END IF;

    IF v_product.stock < v_qty THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK:%', v_product.id;
    END IF;

    SELECT url INTO v_cover_url
    FROM public.product_images
    WHERE product_id = v_product.id
    ORDER BY is_cover DESC, sort_order ASC
    LIMIT 1;

    IF NOT v_product.price_verified THEN
      v_has_unverified := true;
    END IF;

    v_line_total := v_product.price_try * v_qty;
    v_subtotal := v_subtotal + v_line_total;

    INSERT INTO public.order_items (
      order_id, product_id, product_name_ar, product_name_tr,
      product_image_url, unit_price_try, price_verified, quantity, line_total_try
    )
    VALUES (
      v_order_id, v_product.id, v_product.name_ar, v_product.name_tr,
      v_cover_url, v_product.price_try, v_product.price_verified, v_qty, v_line_total
    );

    v_result_items := v_result_items || jsonb_build_object(
      'product_id', v_product.id,
      'name_ar', v_product.name_ar,
      'name_tr', v_product.name_tr,
      'image_url', v_cover_url,
      'unit_price_try', v_product.price_try,
      'price_verified', v_product.price_verified,
      'quantity', v_qty,
      'line_total_try', v_line_total
    );
  END LOOP;

  IF v_subtotal >= v_free_threshold THEN
    v_shipping_fee := 0;
  ELSE
    v_shipping_fee := v_flat_fee;
  END IF;

  v_total := v_subtotal + v_shipping_fee;

  UPDATE public.orders
  SET subtotal_try = v_subtotal,
      shipping_fee_try = v_shipping_fee,
      total_try = v_total,
      has_unverified_prices = v_has_unverified
  WHERE id = v_order_id;

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'summary_token', v_summary_token,
    'subtotal_try', v_subtotal,
    'shipping_fee_try', v_shipping_fee,
    'total_try', v_total,
    'has_unverified_prices', v_has_unverified,
    'items', v_result_items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_whatsapp_order(text, text, text, text, text, text, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_whatsapp_order(text, text, text, text, text, text, jsonb) TO anon, authenticated;

-- Public order summary by unguessable token (NO PII: no phone, no address, no customer name)
CREATE OR REPLACE FUNCTION public.get_order_summary_by_token(p_token text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order record;
  v_items jsonb;
BEGIN
  IF p_token IS NULL OR length(trim(p_token)) < 16 THEN
    RETURN NULL;
  END IF;

  SELECT id, order_number, locale, status, subtotal_try, shipping_fee_try, total_try, has_unverified_prices, created_at
  INTO v_order
  FROM public.orders
  WHERE summary_token = trim(p_token);

  IF v_order IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'product_id', product_id,
    'name_ar', product_name_ar,
    'name_tr', product_name_tr,
    'image_url', product_image_url,
    'unit_price_try', unit_price_try,
    'price_verified', price_verified,
    'quantity', quantity,
    'line_total_try', line_total_try
  )), '[]'::jsonb)
  INTO v_items
  FROM public.order_items
  WHERE order_id = v_order.id;

  RETURN jsonb_build_object(
    'order_number', v_order.order_number,
    'locale', v_order.locale,
    'status', v_order.status,
    'subtotal_try', v_order.subtotal_try,
    'shipping_fee_try', v_order.shipping_fee_try,
    'total_try', v_order.total_try,
    'has_unverified_prices', v_order.has_unverified_prices,
    'created_at', v_order.created_at,
    'items', v_items
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_order_summary_by_token(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_order_summary_by_token(text) TO anon, authenticated;

-- Admin-only atomic order status transition with stock deduction & restoration
CREATE OR REPLACE FUNCTION public.admin_update_order_status(
  p_order_id uuid,
  p_new_status text,
  p_admin_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order record;
  v_item record;
  v_current_stock integer;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'UNAUTHORIZED';
  END IF;

  IF p_new_status NOT IN ('new', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled') THEN
    RAISE EXCEPTION 'INVALID_STATUS';
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF v_order IS NULL THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND';
  END IF;

  -- Deduct stock atomically when moving to confirmed/preparing/shipped/delivered if not yet deducted
  IF p_new_status IN ('confirmed', 'preparing', 'shipped', 'delivered') AND NOT v_order.stock_deducted THEN
    FOR v_item IN
      SELECT product_id, quantity
      FROM public.order_items
      WHERE order_id = v_order.id
      ORDER BY product_id
    LOOP
      SELECT stock INTO v_current_stock
      FROM public.products
      WHERE id = v_item.product_id
      FOR UPDATE;

      IF v_current_stock IS NULL OR v_current_stock < v_item.quantity THEN
        RAISE EXCEPTION 'INSUFFICIENT_STOCK_FOR_CONFIRM:%', v_item.product_id;
      END IF;

      UPDATE public.products
      SET stock = stock - v_item.quantity
      WHERE id = v_item.product_id;
    END LOOP;

    UPDATE public.orders
    SET status = p_new_status,
        stock_deducted = true,
        admin_note = coalesce(p_admin_note, admin_note)
    WHERE id = v_order.id;

  -- Restore stock atomically when cancelling a previously deducted order
  ELSIF p_new_status = 'cancelled' AND v_order.stock_deducted THEN
    FOR v_item IN
      SELECT product_id, quantity
      FROM public.order_items
      WHERE order_id = v_order.id
      ORDER BY product_id
    LOOP
      UPDATE public.products
      SET stock = stock + v_item.quantity
      WHERE id = v_item.product_id;
    END LOOP;

    UPDATE public.orders
    SET status = p_new_status,
        stock_deducted = false,
        admin_note = coalesce(p_admin_note, admin_note)
    WHERE id = v_order.id;

  ELSE
    UPDATE public.orders
    SET status = p_new_status,
        admin_note = coalesce(p_admin_note, admin_note)
    WHERE id = v_order.id;
  END IF;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'status', p_new_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_order_status(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_order_status(uuid, text, text) TO authenticated;

-- ==========================================
-- STORAGE BUCKET: product-images
-- ==========================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/avif']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "product_images_storage_public_read"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'product-images');

CREATE POLICY "product_images_storage_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "product_images_storage_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

CREATE POLICY "product_images_storage_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'product-images' AND public.is_admin());
