# Issue 9 - Corrective Code

Issue remediation responsibility supplied by the team: **Chen Haoyang**. Discovery: **Testing Group**. Code-test reproduction/verification: **Chen Junjie**. Git authorship remains the authenticated committer. Codex assisted implementation and technical execution.

Source commit: https://github.com/RederChen/fubangbang-beta/commit/bc4f564b44c4cd41c885889f9c6ef5316778729a

Baseline: `8e72b50`. [Exact applicable patch](layout-fix.patch). Apply it to the baseline with `git apply layout-fix.patch`; it is already included in the runnable delivery, so do not apply it there again. The code archive is not a standalone runnable application.

## Changed files

| File | Purpose |
| --- | --- |
| `scripts/test_layout_e2e.js` | Regression/reproduction coverage |
| `scripts/test_layout_reproduction.js` | Regression/reproduction coverage |
| `scripts/test_sprint2_e2e.js` | Regression/reproduction coverage |
| `src/App.vue` | Corrective layout/component implementation |
| `src/components/common/AppDialog.vue` | Corrective layout/component implementation |
| `src/components/common/FilterSelect.vue` | Corrective layout/component implementation |
| `src/components/common/TagFilter.vue` | Corrective layout/component implementation |
| `src/components/home/FeatureEntryCard.vue` | Corrective layout/component implementation |
| `src/views/IdleMarket.vue` | Corrective layout/component implementation |
| `src/views/PostEditor.vue` | Corrective layout/component implementation |

## src/App.vue

```vue
.app-scroll-viewport {
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  -webkit-overflow-scrolling: touch;
  display: flex;
  flex-direction: column;
  position: relative;
  overscroll-behavior: contain;
}

/* 二级页面将独立滚动委托给内部组件容器 */
.app-scroll-viewport.is-subpage {
  /* Natural-height detail pages need the same scroll fallback as main pages. */
  overflow-y: auto;
}
```

## src/components/common/AppDialog.vue

```vue
<template>
  <Teleport to="body">
    <dialog ref="dialog" class="app-dialog" @cancel.prevent="$emit('close')" @click="onBackdrop">
      <header><h2>{{ title }}</h2><button type="button" aria-label="关闭对话框" @click="$emit('close')">✕</button></header>
      <slot />
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick, onUnmounted } from 'vue';
const props = defineProps<{ open: boolean; title: string }>();
const emit = defineEmits<{ close: [] }>();
const dialog = ref<HTMLDialogElement | null>(null);
watch(() => props.open, async (open) => {
  await nextTick();
  if (open && !dialog.value?.open) dialog.value?.showModal();
  else if (!open) dialog.value?.close();
}, { immediate: true });
function onBackdrop(event: MouseEvent) { if (event.target === dialog.value) emit('close'); }
onUnmounted(() => dialog.value?.close());
</script>

<style scoped>
.app-dialog { margin: auto; width: min(400px, calc(100vw - 32px)); max-height: 80vh; overflow-y: auto; overflow-x: hidden; overflow-wrap: anywhere; padding: var(--space-lg); border: 1px solid var(--color-border-regular); border-radius: var(--radius-xl); background: var(--color-bg-card); color: var(--color-text-main); line-height: 1.8; }
.app-dialog::backdrop { background: var(--color-dialog-backdrop); }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-base); }
h2 { font-size: var(--font-size-lg); }
header button { min-width: 44px; min-height: 44px; color: var(--color-text-secondary); }
</style>
```

## src/components/common/FilterSelect.vue

