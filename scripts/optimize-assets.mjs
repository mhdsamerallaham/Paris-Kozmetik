import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SOURCE_ROOT = "C:\\Users\\ASUS\\Downloads\\paris sitesi";
const DEST_ROOT = path.resolve(process.cwd(), "public", "images");

const BRAND_SRC = path.join(SOURCE_ROOT, "markaya ayıt logo & bannel fotoları");
const CAT_SRC = path.join(SOURCE_ROOT, "katagöreler");

fs.mkdirSync(path.join(DEST_ROOT, "brand"), { recursive: true });
fs.mkdirSync(path.join(DEST_ROOT, "products"), { recursive: true });

// 1. Optimize Logo (trim white whitespace, convert near-white to transparent for clean placement on cream bg)
async function processLogo() {
  const logoPath = path.join(BRAND_SRC, "logo.jpg");
  const { data, info } = await sharp(logoPath)
    .trim({ threshold: 18 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixels = Buffer.from(data);
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];
    if (r > 242 && g > 242 && b > 242) {
      pixels[i + 3] = 0;
    }
  }

  await sharp(pixels, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .resize({ width: 640, withoutEnlargement: true })
    .webp({ quality: 92, alphaQuality: 100 })
    .toFile(path.join(DEST_ROOT, "brand", "logo.webp"));

  console.log("✓ Logo optimized (transparent WebP)");
}

// 2. Optimize Hero & Editorial Banners
async function processBanners() {
  const files = fs.readdirSync(BRAND_SRC);
  const hero3 = files.find((f) => f.includes("75a01f7d"));
  const hero2 = files.find((f) => f.includes("2fed87a0"));
  const hero1 = files.find((f) => f.includes("c17ee4b6"));

  if (hero3) {
    await sharp(path.join(BRAND_SRC, hero3))
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path.join(DEST_ROOT, "brand", "hero-boutique.webp"));
    // Clean bottom/right crop without embedded logo/text for bilingual hero
    const meta = await sharp(path.join(BRAND_SRC, hero3)).metadata();
    if (meta.width && meta.height) {
      await sharp(path.join(BRAND_SRC, hero3))
        .extract({
          left: Math.round(meta.width * 0.22),
          top: Math.round(meta.height * 0.24),
          width: Math.round(meta.width * 0.78),
          height: Math.round(meta.height * 0.76),
        })
        .resize({ width: 1200, withoutEnlargement: true })
        .webp({ quality: 88 })
        .toFile(path.join(DEST_ROOT, "brand", "hero-scene-clean.webp"));
    }
  }
  if (hero2) {
    await sharp(path.join(BRAND_SRC, hero2))
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path.join(DEST_ROOT, "brand", "banner-wide.webp"));
  }
  if (hero1) {
    await sharp(path.join(BRAND_SRC, hero1))
      .resize({ width: 1400, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(path.join(DEST_ROOT, "brand", "banner-luxury.webp"));
  }
  console.log("✓ Banners optimized");
}

// 3. Optimize all 48 product images by folder -> clean slug filename
const FOLDER_MAP = {
  bakhur: "bakhur",
  "elketronik eşya": "electronics",
  hediyelik: "gifts",
  kozmatik: "cosmetics",
  "küför malzemesi eğitim": "salon-training",
  "küför malzemesi profosyönel": "salon-pro",
  lensler: "lenses",
  misk: "musk",
  parfömler: "perfumes",
  saat: "watches",
  samadiyat: "decor",
  "saç renklendirici": "hair-color",
  "skin care": "skincare",
  "sus eşyaları": "party-decor",
  "çiçek buketleri": "bouquets",
};

async function processProducts() {
  let count = 0;
  for (const [srcFolder, slugFolder] of Object.entries(FOLDER_MAP)) {
    const fullSrcDir = path.join(CAT_SRC, srcFolder);
    if (!fs.existsSync(fullSrcDir)) continue;
    const outDir = path.join(DEST_ROOT, "products", slugFolder);
    fs.mkdirSync(outDir, { recursive: true });

    const files = fs
      .readdirSync(fullSrcDir)
      .filter((f) => /\.(jpe?g|png|webp)$/i.test(f));

    for (const file of files) {
      const hashMatch = file.match(/([a-f0-9]{8})\.[^.]+$/i);
      const id = hashMatch ? hashMatch[1].toLowerCase() : path.parse(file).name;
      const outPath = path.join(outDir, `${id}.webp`);
      await sharp(path.join(fullSrcDir, file))
        .resize({ width: 900, height: 900, fit: "cover" })
        .webp({ quality: 84 })
        .toFile(outPath);
      count++;
    }
  }
  console.log(`✓ Optimized ${count} product images to WebP`);
}

await processLogo();
await processBanners();
await processProducts();
