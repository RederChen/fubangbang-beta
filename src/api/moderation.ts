import { request } from './request';
import type { ContentReport, ReportPage } from './report';

export interface ModerationAudit {
  id: number; actor_name: string; action: string; note: string; created_at: string;
  hidden_before: boolean; hidden_after: boolean; version_before: number; version_after: number;
}
export interface AdminReport extends ContentReport {
  reporter_id: number; reporter_name: string; reviewer_name: string | null; owner_id: number | null;
  action: 'KEEP' | 'HIDE' | null; moderation_id: number | null; target_version: number;
  current_content: { title: string; text: string; image_url: string; image_urls?: string[] } | null; audit: ModerationAudit[];
}
export async function getModerationAccess(signal?: AbortSignal) {
  return (await request<{ is_admin: boolean; user_id: number }>('/moderation/access', { signal })).data;
}
export async function getModerationReports(query: string, signal?: AbortSignal) {
  return (await request<ReportPage>('/moderation/reports?' + query, { signal })).data;
}
export async function getModerationReport(id: number, signal?: AbortSignal) {
  return (await request<AdminReport>(`/moderation/reports/${id}`, { signal })).data;
}
export async function reviewReport(id: number, payload: { decision: 'UPHELD' | 'DISMISSED'; action: 'KEEP' | 'HIDE'; note: string; expected_version: number }, signal?: AbortSignal) {
  return (await request<{ created: boolean; report: AdminReport }>(`/moderation/reports/${id}/review`, { method: 'POST', body: JSON.stringify(payload), signal })).data;
}
export async function restoreModeratedContent(id: number, payload: { note: string; expected_version: number; request_id: string }, signal?: AbortSignal) {
  return (await request<{ created: boolean; audit_id: number }>(`/moderation/targets/${id}/restore`, { method: 'POST', body: JSON.stringify(payload), signal })).data;
}
