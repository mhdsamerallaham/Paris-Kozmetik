-- Deduct product stock atomically immediately when a WhatsApp order is created.
-- Cancelling the order via admin_update_order_status restores stock atomically (stock_deducted = true -> false).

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
    subtotal_try, shipping_fee_try, total_try, has_unverified_prices, customer_note, stock_deducted
  )
  VALUES (
    v_order_number, v_summary_token, v_customer_id,
    CASE WHEN p_locale IN ('ar', 'tr') THEN p_locale ELSE 'ar' END,
    'new', 0, 0, 0, false, nullif(trim(coalesce(p_customer_note, '')), ''), true
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN
    SELECT value FROM jsonb_array_elements(p_items)
    ORDER BY (value->>'product_id')
  LOOP
    v_qty := (v_item->>'quantity')::integer;
    IF v_qty IS NULL OR v_qty <= 0 THEN
      RAISE EXCEPTION 'INVALID_QUANTITY';
    END IF;

    -- Lock product row atomically to prevent overselling / negative stock
    SELECT id, name_ar, name_tr, price_try, price_verified, stock, is_published, is_archived
    INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid
    FOR UPDATE;

    IF v_product IS NULL OR NOT v_product.is_published OR v_product.is_archived THEN
      RAISE EXCEPTION 'PRODUCT_NOT_AVAILABLE';
    END IF;

    IF v_product.stock < v_qty THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK:%', v_product.id;
    END IF;

    -- Deduct stock immediately
    UPDATE public.products
    SET stock = stock - v_qty
    WHERE id = v_product.id;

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
