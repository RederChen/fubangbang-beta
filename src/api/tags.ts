import { request } from './request';
import type { SharedTag } from '../types';

export async function getTags(): Promise<SharedTag[]> {
  return (await request<SharedTag[]>('/tags')).data;
}
