-- Paris Kozmetik: Seed 15 Categories + 47 Bilingual Products (48 Images) + Sample GEO Blog Post
-- All prices are temporary (TRY) with price_verified = false as required. Initial stock = 10.

INSERT INTO public.categories (slug, name_ar, name_tr, description_ar, description_tr, icon_name, sort_order)
VALUES
  ('perfumes', 'العطور', 'Parfümler', 'تشكيلة مختارة من العطور الشرقية والفرنسية للاستخدام اليومي والمناسبات.', 'Günlük kullanım ve özel günler için seçkin parfümler.', 'Sparkles', 1),
  ('musk', 'المسك والمخمرية', 'Misk & Mahmariye', 'مسك الطهارة، المخمرية للشعر والجسم، وسبلاش المسك الأبيض.', 'Musk Al-Tahara, saç ve vücut mahmariyesi, beyaz misk serisi.', 'Droplets', 2),
  ('skincare', 'العناية بالبشرة', 'Cilt Bakımı', 'كريمات وسيرومات مختارة لروتين العناية اليومية بالبشرة.', 'Günlük cilt bakımı rutini için seçilmiş krem ve serumlar.', 'Sun', 3),
  ('cosmetics', 'المكياج والتجميل', 'Makyaj & Kozmetik', 'مستحضرات التجميل وطلاء الأظافر بألوان جذابة.', 'Göz alıcı tonlarda makyaj ve tırnak ürünleri.', 'Heart', 4),
  ('lenses', 'العدسات اللاصقة', 'Renkli Lensler', 'عدسات لاصقة تجميلية ملونة بإطلالة طبيعية ومريحة.', 'Doğal ve zarif görünüm sunan kozmetik renkli lensler.', 'Eye', 5),
  ('electronics', 'أجهزة تصفيف الشعر', 'Saç Şekillendirici', 'مكواة فرد وتمويج الشعر للاستخدام المنزلي والصالونات.', 'Ev ve profesyonel kullanım için saç düzleştirici ve maşalar.', 'Wand2', 6),
  ('bouquets', 'باقات الورد', 'Çiçek Buketleri', 'باقات ورد بتغليف فاخر مناسبة لجميع المناسبات والهدايا.', 'Özel günler için özenle sarılmış şık çiçek buketleri.', 'Flower2', 7),
  ('gifts', 'الهدايا', 'Hediyelik', 'دباديب وهدايا ناعمة لإدخال البهجة على من تحبون.', 'Sevdiklerinizi mutlu edecek yumuşak peluşlar ve hediyelikler.', 'Gift', 8),
  ('bakhur', 'البخور', 'Tütsü & Buhur', 'أعواد ومخاريط بخور بروائح شرقية وطبيعية مميزة.', 'Evinize huzur ve hoş koku katan çubuk ve koni tütsüler.', 'Flame', 9),
  ('watches', 'الساعات', 'Saatler', 'ساعات يد كلاسيكية وعصرية بتفاصيل أنيقة.', 'Klasik ve modern çizgilere sahip zarif kol saatleri.', 'Watch', 10),
  ('salon-pro', 'مستلزمات الصالونات', 'Profesyonel Kuaför', 'بروتين الشعر، شامبو صبغ سريع، ودبابيس تصفيف احترافية.', 'Brezilya proteini, pratik boya şampuanı ve profesyonel tokalar.', 'Scissors', 11),
  ('salon-training', 'مستلزمات تدريب التجميل', 'Kuaför Eğitim', 'رؤوس تدريب، لوحات تمرين المكياج، وأدوات تعليم التصفيف.', 'Eğitim manken kafaları, makyaj pratik panelleri ve taraklar.', 'GraduationCap', 12),
  ('hair-color', 'صبغات الشعر', 'Saç Boyası', 'كريمات صبغة شعر احترافية بألوان غنية.', 'Zengin pigmentli profesyonel krem saç boyaları.', 'Palette', 13),
  ('decor', 'الصمديات والتحف', 'Dekoratif Objeler', 'كرات كريستال مضيئة ومجسمات خشبية تذكارية للمكاتب والغرف.', '3D kristal küreler ve ahşap dekoratif masa üstü objeler.', 'Lamp', 14),
  ('party-decor', 'مستلزمات الحفلات', 'Parti & Süsleme', 'بالونات أعياد الميلاد وأطقم زينة الحفلات والمناسبات.', 'Doğum günü balon kemer setleri ve parti süsleme malzemeleri.', 'PartyPopper', 15)
ON CONFLICT (slug) DO NOTHING;

-- Helper CTE-style seed for products + images
DO $$
DECLARE
  v_cat uuid;
  v_prod uuid;
