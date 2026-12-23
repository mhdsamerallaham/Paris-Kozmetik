-- Update store_settings to match new standard shipping pricing:
-- Standard shipping: starts at 175 TL (3 business days), free at 3,500 TL and above.
-- Same-day delivery price varies by location and is confirmed via WhatsApp.

UPDATE public.store_settings
SET free_shipping_threshold_try = 3500,
    shipping_fee_try = 175,
    delivery_days = 3
WHERE id = 1;
