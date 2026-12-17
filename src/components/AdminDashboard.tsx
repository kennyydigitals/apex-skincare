import { useEffect, useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  Activity,
  ArrowUpRight,
  DollarSign,
  LogOut,
  MessageSquareText,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Users,
  Plus,
  Pencil,
  Save,
  Upload,
  Download,
  X,
} from 'lucide-react';
import { useStore } from '@/store';
import { supabase } from '@/lib/supabase';
import { getProductPlaceholderImage } from '@/lib/productImages';
import type { Product } from '@/types';
import {
  products as catalogProducts,
  addProduct,
  removeProduct,
  hydrateProductsFromSupabase,
  saveProductToSupabase,
  deleteProductFromSupabase,
  updateProductInSupabase,
  syncMissingProductsToSupabase,
  uploadProductImage,
  setProducts as setCatalogProducts,
} from '@/data';

const ADMIN_EMAIL = (import.meta.env.VITE_ADMIN_EMAIL ?? 'apexskincare332@gmail.com').toLowerCase();

type OrderRow = {
  id: string;
  order_number: string;
  customer_name: string;
  email: string | null;
  total: number;
  status: string;
  created_at: string;
  payment_method: string | null;
};

type FeedbackRow = {
  id: string;
  customer_name: string | null;
  service_rating: number;
  app_rating: number;
  created_at: string;
};

type ProfileRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string;
};

type ProductEditForm = {
  name: string;
  brand: string;
  type: Product['type'];
  price: string;
  stock: string;
  image: string;
  description: string;
};

const PRODUCT_TYPES: Product['type'][] = [
  'Cleansers',
  'Cleansing Oils',
  'Exfoliants',
  'Toners',
  'Toner Pads',
  'Serums',
  'Treatment Products',
  'Moisturizers',
  'Eye Cream',
  'Sunscreen',
  'Sheet Masks',
  'Body Care',
  'Lip Care',
  'Perfumes',
  'Other',
];

function formatNaira(value: number) {
  return '₦' + (value / 100).toLocaleString('en-NG');
}

function formatDate(value: string | null | undefined) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function normalizeKey(key: string) {
  return key.trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function findField(row: Record<string, unknown>, aliases: string[]) {
  const compactRow = Object.fromEntries(
    Object.entries(row).map(([key, value]) => [normalizeKey(key), value])
  );

  for (const alias of aliases) {
    const match = compactRow[normalizeKey(alias)];
    if (match !== undefined && match !== null && String(match).trim() !== '') {
      return match;
    }
  }

  return undefined;
}

function parseList(value: unknown): string[] {
  if (value === undefined || value === null || value === '') return [];

  if (Array.isArray(value)) {
    return value
      .flatMap((entry) => parseList(entry))
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(/[|,;\n]/)
      .map((entry) => entry.trim())
      .filter(Boolean);
  }

  return [String(value).trim()].filter(Boolean);
}

function normalizeProductType(value: unknown): Product['type'] {
  const normalized = String(value ?? 'Serums').trim();
  const map: Record<string, Product['type']> = {
    serums: 'Serums',
    cleanser: 'Cleansers',
    cleansers: 'Cleansers',
    moisturizer: 'Moisturizers',
    moisturizers: 'Moisturizers',
    sunscreen: 'Sunscreen',
    toner: 'Toners',
    toners: 'Toners',
    exfoliant: 'Exfoliants',
    exfoliants: 'Exfoliants',
    treatment: 'Treatment Products',
    'treatmentproducts': 'Treatment Products',
    eyecream: 'Eye Cream',
    'eyecreams': 'Eye Cream',
  };

  return map[normalized.toLowerCase()] ?? 'Serums';
}

function parsePrice(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, Math.round(value));
  if (typeof value === 'string') {
    const cleaned = value.replace(/[₦,\s]/g, '').replace(/[^0-9.\-]/g, '');
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
  }
  return 0;
}

function productIdentity(brand: string, name: string) {
  const normalize = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
  return `${normalize(brand)}:${normalize(name)}`;
}