```vue
<template>
  <button ref="trigger" type="button" class="filter-select-trigger" :aria-label="label" :aria-expanded="open" :aria-controls="panelId" :data-value="modelValue" :disabled="disabled" @click="show">
    <span>{{ options.find(option => option.value === modelValue)?.label || options[0]?.label }}</span>
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
  </button>
  <Teleport to="#app-mobile-frame">
    <div v-if="open" class="filter-select-overlay" @click.self="close">
      <section :id="panelId" ref="panel" class="filter-select-sheet" role="dialog" aria-modal="true" :aria-labelledby="`${panelId}-title`" @keydown="keyDown">
        <header><h2 :id="`${panelId}-title`">{{ title }}</h2><button type="button" aria-label="关闭筛选面板" @click="close">关闭</button></header>
        <div class="filter-select-options">
          <button v-for="option in options" :key="option.value" type="button" class="filter-select-option" :data-value="option.value" :aria-pressed="modelValue === option.value" @click="choose(option.value)">{{ option.label }}</button>
        </div>
      </section>
    </div>
  </Teleport>
</template>
<script setup lang="ts">
import { nextTick, onUnmounted, ref, useId } from 'vue';
defineProps<{ modelValue: string; options: { value: string; label: string }[]; label: string; title: string; disabled?: boolean }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();
const panelId = `filter-${useId()}`;
const trigger = ref<HTMLButtonElement>(), panel = ref<HTMLElement>(), open = ref(false);
async function show() { open.value = true; document.addEventListener('keydown', escape); await nextTick(); (panel.value?.querySelector('[aria-pressed="true"]') as HTMLElement | null)?.focus(); }
async function close() { open.value = false; document.removeEventListener('keydown', escape); await nextTick(); trigger.value?.focus({ preventScroll: true }); }
function choose(value: string) { emit('update:modelValue', value); void close(); }
function escape(event: KeyboardEvent) { if (event.key === 'Escape') { event.preventDefault(); void close(); } }
function keyDown(event: KeyboardEvent) {
  if (event.key !== 'Tab') return;
  const buttons = Array.from(panel.value?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') || []);
  const first = buttons[0], last = buttons.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
}
onUnmounted(() => document.removeEventListener('keydown', escape));
</script>
<style scoped>
.filter-select-trigger { display: inline-flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 44px; min-width: 104px; max-width: 100%; padding: 9px 12px; border: 1px solid #dfece1; border-radius: 12px; background: #f4faf5; color: #237142; font: inherit; }
.filter-select-trigger span { overflow-wrap: anywhere; }
.filter-select-trigger svg { flex-shrink: 0; width: 14px; height: 14px; fill: none; stroke: currentColor; stroke-width: 1.5; }
.filter-select-overlay { position: absolute; inset: 0; z-index: 450; display: flex; align-items: flex-end; padding: 12px 12px max(12px, env(safe-area-inset-bottom)); background: #15251c66; }
.filter-select-sheet { width: 100%; max-height: 72%; min-height: 0; display: flex; flex-direction: column; padding: 16px; border-radius: 20px; background: white; box-shadow: 0 8px 32px #12281d26; }
.filter-select-sheet header { flex-shrink: 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-bottom: 12px; }
.filter-select-sheet h2 { font-size: 17px; color: #1e293b; }
.filter-select-sheet header button { min-width: 44px; min-height: 44px; color: #237142; font-size: 14px; }
.filter-select-options { min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.filter-select-option { min-height: 44px; padding: 10px 8px; border: 1px solid #e3eae4; border-radius: 12px; background: #f6f9f6; color: #425648; font-size: 14px; line-height: 1.5; overflow-wrap: anywhere; }
.filter-select-option[aria-pressed="true"] { border-color: #09b756; color: #008b3e; background: #eaf9ed; }
button:focus-visible { outline: 2px solid #008b3e; outline-offset: 2px; }
</style>
```

## src/components/common/TagFilter.vue

```vue
<template>
  <div class="tag-filter"><span>主题标签</span>
    <FilterSelect :model-value="modelValue" :options="options" label="按共享标签筛选" title="选择主题标签" :disabled="loading" @update:model-value="emit('update:modelValue', $event)" />
    <button v-if="error" type="button" @click="load">标签加载失败，重试</button>
  </div>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import FilterSelect from './FilterSelect.vue';
import { getTags } from '../../api/tags';
import type { SharedTag } from '../../types';
defineProps<{ modelValue: string }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();
const tags = ref<SharedTag[]>([]), loading = ref(false), error = ref(false);
async function load() { loading.value = true; error.value = false; try { tags.value = await getTags(); } catch { error.value = true; } finally { loading.value = false; } }
const options = computed(() => [{ value: '', label: '全部标签' }, ...tags.value.map(tag => ({ value: String(tag.id), label: tag.name }))]);
onMounted(load);
</script>
<style scoped>
.tag-filter { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #637268; margin: 8px 0; }
.tag-filter > button:last-child:not(.filter-select-trigger) { color: #a13b35; font-size: 12px; min-height: 44px; }
</style>
```

## src/components/home/FeatureEntryCard.vue

```vue
.title-row {
  display: flex;
  align-items: center;
  gap: 3px;
  margin-bottom: 2px;
  min-width: 0;
}

.card-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #1E293B;
  letter-spacing: -0.2px;
  min-width: 0;
  overflow-wrap: anywhere;
}

.arrow-icon {
  width: 13px;
  height: 13px;
  color: #475569;
  flex-shrink: 0;
}

.card-subtitle {
  font-size: 11px;
  color: #64748B;
  overflow-wrap: anywhere;
  line-height: 1.5;
  letter-spacing: -0.2px;
  font-weight: 400;
}
@media (max-width: 360px) {
  .icon-wrapper { width: 32px; height: 32px; margin-right: 6px; }
  .feature-entry-card { padding: 10px 8px; }
}
</style>
```

