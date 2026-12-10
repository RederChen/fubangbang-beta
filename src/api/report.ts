import { request } from './request';

export type ReportTarget = 'PRODUCT' | 'GUIDE';
export interface ReportReason { value: string; label: string }
export interface ContentReport {
  id: number; target_type: ReportTarget; target_id: number; target_title: string;
  target_exists: boolean; reason: string; description: string; status: 'PENDING' | 'UPHELD' | 'DISMISSED'; created_at: string;
  processing_note: string | null; reviewed_at: string | null; target_hidden: boolean;
}
export interface ReportPage { items: ContentReport[]; total: number; page: number; page_size: number }
export async function getReportReasons(signal?: AbortSignal) {
  return (await request<ReportReason[]>('/reports/reasons', { anonymous: true, signal })).data;
}
export async function submitReport(payload: { target_type: ReportTarget; target_id: number; reason: string; description: string }, signal?: AbortSignal) {
  return (await request<{ created: boolean; report: ContentReport }>('/reports', { method: 'POST', body: JSON.stringify(payload), signal })).data;
}
export async function getMyReports(page = 1, signal?: AbortSignal) {
  return (await request<ReportPage>(`/reports/mine?page=${page}&page_size=10`, { signal })).data;
}
export const reasonLabels: Record<string, string> = {
  SPAM: '广告或重复信息', FRAUD: '疑似诈骗', PROHIBITED: '违规或违禁内容',
  HARASSMENT: '骚扰或侵犯隐私', MISLEADING: '虚假或误导信息', OTHER: '其他问题',
};
export const reportStatusLabels: Record<ContentReport['status'], string> = { PENDING: '待处理', UPHELD: '举报成立', DISMISSED: '已驳回' };
