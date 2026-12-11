export type ProductType =
  | 'Cleansers'
  | 'Cleansing Oils'
  | 'Exfoliants'
  | 'Toners'
  | 'Toner Pads'
  | 'Serums'
  | 'Treatment Products'
  | 'Moisturizers'
  | 'Eye Cream'
  | 'Sunscreen'
  | 'Sheet Masks'
  | 'Body Care'
  | 'Lip Care'
  | 'Perfumes'
  | 'Other';

export type SkinType =
  | 'Oily Skin'
  | 'Dry Skin'
  | 'Combination Skin'
  | 'Normal Skin'
  | 'Sensitive Skin'
  | 'Dull Skin';

export type SkinConcern =
  | 'Anti-Aging'
  | 'Brightening'
  | 'Dry Skin Care'
  | 'Large Pores'
  | 'Acne & Blemishes'
  | 'Hyperpigmentation'
  | 'Eczema Prone Skin'
  | 'Oil Control';

export type Ingredient =
  | 'AHA'
  | 'Alpha Arbutin'
  | 'Benzoyl Peroxide'
  | 'Ceramide'
  | 'Niacinamide'
  | 'Vitamin C'
  | 'Glycolic Acid'
  | 'Hyaluronic Acid'
  | 'Kojic Acid'
  | 'Peptide'
  | 'Retinol'
  | 'Salicylic Acid'
  | 'Snail Mucin'
  | 'Tea Tree'
  | 'Tranexamic Acid'
  | 'Vitamin E';

export type Collection =
  | 'Face'
  | 'Body Care'
  | 'Lip Care'
  | 'Sunscreen'
  | 'Vegan'
  | 'Derm. Recommended';

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
}

export interface Product {
  id: string;
  name: string;
  barcode?: string;
  brand: string;
  type: ProductType;
  price: number;
  originalPrice?: number;
  image: string;
  imageAttribution?: ProductImageAttribution;
  gallery?: string[];
  description: string;
  keyIngredients: string[];
  skinTypes: SkinType[];
  skinConcerns: SkinConcern[];
  ingredients: Ingredient[];
  collections: Collection[];
  size?: string;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  isNew?: boolean;
  isBestseller?: boolean;
  stock: number;
}

export interface ProductImageAttribution {
  source: string;
  sourceUrl: string;
  license: string;
  licenseUrl: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Brand {
  name: string;
  country: string;
  image?: string;
  categories?: ProductType[];
}