function parseSpreadsheetProduct(row: Record<string, unknown>): Product | null {
  const name = String(findField(row, ['name', 'productname', 'product_name', 'title']) ?? '').trim();
  if (!name) return null;

  const brand = String(findField(row, ['brand', 'brandname']) ?? 'Apex Care').trim() || 'Apex Care';
  const price = parsePrice(findField(row, ['price', 'priceinngn', 'pricengn', 'amount', 'sellingprice', 'unitprice']));
  const stock = Number(findField(row, ['stock', 'inventory', 'quantity', 'availablestock']) ?? 0) || 0;
  const type = normalizeProductType(findField(row, ['type', 'category', 'producttype']));
  const barcode = String(findField(row, ['barcode', 'ean', 'upc', 'gtin']) ?? '').trim();
  const suppliedId = String(findField(row, ['id', 'productid', 'product_id', 'sku']) ?? '').trim();
  const stableId = barcode
    ? `barcode-${barcode.replace(/[^a-zA-Z0-9_-]/g, '-')}`
    : `spreadsheet-${`${brand}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  return {
    id: suppliedId || stableId,
    name,
    barcode: barcode || undefined,
    brand,
    type,
    price: price * 100,
    image: String(findField(row, ['image', 'imageurl', 'image_url', 'photo']) ?? getProductPlaceholderImage(type)).trim() || getProductPlaceholderImage(type),
    description: String(findField(row, ['description', 'details', 'summary']) ?? `${brand} ${name}`).trim() || `${brand} ${name}`,
    keyIngredients: parseList(findField(row, ['keyingredients', 'key_ingredients', 'ingredients', 'ingredientlist'])),
    skinTypes: parseList(findField(row, ['skintypes', 'skin_types', 'skintype'])).map((entry) => entry as Product['skinTypes'][number]),
    skinConcerns: parseList(findField(row, ['skinconcerns', 'skin_concerns', 'concerns'])).map((entry) => entry as Product['skinConcerns'][number]),
    ingredients: parseList(findField(row, ['ingredients', 'ingredientlist', 'ingrediants'])).map((entry) => entry as Product['ingredients'][number]),
    collections: parseList(findField(row, ['collections', 'collection', 'categorygroup'])).length > 0 ? parseList(findField(row, ['collections', 'collection', 'categorygroup'])) as Product['collections'] : ['Face'],
    rating: Number(findField(row, ['rating', 'averagerating']) ?? 5) || 5,
    reviewCount: Number(findField(row, ['reviewcount', 'reviewscount']) ?? 0) || 0,
    reviews: [],
    isNew: true,
    stock,
  };
}

