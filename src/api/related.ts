import { request } from './request';
import type { ForumPost, Product } from '../types';

export async function getRelatedGuides(id: number, signal?: AbortSignal) {
  return (await request<ForumPost[]>(`/products/${id}/related-guides`, { signal })).data;
}

export async function getRelatedProducts(id: number, signal?: AbortSignal) {
  return (await request<Product[]>(`/forum/posts/${id}/related-products`, { signal })).data;
}
