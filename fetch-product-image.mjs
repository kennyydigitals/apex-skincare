import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const dataPath = path.join(projectRoot, 'src', 'data.ts');
const overridesPath = path.join(projectRoot, 'src', 'productImageOverrides.ts');
const imageDirectory = path.join(projectRoot, 'public', 'images', 'products');
const userAgent = 'ApexSkincareCatalogUpdater/1.0 (mailto:apexskincare332@gmail.com)';
const delayMs = 1200;
const license = 'CC BY-SA 3.0';
const licenseUrl = 'https://creativecommons.org/licenses/by-sa/3.0/';
const requestedProductTuple = /^  \[((?:'(?:\\.|[^'])*'|"(?:\\.|[^"])*")),\s*((?:'(?:\\.|[^'])*'|"(?:\\.|[^"])*")),\s*'([^']+)',\s*(\d+)\],?$/gm;

function decodeString(value) {
  return value.slice(1, -1).replace(/\\(['"])/g, '$1').replace(/\\\\/g, '\\');
}

function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function meaningfulTokens(value, brand) {
  const brandTokens = new Set(normalize(brand).split(/\s+/).filter(Boolean));
  const ignored = new Set(['a', 'an', 'and', 'for', 'in', 'of', 'the', 'with', 'plus', 'pack']);
  return new Set(
    normalize(value)
      .split(/\s+/)
      .filter((token) => !brandTokens.has(token) && !ignored.has(token) && !/^\d+(?:ml|g|oz|%|pcs)?$/.test(token)),
  );
}

function candidateMatches(candidate, targetName, targetBrand) {
  const brands = String(candidate.brands ?? '')
    .split(/[,;/|]/)
    .map(normalize)
    .filter(Boolean);
  if (!brands.includes(normalize(targetBrand)) || !candidate.product_name) return false;

  const targetTokens = meaningfulTokens(targetName, targetBrand);
  const candidateTokens = meaningfulTokens(candidate.product_name, targetBrand);
  if (targetTokens.size === 0 || candidateTokens.size === 0) return false;
  const overlap = [...targetTokens].filter((token) => candidateTokens.has(token)).length;
  return overlap / targetTokens.size >= 0.72;
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function findProduct(name, brand) {
  const url = new URL('https://world.openbeautyfacts.org/cgi/search.pl');
  const searchName = name
    .replace(/\b\d+(?:\.\d+)?\s*(?:ml|g|kg|oz|l|pcs)\b/gi, '')
    .replace(/\b(?:twin pack|3[- ]pack)\b/gi, '')
    .trim();
  url.searchParams.set('search_terms', searchName);
  url.searchParams.set('search_simple', '1');
  url.searchParams.set('action', 'process');
  url.searchParams.set('json', '1');
  url.searchParams.set('page_size', '20');
  url.searchParams.set('fields', 'code,product_name,brands,image_front_url,image_front_small_url');

  const response = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': userAgent },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    throw new Error(`Open Beauty Facts search failed for "${name}" with HTTP ${response.status}`);
  }

  const result = await response.json();
  return (result.products ?? []).find((candidate) =>
    candidateMatches(candidate, name, brand) &&
    (candidate.image_front_url || candidate.image_front_small_url),
  ) ?? null;
}

async function downloadImage(url, productId) {
  const imageUrl = new URL(url);
  if (
    imageUrl.protocol !== 'https:' ||
    !imageUrl.hostname.endsWith('.openbeautyfacts.org')
  ) {
    throw new Error(`Unexpected product image host for ${productId}: ${imageUrl.hostname}`);
  }

  const response = await fetch(imageUrl, {
    headers: { 'User-Agent': userAgent },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    throw new Error(`Image download failed for ${productId} with HTTP ${response.status}`);
  }

  const contentType = response.headers.get('content-type')?.split(';')[0] ?? '';
  const extensionByType = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  const extension = extensionByType[contentType];
  if (!extension) {
    throw new Error(`Unsupported image type "${contentType}" for ${productId}`);
  }

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < 2000) {
    throw new Error(`Downloaded image is unexpectedly small for ${productId}`);
  }

  const filename = `${slugify(productId)}${extension}`;
  await fs.writeFile(path.join(imageDirectory, filename), bytes);
  return `/images/products/${filename}`;
}

const source = await fs.readFile(dataPath, 'utf8');
const productDataStart = source.indexOf('const requestedProductData');
const productDataEnd = source.indexOf('const existingProductNames', productDataStart);
if (productDataStart < 0 || productDataEnd < 0) {
  throw new Error('Could not locate requested product data in src/data.ts.');
}

const requestedProductsSource = source.slice(productDataStart, productDataEnd);
const existingNamesSource = source.slice(0, productDataStart);
const existingNames = new Set(
  [...existingNamesSource.matchAll(/\bname:\s*'((?:\\.|[^'])*)'/g)]
    .map((match) => match[1].replace(/\\'/g, "'").trim().toLowerCase()),
);
const products = [];
let requestedCount = 0;
let skippedExistingCount = 0;
for (const match of requestedProductsSource.matchAll(requestedProductTuple)) {
  requestedCount += 1;
  const name = decodeString(match[1]);
  const brand = decodeString(match[2]);
  const normalizedName = name.trim().toLowerCase();
  if (existingNames.has(normalizedName)) {
    skippedExistingCount += 1;
    continue;
  }
  existingNames.add(normalizedName);
  products.push({ id: `requested-${slugify(name)}`, name, brand });
}
const existingManifest = await fs.readFile(overridesPath, 'utf8');
const manifestMatch = existingManifest.match(/export const productImageOverrides: Record<string, ProductImageOverride> = (\{[\s\S]*\});/);
if (!manifestMatch) {
  throw new Error('Could not parse src/productImageOverrides.ts.');
}
const overrides = JSON.parse(manifestMatch[1]);
const productsToLookup = products.filter((product) => !overrides[product.id]);
if (process.argv.includes('--dry-run')) {
  console.log(
    `Found ${requestedCount} requested names; ${skippedExistingCount} already exist; ` +
    `${products.length - productsToLookup.length} have images; ${productsToLookup.length} need lookup.`,
  );
  process.exit(0);
}
if (productsToLookup.length === 0) {
  console.log('All new requested products already have image matches.');
  process.exit(0);
}

await fs.mkdir(imageDirectory, { recursive: true });

let downloaded = 0;
const unmatched = [];

for (let index = 0; index < productsToLookup.length; index += 1) {
  const { id, name, brand } = productsToLookup[index];
  const candidate = await findProduct(name, brand);
  if (candidate) {
    const sourceImage = candidate.image_front_url || candidate.image_front_small_url;
    const localImage = await downloadImage(sourceImage, id);
    overrides[id] = {
      image: localImage,
      attribution: {
        source: 'Open Beauty Facts contributors',
        sourceUrl: `https://world.openbeautyfacts.org/product/${encodeURIComponent(candidate.code)}`,
        license,
        licenseUrl,
      },
    };
    downloaded += 1;
  } else {
    unmatched.push(name);
  }

  if ((index + 1) % 20 === 0 || index === productsToLookup.length - 1) {
    console.log(`Checked ${index + 1}/${productsToLookup.length} new products; downloaded ${downloaded} images.`);
  }
  if (index < productsToLookup.length - 1) await wait(delayMs);
}

const sortedOverrides = Object.fromEntries(
  Object.entries(overrides).sort(([a], [b]) => a.localeCompare(b)),
);
const generatedManifest = [
  "import type { ProductImageAttribution } from '@/types';",
  '',
  'export interface ProductImageOverride {',
  '  image: string;',
  '  attribution: ProductImageAttribution;',
  '}',
  '',
  `export const productImageOverrides: Record<string, ProductImageOverride> = ${JSON.stringify(sortedOverrides, null, 2)};`,
  '',
  'export const hasOpenBeautyFactsImages = Object.keys(productImageOverrides).length > 0;',
  '',
].join('\n');
await fs.writeFile(overridesPath, generatedManifest, 'utf8');

console.log(`Downloaded ${downloaded} product images to public/images/products.`);
console.log(`${unmatched.length} products remain on their category placeholders.`);
if (unmatched.length > 0) {
  console.log(`No sufficiently close brand-and-name match: ${unmatched.join('; ')}`);
}