export default function AdminDashboard() {
  const { user, signOut } = useStore();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [profiles, setProfiles] = useState<ProfileRow[]>([]);
  const [products, setProducts] = useState<Product[]>(catalogProducts);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [productEditForm, setProductEditForm] = useState<ProductEditForm | null>(null);
  const [newProductImageFile, setNewProductImageFile] = useState<File | null>(null);
  const [productEditImageFile, setProductEditImageFile] = useState<File | null>(null);
  const [savingNewProduct, setSavingNewProduct] = useState(false);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);
  const [productError, setProductError] = useState('');
  const [productSyncMessage, setProductSyncMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [importingSpreadsheet, setImportingSpreadsheet] = useState(false);
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState('');
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    type: 'Serums' as Product['type'],
    price: '0',
    stock: '0',
    image: getProductPlaceholderImage('Serums'),
    description: '',
  });

  const handleAddProduct = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!newProduct.name.trim() || !newProduct.brand.trim()) return;

    setProductError('');
    setSavingNewProduct(true);
    const product: Product = {
      id: `admin-${Date.now()}`,
      name: newProduct.name.trim(),
      brand: newProduct.brand.trim(),
      type: newProduct.type,
      price: Number(newProduct.price) * 100,
      image: newProduct.image || getProductPlaceholderImage(newProduct.type),
      description: newProduct.description || 'Freshly added by the admin team.',
      keyIngredients: ['Niacinamide'],
      skinTypes: ['Normal Skin'],
      skinConcerns: ['Brightening'],
      ingredients: ['Niacinamide'],
      collections: ['Face'],
      rating: 5,
      reviewCount: 0,
      reviews: [],
      stock: Number(newProduct.stock) || 0,
      isNew: true,
    };

    try {
      const image = newProductImageFile
        ? await uploadProductImage(newProductImageFile, product.id)
        : product.image;
      const saved = await saveProductToSupabase({ ...product, image });
      addProduct(saved);
      setProducts((current) => [saved, ...current]);
      setNewProductImageFile(null);
      setNewProduct({
        name: '',
        brand: '',
        type: 'Serums',
        price: '0',
        stock: '0',
        image: getProductPlaceholderImage('Serums'),
        description: '',
      });
    } catch (error) {
      console.error('Failed to save product:', error);
      setProductError(error instanceof Error ? error.message : 'Could not save product.');
    } finally {
      setSavingNewProduct(false);
    }
  };

  const handleRemoveProduct = async (productId: string) => {
    try {
      await deleteProductFromSupabase(productId);
      removeProduct(productId);
      setProducts((current) => current.filter((product) => product.id !== productId));
    } catch (error) {
      console.error('Failed to delete product:', error);
    }
  };

  const handleEditProduct = (product: Product) => {
    setProductError('');
    setProductEditImageFile(null);
    setEditingProductId(product.id);
    setProductEditForm({
      name: product.name,
      brand: product.brand,
      type: product.type,
      price: String(product.price / 100),
      stock: String(product.stock),
      image: product.image,
      description: product.description,
    });
  };

  const handleUpdateProduct = async (event: React.FormEvent, product: Product) => {
    event.preventDefault();
    if (!productEditForm) return;

    const price = Number(productEditForm.price);
    const stock = Number(productEditForm.stock);
    if (
      !productEditForm.name.trim() ||
      !productEditForm.brand.trim() ||
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setProductError('Enter a product name, brand, valid price, and whole-number stock quantity.');
      return;
    }

    setProductError('');
    setSavingProductId(product.id);
    try {
      const image = productEditImageFile
        ? await uploadProductImage(productEditImageFile, product.id)
        : productEditForm.image.trim();
      const updatedProduct = await updateProductInSupabase({
        ...product,
        name: productEditForm.name.trim(),
        brand: productEditForm.brand.trim(),
        type: productEditForm.type,
        price: Math.round(price * 100),
        stock,
        image,
        description: productEditForm.description.trim(),
      });
      setProducts((current) =>
        current.map((item) => item.id === updatedProduct.id ? updatedProduct : item)
      );
      setEditingProductId(null);
      setProductEditForm(null);
      setProductEditImageFile(null);
    } catch (error) {
      console.error('Failed to update product:', error);
      setProductError(error instanceof Error ? error.message : 'Could not update product.');
    } finally {
      setSavingProductId(null);
    }
  };

  const handleExportProducts = () => {
    const rows = products.map((product) => ({
      id: product.id,
      name: product.name,
      barcode: product.barcode ?? '',
      brand: product.brand,
      type: product.type,
      price_ngn: product.price / 100,
      original_price_ngn: product.originalPrice ? product.originalPrice / 100 : '',
      stock: product.stock,
      image_url: product.image,
      image_credit: product.imageAttribution?.source ?? '',
      image_source_url: product.imageAttribution?.sourceUrl ?? '',
      image_license: product.imageAttribution?.license ?? '',
      image_license_url: product.imageAttribution?.licenseUrl ?? '',
      description: product.description,
      size: product.size ?? '',
      key_ingredients: product.keyIngredients.join(', '),
      skin_types: product.skinTypes.join(', '),
      skin_concerns: product.skinConcerns.join(', '),
      ingredients: product.ingredients.join(', '),
      collections: product.collections.join(', '),
      rating: product.rating,
      review_count: product.reviewCount,
      is_new: product.isNew ?? false,
      is_bestseller: product.isBestseller ?? false,
    }));
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');
    XLSX.writeFile(workbook, `apex-products-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const handleSpreadsheetImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportError('');
    setImportSuccess('');
    setImportingSpreadsheet(true);

    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) throw new Error('The spreadsheet is empty.');

      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(workbook.Sheets[firstSheetName], { defval: '' });
      if (!rows.length) throw new Error('No rows were found in the uploaded spreadsheet.');

      const parsedItems = rows
        .map((row) => parseSpreadsheetProduct(row))
        .filter((entry): entry is Product => Boolean(entry));

      const existingByIdentity = new Map(
        products.map((product) => [productIdentity(product.brand, product.name), product])
      );
      const importedById = new Map<string, Product>();
      for (const product of parsedItems) {
        const existing = existingByIdentity.get(productIdentity(product.brand, product.name));
        const productToSave = existing ? { ...product, id: existing.id } : product;
        importedById.set(productToSave.id, productToSave);
      }
      const importedItems = [...importedById.values()];

      if (!importedItems.length) {
        throw new Error('No valid products were found. Use columns like name, brand, price, stock, and type.');
      }

      const savedProducts: Product[] = [];
      for (const product of importedItems) {
        const savedProduct = await saveProductToSupabase(product);
        savedProducts.push(savedProduct);
      }

      const importedIds = new Set(savedProducts.map((product) => product.id));
      const catalog = [...savedProducts, ...catalogProducts.filter((product) => !importedIds.has(product.id))];
      setCatalogProducts(catalog);
      setProducts(catalog);
      setImportSuccess(`${savedProducts.length} product${savedProducts.length > 1 ? 's were' : ' was'} imported successfully.`);
    } catch (error) {
      console.error('Spreadsheet import failed:', error);
      setImportError(error instanceof Error ? error.message : 'Could not import spreadsheet products.');
    } finally {
      setImportingSpreadsheet(false);
      event.target.value = '';
    }
  };

  useEffect(() => {
    if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
      return;
    }

    const fetchEverything = async () => {
      setLoading(true);

      const [ordersRes, feedbackRes, profilesRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(8),
        supabase.from('customer_feedback').select('*').order('created_at', { ascending: false }).limit(8),
        supabase.from('customer_profiles').select('*').order('created_at', { ascending: false }).limit(8),
      ]);

      if (!ordersRes.error) setOrders((ordersRes.data ?? []) as OrderRow[]);
      if (!feedbackRes.error) setFeedback((feedbackRes.data ?? []) as FeedbackRow[]);
      if (!profilesRes.error) setProfiles((profilesRes.data ?? []) as ProfileRow[]);

      const catalog = await hydrateProductsFromSupabase();
      setProducts(catalog);
      try {
        const syncedCount = await syncMissingProductsToSupabase(catalog);
        setProductSyncMessage(
          syncedCount > 0
            ? `Added ${syncedCount} products from the store catalog to the admin database.`
            : 'Store catalog is fully synced.'
        );
      } catch (error) {
        console.error('Product catalog sync failed:', error);
        setProductError(error instanceof Error ? error.message : 'Could not sync the store catalog.');
      }
      setLoading(false);
    };

    fetchEverything();
  }, [user]);

  const stats = useMemo(() => {
    const orderRevenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    const deliveredOrders = orders.filter((order) => order.status === 'delivered').length;
    const pendingOrders = orders.filter((order) => order.status !== 'delivered').length;
    const avgRating =
      feedback.length > 0
        ? feedback.reduce((sum, item) => sum + ((item.service_rating + item.app_rating) / 2), 0) / feedback.length
        : 0;

    return {
      totalRevenue: orderRevenue,
      deliveredOrders,
      pendingOrders,
      totalCustomers: profiles.length,
      avgRating,
    };
  }, [orders, feedback, profiles]);

  if (!user || user.email?.toLowerCase() !== ADMIN_EMAIL) {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-500">Admin</p>
            <h1 className="text-2xl font-bold text-stone-900">Control panel</h1>
          </div>

          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-red-200 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {loading ? (
          <div className="flex min-h-[40vh] items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-green-600 border-t-transparent" />
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between gap-4 rounded-2xl border border-green-200 bg-green-50 px-5 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-700">Live overview</p>
                <h2 className="mt-1 text-xl font-bold text-stone-900">Store performance snapshot</h2>
              </div>
              <div className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-sm font-medium text-green-700 shadow-sm">
                <ShieldCheck className="h-4 w-4" />
                Admin access active
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              <StatCard label="Revenue" value={formatNaira(stats.totalRevenue)} icon={<DollarSign className="h-5 w-5" />} />
              <StatCard label="Orders" value={String(orders.length)} icon={<ShoppingCart className="h-5 w-5" />} />
              <StatCard label="Delivered" value={String(stats.deliveredOrders)} icon={<Activity className="h-5 w-5" />} />
              <StatCard label="Customers" value={String(stats.totalCustomers)} icon={<Users className="h-5 w-5" />} />
              <StatCard label="Avg rating" value={`${stats.avgRating > 0 ? stats.avgRating.toFixed(1) : '0.0'}/5`} icon={<MessageSquareText className="h-5 w-5" />} />
            </div>

            <div className="mt-8 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
              <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-stone-900">Add product</h3>
                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-green-700">
                    Catalog admin
                  </span>
                </div>

                <div className="mb-5 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-stone-900">Bulk import from spreadsheet</p>
                      <p className="text-xs text-stone-500">Upload CSV, XLS, or XLSX files with product columns.</p>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-800">
                      <Upload className="h-3.5 w-3.5" />
                      {importingSpreadsheet ? 'Importing...' : 'Upload spreadsheet'}
                      <input type="file" accept=".csv,.xls,.xlsx,.xlsm" className="hidden" onChange={handleSpreadsheetImport} />
                    </label>
                  </div>

                  {importError && (
                    <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{importError}</p>
                  )}

                  {importSuccess && (
                    <p className="mt-3 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{importSuccess}</p>
                  )}
                </div>

                {productError && (
                  <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{productError}</p>
                )}

                <form onSubmit={handleAddProduct} className="grid gap-4 md:grid-cols-2">
                  <label className="md:col-span-1">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Product name</span>
                    <input
                      value={newProduct.name}
                      onChange={(event) => setNewProduct((current) => ({ ...current, name: event.target.value }))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none ring-0 transition focus:border-green-500"
                      placeholder="Hydrating Serum"
                    />
                  </label>

                  <label className="md:col-span-1">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Brand</span>
                    <input
                      value={newProduct.brand}
                      onChange={(event) => setNewProduct((current) => ({ ...current, brand: event.target.value }))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-green-500"
                      placeholder="Apex Care"
                    />
                  </label>

                  <label className="md:col-span-1">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Type</span>
                    <select
                      value={newProduct.type}
                      onChange={(event) => setNewProduct((current) => ({ ...current, type: event.target.value as Product['type'] }))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-green-500"
                    >
                      <option value="Serums">Serums</option>
                      <option value="Cleansers">Cleansers</option>
                      <option value="Moisturizers">Moisturizers</option>
                      <option value="Sunscreen">Sunscreen</option>
                      <option value="Toners">Toners</option>
                      <option value="Exfoliants">Exfoliants</option>
                      <option value="Treatment Products">Treatment Products</option>
                    </select>
                  </label>

                  <label className="md:col-span-1">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Price (₦)</span>
                    <input
                      value={newProduct.price}
                      onChange={(event) => setNewProduct((current) => ({ ...current, price: event.target.value }))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-green-500"
                      type="number"
                      min="0"
                    />
                  </label>

                  <label className="md:col-span-1">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Stock</span>
                    <input
                      value={newProduct.stock}
                      onChange={(event) => setNewProduct((current) => ({ ...current, stock: event.target.value }))}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-green-500"
                      type="number"
                      min="0"
                    />
                  </label>

                  <div className="md:col-span-1">
                    <ProductImageField
                      value={newProduct.image}
                      file={newProductImageFile}
                      onValueChange={(image) => setNewProduct((current) => ({ ...current, image }))}
                      onFileChange={setNewProductImageFile}
                    />
                  </div>

                  <label className="md:col-span-2">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500">Description</span>
                    <textarea
                      value={newProduct.description}
                      onChange={(event) => setNewProduct((current) => ({ ...current, description: event.target.value }))}
                      className="min-h-[92px] w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-green-500"
                      placeholder="Short product summary"
                    />
                  </label>

                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingNewProduct}
                      className="inline-flex items-center gap-2 rounded-full bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
                    >
                      {savingNewProduct ? <Upload className="h-4 w-4 animate-pulse" /> : <Plus className="h-4 w-4" />}
                      {savingNewProduct ? 'Saving product...' : 'Add product'}
                    </button>
                  </div>
                </form>
              </section>

              <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-stone-900">Recent orders</h3>
                  <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-600">
                    {orders.length} shown
                  </span>
                </div>

                <div className="space-y-3">
                  {orders.length === 0 ? (
                    <p className="text-sm text-stone-500">No orders have been placed yet.</p>
                  ) : (
                    orders.map((order) => (
                      <div key={order.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold text-stone-900">{order.order_number}</p>
                            <p className="text-xs text-stone-500">{order.customer_name || order.email || 'Customer'} · {formatDate(order.created_at)}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-stone-900">{formatNaira(order.total)}</p>
                            <span className="inline-flex rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-700">
                              {order.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            </div>

            <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-stone-900">Products in catalog</h3>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportProducts}
                    disabled={products.length === 0}
                    className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 transition hover:border-green-300 hover:text-green-700 disabled:opacity-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download XLSX
                  </button>
                  <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-green-700">
                    <ArrowUpRight className="h-3 w-3" />
                    {products.length} items
                  </span>
                </div>
              </div>

              {productError && (
                <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{productError}</p>
              )}

              {productSyncMessage && (
                <p className="mb-4 rounded-xl border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700">{productSyncMessage}</p>
              )}
              {productError && (
                <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{productError}</p>
              )}

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {products.length === 0 ? (
                  <p className="text-sm text-stone-500">No products in the catalog yet.</p>
                ) : (
                  products.map((product) => (
                    <div key={product.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
                      {editingProductId === product.id && productEditForm ? (
                        <form onSubmit={(event) => handleUpdateProduct(event, product)} className="space-y-3">
                          <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-stone-500">Product name</span>
                            <input
                              required
                              value={productEditForm.name}
                              onChange={(event) => setProductEditForm((current) => current && ({ ...current, name: event.target.value }))}
                              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-green-500"
                            />
                          </label>
                          <div className="grid grid-cols-2 gap-3">
                            <label>
                              <span className="mb-1 block text-xs font-semibold text-stone-500">Brand</span>
                              <input
                                required
                                value={productEditForm.brand}
                                onChange={(event) => setProductEditForm((current) => current && ({ ...current, brand: event.target.value }))}
                                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-green-500"
                              />
                            </label>
                            <label>
                              <span className="mb-1 block text-xs font-semibold text-stone-500">Type</span>
                              <select
                                value={productEditForm.type}
                                onChange={(event) => setProductEditForm((current) => current && ({ ...current, type: event.target.value as Product['type'] }))}
                                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-green-500"
                              >
                                {PRODUCT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
                              </select>
                            </label>
                            <label>
                              <span className="mb-1 block text-xs font-semibold text-stone-500">Price (₦)</span>
                              <input
                                required
                                type="number"
                                min="0"
                                step="0.01"
                                value={productEditForm.price}
                                onChange={(event) => setProductEditForm((current) => current && ({ ...current, price: event.target.value }))}
                                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-green-500"
                              />
                            </label>
                            <label>
                              <span className="mb-1 block text-xs font-semibold text-stone-500">Stock</span>
                              <input
                                required
                                type="number"
                                min="0"
                                step="1"
                                value={productEditForm.stock}
                                onChange={(event) => setProductEditForm((current) => current && ({ ...current, stock: event.target.value }))}
                                className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-green-500"
                              />
                            </label>
                          </div>
                          <ProductImageField
                            value={productEditForm.image}
                            file={productEditImageFile}
                            onValueChange={(image) => setProductEditForm((current) => current && ({ ...current, image }))}
                            onFileChange={setProductEditImageFile}
                          />
                          <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-stone-500">Description</span>
                            <textarea
                              value={productEditForm.description}
                              onChange={(event) => setProductEditForm((current) => current && ({ ...current, description: event.target.value }))}
                              className="min-h-[72px] w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-green-500"
                            />
                          </label>
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProductId(null);
                                setProductEditForm(null);
                                setProductEditImageFile(null);
                                setProductError('');
                              }}
                              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100"
                            >
                              <X className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={savingProductId === product.id}
                              className="inline-flex items-center gap-1 rounded-full bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-60"
                            >
                              <Save className="h-3.5 w-3.5" />
                              {savingProductId === product.id ? 'Saving...' : 'Save'}
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1">
                              <p className="font-semibold text-stone-900">{product.name}</p>
                              <p className="mt-1 text-xs text-stone-500">{product.brand} · {product.type}</p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditProduct(product)}
                                className="rounded-full border border-stone-200 bg-white p-2 text-stone-500 transition hover:border-green-200 hover:text-green-700"
                                aria-label={`Edit ${product.name}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveProduct(product.id)}
                                className="rounded-full border border-stone-200 bg-white p-2 text-stone-500 transition hover:border-red-200 hover:text-red-600"
                                aria-label={`Remove ${product.name}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between text-xs text-stone-500">
                            <span>{formatNaira(product.price)}</span>
                            <span>{product.stock} in stock</span>
                          </div>
                        </>
                      )}
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="mt-8 rounded-3xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-stone-900">Customer accounts</h3>
                <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-green-700">
                  <ArrowUpRight className="h-3 w-3" />
                  {profiles.length} profiles
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                {profiles.length === 0 ? (
                  <p className="text-sm text-stone-500">No customer profiles yet.</p>
                ) : (
                  profiles.map((profile) => (
                    <div key={profile.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-3">
                      <p className="font-semibold text-stone-900">{profile.full_name || 'Unnamed customer'}</p>
                      <p className="mt-1 text-xs text-stone-500">{profile.email || 'No email'}</p>
                      <p className="mt-2 text-[11px] text-stone-400">Joined {formatDate(profile.created_at)}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-stone-500">{label}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-green-600">{icon}</div>
      </div>
      <p className="mt-4 text-2xl font-bold text-stone-900">{value}</p>
    </div>
  );
}

function ProductImageField({
  value,
  file,
  onValueChange,
  onFileChange,
}: {
  value: string;
  file: File | null;
  onValueChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState(value);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(value);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file, value]);

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold uppercase tracking-wide text-stone-500">Product image</span>
      <div className="flex items-center gap-3">
        <img
          src={previewUrl}
          alt="Product image preview"
          className="h-16 w-16 rounded-lg border border-stone-200 bg-white object-cover"
        />
        <div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:border-green-300 hover:text-green-700">
            <Upload className="h-3.5 w-3.5" />
            {file ? 'Choose another image' : 'Choose image'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => onFileChange(event.target.files?.[0] ?? null)}
            />
          </label>
          <p className="mt-1 text-[11px] text-stone-500">JPG, PNG, or WEBP · max 5 MB</p>
        </div>
      </div>
      <input
        value={value}
        onChange={(event) => {
          onValueChange(event.target.value);
          if (file) onFileChange(null);
        }}
        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2.5 text-sm text-stone-900 outline-none transition focus:border-green-500"
        placeholder="Or paste an image URL"
        aria-label="Product image URL"
      />
    </div>
  );
}