BEGIN
  -- ================= PERFUMES =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'perfumes';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'yara-eau-de-parfum-100ml',
    'عطر يارا أو دو بارفان 100 مل', 'Yara Eau de Parfum 100 ml',
    'عطر نسائي ناعم بزجاجة وردية أنيقة بحجم 100 مل.', 'Zarif pembe şişesinde 100 ml Eau de Parfum.',
    'عطر يارا أو دو بارفان بحجم 100 مل (3.4 أونصة)، يأتي بزجاجة وردية ناعمة وتصميم أنيق يناسب الاستخدام اليومي والإهداء.', '100 ml (3.4 fl. oz.) zarif şişesiyle günlük kullanıma ve hediye etmeye uygun Yara Eau de Parfum.',
    'عطر يارا أو دو بارفان 100 مل | باريس كوزمتيك', 'Yara Eau de Parfum 100 ml | Paris Kozmetik',
    'اطلبي عطر يارا أو دو بارفان 100 مل من باريس كوزمتيك في إسطنبول مع توصيل خلال 3 أيام عمل.', 'Yara Eau de Parfum 100 ml Paris Kozmetik güvencesiyle 3 iş gününde teslimat.',
    750, false, 10, true)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/perfumes/93b5d7da.webp', 'عطر يارا أو دو بارفان 100 مل', 'Yara Eau de Parfum 100 ml', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'gissah-eau-de-parfum',
    'عطر قصة أو دو بارفان الفاخر', 'Gissah Eau de Parfum',
    'عطر شرقي بزجاجة كهرمانية وغطاء ذهبي أنيق.', 'Kehribar tonlu şişesi ve altın kapağıyla Gissah Eau de Parfum.',
    'عطر قصة أو دو بارفان بتصميم شرقي راقٍ ونقوش ذهبية بارزة. الحجم واسم الإصدار الدقيق يحتاجان للتأكيد من المتجر.', 'Altın madalyon detaylı zarif şişesiyle Gissah Eau de Parfum. Hacim ve seri adı kontrol edilmelidir.',
    'عطر قصة أو دو بارفان | باريس كوزمتيك', 'Gissah Eau de Parfum | Paris Kozmetik',
    'عطر قصة أو دو بارفان متوفر في باريس كوزمتيك إسطنبول.', 'Gissah Eau de Parfum Paris Kozmetik mağazasında.',
    950, false, 10, true, true, 'Hacim (ml) ve seri adı ambalajda görünmüyor — kontrol gerekli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/perfumes/25ad639d.webp', 'عطر قصة أو دو بارفان', 'Gissah Eau de Parfum', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'shagaf-eau-de-parfum-100ml',
    'عطر شغف أو دو بارفان 100 مل', 'Shagaf Eau de Parfum 100 ml',
    'عطر شغف بزجاجة شفافة وردية وغطاء كريستالي 100 مل.', 'Kristal kapaklı zarif 100 ml Shagaf Eau de Parfum.',
    'عطر شغف أو دو بارفان بحجم 100 مل (3.4 أونصة)، بخاخ طبيعي بتصميم أنيق يضفي لمسة راقية على طاولة العطور.', '100 ml (3.4 fl. oz.) doğal sprey başlığı ve kristal kapağıyla şık Shagaf Eau de Parfum.',
    'عطر شغف أو دو بارفان 100 مل | باريس كوزمتيك', 'Shagaf Eau de Parfum 100 ml | Paris Kozmetik',
    'تسوقي عطر شغف أو دو بارفان 100 مل من باريس كوزمتيك.', 'Shagaf Eau de Parfum 100 ml Paris Kozmetik''te.',
    690, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/perfumes/eadc316b.webp', 'عطر شغف أو دو بارفان 100 مل', 'Shagaf Eau de Parfum 100 ml', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'paris-special-eau-de-parfum',
    'عطر باريس الخاص أو دو بارفان', 'Paris Özel Seri Eau de Parfum',
    'عطر بعبوة عنبرية فاخرة بلمسة ذهبية مميزة.', 'Altın detaylı amber şişesiyle özel seri Eau de Parfum.',
    'عطر أو دو بارفان بتصميم شرقي فاخر وزجاجة عنبرية دافئة مع غطاء كريستالي.', 'Amber tonlu şık şişesi ve kristal kapağıyla özel seri Eau de Parfum.',
    'عطر باريس أو دو بارفان | باريس كوزمتيك', 'Paris Özel Seri Eau de Parfum | Paris Kozmetik',
    'عطر باريس أو دو بارفان متوفر عبر باريس كوزمتيك.', 'Paris Özel Seri Eau de Parfum Paris Kozmetik''te.',
    850, false, 10, false, true, 'Şişede hacim (ml) yazmıyor ve LEDYYAT çift Y yazımı var — kontrol gerekli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/perfumes/86fc65d7.webp', 'عطر باريس أو دو بارفان', 'Paris Özel Seri Eau de Parfum', 0, true);
  END IF;

  -- ================= MUSK =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'musk';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'musk-al-tahara-white-musk-body-splash-250ml',
    'سبلاش الجسم مسك الطهارة الأبيض الأصلي 250 مل', 'Musk Al-Tahara Beyaz Misk Vücut Spreyi 250 ml',
    'معطر جسم برائحة المسك الأبيض المنعشة بحجم 250 مل.', '250 ml ferah beyaz misk kokulu vücut spreyi.',
    'سبلاش معطر للجسم من مسك الطهارة الأصلي برائحة المسك الأبيض النقية بحجم 250 مل (8.4 أونصة)، مثالي للانتعاش بعد الاستحمام.', '250 ml (8.4 fl. oz.) hacmindeki Musk Al-Tahara Beyaz Misk vücut spreyi, duş sonrası ferahlık için idealdir.',
    'سبلاش الجسم مسك الطهارة الأبيض 250 مل | باريس كوزمتيك', 'Musk Al-Tahara Beyaz Misk Vücut Spreyi 250 ml | Paris Kozmetik',
    'معطر الجسم مسك الطهارة الأبيض الأصلي 250 مل متوفر في باريس كوزمتيك.', 'Musk Al-Tahara Beyaz Misk 250 ml vücut spreyi Paris Kozmetik''te.',
    390, false, 10, true)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/musk/aaddfb7c.webp', 'سبلاش مسك الطهارة الأبيض 250 مل', 'Musk Al-Tahara Beyaz Misk Vücut Spreyi 250 ml', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'white-musk-concentrated-oil-6ml',
    'زيت مسك أبيض مركز 6 مل', 'Beyaz Misk Konsantre Yağ 6 ml',
    'زيت عطري مركز برائحة المسك الأبيض النقي بحجم 6 مل.', '6 ml saf beyaz misk konsantre parfüm yağı.',
    'مسك أبيض زيت عطري مركز بحجم 6 مل في عبوة أنيقة بنقوش ذهبية، مناسب للتعطير اليومي وحمله في الحقيبة.', 'Altın motifli şık kutusunda 6 ml konsantre beyaz misk yağı; çantada taşımak ve günlük kullanım için uygundur.',
    'زيت مسك أبيض مركز 6 مل | باريس كوزمتيك', 'Beyaz Misk Konsantre Yağ 6 ml | Paris Kozmetik',
    'اطلبي زيت المسك الأبيض المركز 6 مل من باريس كوزمتيك.', '6 ml Beyaz Misk Konsantre Yağ Paris Kozmetik''te.',
    220, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/musk/caba2903.webp', 'زيت مسك أبيض مركز 6 مل', 'Beyaz Misk Konsantre Yağ 6 ml', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'musk-al-tahara-lavender-mukhammaria-fattouh',
    'مخمرية جل للشعر والجسم بمسك اللافندر مع فيتامين E – فتوح', 'Musk Al-Tahara Fattouh Lavantalı Mahmariye Jel (E Vitaminli)',
    'مخمرية جل معطرة للشعر والجسم برائحة مسك اللافندر وفيتامين E.', 'E vitaminli, lavanta misk kokulu saç ve vücut mahmariye jeli.',
    'مخمرية فتوح الأصلية من مسك الطهارة برائحة مسك اللافندر وغنية بفيتامين E، تركيبة جل ناعمة لتعطير الشعر والجسم.', 'Musk Al-Tahara Fattouh lavanta misk kokulu, E vitaminli saç ve vücut jeli. (Kutu ve kavanoz görselleri birleştirilmiştir.)',
    'مخمرية مسك اللافندر للشعر والجسم – فتوح | باريس كوزمتيك', 'Fattouh Lavantalı Mahmariye Jel | Paris Kozmetik',
    'مخمرية جل للشعر والجسم بمسك اللافندر وفيتامين E من باريس كوزمتيك.', 'Lavantalı E vitaminli mahmariye jel Paris Kozmetik''te.',
    290, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES
      (v_prod, '/images/products/musk/7663204f.webp', 'علبة مخمرية مسك اللافندر فتوح', 'Fattouh Lavantalı Mahmariye Kutu', 0, true),
      (v_prod, '/images/products/musk/809ccb6f.webp', 'عبوة مخمرية مسك الطهارة اللافندر', 'Musk Al-Tahara Lavantalı Mahmariye Kavanoz', 1, false);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'musk-al-tahara-cardamom-alum-cream-deodorant',
    'كريم الشبة بمسك الهيل مزيل لرائحة التعرق – مسك الطهارة', 'Musk Al-Tahara Kakuleli Şap Kremi Deodorant',
    'كريم الشبة الأصلي برائحة مسك الهيل للعناية اليومية.', 'Kakule misk kokulu krem deodorant (Şap kremi).',
    'كريم الشبة من مسك الطهارة الأصلي برائحة مسك الهيل (Cardamom Musk)، كريم معطر مخصص للاستخدام اليومي.', 'Musk Al-Tahara kakule misk (Cardamom Musk) kokulu şap kremi deodorant.',
    'كريم الشبة بمسك الهيل – مسك الطهارة | باريس كوزمتيك', 'Musk Al-Tahara Kakuleli Şap Kremi | Paris Kozmetik',
    'كريم الشبة بمسك الهيل من مسك الطهارة متوفر في باريس كوزمتيك.', 'Musk Al-Tahara kakuleli şap kremi Paris Kozmetik''te.',
    240, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/musk/41d5e87a.webp', 'كريم الشبة بمسك الهيل مسك الطهارة', 'Musk Al-Tahara Kakuleli Şap Kremi', 0, true);
  END IF;

  -- ================= SKINCARE =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'skincare';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'celimax-retinal-shot-tightening-booster-15ml',
    'سيليماكس ريتينال شوت بوستر لشد البشرة 15 مل', 'celimax Retinal Shot Tightening Booster 15 ml',
    'معزز عناية بالبشرة بتركيبة ريتينال 0.1% وبانثينول 1% وماتريكسيل 3%.', '%0.1 Retinal, %1 Pantenol ve %3 Matrixyl 3000 içerikli 15 ml bakım serumu.',
    'سيليماكس ريتينال شوت تايتنينغ بوستر بحجم 15 مل (0.50 أونصة)، يحتوي حسب العبوة على ريتينال 0.1% وبانثينول 1% وماتريكسيل 3000 بنسبة 3% بتقنية 20,250 A-Shot.', '15 ml (0.50 fl. oz.) celimax Retinal Shot Tightening Booster; ambalaj bilgisine göre %0.1 Retinal, %1 Pantenol ve %3 Matrixyl 3000 içerir.',
    'سيليماكس ريتينال شوت 15 مل | باريس كوزمتيك', 'celimax Retinal Shot Tightening Booster 15 ml | Paris Kozmetik',
    'سيروم سيليماكس ريتينال شوت 15 مل متوفر في باريس كوزمتيك إسطنبول.', 'celimax Retinal Shot Tightening Booster 15 ml Paris Kozmetik''te.',
    890, false, 10, true)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/skincare/022412a8.webp', 'سيليماكس ريتينال شوت 15 مل', 'celimax Retinal Shot Tightening Booster 15 ml', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'pohli-proline-moisturizing-softening-cream',
    'كريم بوهلي برولاين للترطيب وتنعيم البشرة', 'Pohli Proline Nemlendirici ve Yumuşatıcı Krem',
    'كريم خفيف وسريع الامتصاص لترطيب وتنعيم البشرة برائحة لطيفة.', 'Hafif yapılı, hızlı emilen ve hoş kokulu nemlendirici krem.',
    'كريم بوهلي من برولاين فارما (Pohli Proline) بتركيبة خفيفة سريعة الامتصاص لترطيب وتنعيم البشرة.', 'Pohli Proline Pharma hafif yapılı, hızlı emilen nemlendirici ve yumuşatıcı krem.',
    'كريم بوهلي للترطيب والتنعيم | باريس كوزمتيك', 'Pohli Proline Nemlendirici Krem | Paris Kozmetik',
    'كريم بوهلي الأصلي لترطيب البشرة متوفر لدى باريس كوزمتيك.', 'Pohli Proline nemlendirici krem Paris Kozmetik''te.',
    260, false, 10, false, true, 'Gramaj ambalajda görünmüyor — kontrol gerekli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/skincare/eb6ebe3c.webp', 'كريم بوهلي برولاين للترطيب', 'Pohli Proline Nemlendirici Krem', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'skinoren-azelaic-acid-20-cream-30g',
    'كريم سكينورين بحمض الأزيليك 20% – 30 غرام', 'Skinoren %20 Azelaik Asit Krem 30 g',
    'كريم للاستعمال الخارجي بتركيز 20% حمض الأزيليك بحجم 30 غرام.', 'Harici kullanım için 30 g %20 Azelaik Asit içeren krem.',
    'كريم سكينورين بحجم 30 غرام يحتوي على 20% حمض الأزيليك للاستعمال الخارجي فقط. يُنصح باستشارة مختص قبل الاستخدام.', '30 g harici kullanım kremi (%20 Azelaik Asit). Kullanım öncesi uzman görüşü alınması önerilir.',
    'كريم سكينورين 30 غرام | باريس كوزمتيك', 'Skinoren Krem 30 g | Paris Kozmetik',
    'كريم سكينورين 30 غرام متوفر لدى باريس كوزمتيك.', 'Skinoren 30 g krem Paris Kozmetik''te.',
    480, false, 10, false, true, 'Ecza/reçeteli ürün uyarısı: e-ticarette satışa uygunluğunu teyit ediniz.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/skincare/fdef6b75.webp', 'كريم سكينورين 30 غرام', 'Skinoren Krem 30 g', 0, true);
  END IF;

  -- ================= COSMETICS =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'cosmetics';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'kudan-shimmer-red-nail-polish-10ml',
    'طلاء أظافر كودان أحمر لامع 10 مل', 'KUDAN Simli Kırmızı Oje 10 ml',
    'طلاء أظافر بلون أحمر لامع وزجاجة أنيقة بحجم 10 مل.', '10 ml şık şişesinde simli kırmızı tonlu KUDAN oje.',
    'طلاء أظافر كودان (KUDAN) بحجم 10 مل باللون الأحمر اللامع بغطاء كريمي ناعم.', 'Krem renkli kapaklı 10 ml KUDAN simli kırmızı oje.',
    'طلاء أظافر كودان أحمر لامع 10 مل | باريس كوزمتيك', 'KUDAN Simli Kırmızı Oje 10 ml | Paris Kozmetik',
    'طلاء أظافر كودان أحمر لامع 10 مل من باريس كوزمتيك.', 'KUDAN 10 ml simli kırmızı oje Paris Kozmetik''te.',
    140, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/cosmetics/abd774fe.webp', 'طلاء أظافر كودان أحمر لامع 10 مل', 'KUDAN Simli Kırmızı Oje 10 ml', 0, true);
  END IF;

  -- ================= LENSES =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'lenses';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'eyefree-soft-color-cosmetic-lens',
    'عدسات آي فري تجميلية ملونة ناعمة – رمادي', 'EyeFree Soft Color Kozmetik Lens – Gri Ton',
    'عدسات لاصقة تجميلية ناعمة بلمسة رمادية طبيعية.', 'Doğal gri tonlu yumuşak kozmetik kontakt lens.',
    'عدسات آي فري (EyeFree Soft Color) التجميلية بتدرج رمادي ناعم يبرز جمال العين بإطلالة طبيعية.', 'EyeFree Soft Color doğal gri tonlu kozmetik lens.',
    'عدسات آي فري التجميلية | باريس كوزمتيك', 'EyeFree Kozmetik Lens | Paris Kozmetik',
    'عدسات آي فري الملونة متوفرة لدى باريس كوزمتيك.', 'EyeFree renkli lens Paris Kozmetik''te.',
    420, false, 10, false, true, 'Kullanım süresi (aylık/yıllık) ve tam renk kodu kontrol edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/lenses/69578aff.webp', 'عدسات آي فري التجميلية', 'EyeFree Soft Color Lens', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'shein-contact-lenses-green-hazel',
    'عدسات شي إن اللاصقة الملونة – أخضر عسلي', 'SHEIN Renkli Kontakt Lens – Yeşil/Ela Ton',
    'عدسات لاصقة تجميلية من شي إن بدرجة خضراء ناعمة.', 'Yumuşak yeşil/ela tonlu SHEIN kontakt lens.',
    'عدسات شي إن (SHEIN Contact Lenses) التجميلية في عبوة وردية أنيقة بدرجة خضراء طبيعية.', 'Şık pembe kutusunda yeşil/ela tonlu SHEIN kontakt lens.',
    'عدسات شي إن الملونة | باريس كوزمتيك', 'SHEIN Renkli Lens | Paris Kozmetik',
    'عدسات شي إن الملونة متوفرة في باريس كوزمتيك.', 'SHEIN renkli lens Paris Kozmetik''te.',
    380, false, 10, false, true, 'Kullanım süresi ve renk adı kontrol edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/lenses/0919f9d6.webp', 'عدسات شي إن اللاصقة', 'SHEIN Kontakt Lens', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'sheglam-my-lens-green',
    'عدسات شيغلام ماي لينس التجميلية – أخضر طبيعي', 'SHEGLAM My Lens Kozmetik Lens – Doğal Yeşil',
    'عدسات شيغلام ماي لينس بتدرج أخضر ناعم وطبيعي.', 'Doğal yeşil tonlu SHEGLAM My Lens kozmetik lens.',
    'عدسات شيغلام (SHEGLAM My Lens) التجميلية بدرجة خضراء ناعمة تمنح العين إشراقة لطيفة.', 'Zarif bej kutusunda doğal yeşil tonlu SHEGLAM My Lens.',
    'عدسات شيغلام ماي لينس | باريس كوزمتيك', 'SHEGLAM My Lens | Paris Kozmetik',
    'عدسات شيغلام ماي لينس متوفرة في باريس كوزمتيك.', 'SHEGLAM My Lens Paris Kozmetik''te.',
    450, false, 10, false, true, 'Kullanım süresi ve renk adı kontrol edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/lenses/ae24c238.webp', 'عدسات شيغلام ماي لينس', 'SHEGLAM My Lens', 0, true);
  END IF;

  -- ================= ELECTRONICS =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'electronics';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'volemi-v0100-hair-straightener',
    'مكواة فرد الشعر الاحترافية فوليمي V-0100', 'VOLEMI V-0100 Profesyonel Saç Düzleştirici',
    'مكواة فرد شعر احترافية بشاشة رقمية للتحكم بالحرارة.', 'Dijital ısı göstergeli VOLEMI V-0100 profesyonel saç düzleştirici.',
    'مكواة فرد الشعر الاحترافية من فوليمي موديل V-0100 بسلسلة Color Care، مزودة بأزرار تحكم بدرجة الحرارة لتناسب أنواع الشعر المختلفة.', 'VOLEMI V-0100 Color Care serisi dijital ekranlı profesyonel saç düzleştirici.',
    'مكواة فرد الشعر فوليمي V-0100 | باريس كوزمتيك', 'VOLEMI V-0100 Saç Düzleştirici | Paris Kozmetik',
    'مكواة فرد الشعر فوليمي V-0100 متوفرة لدى باريس كوزمتيك.', 'VOLEMI V-0100 saç düzleştirici Paris Kozmetik''te.',
    1450, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/electronics/87dfc479.webp', 'مكواة فرد الشعر فوليمي V-0100', 'VOLEMI V-0100 Saç Düzleştirici', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'pink-ceramic-curling-wand-25mm',
    'فير تمويج الشعر السيراميكي الوردي 25 ملم (V-908A)', 'Pembe 25mm Seramik Saç Maşası (V-908A)',
    'فير تمويج شعر بقطر 25 ملم وأسطوانة سيراميك وألمنيوم بلون وردي أنيق.', 'Alüminyum + seramik kaplamalı 25mm pembe saç maşası.',
    'فير تمويج الشعر بقطر 25 ملم (موديل V-908A) بطبقة ألمنيوم وسيراميك وشاشة صغيرة للتحكم بدرجة الحرارة.', '25mm çapında, alüminyum ve seramik kaplamalı pembe saç maşası (V-908A).',
    'فير تمويج الشعر الوردي 25 ملم | باريس كوزمتيك', 'Pembe 25mm Seramik Saç Maşası | Paris Kozmetik',
    'فير تمويج الشعر الوردي 25 ملم متوفر لدى باريس كوزمتيك.', '25mm pembe seramik saç maşası Paris Kozmetik''te.',
    980, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/electronics/b58049ce.webp', 'فير تمويج الشعر الوردي 25 ملم', 'Pembe 25mm Seramik Saç Maşası', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'volemi-v0104-hair-crimper',
    'مكواة تكسير وتمويج الشعر الاحترافية فوليمي V-0104', 'VOLEMI V-0104 Profesyonel Tost / Wag Saç Maşası',
    'مكواة تكسير شعر بألواح مموجة وشاشة رقمية للتحكم بالحرارة.', 'Oluklu plakalı ve dijital ısı ayarlı VOLEMI V-0104 tost maşası.',
    'مكواة تكسير الشعر الاحترافية فوليمي V-0104 بألواح مموجة لإضافة حجم وتمويج مرتب للشعر مع شاشة تحكم رقمية.', 'Oluklu plakaları ve dijital göstergesiyle hacimli şekillendirme sağlayan VOLEMI V-0104 saç tost maşası.',
    'مكواة تكسير الشعر فوليمي V-0104 | باريس كوزمتيك', 'VOLEMI V-0104 Saç Tost Maşası | Paris Kozmetik',
    'مكواة تكسير الشعر فوليمي V-0104 متوفرة لدى باريس كوزمتيك.', 'VOLEMI V-0104 saç tost maşası Paris Kozmetik''te.',
    1490, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/electronics/e92aa9d1.webp', 'مكواة تكسير الشعر فوليمي V-0104', 'VOLEMI V-0104 Saç Tost Maşası', 0, true);
  END IF;

  -- ================= BOUQUETS =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'bouquets';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'pink-roses-lily-bouquet',
    'باقة الورد الوردي والليليوم الفاخرة', 'Pembe Gül ve Lilyum Buketi',
    'باقة ورد وردي وليليوم بتغليف وردي بحواف ذهبية أنيقة.', 'Altın kenarlı pembe ambalajında pembe gül ve lilyum buketi.',
    'باقة ورد وردي وزهور الليليوم منسقة بعناية في تغليف وردي بحواف ذهبية، مثالية لهدايا أعياد الميلاد والمناسبات الخاصة.', 'Pembe güller ve lilyumlarla hazırlanmış, altın şeritli pembe ambalajlı özel gün buketi.',
    'باقة الورد الوردي والليليوم | باريس كوزمتيك', 'Pembe Gül ve Lilyum Buketi | Paris Kozmetik',
    'باقة الورد الوردي والليليوم الفاخرة من باريس كوزمتيك.', 'Pembe gül ve lilyum buketi Paris Kozmetik''te.',
    790, false, 10, true, true, 'Canlı mı yapay çiçek mi olduğu belirtilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bouquets/84662325.webp', 'باقة الورد الوردي والليليوم', 'Pembe Gül ve Lilyum Buketi', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'black-wrap-red-rose-white-lily-bouquet',
    'باقة الورد الأحمر والليليوم الأبيض بتغليف أسود', 'Siyah Ambalajlı Kırmızı Gül & Beyaz Lilyum Buketi',
    'تناسق فاخر بين الورد الأحمر والليليوم الأبيض مع شريط أحمر أنيق.', 'Siyah ambalaj ve kırmızı kurdele ile kırmızı gül & beyaz lilyum buketi.',
    'باقة أنيقة تجمع بين الورد الأحمر وزهور الليليوم البيضاء داخل تغليف أسود راقٍ مزين بشريط أحمر.', 'Siyah ambalaj içinde kırmızı güller ve beyaz lilyumların zarif uyumu.',
    'باقة الورد الأحمر والليليوم الأبيض | باريس كوزمتيك', 'Kırmızı Gül ve Beyaz Lilyum Buketi | Paris Kozmetik',
    'باقة الورد الأحمر والليليوم بتغليف أسود من باريس كوزمتيك.', 'Siyah ambalajlı kırmızı gül buketi Paris Kozmetik''te.',
    850, false, 10, false, true, 'Canlı mı yapay çiçek mi olduğu belirtilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bouquets/68be7b3c.webp', 'باقة الورد الأحمر والليليوم الأبيض', 'Siyah Ambalajlı Kırmızı Gül Buketi', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'burgundy-wrap-teddy-rose-bouquet',
    'باقة الورد الأحمر والليليوم مع دبدوب صغير بتغليف عنابي', 'Bordo Ambalajlı Ayıcıklı Gül & Lilyum Buketi',
    'باقة ورد وليليوم بتغليف عنابي فاخر مزينة بدبدوب أحمر صغير.', 'Bordo ambalajda kırmızı ayıcık detaylı gül ve lilyum buketi.',
    'باقة مميزة باللون العنابي تجمع بين الورد الأحمر والليليوم الأبيض مع تفصيل دبدوب أحمر لطيف لإهداء رومانسي.', 'Bordo ambalaj içinde kırmızı güller, beyaz lilyumlar ve mini kırmızı ayıcık detayıyla özel buket.',
    'باقة الورد العنابية مع دبدوب | باريس كوزمتيك', 'Bordo Ambalajlı Ayıcıklı Buket | Paris Kozmetik',
    'باقة ورد عنابية مع دبدوب من باريس كوزمتيك.', 'Bordo ambalajlı ayıcıklı buket Paris Kozmetik''te.',
    890, false, 10, false, true, 'Canlı mı yapay çiçek mi olduğu belirtilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bouquets/6fb6ed5a.webp', 'باقة ورد عنابية مع دبدوب', 'Bordo Ambalajlı Ayıcıklı Buket', 0, true);
  END IF;

  -- ================= GIFTS =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'gifts';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'selay-white-plush-teddy-bear',
    'دبدوب سيلاي الأبيض الناعم بفيونكة رمادية', 'Selay Gri Kurdeleli Beyaz Peluş Ayıcık',
    'دبدوب قطني أبيض ناعم الملمس بفيونكة رمادية أنيقة.', 'Yumuşacık dokulu, gri kurdeleli Selay beyaz peluş ayıcık.',
    'دبدوب سيلاي (Selay) الأبيض بملمس فائق النعومة وفيونكة رمادية لطيفة، هدية كلاسيكية تناسب جميع الأعمار.', 'Gri organze kurdeleli, yumuşak dokulu beyaz Selay peluş ayıcık.',
    'دبدوب سيلاي الأبيض الناعم | باريس كوزمتيك', 'Selay Beyaz Peluş Ayıcık | Paris Kozmetik',
    'دبدوب سيلاي الأبيض الناعم للهدايا من باريس كوزمتيك.', 'Selay beyaz peluş ayıcık Paris Kozmetik''te.',
    540, false, 10, false, true, 'Ürün boyutu (cm) kontrol edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/gifts/a7879a1b.webp', 'دبدوب سيلاي الأبيض', 'Selay Beyaz Peluş Ayıcık', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'beige-teddy-bear-i-love-you-heart',
    'دبدوب بيج ناعم مع قلب أحمر I Love You', '"I Love You" Kalpli Bej Peluş Ayıcık',
    'دبدوب بيج لطيف يحمل قلباً أحمر مطرزاً بعبارة I Love You.', '"I Love You" işlemeli kırmızı kalpli yumuşak bej peluş ayıcık.',
    'دبدوب بيج ناعم بتفاصيل قلوب حمراء مطرزة، خيار مثالي للهدايا الرومانسية والمناسبات الخاصة.', 'Kırmızı kalp işlemeli ve yumuşak dokulu bej peluş ayıcık.',
    'دبدوب بيج مع قلب أحمر | باريس كوزمتيك', 'Kalpli Bej Peluş Ayıcık | Paris Kozmetik',
    'دبدوب بيج ناعم مع قلب أحمر من باريس كوزمتيك.', 'Kalpli bej peluş ayıcık Paris Kozmetik''te.',
    560, false, 10, false, true, 'Ürün boyutu (cm) kontrol edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/gifts/b67fbe49.webp', 'دبدوب بيج بقلب أحمر', 'Kalpli Bej Peluş Ayıcık', 0, true);
  END IF;

  -- ================= BAKHUR =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'bakhur';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'hem-forest-incense-cones',
    'بخور هيم فوريست – مخاريط بخور برائحة الغابة', 'HEM Forest Koni Tütsü',
    'مخاريط بخور هيم (HEM) برائحة الغابة الطبيعية المنعشة.', 'Doğal orman esintili HEM Forest koni tütsü.',
    'مخاريط بخور فوريست من ماركة HEM المعروفة لإضفاء أجواء طبيعية هادئة في المنزل أو المكتب.', 'Evinize doğal orman ferahlığı katan HEM Forest koni tütsü.',
    'بخور هيم فوريست مخاريط | باريس كوزمتيك', 'HEM Forest Koni Tütsü | Paris Kozmetik',
    'مخاريط بخور هيم فوريست متوفرة لدى باريس كوزمتيك.', 'HEM Forest koni tütsü Paris Kozmetik''te.',
    120, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bakhur/dde5e3fe.webp', 'بخور هيم فوريست مخاريط', 'HEM Forest Koni Tütsü', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'turbo-premium-dhoop-cones',
    'مخاريط بخور توربو بريميوم (Dhoop Cones)', 'TURBO Premium Dhoop Koni Tütsü',
    'مخاريط بخور دوب فاخرة برائحة قوية وثابتة.', 'Yoğun kokulu TURBO The Triple Impact Dhoop koni tütsü.',
    'مخاريط بخور توربو (TURBO The Triple Impact Premium Dhoop Cones) لتعطير المساحات برائحة مميزة.', 'Yoğun ve kalıcı aromasıyla TURBO Premium Dhoop koni tütsü.',
    'مخاريط بخور توربو بريميوم | باريس كوزمتيك', 'TURBO Premium Dhoop Koni Tütsü | Paris Kozmetik',
    'مخاريط بخور توربو بريميوم من باريس كوزمتيك.', 'TURBO Premium Dhoop koni tütsü Paris Kozmetik''te.',
    140, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bakhur/bfa77d03.webp', 'بخور توربو مخاريط', 'TURBO Premium Dhoop Koni Tütsü', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'zed-black-palo-santo-backflow-cones',
    'مخاريط بخور شلال بالو سانتو – زيد بلاك', 'Zed Black Palo Santo Geri Akışlı Koni Tütsü',
    'مخاريط بخور معطرة بتأثير التدفق العكسي برائحة بالو سانتو.', 'Palo Santo aromalı, şelale (geri akışlı) koni tütsü.',
    'مخاريط بخور زيد بلاك (Zed Black Palo Santo) المخصصة لمباخر الشلال ذات التدفق العكسي برائحة بالو سانتو الدافئة.', 'Şelale tütsülükler için özel olarak üretilmiş Zed Black Palo Santo geri akışlı koni tütsü.',
    'بخور شلال بالو سانتو زيد بلاك | باريس كوزمتيك', 'Zed Black Palo Santo Geri Akışlı Tütsü | Paris Kozmetik',
    'مخاريط بخور شلال بالو سانتو من باريس كوزمتيك.', 'Zed Black Palo Santo geri akışlı koni tütsü Paris Kozmetik''te.',
    160, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bakhur/93578ad5.webp', 'بخور بالو سانتو زيد بلاك', 'Zed Black Palo Santo Koni Tütsü', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'zed-black-bride-incense-sticks',
    'أعواد بخور برايد الفاخرة – زيد بلاك', 'Zed Black Bride Çubuk Tütsü',
    'أعواد بخور فاخرة بتغليف رخامي وذهبي أنيق.', 'Mermer ve altın desenli kutusunda Zed Black Bride çubuk tütsü.',
    'أعواد بخور برايد (Bride Incense) من زيد بلاك في عبوة أنيقة بنقش رخامي وذهبي.', 'Zarif mermer desenli kutusunda Zed Black Bride premium çubuk tütsü.',
    'أعواد بخور برايد زيد بلاك | باريس كوزمتيك', 'Zed Black Bride Çubuk Tütsü | Paris Kozmetik',
    'أعواد بخور برايد من زيد بلاك لدى باريس كوزمتيك.', 'Zed Black Bride çubuk tütsü Paris Kozmetik''te.',
    130, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/bakhur/a51aadef.webp', 'أعواد بخور برايد زيد بلاك', 'Zed Black Bride Çubuk Tütsü', 0, true);
  END IF;

  -- ================= WATCHES =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'watches';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'green-waffle-dial-steel-watch',
    'ساعة يد ستانلس ستيل بميناء أخضر مربعات', 'Yeşil Kare Kadranlı Çelik Kol Saati',
    'ساعة كلاسيكية بسوار معدني فضي وميناء أخضر مع عرض اليوم والتاريخ.', 'Gün ve tarih göstergeli, yeşil dokulu kadranlı çelik saat.',
    'ساعة يد أنيقة بسوار ستانلس ستيل فضي وميناء أخضر بنقش مربعات مع نافذة لليوم والتاريخ.', 'Çelik kordonlu, yeşil kare dokulu kadranlı ve gün-tarih göstergeli klasik kol saati.',
    'ساعة يد بميناء أخضر | باريس كوزمتيك', 'Yeşil Kadranlı Çelik Saat | Paris Kozmetik',
    'ساعة يد بميناء أخضر وسوار فولاذي من باريس كوزمتيك.', 'Yeşil kadranlı çelik saat Paris Kozmetik''te.',
    950, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/watches/d981445e.webp', 'ساعة يد بميناء أخضر', 'Yeşil Kadranlı Çelik Saat', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'ice-blue-dial-steel-watch',
    'ساعة يد ستانلس ستيل بميناء أزرق ثلجي', 'Buz Mavisi Kadranlı Çelik Kol Saati',
    'ساعة عصرية بميناء أزرق ثلجي ناعم وسوار معدني فضي.', 'Buz mavisi güneş ışını kadranlı ve çelik kordonlu kol saati.',
    'ساعة يد راقية بميناء أزرق ثلجي ونافذة عرض اليوم والتاريخ، مناسبة للإطلالات اليومية والرسمية.', 'Gün-tarih göstergeli, buz mavisi kadranlı şık çelik kol saati.',
    'ساعة يد بميناء أزرق ثلجي | باريس كوزمتيك', 'Buz Mavisi Kadranlı Çelik Saat | Paris Kozmetik',
    'ساعة يد بميناء أزرق ثلجي متوفرة في باريس كوزمتيك.', 'Buz mavisi kadranlı çelik saat Paris Kozmetik''te.',
    920, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/watches/d545988c.webp', 'ساعة يد بميناء أزرق ثلجي', 'Buz Mavisi Kadranlı Saat', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'two-tone-gold-silver-striped-watch',
    'ساعة يد كلاسيكية ثنائية اللون ذهبي وفضي', 'Altın-Gümüş Çift Renk Çizgili Kadranlı Saat',
    'ساعة بتصميم مثمن ثنائي اللون وميناء رمادي مخطط.', 'Altın ve gümüş çift tonlu çerçeve, koyu çizgili kadranlı saat.',
    'ساعة يد أنيقة بإطار ذهبي وسوار ثنائي اللون (ذهبي وفضي) مع نافذة تاريخ.', 'Altın çerçeveli, çift renk çelik kordonlu ve tarih göstergeli klasik saat.',
    'ساعة يد ذهبي وفضي | باريس كوزمتيك', 'Altın-Gümüş Çift Renk Saat | Paris Kozmetik',
    'ساعة يد ثنائية اللون من باريس كوزمتيك.', 'Altın-gümüş çift renk kol saati Paris Kozmetik''te.',
    1150, false, 10, false, true, 'Kadrandaki yazı kontrol edilmeli (marka/replika uyarısı).')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/watches/76d3c076.webp', 'ساعة يد ذهبي وفضي', 'Altın-Gümüş Çift Renk Saat', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'black-strap-silver-chronograph-watch',
    'ساعة يد كرونوغراف بسوار سيليكون أسود وميناء فضي', 'Siyah Silikon Kordonlu Gümüş Kronograf Saat',
    'ساعة رياضية أنيقة بميناء فضي كرونوغراف وسوار أسود مريح.', 'Gümüş kronograf kadranlı ve siyah silikon kordonlu kol saati.',
    'ساعة يد بتصميم كرونوغراف وميناء فضي لامع مع سوار سيليكون أسود عملي للاستخدام اليومي.', 'Gümüş kadranlı ve siyah silikon kordonlu modern kronograf kol saati.',
    'ساعة كرونوغراف بسوار أسود | باريس كوزمتيك', 'Siyah Kordonlu Kronograf Saat | Paris Kozmetik',
    'ساعة كرونوغراف بسوار أسود من باريس كوزمتيك.', 'Siyah kordonlu kronograf saat Paris Kozmetik''te.',
    1050, false, 10, false, true, 'Kadranda TISSOT 1800 yazıyor — kontrol edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/watches/10a08ada.webp', 'ساعة كرونوغراف بسوار أسود', 'Siyah Kordonlu Kronograf Saat', 0, true);
  END IF;

  -- ================= SALON PRO =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'salon-pro';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'vegan-lizz-protein-blue-1l',
    'بروتين الشعر البرازيلي فيغان ليز بلو للشعر الأشقر 1 لتر', 'Vegan Lizz Protein Blue Brezilya Keratini 1 L',
    'بروتين برازيلي نباتي بخلاصة التوت الأزرق للشعر الأشقر والمسحوب 1 لتر.', 'Sarı ve açılmış saçlar için yaban mersini özlü 1L Brezilya proteini.',
    'بروتين Vegan Lizz Protein Blue البرازيلي النباتي بحجم 1 لتر (33.8 أونصة) بخلاصة التوت الأزرق، مخصص للاستخدام الاحترافي في الصالونات للشعر الأشقر والفاتح.', '1L (33.8 fl. oz.) Vegan Lizz Protein Blue; yaban mersini özlü, sarı ve açılmış saçlar için profesyonel kullanıma uygun Brezilya proteini.',
    'بروتين فيغان ليز بلو 1 لتر | باريس كوزمتيك', 'Vegan Lizz Protein Blue 1L | Paris Kozmetik',
    'بروتين فيغان ليز بلو البرازيلي 1 لتر للصالونات من باريس كوزمتيك.', 'Vegan Lizz Protein Blue 1L Paris Kozmetik''te.',
    1850, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-pro/438cb435.webp', 'بروتين فيغان ليز بلو 1 لتر', 'Vegan Lizz Protein Blue 1L', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'dexe-argan-speedy-hair-color-shampoo',
    'شامبو صبغة الشعر السريعة بزيت الأرغان – ديكسي', 'Dexe Argan Yağlı Hızlı Saç Boyası Şampuanı',
    'شامبو صبغة شعر سريعة بزيت الأرغان لنتيجة عملية.', 'Argan yağlı, pratik uygulama sunan Dexe saç boyayan şampuan.',
    'شامبو صبغة الشعر السريعة من ديكسي (Dexe Argan Speedy Hair Color Shampoo) بزيت الأرغان لصبغ الشعر بطريقة عملية.', 'Argan yağı içerikli Dexe Speedy hızlı saç boyayan şampuan.',
    'شامبو صبغة ديكسي بزيت الأرغان | باريس كوزمتيك', 'Dexe Argan Saç Boyası Şampuanı | Paris Kozmetik',
    'شامبو صبغة ديكسي بزيت الأرغان من باريس كوزمتيك.', 'Dexe Argan saç boyası şampuanı Paris Kozmetik''te.',
    390, false, 10, false, true, 'Hacim (ml) ve renk tonu ambalajdan teyit edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-pro/f831549a.webp', 'شامبو صبغة ديكسي بزيت الأرغان', 'Dexe Argan Saç Boyası Şampuanı', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'star-hair-pins-yellow-box',
    'علبة دبابيس شعر احترافية – ستار', 'STAR Profesyonel Saç Tokası (Tel Toka Kutusu)',
    'علبة دبابيس شعر احترافية للصالونات والتسريحات اليومية.', 'Kuaför ve günlük kullanım için STAR tel toka kutusu.',
    'علبة دبابيس الشعر ستار (STAR Saç Tokası) المخصصة لتثبيت التسريحات الاحترافية في الصالونات.', 'Profesyonel topuz ve saç tasarımları için STAR sarı kutu tel saç tokası.',
    'دبابيس شعر ستار للصالونات | باريس كوزمتيك', 'STAR Saç Tokası | Paris Kozmetik',
    'علبة دبابيس شعر ستار الاحترافية من باريس كوزمتيك.', 'STAR tel saç tokası kutusu Paris Kozmetik''te.',
    160, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-pro/099438ff.webp', 'علبة دبابيس شعر ستار', 'STAR Saç Tokası', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'star-070-ball-tip-hairpins',
    'علبة ملاقط وفيركيتة شعر برؤوس دائرية 0.70 – ستار', 'STAR 0,70 Topuzlu Saç Firketesi',
    'فيركيتة شعر برؤوس محمية لتثبيت التسريحات المرفوعة بسهولة.', 'Saç derisini koruyan topuzlu uçlu STAR 0,70 saç firketesi.',
    'فيركيتة الشعر ستار 0.70 برؤوس كروية ناعمة (صناعة تركية) لتثبيت التسريحات والشينيون باحترافية.', 'Türk malı, topuzlu uçlu STAR 0,70 profesyonel saç firketesi kutusu.',
    'فيركيتة شعر ستار 0.70 | باريس كوزمتيك', 'STAR 0,70 Saç Firketesi | Paris Kozmetik',
    'فيركيتة شعر ستار 0.70 للصالونات من باريس كوزمتيك.', 'STAR 0,70 saç firketesi Paris Kozmetik''te.',
    170, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-pro/5473b47c.webp', 'فيركيتة شعر ستار 0.70', 'STAR 0,70 Saç Firketesi', 0, true);
  END IF;

  -- ================= SALON TRAINING =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'salon-training';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, needs_review, review_note)
  VALUES (v_cat, 'hairdressing-training-mannequin-head',
    'رأس مانيكان لتدريب تصفيف الشعر مع حامل طاولة', 'Masa Kıskaçlı Kuaför Eğitim Manken Kafası',
    'رأس مانيكان بشعر طويل للتدريب على القص والتسريح مع حامل تثبيت.', 'Uzun saçlı, masa sabitleme aparatlı kuaför eğitim manken kafası.',
    'رأس مانيكان مخصص لمتدربات التجميل والصالونات لتطبيق التسريحات والضفائر وتصفيف الشعر، مزود بحامل تثبيت على الطاولة.', 'Kuaförlük ve saç tasarım eğitimleri için masa kıskaçlı uzun saçlı manken kafası.',
    'رأس مانيكان تدريب تصفيف الشعر | باريس كوزمتيك', 'Kuaför Eğitim Manken Kafası | Paris Kozmetik',
    'رأس مانيكان تدريب تصفيف الشعر متوفر لدى باريس كوزمتيك.', 'Kuaför eğitim manken kafası Paris Kozmetik''te.',
    1250, false, 10, false, true, 'Tekli mi ikili set mi satıldığı ve saç tipi teyit edilmeli.')
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-training/1b8b9858.webp', 'رأس مانيكان تدريب تصفيف الشعر', 'Kuaför Eğitim Manken Kafası', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'eyebrow-eye-makeup-practice-board',
    'لوحة سيليكون للتدريب على مكياج العيون والحواجب مع منظف', 'Göz ve Kaş Makyajı Eğitim Silikon Paneli + Temizleyici',
    'لوحة تمرين سيليكون واقعية للتدريب على رسم الحواجب ومكياج العيون.', 'Göz makyajı ve kaş çizimi pratiği için silikon panel ve temizleyici seti.',
    'لوحة تدريب سيليكون لمكياج العيون والحواجب قابلة لإعادة الاستخدام مع عبوة منظف، مثالية لدورات التجميل والمبتدئات.', 'Yeniden kullanılabilir silikon göz ve kaş makyajı eğitim paneli, temizleyici şişesiyle birlikte.',
    'لوحة تدريب مكياج العيون والحواجب | باريس كوزمتيك', 'Göz ve Kaş Makyajı Eğitim Paneli | Paris Kozmetik',
    'لوحة تدريب مكياج العيون والحواجب متوفرة في باريس كوزمتيك.', 'Göz ve kaş makyajı eğitim paneli Paris Kozmetik''te.',
    490, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-training/2622e7c4.webp', 'لوحة تدريب مكياج العيون', 'Göz ve Kaş Makyajı Eğitim Paneli', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'cc-claris-comb-tail-comb',
    'مشط تقسيم الشعر الاحترافي C&C Claris Comb', 'C&C Claris Comb Sivri Uçlu Ayırma Tarağı',
    'مشط أسود بطرف مدبب لتقسيم خصلات الشعر بدقة.', 'Saç ayırma ve krepe için sivri uçlu profesyonel tarak.',
    'مشط C&C Claris Comb الاحترافي بطرف مدبب لتقسيم الشعر بسهولة أثناء الصبغ والتسريح والتدريب.', 'Boya, krepe ve saç bölümleme işlemleri için C&C Claris Comb sivri uçlu tarak.',
    'مشط تقسيم الشعر C&C Claris Comb | باريس كوزمتيك', 'C&C Claris Comb Ayırma Tarağı | Paris Kozmetik',
    'مشط تقسيم الشعر الاحترافي من باريس كوزمتيك.', 'C&C Claris Comb ayırma tarağı Paris Kozmetik''te.',
    110, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-training/0c17964e.webp', 'مشط تقسيم الشعر C&C', 'C&C Claris Comb Ayırma Tarağı', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'fulin-hair-bun-sponge-black',
    'إسفنجة وقماش حشوة الشينيون الأسود – فولين', 'Fulin Siyah Topuz Süngeri Kumaşı',
    'حشوة إسفنجية سوداء لتشكيل تسريحات الشينيون والرفع الاحترافية.', 'Profesyonel topuz tasarımları için Fulin siyah topuz süngeri.',
    'قماش إسفنجة الشينيون الاحترافي من فولين (Fulin Topuz Süngeri Kumaşı) باللون الأسود لتشكيل تسريحات مرفوعة متناسقة.', 'Kuaför ve eğitim amaçlı topuz şekillendirme için Fulin siyah topuz süngeri kumaşı.',
    'إسفنجة حشوة الشينيون فولين | باريس كوزمتيك', 'Fulin Topuz Süngeri Kumaşı | Paris Kozmetik',
    'إسفنجة حشوة الشينيون من فولين لدى باريس كوزمتيك.', 'Fulin topuz süngeri kumaşı Paris Kozmetik''te.',
    150, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/salon-training/04e647c6.webp', 'إسفنجة الشينيون فولين', 'Fulin Topuz Süngeri', 0, true);
  END IF;

  -- ================= HAIR COLOR =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'hair-color';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'lilafix-professional-hair-colour-cream-green',
    'كريم صبغة الشعر الاحترافي ليلافيكس بزيت الزيتون – أخضر', 'LILAFIX Professional Zeytinyağlı Krem Saç Boyası – Yeşil',
    'صبغة شعر كريمية احترافية بزيت الزيتون والبلسم باللون الأخضر.', 'Zeytinyağlı ve bakım kremli LILAFIX profesyonel yeşil saç boyası.',
    'كريم صبغة الشعر ليلافيكس الاحترافي (LILAFIX Professional Hair Colour Cream) باللون الأخضر، مدعم بالبلسم وزيت الزيتون.', 'Bakım kremi ve zeytinyağı içerikli LILAFIX Professional yeşil krem saç boyası.',
    'صبغة شعر ليلافيكس أخضر | باريس كوزمتيك', 'LILAFIX Yeşil Krem Saç Boyası | Paris Kozmetik',
    'صبغة شعر ليلافيكس الاحترافية باللون الأخضر من باريس كوزمتيك.', 'LILAFIX yeşil krem saç boyası Paris Kozmetik''te.',
    190, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/hair-color/f519aa09.webp', 'صبغة شعر ليلافيكس أخضر', 'LILAFIX Yeşil Saç Boyası', 0, true);
  END IF;

  -- ================= DECOR (SAMADIYAT) =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'decor';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, '3d-crystal-ball-wood-base-character',
    'كرة كريستال ثلاثية الأبعاد بقاعدة خشبية أنيقة', 'Ahşap Tabanlı 3D Kristal Küre',
    'كرة كريستال زجاجية بنقش ثلاثي الأبعاد على قاعدة خشبية دافئة.', 'Ahşap tabanlı, 3D lazer işlemeli dekoratif cam kristal küre.',
    'كرة كريستال زجاجية منقوشة بالليزر ثلاثي الأبعاد مع قاعدة خشبية ناعمة، قطعة ديكور مميزة للمكاتب وغرف النوم والهدايا.', 'Ahşap standlı ve 3D lazer figür işlemeli dekoratif kristal küre.',
    'كرة كريستال 3D بقاعدة خشبية | باريس كوزمتيك', 'Ahşap Tabanlı 3D Kristal Küre | Paris Kozmetik',
    'كرة كريستال 3D بقاعدة خشبية للهدايا من باريس كوزمتيك.', 'Ahşap tabanlı 3D kristal küre Paris Kozmetik''te.',
    340, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/decor/c64c0864.webp', 'كرة كريستال 3D بقاعدة خشبية', 'Ahşap Tabanlı 3D Kristal Küre', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'latakia-wooden-souvenir-decor',
    'مجسم اللاذقية الخشبي التذكاري للمكاتب', 'Ahşap Lazkiye (اللاذقية) Hatıra Masa Süsü',
    'تحفة خشبية تذكارية تحمل معالم اللاذقية: صلنفة، أم الطيور، الشاطئ الأزرق، رأس شمرا، البسيط، كسب.', 'Lazkiye beldelerinin tabelalarıyla işlenmiş dekoratif ahşap masa süsü.',
    'مجسم خشبي تذكاري باسم اللاذقية مع شراع سفينة ولافتات ملونة لأشهر معالمها، هدية تذكارية دافئة للمنازل والمكاتب.', 'Özel lazer kesim ahşap Lazkiye hatıra masa üstü dekoratif obje.',
    'مجسم اللاذقية الخشبي التذكاري | باريس كوزمتيك', 'Ahşap Lazkiye Hatıra Masa Süsü | Paris Kozmetik',
    'مجسم اللاذقية الخشبي التذكاري متوفر في باريس كوزمتيك.', 'Ahşap Lazkiye hatıra masa süsü Paris Kozmetik''te.',
    290, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/decor/0e73b90e.webp', 'مجسم اللاذقية الخشبي', 'Ahşap Lazkiye Masa Süsü', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'wooden-clock-tower-decor',
    'مجسم برج الساعة الخشبي للديكور', 'Ahşap Saat Kulesi Dekoratif Maket',
    'تحفة خشبية أنيقة بتصميم برج ساعة مقصوص بالليزر.', 'Lazer kesim detaylı dekoratif ahşap saat kulesi maketi.',
    'مجسم برج الساعة الخشبي بلونين متناغمين من الخشب الطبيعي، قطعة ديكور مميزة للرفوف والمكاتب.', 'Doğal ahşap tonlarında lazer kesim saat kulesi dekoratif masa objesi.',
    'مجسم برج الساعة الخشبي | باريس كوزمتيك', 'Ahşap Saat Kulesi Maketi | Paris Kozmetik',
    'مجسم برج الساعة الخشبي متوفر لدى باريس كوزمتيك.', 'Ahşap saat kulesi maketi Paris Kozmetik''te.',
    320, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/decor/10e60efe.webp', 'مجسم برج الساعة الخشبي', 'Ahşap Saat Kulesi Maketi', 0, true);
  END IF;

  -- ================= PARTY DECOR =================
  SELECT id INTO v_cat FROM public.categories WHERE slug = 'party-decor';

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'happy-birthday-gold-beige-balloon-arch-set',
    'طقم قوس بالونات عيد الميلاد باللون الذهبي والبيج (ENG-B1007)', 'Happy Birthday Altın-Bej Balon Kemer Seti (ENG-B1007)',
    'طقم متكامل من البالونات الذهبية والبيج مع حروف Happy Birthday.', 'Altın ve bej tonlarında eksiksiz Happy Birthday balon kemer seti.',
    'طقم تزيين عيد الميلاد المتكامل (ENG-B1007) بألوان الذهبي والبيج والأبيض لتنسيق خلفية احتفال أنيقة.', 'ENG-B1007 altın, bej ve beyaz tonlarında komple doğum günü balon kemer seti.',
    'طقم بالونات عيد ميلاد ذهبي وبيج | باريس كوزمتيك', 'Altın-Bej Happy Birthday Balon Seti | Paris Kozmetik',
    'طقم بالونات عيد الميلاد الذهبي والبيج من باريس كوزمتيك.', 'Altın-bej Happy Birthday balon kemer seti Paris Kozmetik''te.',
    350, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/party-decor/85a2d035.webp', 'طقم بالونات عيد الميلاد الذهبي', 'Altın-Bej Balon Kemer Seti', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'party-table-skirt-heart-decor',
    'زينة تنورة طاولة الحفلات مع قلوب لامعة – Parti Ustası', 'Parti Ustası Masa Eteği ve Kalp Süs',
    'تنورة طاولة حفلات لامعة مع زينة قلوب لتنسيق طاولات المناسبات.', 'Kutlama masaları için metalik masa eteği ve kalp süsleme.',
    'زينة تنورة طاولة الحفلات من Parti Ustası بتفاصيل لامعة لإضفاء أجواء احتفالية مرتبة.', 'Doğum günü ve özel kutlama masaları için Parti Ustası masa eteği.',
    'تنورة طاولة الحفلات | باريس كوزمتيك', 'Parti Ustası Masa Eteği | Paris Kozmetik',
    'تنورة طاولة الحفلات متوفرة لدى باريس كوزمتيك.', 'Parti Ustası masa eteği Paris Kozmetik''te.',
    160, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/party-decor/304058cb.webp', 'تنورة طاولة الحفلات', 'Parti Ustası Masa Eteği', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'lucky-gift-box-6pcs-bow-heart-balloons',
    'طقم 6 بالونات فويل فيونكة سوداء وقلوب فضية – Lan Sheng', 'Lan Sheng 6''lı Siyah Fiyonk ve Gümüş Kalp Folyo Balon Seti',
    'طقم 6 قطع بالونات فويل بتصميم فيونكة سوداء وقلوب فضية أنيقة.', 'Siyah fiyonk ve gümüş kalp figürlü 6 parça folyo balon seti.',
    'طقم بالونات فويل من 6 قطع (Lan Sheng Lucky Gift Box) بتصميم عصري يجمع بين الفيونكة السوداء والقلوب الفضية.', '6 parçadan oluşan şık siyah fiyonk ve gümüş kalp folyo balon seti.',
    'طقم بالونات فيونكة وقلوب 6 قطع | باريس كوزمتيك', '6''lı Fiyonk ve Kalp Folyo Balon | Paris Kozmetik',
    'طقم 6 بالونات فويل فيونكة وقلوب من باريس كوزمتيك.', '6''lı fiyonk ve kalp folyo balon seti Paris Kozmetik''te.',
    210, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/party-decor/3240cb81.webp', 'طقم بالونات فيونكة وقلوب', 'Fiyonk ve Kalp Folyo Balon Seti', 0, true);
  END IF;

  INSERT INTO public.products (category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr, description_ar, description_tr, seo_title_ar, seo_title_tr, seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller)
  VALUES (v_cat, 'gold-girl-foil-balloon',
    'بالون فويل ذهبي بكلمة Girl لحفلات المواليد', 'Altın "Girl" Yazılı Folyo Balon',
    'بالون فويل لامع باللون الذهبي بكلمة Girl لتزيين حفلات استقبال المولودة.', 'Baby shower ve kız bebek kutlamaları için altın rengi "Girl" folyo balon.',
    'بالون فويل ذهبي لامع بخط أنيق يحمل كلمة Girl، مثالي لحفلات البيبي شاور واستقبال المواليد.', 'Kız bebek kutlamaları ve fotoğraf çekimleri için altın rengi el yazısı "Girl" folyo balon.',
    'بالون فويل ذهبي Girl | باريس كوزمتيك', 'Altın Girl Folyo Balon | Paris Kozmetik',
    'بالون فويل ذهبي Girl لحفلات المواليد من باريس كوزمتيك.', 'Altın Girl folyo balon Paris Kozmetik''te.',
    120, false, 10, false)
  ON CONFLICT (slug) DO NOTHING RETURNING id INTO v_prod;
  IF v_prod IS NOT NULL THEN
    INSERT INTO public.product_images (product_id, url, alt_ar, alt_tr, sort_order, is_cover)
    VALUES (v_prod, '/images/products/party-decor/58e6cb48.webp', 'بالون فويل ذهبي Girl', 'Altın Girl Folyo Balon', 0, true);
  END IF;
END $$;
