<template>
  <div class="my-reports-page">
    <header class="reports-header"><RouterLink :to="back">{{ back.startsWith('/product/') || /^\/forum\/\d/.test(back) ? '返回详情' : '返回我的' }}</RouterLink><h1>我的举报</h1><button @click="load">刷新记录</button></header>
    <p class="reports-note">仅展示你提交的记录。“待处理”表示已保存，尚未完成审核。</p>
    <RequestState v-if="loading || error" :loading="loading" :error="error" @retry="load" />
    <template v-else>
      <p v-if="!items.length" class="reports-empty">还没有举报记录。发现问题时，可在物品或攻略详情中提交举报。</p>
      <article v-for="item in items" :key="item.id" class="report-card" :data-report-id="item.id">
        <div class="report-card-heading"><strong>#{{ item.id }}，{{ item.target_type === 'PRODUCT' ? '物品举报' : '攻略举报' }}</strong><span class="report-status">{{ reportStatusLabels[item.status] }}</span></div>
        <h2>{{ item.target_title }}</h2>
        <p>原因：{{ reasonLabels[item.reason] || item.reason }}</p>
        <p v-if="item.description" class="report-saved-description">{{ item.description }}</p>
        <time>{{ forumDate(item.created_at) }}</time>
        <div v-if="item.processing_note" class="report-result"><strong>处理说明</strong><p class="report-saved-description">{{ item.processing_note }}</p><time>{{ forumDate(item.reviewed_at || '') }}</time></div>
        <RouterLink v-if="item.target_exists && !item.target_hidden" class="report-content-link" :to="{ path: `/${item.target_type === 'PRODUCT' ? 'product' : 'forum'}/${item.target_id}`, query: { from: route.path + (page > 1 ? `?page=${page}` : '') } }">查看原内容</RouterLink>
        <p v-else-if="item.target_hidden" class="reports-note">原内容已下架，举报及处理记录仍保留。</p>
        <p v-else class="reports-note">原内容已删除，举报记录仍保留。</p>
      </article>
      <nav v-if="total > 10" class="reports-pagination" aria-label="举报记录分页">
        <button :disabled="page <= 1" @click="changePage(page - 1)">上一页</button><span>第 {{ page }} / {{ Math.max(1, Math.ceil(total / 10)) }} 页</span><button :disabled="page * 10 >= total" @click="changePage(page + 1)">下一页</button>
      </nav>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getMyReports, reasonLabels, reportStatusLabels, type ContentReport } from '../api/report';
import { forumDate } from '../api/forum';
import { errorMessage } from '../api/request';
import RequestState from '../components/common/RequestState.vue';

const route = useRoute(), router = useRouter();
const items = ref<ContentReport[]>([]), total = ref(0), loading = ref(false), error = ref('');
const page = computed(() => { const n = Number(route.query.page || 1); return Number.isSafeInteger(n) && n > 0 ? n : 1; });
const back = computed(() => {
  const from = route.query.from;
  if (typeof from !== 'string' || from.length > 1600 || !from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return '/profile';
  const url = new URL(from, 'https://local.invalid');
  if (url.origin !== 'https://local.invalid' || !/^\/(product|forum)\/[1-9]\d*$/.test(url.pathname)) return '/profile';
  return url.pathname + url.search;
});
let controller: AbortController | undefined;
async function load() {
  controller?.abort(); const current = new AbortController(); controller = current;
  loading.value = true; error.value = ''; items.value = [];
  try {
    const data = await getMyReports(page.value, current.signal);
    if (current.signal.aborted) return;
    if (!data.items.length && data.total > 0 && page.value > Math.ceil(data.total / 10)) { void changePage(Math.ceil(data.total / 10)); return; }
    items.value = data.items; total.value = data.total;
  } catch (e) { if (!current.signal.aborted) error.value = errorMessage(e); }
  finally { if (!current.signal.aborted) loading.value = false; }
}
function changePage(value: number) { return router.push({ path: '/my-reports', query: { ...(back.value !== '/profile' ? { from: back.value } : {}), ...(value > 1 ? { page: value } : {}) } }); }
watch(() => route.fullPath, () => void load(), { immediate: true });
onUnmounted(() => controller?.abort());
</script>

<style scoped>
.my-reports-page { padding: var(--space-base); padding-bottom: 76px; min-height: 100%; }
.reports-header { display: flex; align-items: center; gap: var(--space-base); flex-wrap: wrap; }
.reports-header a, .report-content-link, .reports-pagination button { display: inline-flex; min-height: 44px; align-items: center; padding: var(--space-sm); color: var(--color-primary-dark); }
.reports-header button { min-height: 44px; color: var(--color-primary-dark); padding: 8px; }
.report-result { border-top: 1px solid var(--color-border-regular); margin-top: 8px; padding-top: 8px; }
h1 { font-size: var(--font-size-xl); } h2 { font-size: var(--font-size-lg); overflow-wrap: anywhere; }
.reports-note, time, .reports-empty { color: var(--color-text-secondary); line-height: 1.8; }
.reports-note { margin: var(--space-md) 0; } .reports-empty { margin: var(--space-xl) 0; }
.report-card { margin-top: var(--space-md); padding: var(--space-base); background: var(--color-bg-card); border: 1px solid var(--color-border-regular); border-radius: var(--radius-lg); line-height: 1.8; overflow-wrap: anywhere; }
.report-card-heading { display: flex; justify-content: space-between; gap: var(--space-sm); flex-wrap: wrap; }
.report-status { color: var(--color-primary-dark); background: var(--color-primary-light); border-radius: var(--radius-pill); padding: 0 var(--space-sm); }
.report-saved-description { white-space: pre-wrap; } time { display: block; font-size: var(--font-size-sm); }
.reports-pagination { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: var(--space-sm); margin-top: var(--space-base); }
button:disabled { opacity: .5; }
</style>
