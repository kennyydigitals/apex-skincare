import type { ProductType } from '@/types';

export const SKINCARE_PLACEHOLDER_IMAGE = '/images/skincare-placeholder.svg';
export const PERFUME_PLACEHOLDER_IMAGE = '/images/perfume-placeholder.svg';

export function getProductPlaceholderImage(type: ProductType): string {
  return type === 'Perfumes' ? PERFUME_PLACEHOLDER_IMAGE : SKINCARE_PLACEHOLDER_IMAGE;
}

export function isProductPlaceholderImage(image: string): boolean {
  return image === SKINCARE_PLACEHOLDER_IMAGE || image === PERFUME_PLACEHOLDER_IMAGE;
}

export function replaceBrokenImage(image: HTMLImageElement, fallback: string = SKINCARE_PLACEHOLDER_IMAGE) {
  if (image.getAttribute('src') === fallback) return;
  image.onerror = null;
  image.src = fallback;
}
