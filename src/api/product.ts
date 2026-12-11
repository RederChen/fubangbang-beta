import { request } from './request';
import type { Product, ProductPayload, ProductStatus, ProductType } from '../types';

export const productCategories = ['教材', '数码', '生活用品', '毕业季物品', '代步出行', '服饰鞋包', '文体乐器', '其他'];
export const statusLabels: Record<ProductStatus, string> = {
  AVAILABLE: '在售', RESERVED: '已预约', SOLD: '已售出', OFFLINE: '已下架'
};
export const wantedStatusLabels: Partial<Record<ProductStatus, string>> = { AVAILABLE: '求购中', OFFLINE: '已关闭' };
export function productStatusLabel(product: Product): string {
  return product.post_type === 'WANTED' ? wantedStatusLabels[product.status] || '已关闭' : statusLabels[product.status];
}
export function productPriceLabel(product: Product): string {
  return product.post_type === 'WANTED'
    ? (product.price > 0 ? `预算 ¥${product.price}` : '预算面议')
    : `¥${product.price}`;
}

export function hasProductImage(product: Pick<Product, 'post_type' | 'image_url'>): boolean {
  const image = product.image_url?.trim();
  // Older wanted posts saved the brand asset as an automatic fallback.
  return Boolean(image) && !(product.post_type === 'WANTED' && image === '/assets/images/logo_brand_transparent.png');
}

export interface ProductQueryParams {
  sort?: 'latest' | 'price-asc';
  campus?: string;
  tag_id?: number;
  post_type?: ProductType;
  keyword?: string;
  category?: string;
  status?: ProductStatus;
  page?: number;
  page_size?: number;
}

export async function getProductList(params: ProductQueryParams = {}, signal?: AbortSignal): Promise<Product[]> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '' && value !== '全部') query.set(key, String(value));
  }
  return (await request<Product[]>(`/products?${query}`, { signal })).data;
}

export async function getProductDetail(id: number): Promise<Product> {
  return (await request<Product>(`/products/${id}`)).data;
}

export async function createProduct(payload: ProductPayload): Promise<Product> {
  return (await request<Product>('/products', { method: 'POST', body: JSON.stringify(payload) })).data;
}

export async function updateProduct(id: number, payload: Partial<ProductPayload>) {
  return (await request<Product>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) })).data;
}

export async function updateProductStatus(id: number, status: ProductStatus) {
  return (await request<Product>(`/products/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })).data;
}

export async function deleteProduct(id: number) {
  await request(`/products/${id}`, { method: 'DELETE' });
}

export async function getMyProducts(page = 1, pageSize = 100) {
  return (await request<Product[]>(`/users/me/products?page=${page}&page_size=${pageSize}`)).data;
}

export async function getSellerContact(id: number) {
  return (await request<{ name: string; email: string; contact: string | null }>(`/products/${id}/contact`)).data;
}

export async function uploadImage(file: File): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  return (await request<{ image_url: string }>('/uploads', { method: 'POST', body })).data.image_url;
}