## src/views/IdleMarket.vue

```vue
        <div class="campus-switch"><span>校区</span><FilterSelect v-model="activeCampus" :options="campusOptions" label="校区筛选" title="选择校区" /></div>
import FilterSelect from '../components/common/FilterSelect.vue';
const campusOptions = [{ value: '', label: '全部校区' }, ...campusChoices.map(campus => ({ value: campus, label: campus }))];
```

## src/views/PostEditor.vue

```vue
<template>
  <div class="forum-page forum-editor-page">
    <header class="forum-heading"><RouterLink :to="id ? `/forum/${id}` : '/forum'">返回</RouterLink><h1>{{ id ? '编辑帖子' : '写帖子' }}</h1></header>
    <div class="forum-editor-body">
    <RequestState v-if="loading || loadError" :loading="loading" :error="loadError" @retry="load" />
    <form v-else id="forum-post-editor-form" class="forum-panel" :aria-busy="saving" @submit.prevent="submit">
      <fieldset :disabled="saving || uploading">
        <label class="forum-field">标题<input v-model="form.title" aria-label="帖子标题" maxlength="120" required placeholder="你想分享什么校园经验？" /></label>
        <label class="forum-field">分类<select v-model="form.category" aria-label="帖子分类"><option v-for="cat in forumCategories" :key="cat">{{ cat }}</option></select></label>
        <label class="forum-field">正文<textarea v-model="form.content" aria-label="帖子正文" maxlength="10000" rows="6" required placeholder="写下具体的经验、地点或实用建议…" /></label>
        <p class="forum-count">{{ form.content.length }} / 10000</p>
        <TagPicker v-model="selectedTags" :disabled="saving || uploading" />
        <label class="forum-field">封面（可选）<input type="file" accept="image/jpeg,image/png,image/webp" aria-label="帖子封面" @change="chooseImage" /></label>
        <p class="forum-subtitle">支持一张 JPEG、PNG 或 WebP 图片，大小不超过 5 MB。正文以纯文本保存。</p>
        <img v-if="form.image_url" :src="form.image_url" alt="帖子封面预览" class="forum-cover" />
        <button v-if="form.image_url" class="forum-button" type="button" @click="form.image_url = ''">移除封面</button>
      </fieldset>
      <p v-if="!id" class="forum-subtitle">草稿只保存在当前浏览器中，发布成功后清除。离开前可先存草稿。</p>
    </form>
    </div>
    <div v-if="uploading || error || message" class="forum-editor-feedback">
      <p v-if="uploading" role="status">封面上传中…</p><p v-if="error" class="forum-error" role="alert">{{ error }}</p><p v-if="message" class="forum-success" role="status">{{ message }}</p>
    </div>
    <footer v-if="!loading && !loadError" class="forum-editor-footer">
      <button v-if="!id" class="forum-button" type="button" :disabled="saving || uploading" @click="saveDraft">存草稿</button>
      <button class="forum-button primary" form="forum-post-editor-form" type="submit" :disabled="saving || uploading || !form.title.trim() || !form.content.trim()">{{ saving ? '保存中…' : id ? '保存修改' : '发布帖子' }}</button>
    </footer>
  </div>
</template>
<style scoped>
.forum-editor-page { height: 100%; min-height: 0; padding: 0; display: flex; flex-direction: column; overflow: hidden; }
.forum-editor-page > .forum-heading { flex-shrink: 0; margin: 0; padding: 10px 16px; min-height: 56px; }
.forum-editor-body { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 12px 16px; overscroll-behavior: contain; }
.forum-editor-body .forum-panel { margin-bottom: 0; }
.forum-editor-body textarea { min-height: 160px; max-height: 320px; }
.forum-editor-footer { flex-shrink: 0; display: flex; gap: 12px; padding: 10px 16px max(10px, env(safe-area-inset-bottom)); border-top: 1px solid #e6ece6; background: #fff; }
.forum-editor-footer button { min-height: 44px; }
.forum-editor-footer .primary { flex: 1; }
.forum-editor-feedback { flex-shrink: 0; max-height: 88px; overflow-y: auto; padding: 8px 16px; font-size: 13px; }
fieldset { min-width: 0; border: 0; padding: 0; margin: 0; }
</style>
```

Full changed files and test scripts are under `source/` in the code ZIP. See TEST_REPORT_EN.md for validation and limits.
