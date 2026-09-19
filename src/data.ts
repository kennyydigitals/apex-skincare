import { supabase } from '@/lib/supabase';
import type { Product, Brand } from '@/types';

export const brands: Brand[] = [
  { name: 'Acwell', country: 'South Korea', image: 'https://images.pexels.com/photos/6621339/pexels-photo-6621339.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Anua', country: 'South Korea', image: 'https://images.pexels.com/photos/3762451/pexels-photo-3762451.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Beauty of Joseon', country: 'South Korea', image: 'https://images.pexels.com/photos/3737536/pexels-photo-3737536.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'COSRX', country: 'South Korea', image: 'https://images.pexels.com/photos/3993449/pexels-photo-3993449.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'CeraVe', country: 'USA', image: 'https://images.pexels.com/photos/4465831/pexels-photo-4465831.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Eucerin', country: 'Germany', image: 'https://images.pexels.com/photos/4465121/pexels-photo-4465121.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Facefacts', country: 'USA', image: 'https://images.pexels.com/photos/3685530/pexels-photo-3685530.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Isntree', country: 'South Korea', image: 'https://images.pexels.com/photos/3373736/pexels-photo-3373736.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Skin Aqua', country: 'Japan', image: 'https://images.pexels.com/photos/3779602/pexels-photo-3779602.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Klairs', country: 'South Korea', image: 'https://images.pexels.com/photos/4465124/pexels-photo-4465124.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Kojie San', country: 'Philippines', image: 'https://images.pexels.com/photos/4091159/pexels-photo-4091159.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'La Roche Posay', country: 'France', image: 'https://images.pexels.com/photos/2584269/pexels-photo-2584269.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Laneige', country: 'South Korea', image: 'https://images.pexels.com/photos/4464815/pexels-photo-4464815.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Medicube', country: 'South Korea', image: 'https://images.pexels.com/photos/2533266/pexels-photo-2533266.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Medix', country: 'USA', image: 'https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Missha', country: 'South Korea', image: 'https://images.pexels.com/photos/3991616/pexels-photo-3991616.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Naturium', country: 'USA', image: 'https://images.pexels.com/photos/4006959/pexels-photo-4006959.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Neutrogena', country: 'USA', image: 'https://images.pexels.com/photos/4000560/pexels-photo-4000560.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'NINELESS', country: 'South Korea', image: 'https://images.pexels.com/photos/4107825/pexels-photo-4107825.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Nivea', country: 'Germany', image: 'https://images.pexels.com/photos/4464811/pexels-photo-4464811.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Panoxyl', country: 'USA', image: 'https://images.pexels.com/photos/3762622/pexels-photo-3762622.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Shiseido', country: 'Japan', image: 'https://images.pexels.com/photos/3757952/pexels-photo-3757952.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Tiam', country: 'South Korea', image: 'https://images.pexels.com/photos/3662918/pexels-photo-3662918.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Timeless Skincare', country: 'USA', image: 'https://images.pexels.com/photos/4230621/pexels-photo-4230621.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Vaseline', country: 'USA', image: 'https://images.pexels.com/photos/3764018/pexels-photo-3764018.jpeg?auto=compress&cs=tinysrgb&w=800' },
  { name: 'Zaron', country: 'Nigeria', image: 'https://images.pexels.com/photos/3771830/pexels-photo-3771830.jpeg?auto=compress&cs=tinysrgb&w=800' },
];

const img = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=800`;

export let products: Product[] = [];

function normalizeProductRecord(record: any): Product {
  const product = record?.product_data && typeof record.product_data === 'object' ? record.product_data : record ?? {};

  return {
    id: String(product.id ?? record?.id ?? 'product-' + Date.now()),
    name: String(product.name ?? ''),
    brand: String(product.brand ?? ''),
    type: (product.type ?? 'Serums') as Product['type'],
    price: Number(product.price ?? 0),
    originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
    image: String(product.image ?? 'https://images.pexels.com/photos/3737536/pexels-photo-3737536.jpeg?auto=compress&cs=tinysrgb&w=800'),
    description: String(product.description ?? ''),
    keyIngredients: Array.isArray(product.keyIngredients) ? product.keyIngredients : [],
    skinTypes: Array.isArray(product.skinTypes) ? product.skinTypes : [],
    skinConcerns: Array.isArray(product.skinConcerns) ? product.skinConcerns : [],
    ingredients: Array.isArray(product.ingredients) ? product.ingredients : [],
    collections: Array.isArray(product.collections) ? product.collections : ['Face'],
    size: product.size ?? undefined,
    rating: Number(product.rating ?? 5),
    reviewCount: Number(product.reviewCount ?? 0),
    reviews: Array.isArray(product.reviews) ? product.reviews : [],
    isNew: Boolean(product.isNew),
    isBestseller: Boolean(product.isBestseller),
    stock: Number(product.stock ?? 0),
  };
}

export function setProducts(nextProducts: Product[]) {
  products = nextProducts;
}

export function addProduct(product: Product) {
  products = [product, ...products];
}

export function removeProduct(productId: string) {
  products = products.filter((product) => product.id !== productId);
}

export async function hydrateProductsFromSupabase() {
  const { data, error } = await supabase.from('products').select('*').order('created_at', { ascending: false });

  if (error) {
    console.warn('Products table unavailable in Supabase yet; using local catalog fallback.', error.message);
    return products;
  }

  const nextProducts = (data ?? []).map(normalizeProductRecord);
  if (nextProducts.length > 0) {
    products = nextProducts;
  }

  return products;
}

export async function saveProductToSupabase(product: Product) {
  const payload = {
    id: product.id,
    name: product.name,
    brand: product.brand,
    type: product.type,
    price: product.price,
    image: product.image,
    description: product.description,
    stock: product.stock,
    product_data: product,
  };

  const { data, error } = await supabase.from('products').upsert(payload, { onConflict: 'id' }).select().single();

  if (error) {
    console.warn('Supabase product write failed; keeping the change in local catalog only.', error.message);
    addProduct(product);
    return product;
  }

  const normalized = normalizeProductRecord(data);
  addProduct(normalized);
  return normalized;
}

export async function deleteProductFromSupabase(productId: string) {
  const { error } = await supabase.from('products').delete().eq('id', productId);

  if (error) {
    console.warn('Supabase product delete failed; removing from local catalog only.', error.message);
    removeProduct(productId);
    return;
  }

  removeProduct(productId);
}

products = [
  {
    id: 'p1',
    name: 'Relief Sun (Aqua Fresh) Rice + B5 SPF 50+ PA+++',
    brand: 'Beauty of Joseon',
    type: 'Sunscreen',
    price: 13900,
    image: img(3737536),
    description:
      'A lightweight, hydrating daily sunscreen with rice extract and provitamin B5. Provides broad-spectrum SPF 50+ protection without white cast, leaving skin dewy and comfortable.',
    keyIngredients: ['Rice Extract', 'Provitamin B5', 'Niacinamide'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin'],
    skinConcerns: ['Oil Control', 'Brightening'],
    ingredients: ['Niacinamide', 'Vitamin E'],
    collections: ['Face', 'Sunscreen', 'Vegan'],
    size: '50ml',
    rating: 4.9,
    reviewCount: 214,
    isNew: true,
    isBestseller: true,
    stock: 24,
    reviews: [
      { id: 'r1', author: 'Amaka O.', rating: 5, date: '2026-06-12', title: 'No white cast!', body: 'Finally a sunscreen that works for my dark skin. No white cast and feels weightless.' },
      { id: 'r2', author: 'Fatima B.', rating: 5, date: '2026-05-28', title: 'Holy grail', body: 'Dewy finish without being greasy. Lasts all day in Lagos heat.' },
    ],
  },
  {
    id: 'p2',
    name: '3H Drying Lotion 20ml',
    brand: 'Medicube',
    type: 'Treatment Products',
    price: 17900,
    image: img(3373736),
    description:
      'A targeted spot treatment that dries out blemishes overnight. Formulated with hydrocolloid and calming botanicals to reduce redness and shrink pimples fast.',
    keyIngredients: ['Hydrocolloid', 'Calamine', 'Tea Tree Oil'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin'],
    skinConcerns: ['Acne & Blemishes', 'Oil Control'],
    ingredients: ['Tea Tree', 'Salicylic Acid'],
    collections: ['Face'],
    size: '20ml',
    rating: 4.7,
    reviewCount: 156,
    isNew: true,
    stock: 18,
    reviews: [
      { id: 'r3', author: 'Chioma E.', rating: 5, date: '2026-06-01', title: 'Works overnight', body: 'Put it on a pimple before bed and by morning it was flat. Magic.' },
      { id: 'r4', author: 'Ngozi A.', rating: 4, date: '2026-05-15', title: 'Good but drying', body: 'Effective but make sure to moisturize around the area.' },
    ],
  },
  {
    id: 'p3',
    name: 'Long Wear Gel Eyeliner',
    brand: 'Zaron',
    type: 'Treatment Products',
    price: 4730,
    image: img(2533266),
    description:
      'A richly pigmented gel eyeliner that glides on smooth and stays put all day. Smudge-proof and water-resistant for up to 12 hours of wear.',
    keyIngredients: ['Castor Oil', 'Vitamin E'],
    skinTypes: ['Normal Skin', 'Sensitive Skin'],
    skinConcerns: [],
    ingredients: ['Vitamin E'],
    collections: ['Face'],
    size: '3g',
    rating: 4.6,
    reviewCount: 89,
    isNew: true,
    stock: 40,
    reviews: [
      { id: 'r5', author: 'Bisi K.', rating: 5, date: '2026-06-10', title: 'Stays all day', body: 'Survived a full day in Lagos humidity. Impressive.' },
    ],
  },
  {
    id: 'p4',
    name: 'Matte Lip Fix (Burnt)',
    brand: 'Zaron',
    type: 'Lip Care',
    price: 5200,
    originalPrice: 6500,
    image: img(7588569),
    description:
      'A long-wearing matte liquid lipstick with a comfortable, non-drying formula. Delivers intense color payoff in a single swipe.',
    keyIngredients: ['Vitamin E', 'Jojoba Oil'],
    skinTypes: ['Normal Skin'],
    skinConcerns: [],
    ingredients: ['Vitamin E'],
    collections: ['Lip Care'],
    size: '5ml',
    rating: 4.5,
    reviewCount: 67,
    stock: 32,
    reviews: [
      { id: 'r6', author: 'Tola S.', rating: 4, date: '2026-05-20', title: 'Nice shade', body: 'The burnt shade is gorgeous. Slightly drying after a few hours.' },
    ],
  },
  {
    id: 'p5',
    name: 'Anessa Perfect UV Sunscreen Skincare Milk 60ml',
    brand: 'Shiseido',
    type: 'Sunscreen',
    price: 29300,
    originalPrice: 32249,
    image: img(17783855),
    description:
      'A high-performance Japanese sunscreen with SPF 50+ that turns sweat and water into a veil for even stronger UV protection. Lightweight and non-greasy.',
    keyIngredients: ['Hyaluronic Acid', 'Collagen', 'Super Hyaluronic Acid'],
    skinTypes: ['Normal Skin', 'Dry Skin', 'Sensitive Skin'],
    skinConcerns: ['Anti-Aging', 'Dry Skin Care'],
    ingredients: ['Hyaluronic Acid'],
    collections: ['Face', 'Sunscreen', 'Derm. Recommended'],
    size: '60ml',
    rating: 4.8,
    reviewCount: 178,
    isBestseller: true,
    stock: 15,
    reviews: [
      { id: 'r7', author: 'Hauwa M.', rating: 5, date: '2026-06-08', title: 'Best sunscreen ever', body: 'Worth every naira. No white cast, no pilling, perfect under makeup.' },
      { id: 'r8', author: 'Aisha D.', rating: 5, date: '2026-05-30', title: 'Lasts through swimming', body: 'Did not budge at the beach. Amazing formula.' },
    ],
  },
  {
    id: 'p6',
    name: 'SUBLIMIC Fuente Forte Shampoo (Oily Scalp) 1000ml',
    brand: 'Shiseido',
    type: 'Body Care',
    price: 31420,
    originalPrice: 39150,
    image: img(4959930),
    description:
      'A professional salon-grade shampoo for oily scalps. Purifies and balances sebum production while nourishing hair fiber from root to tip.',
    keyIngredients: ['Zinc Pyrithione', 'Menthol'],
    skinTypes: ['Oily Skin'],
    skinConcerns: ['Oil Control'],
    ingredients: [],
    collections: ['Body Care'],
    size: '1000ml',
    rating: 4.7,
    reviewCount: 94,
    stock: 8,
    reviews: [
      { id: 'r9', author: 'Kemi R.', rating: 5, date: '2026-06-02', title: 'Salon quality at home', body: 'My scalp feels clean for days. Worth the investment.' },
    ],
  },
  {
    id: 'p7',
    name: 'Active Clean Sheet Mask (Tea Tree) 23g',
    brand: 'Naturium',
    type: 'Sheet Masks',
    price: 3400,
    originalPrice: 3915,
    image: img(3212179),
    description:
      'A purifying sheet mask infused with tea tree extract to clarify congested skin. Soothes redness and controls excess oil in 15 minutes.',
    keyIngredients: ['Tea Tree Extract', 'Centella Asiatica'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin'],
    skinConcerns: ['Acne & Blemishes', 'Oil Control'],
    ingredients: ['Tea Tree'],
    collections: ['Face'],
    size: '23g',
    rating: 4.4,
    reviewCount: 52,
    stock: 60,
    reviews: [
      { id: 'r10', author: 'Bola T.', rating: 4, date: '2026-05-25', title: 'Refreshing', body: 'Nice quick fix for breakouts. Cooling and soothing.' },
    ],
  },
  {
    id: 'p8',
    name: 'Snail Repair Intensive Toner 100ml',
    brand: 'COSRX',
    type: 'Toners',
    price: 9800,
    image: img(15072928),
    description:
      'A nourishing toner with 88% snail mucin filtrate that repairs and hydrates skin. Improves elasticity and smooths texture for a healthy glow.',
    keyIngredients: ['Snail Mucin Filtrate 88%', 'Hyaluronic Acid'],
    skinTypes: ['Dry Skin', 'Combination Skin', 'Normal Skin'],
    skinConcerns: ['Anti-Aging', 'Dry Skin Care', 'Brightening'],
    ingredients: ['Snail Mucin', 'Hyaluronic Acid'],
    collections: ['Face', 'Derm. Recommended'],
    size: '100ml',
    rating: 4.8,
    reviewCount: 312,
    isBestseller: true,
    stock: 27,
    reviews: [
      { id: 'r11', author: 'Nneka I.', rating: 5, date: '2026-06-05', title: 'Game changer', body: 'My skin has never been smoother. Holy grail product.' },
      { id: 'r12', author: 'Ada U.', rating: 5, date: '2026-05-18', title: 'So hydrating', body: 'Plumps up my skin and absorbs quickly. Not sticky at all.' },
    ],
  },
  {
    id: 'p9',
    name: 'Advanced Snail 96 Mucin Power Essence 100ml',
    brand: 'COSRX',
    type: 'Serums',
    price: 12500,
    image: img(30968097),
    description:
      'A lightweight essence with 96% snail secretion filtrate that repairs damaged skin, soothes irritation, and boosts hydration for a radiant complexion.',
    keyIngredients: ['Snail Secretion Filtrate 96%'],
    skinTypes: ['Dry Skin', 'Combination Skin', 'Sensitive Skin', 'Normal Skin'],
    skinConcerns: ['Anti-Aging', 'Acne & Blemishes', 'Dry Skin Care', 'Brightening'],
    ingredients: ['Snail Mucin', 'Hyaluronic Acid'],
    collections: ['Face', 'Derm. Recommended'],
    size: '100ml',
    rating: 4.9,
    reviewCount: 487,
    isBestseller: true,
    stock: 19,
    reviews: [
      { id: 'r13', author: 'Funke A.', rating: 5, date: '2026-06-11', title: 'Worth the hype', body: 'Healed my acne scars and made my skin so soft. Repurchase number 4.' },
      { id: 'r14', author: 'Yetunde O.', rating: 5, date: '2026-05-22', title: 'Sensitive skin approved', body: 'No irritation, no breakouts. Just glow.' },
    ],
  },
  {
    id: 'p10',
    name: 'Low pH Good Morning Gel Cleanser 150ml',
    brand: 'COSRX',
    type: 'Cleansers',
    price: 7500,
    image: img(15168957),
    description:
      'A gentle daily gel cleanser with a low pH of 5.0-6.0. Formulated with tea tree oil and natural BHA to clarify pores without stripping the skin barrier.',
    keyIngredients: ['Tea Tree Oil', 'Natural BHA', 'Betaine'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin', 'Normal Skin'],
    skinConcerns: ['Acne & Blemishes', 'Oil Control', 'Large Pores'],
    ingredients: ['Tea Tree', 'Salicylic Acid'],
    collections: ['Face', 'Derm. Recommended'],
    size: '150ml',
    rating: 4.7,
    reviewCount: 256,
    isBestseller: true,
    stock: 35,
    reviews: [
      { id: 'r15', author: 'Ifeoma C.', rating: 5, date: '2026-06-03', title: 'Perfect morning cleanser', body: 'Gentle but effective. Does not leave my skin tight.' },
    ],
  },
  {
    id: 'p11',
    name: 'The Ordinary Niacinamide 10% + Zinc 1% 30ml',
    brand: 'Facefacts',
    type: 'Serums',
    price: 6800,
    image: img(7317086),
    description:
      'A high-strength vitamin and mineral blemish formula. Niacinamide 10% visibly improves uneven skin tone and balances sebum activity.',
    keyIngredients: ['Niacinamide 10%', 'Zinc 1%'],
    skinTypes: ['Oily Skin', 'Combination Skin'],
    skinConcerns: ['Acne & Blemishes', 'Hyperpigmentation', 'Oil Control', 'Large Pores'],
    ingredients: ['Niacinamide'],
    collections: ['Face', 'Vegan'],
    size: '30ml',
    rating: 4.6,
    reviewCount: 198,
    isBestseller: true,
    stock: 42,
    reviews: [
      { id: 'r16', author: 'Halima S.', rating: 5, date: '2026-06-09', title: 'Shrunk my pores', body: 'Visible difference in pore size after 3 weeks.' },
      { id: 'r17', author: 'Zainab M.', rating: 4, date: '2026-05-19', title: 'Good for oily skin', body: 'Controls my oil well. Can be slightly drying.' },
    ],
  },
  {
    id: 'p12',
    name: 'Cerave Moisturizing Cream 454g',
    brand: 'CeraVe',
    type: 'Moisturizers',
    price: 18500,
    image: img(4173450),
    description:
      'A rich, non-greasy body and face moisturizer with three essential ceramides and hyaluronic acid. Restores the skin barrier and provides 24-hour hydration.',
    keyIngredients: ['Ceramides', 'Hyaluronic Acid', 'Glycerin'],
    skinTypes: ['Dry Skin', 'Sensitive Skin', 'Normal Skin'],
    skinConcerns: ['Dry Skin Care', 'Eczema Prone Skin'],
    ingredients: ['Ceramide', 'Hyaluronic Acid'],
    collections: ['Face', 'Body Care', 'Derm. Recommended'],
    size: '454g',
    rating: 4.8,
    reviewCount: 342,
    isBestseller: true,
    stock: 22,
    reviews: [
      { id: 'r18', author: 'Oluwaseun B.', rating: 5, date: '2026-06-07', title: 'Dermatologist recommended', body: 'My dermatologist recommended this. Fixed my dry skin in a week.' },
    ],
  },
  {
    id: 'p13',
    name: 'La Roche-Posay Effaclar Duo+ 40ml',
    brand: 'La Roche Posay',
    type: 'Treatment Products',
    price: 21000,
    image: img(6690236),
    description:
      'A targeted anti-blemish treatment that reduces the appearance of spots and marks. Formulated with niacinamide and proceradone for visible results in 8 weeks.',
    keyIngredients: ['Niacinamide', 'Proceradone', 'Lipo-Hydroxy Acid'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin'],
    skinConcerns: ['Acne & Blemishes', 'Hyperpigmentation'],
    ingredients: ['Niacinamide'],
    collections: ['Face', 'Derm. Recommended'],
    size: '40ml',
    rating: 4.7,
    reviewCount: 167,
    stock: 14,
    reviews: [
      { id: 'r19', author: 'Mariam A.', rating: 5, date: '2026-06-04', title: 'Faded my dark spots', body: 'Post-acne marks are visibly lighter. Gentle on skin.' },
    ],
  },
  {
    id: 'p14',
    name: 'Anua Heartleaf 77% Soothing Toner 250ml',
    brand: 'Anua',
    type: 'Toners',
    price: 14200,
    image: img(11935652),
    description:
      'A calming toner with 77% heartleaf extract (houttuynia cordata) that soothes irritated skin, refines pores, and preps skin for better absorption of serums.',
    keyIngredients: ['Heartleaf Extract 77%', 'Betaine', 'Panthenol'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin'],
    skinConcerns: ['Acne & Blemishes', 'Oil Control', 'Large Pores'],
    ingredients: ['Peptide'],
    collections: ['Face'],
    size: '250ml',
    rating: 4.8,
    reviewCount: 276,
    isNew: true,
    isBestseller: true,
    stock: 30,
    reviews: [
      { id: 'r20', author: 'Sade W.', rating: 5, date: '2026-06-06', title: 'Calms my skin', body: 'My redness has reduced so much. Love this toner.' },
      { id: 'r21', author: 'Remi F.', rating: 5, date: '2026-05-21', title: 'Best toner I have used', body: 'Lightweight, non-sticky, and effective. Repurchased twice.' },
    ],
  },
  {
    id: 'p15',
    name: 'AHA 7 Whitehead Power Liquid 100ml',
    brand: 'COSRX',
    type: 'Exfoliants',
    price: 11200,
    image: img(19522721),
    description:
      'A chemical exfoliant with 7% AHA (glycolic acid) that gently dissolves dead skin cells and whiteheads for a smoother, brighter complexion.',
    keyIngredients: ['Glycolic Acid 7%', 'Niacinamide', 'Sodium Hyaluronate'],
    skinTypes: ['Normal Skin', 'Oily Skin', 'Combination Skin'],
    skinConcerns: ['Brightening', 'Large Pores', 'Hyperpigmentation'],
    ingredients: ['AHA', 'Glycolic Acid', 'Niacinamide'],
    collections: ['Face'],
    size: '100ml',
    rating: 4.5,
    reviewCount: 143,
    stock: 25,
    reviews: [
      { id: 'r22', author: 'Chidinma E.', rating: 4, date: '2026-05-27', title: 'Smooths skin', body: 'My skin texture improved a lot. Use sunscreen with this.' },
    ],
  },
  {
    id: 'p16',
    name: 'Kojie San Skin Lightening Soap 65g (2-Pack)',
    brand: 'Kojie San',
    type: 'Cleansers',
    price: 5800,
    image: img(6690829),
    description:
      'A brightening soap with kojic acid that helps reduce the appearance of dark spots and evens skin tone. Gentle daily cleansing formula.',
    keyIngredients: ['Kojic Acid', 'Coconut Oil', 'Vitamin C'],
    skinTypes: ['Normal Skin', 'Oily Skin'],
    skinConcerns: ['Brightening', 'Hyperpigmentation'],
    ingredients: ['Kojic Acid', 'Vitamin C'],
    collections: ['Face', 'Body Care'],
    size: '65g x2',
    rating: 4.3,
    reviewCount: 189,
    stock: 50,
    reviews: [
      { id: 'r23', author: 'Patience N.', rating: 4, date: '2026-05-14', title: 'Lightened my knuckles', body: 'Consistent use shows results. Can be drying so moisturize after.' },
    ],
  },
  {
    id: 'p17',
    name: 'Timeless Vitamin C + E Ferulic Serum 30ml',
    brand: 'Timeless Skincare',
    type: 'Serums',
    price: 16800,
    image: img(2536485),
    description:
      'A potent antioxidant serum with 20% vitamin C, vitamin E, and ferulic acid. Brightens, firms, and protects skin from environmental damage.',
    keyIngredients: ['Vitamin C 20%', 'Vitamin E', 'Ferulic Acid'],
    skinTypes: ['Normal Skin', 'Dry Skin', 'Dull Skin', 'Combination Skin'],
    skinConcerns: ['Brightening', 'Anti-Aging', 'Hyperpigmentation'],
    ingredients: ['Vitamin C', 'Vitamin E'],
    collections: ['Face', 'Vegan'],
    size: '30ml',
    rating: 4.6,
    reviewCount: 134,
    isNew: true,
    stock: 17,
    reviews: [
      { id: 'r24', author: 'Ogechi L.', rating: 5, date: '2026-06-02', title: 'Glow in a bottle', body: 'My skin looks brighter every morning. Worth it.' },
    ],
  },
  {
    id: 'p18',
    name: 'Isntree Hyaluronic Acid Watery Sun Gel 50ml',
    brand: 'Isntree',
    type: 'Sunscreen',
    price: 13500,
    image: img(19833252),
    description:
      'A lightweight, watery sun gel with SPF 50+ PA++++. Formulated with 8 types of hyaluronic acid for deep hydration with zero white cast.',
    keyIngredients: ['Hyaluronic Acid', 'Niacinamide', 'Aster Scaber Extract'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Sensitive Skin', 'Dry Skin'],
    skinConcerns: ['Dry Skin Care', 'Oil Control'],
    ingredients: ['Hyaluronic Acid', 'Niacinamide'],
    collections: ['Face', 'Sunscreen'],
    size: '50ml',
    rating: 4.7,
    reviewCount: 201,
    stock: 28,
    reviews: [
      { id: 'r25', author: 'Uche N.', rating: 5, date: '2026-06-08', title: 'No white cast', body: 'Perfect for dark skin. Feels like nothing on.' },
    ],
  },
  {
    id: 'p19',
    name: 'NINELESS B5 Panthenol Re-Barrier Cream 100ml',
    brand: 'NINELESS',
    type: 'Moisturizers',
    price: 11900,
    image: img(6690857),
    description:
      'A barrier-repair moisturizer with panthenol (provitamin B5) and ceramide. Strengthens the skin barrier and soothes irritation for healthy, resilient skin.',
    keyIngredients: ['Panthenol', 'Ceramide', 'Betaine'],
    skinTypes: ['Sensitive Skin', 'Dry Skin', 'Normal Skin'],
    skinConcerns: ['Dry Skin Care', 'Eczema Prone Skin', 'Anti-Aging'],
    ingredients: ['Ceramide', 'Peptide'],
    collections: ['Face', 'Derm. Recommended'],
    size: '100ml',
    rating: 4.6,
    reviewCount: 98,
    isNew: true,
    stock: 20,
    reviews: [
      { id: 'r26', author: 'Blessing O.', rating: 5, date: '2026-06-05', title: 'Saved my barrier', body: 'Fixed my damaged skin barrier from over-exfoliation.' },
    ],
  },
  {
    id: 'p20',
    name: 'Klairs Freshly Juiced Vitamin Drop 35ml',
    brand: 'Klairs',
    type: 'Serums',
    price: 9500,
    image: img(24602070),
    description:
      'A mild vitamin C serum with 5% ascorbic acid. Suitable for sensitive skin, it brightens dullness and evens skin tone without irritation.',
    keyIngredients: ['Ascorbic Acid 5%', 'Centella Asiatica', 'Broccoli Extract'],
    skinTypes: ['Sensitive Skin', 'Normal Skin', 'Dull Skin', 'Dry Skin'],
    skinConcerns: ['Brightening', 'Anti-Aging', 'Hyperpigmentation'],
    ingredients: ['Vitamin C'],
    collections: ['Face', 'Vegan'],
    size: '35ml',
    rating: 4.5,
    reviewCount: 167,
    stock: 33,
    reviews: [
      { id: 'r27', author: 'Tega A.', rating: 4, date: '2026-05-30', title: 'Gentle vitamin C', body: 'Great for beginners. No stinging like other vitamin C serums.' },
    ],
  },
  {
    id: 'p21',
    name: 'Laneige Water Sleeping Mask 70ml',
    brand: 'Laneige',
    type: 'Moisturizers',
    price: 16200,
    image: img(29611524),
    description:
      'An overnight sleeping mask with beta-glucan and sleeping microbiome technology. Delivers intense hydration while you sleep for a dewy morning glow.',
    keyIngredients: ['Beta-Glucan', 'Sleep-ScenTM', 'Hyaluronic Acid'],
    skinTypes: ['Dry Skin', 'Normal Skin', 'Dull Skin'],
    skinConcerns: ['Dry Skin Care', 'Brightening', 'Anti-Aging'],
    ingredients: ['Hyaluronic Acid'],
    collections: ['Face'],
    size: '70ml',
    rating: 4.8,
    reviewCount: 223,
    isBestseller: true,
    stock: 16,
    reviews: [
      { id: 'r28', author: 'Ezinne C.', rating: 5, date: '2026-06-09', title: 'Wake up glowing', body: 'My skin looks plump and hydrated every morning. Obsessed.' },
    ],
  },
  {
    id: 'p22',
    name: 'Panoxyl 10% Acne Foaming Wash 156g',
    brand: 'Panoxyl',
    type: 'Cleansers',
    price: 8900,
    image: img(10853702),
    description:
      'A maximum strength benzoyl peroxide wash that kills acne-causing bacteria. Effective for face and body breakouts without prescription.',
    keyIngredients: ['Benzoyl Peroxide 10%', 'Glycerin'],
    skinTypes: ['Oily Skin', 'Combination Skin'],
    skinConcerns: ['Acne & Blemishes', 'Oil Control'],
    ingredients: ['Benzoyl Peroxide'],
    collections: ['Face', 'Body Care', 'Derm. Recommended'],
    size: '156g',
    rating: 4.5,
    reviewCount: 187,
    stock: 38,
    reviews: [
      { id: 'r29', author: 'Joy M.', rating: 5, date: '2026-06-01', title: 'Cleared my body acne', body: 'Used it on my back and chest. Breakouts are gone.' },
      { id: 'r30', author: 'Rita E.', rating: 4, date: '2026-05-16', title: 'Strong but works', body: 'Start slow. It can bleach towels so be careful.' },
    ],
  },
  {
    id: 'p23',
    name: 'Missha Time Revolution Night Repair Ampoule 50ml',
    brand: 'Missha',
    type: 'Serums',
    price: 19800,
    image: img(17220082),
    description:
      'A potent night repair ampoule with 10% bifida ferment lysate. Improves skin elasticity, reduces fine lines, and restores radiance overnight.',
    keyIngredients: ['Bifida Ferment Lysate 10%', 'Peptide', 'Niacinamide'],
    skinTypes: ['Normal Skin', 'Dry Skin', 'Dull Skin', 'Combination Skin'],
    skinConcerns: ['Anti-Aging', 'Brightening'],
    ingredients: ['Peptide', 'Niacinamide'],
    collections: ['Face'],
    size: '50ml',
    rating: 4.7,
    reviewCount: 145,
    stock: 12,
    reviews: [
      { id: 'r31', author: 'Stella O.', rating: 5, date: '2026-06-03', title: 'Fine lines reduced', body: 'After 6 weeks my forehead lines are less visible.' },
    ],
  },
  {
    id: 'p24',
    name: 'Neutrogena Hydro Boost Water Gel 50ml',
    brand: 'Neutrogena',
    type: 'Moisturizers',
    price: 7200,
    image: img(3735149),
    description:
      'A lightweight water gel moisturizer with hyaluronic acid. Absorbs instantly for smooth, supple skin that lasts 48 hours without clogging pores.',
    keyIngredients: ['Hyaluronic Acid', 'Olive Extract'],
    skinTypes: ['Oily Skin', 'Combination Skin', 'Normal Skin'],
    skinConcerns: ['Dry Skin Care'],
    ingredients: ['Hyaluronic Acid'],
    collections: ['Face', 'Derm. Recommended'],
    size: '50ml',
    rating: 4.4,
    reviewCount: 156,
    stock: 44,
    reviews: [
      { id: 'r32', author: 'Dorothy A.', rating: 4, date: '2026-05-24', title: 'Light and fresh', body: 'Great for oily skin. Not heavy at all.' },
    ],
  },
];

export const naira = (amount: number) =>
  `₦${amount.toLocaleString('en-NG', { minimumFractionDigits: 0 })}.00`;
