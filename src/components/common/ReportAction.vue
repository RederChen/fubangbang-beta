<template>
  <div v-if="!isOwner" class="report-entry">
    <button type="button" class="report-open" @click="openReport">举报此内容</button>
    <AppDialog :open="open" title="举报内容" @close="close">
      <section v-if="receipt" class="report-receipt" role="status">
        <h3>{{ receipt.created ? '举报已提交' : '已提交过该内容' }}</h3>
        <p>记录编号 #{{ receipt.report.id }}，{{ reportStatusLabels[receipt.report.status] }}</p>
        <p class="report-target">{{ receipt.report.target_title }}</p>
        <p>记录已保存，可在“我的举报”查看。举报不会自动下架内容。</p>
        <RouterLink class="report-primary" :to="{ path: '/my-reports', query: { from: route.fullPath } }">查看我的举报</RouterLink>
        <button type="button" class="report-secondary" @click="close">完成</button>
      </section>
      <form v-else class="report-form" novalidate @submit.prevent="send">
        <p class="report-target">举报对象：{{ title }}</p>
        <p class="report-hint">请选择原因并如实说明，请勿填写密码等敏感信息。</p>
        <p v-if="loadingReasons" role="status">正在加载举报原因…</p>
        <div v-if="reasonsError" class="report-error" role="alert">
          <p>{{ reasonsError }}</p><button type="button" class="report-secondary" @click="loadReasons">重新加载原因</button>
        </div>
        <fieldset v-if="reasons.length && !reasonsError" :disabled="sending">
          <legend>举报原因（必选）</legend>
          <div class="report-reasons">
            <label v-for="item in reasons" :key="item.value" :class="{ selected: reason === item.value }">
              <input v-model="reason" type="radio" :name="`report-${kind}-${targetId}`" :value="item.value" />
              <span>{{ item.label }}</span>
            </label>
          </div>
        </fieldset>
        <label class="report-description">补充说明{{ reason === 'OTHER' ? '（至少 5 个字）' : '（选填）' }}
          <textarea v-model="description" aria-label="举报说明" rows="4" maxlength="1000" :disabled="sending" placeholder="描述具体问题，最多 1000 字" />
        </label>
        <p class="report-count">{{ description.length }} / 1000</p>
        <p v-if="error" class="report-error" role="alert">{{ error }}</p>
        <footer class="report-actions">
          <button type="button" class="report-secondary" :disabled="sending" @click="close">取消</button>
          <button type="submit" class="report-primary" :disabled="sending || loadingReasons || Boolean(reasonsError) || !reasons.length">{{ sending ? '正在提交…' : '提交举报' }}</button>
        </footer>
      </form>
    </AppDialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getReportReasons, submitReport, reportStatusLabels, type ContentReport, type ReportReason, type ReportTarget } from '../../api/report';
import { errorMessage } from '../../api/request';
import { useUserStore } from '../../stores/user';
import AppDialog from './AppDialog.vue';

const props = defineProps<{ kind: ReportTarget; targetId: number; title: string; ownerId?: number }>();
const route = useRoute(), router = useRouter(), session = useUserStore();
const isOwner = computed(() => Boolean(session.user && props.ownerId && session.user.id === props.ownerId));
const open = ref(false), reason = ref(''), description = ref(''), error = ref('');
const loadingReasons = ref(false), reasonsError = ref(''), reasons = ref<ReportReason[]>([]), sending = ref(false);
const receipt = ref<{ created: boolean; report: ContentReport } | null>(null);
let requestVersion = 0, reasonsController: AbortController | undefined, submitController: AbortController | undefined;
function loginIfNeeded() {
  if (session.isLoggedIn) return false;
  void router.push({ path: '/login', query: { redirect: route.fullPath } }); return true;
}
function openReport() {
  if (loginIfNeeded()) return;
  open.value = true; error.value = ''; reason.value = ''; description.value = ''; receipt.value = null;
  if (!reasons.value.length || reasonsError.value) void loadReasons();
}
function close() { if (!sending.value) open.value = false; }
async function loadReasons() {
  reasonsController?.abort(); const controller = new AbortController(); reasonsController = controller;
  loadingReasons.value = true; reasonsError.value = '';
  try { const data = await getReportReasons(controller.signal); if (!controller.signal.aborted) reasons.value = data; }
  catch (e) { if (!controller.signal.aborted) reasonsError.value = errorMessage(e); }
  finally { if (!controller.signal.aborted) loadingReasons.value = false; }
}
async function send() {
  if (sending.value || loginIfNeeded()) return;
  error.value = '';
  if (!reasons.value.some(item => item.value === reason.value)) { error.value = '请选择举报原因'; return; }
  const detail = description.value.trim();
  if (reason.value === 'OTHER' && [...detail].length < 5) { error.value = '选择其他问题时，请填写至少 5 个字的说明'; return; }
  const current = ++requestVersion;
  submitController = new AbortController(); sending.value = true;
  try {
    const saved = await submitReport({ target_type: props.kind, target_id: props.targetId, reason: reason.value, description: detail }, submitController.signal);
    if (current === requestVersion) receipt.value = saved;
  } catch (e) { if (current === requestVersion) error.value = errorMessage(e); }
  finally { if (current === requestVersion) sending.value = false; }
}
onUnmounted(() => { requestVersion++; reasonsController?.abort(); submitController?.abort(); });
</script>

<style scoped>
.report-entry { margin-top: var(--space-sm); }
.report-open, .report-primary, .report-secondary { min-height: 44px; padding: var(--space-sm) var(--space-md); border-radius: var(--radius-md); font: inherit; display: inline-flex; align-items: center; justify-content: center; }
.report-open { color: var(--color-text-secondary); text-decoration: underline; }
.report-primary { background: var(--color-primary-dark); color: var(--color-bg-card); }
.report-secondary { background: var(--color-bg-subtle); color: var(--color-text-main); }
.report-target { overflow-wrap: anywhere; font-weight: 600; }
.report-hint, .report-count { color: var(--color-text-secondary); font-size: var(--font-size-sm); }
fieldset { min-width: 0; border: 0; padding: 0; margin: var(--space-base) 0; }
.report-reasons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-sm); margin-top: var(--space-sm); }
.report-reasons label { display: flex; align-items: center; gap: var(--space-xs); min-height: 44px; padding: var(--space-sm); border: 1px solid var(--color-border-regular); border-radius: var(--radius-md); overflow-wrap: anywhere; cursor: pointer; }
.report-reasons label.selected { border-color: var(--color-primary-dark); background: var(--color-primary-light); }
.report-reasons input { flex-shrink: 0; accent-color: var(--color-primary-dark); }
.report-description { display: flex; flex-direction: column; gap: var(--space-sm); }
textarea { width: 100%; min-width: 0; padding: var(--space-sm); resize: vertical; border: 1px solid var(--color-border-regular); border-radius: var(--radius-md); background: var(--color-bg-card); color: var(--color-text-main); font: inherit; }
.report-count { text-align: right; }
.report-error { color: var(--color-price-sub); overflow-wrap: anywhere; }
.report-actions { display: flex; gap: var(--space-sm); position: sticky; bottom: calc(-1 * var(--space-lg)); padding: var(--space-md) 0; background: var(--color-bg-card); }
.report-actions button { flex: 1; }
.report-receipt { display: flex; flex-direction: column; gap: var(--space-md); }
button:disabled { opacity: .6; cursor: wait; }
</style>
