import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const catalogPath = resolve(projectRoot, 'src/data.ts');
const outputPath = resolve(projectRoot, 'src/productImageOverrides.ts');
const requestDelayMs = 1200;
const userAgent = 'ApexSkincareCatalogImageUpdater/1.0 (mailto:apexskincare332@gmail.com)';
const productStart = /^  \{\r?\n    id: 'storepro-(\d+)',/gm;
const attribution = {
  source: 'Open Beauty Facts contributors',
  license: 'CC BY-SA 3.0',
  licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
};

const catalogSource = await readFile(catalogPath, 'utf8');
const productStarts = [...catalogSource.matchAll(productStart)];
if (productStarts.length === 0) {
  throw new Error(`No imported StorePro products found in ${catalogPath}`);
}

function readField(block, field) {
  const match = block.match(new RegExp(`\\b${field}:\\s*'((?:\\\\.|[^'])*)'`));
  return match?.[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\') ?? '';
}

function isValidGtin(code) {
  if (![8, 12, 13, 14].includes(code.length)) return false;
  const digits = [...code].map(Number);
  const checkDigit = digits.pop();
  let sum = 0;
  let weight = 3;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    sum += digits[index] * weight;
    weight = weight === 3 ? 1 : 3;
  }
  return (10 - (sum % 10)) % 10 === checkDigit;
}

const catalogProducts = productStarts.map((match, index) => {
  const start = match.index;
  const end = productStarts[index + 1]?.index ?? catalogSource.indexOf('\n];', start);
  if (end < 0) {
    throw new Error(`Could not find end of product record ${match[1]}`);
  }
  const block = catalogSource.slice(start, end);
  return {
    id: `storepro-${match[1]}`,
    barcode: readField(block, 'barcode'),
    brand: readField(block, 'brand'),
  };
}).filter((product) => isValidGtin(product.barcode));

const brandsByBarcode = new Map();
for (const product of catalogProducts) {
  const products = brandsByBarcode.get(product.barcode) ?? [];
  products.push(product);
  brandsByBarcode.set(product.barcode, products);
}

if (brandsByBarcode.size === 0) {
  throw new Error('No valid product GTINs found in the imported catalog.');
}

if (process.argv.includes('--dry-run')) {
  console.log(`Found ${catalogProducts.length} catalog records with ${brandsByBarcode.size} unique GTINs.`);
  process.exit(0);
}

function normalizedBrand(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function brandsMatch(localBrand, sourceBrands) {
  const local = normalizedBrand(localBrand);
  if (!local || local === 'apexskincare') return false;
  return String(sourceBrands ?? '')
    .split(/[,;/|]/)
    .map(normalizedBrand)
    .some((sourceBrand) => sourceBrand === local);
}

function sleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

async function fetchProduct(barcode) {
  const url = `https://world.openbeautyfacts.org/api/v2/product/${barcode}.json?fields=code,brands,image_front_url,image_front_small_url`;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    let response;
    try {
      response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'User-Agent': userAgent,
        },
      });
    } catch (error) {
      if (attempt === 3) {
        throw new Error(`Open Beauty Facts request failed for GTIN ${barcode}: ${error.message}`);
      }
      await sleep(1000 * (attempt + 1));
      continue;
    }

    if (response.status === 404) return null;
    if (response.status === 429 || response.status >= 500) {
      if (attempt === 3) {
        throw new Error(`Open Beauty Facts returned HTTP ${response.status} for GTIN ${barcode}`);
      }
      const retryAfter = Number(response.headers.get('retry-after'));
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 2000 * (attempt + 1));
      continue;
    }
    if (!response.ok) {
      throw new Error(`Open Beauty Facts returned HTTP ${response.status} for GTIN ${barcode}`);
    }
    return response.json();
  }
  throw new Error(`Open Beauty Facts retries exhausted for GTIN ${barcode}`);
}

const overrides = {};
const barcodes = [...brandsByBarcode.keys()];
let matched = 0;
let brandMismatches = 0;

for (let index = 0; index < barcodes.length; index += 1) {
  const barcode = barcodes[index];
  if (index > 0) await sleep(requestDelayMs);

  const result = await fetchProduct(barcode);
  const product = result?.status === 1 ? result.product : undefined;
  const image = product?.image_front_url || product?.image_front_small_url;
  if (!product || String(product.code ?? result.code) !== barcode || !image) continue;

  const imageUrl = new URL(image);
  if (imageUrl.protocol !== 'https:' || !imageUrl.hostname.endsWith('.openbeautyfacts.org')) continue;

  const matchingProducts = brandsByBarcode.get(barcode).filter((entry) => brandsMatch(entry.brand, product.brands));
  if (matchingProducts.length === 0) {
    brandMismatches += 1;
    continue;
  }

  const entry = {
    image: imageUrl.toString(),
    attribution: {
      ...attribution,
      sourceUrl: `https://world.openbeautyfacts.org/product/${barcode}`,
    },
  };
  for (const matchingProduct of matchingProducts) {
    overrides[matchingProduct.id] = entry;
    matched += 1;
  }

  if ((index + 1) % 25 === 0 || index === barcodes.length - 1) {
    console.log(`Checked ${index + 1}/${barcodes.length} GTINs; matched ${matched} product images.`);
  }
}

const sortedOverrides = Object.fromEntries(
  Object.entries(overrides).sort(([a], [b]) => a.localeCompare(b)),
);
const generatedModule = [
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

await writeFile(outputPath, generatedModule, 'utf8');
console.log(`Saved ${matched} exact-GTIN, brand-verified image matches to ${outputPath}.`);
console.log(`Skipped ${brandMismatches} records because the Open Beauty Facts brand did not match.`);
