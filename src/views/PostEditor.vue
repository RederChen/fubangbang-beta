<template>
  <div class="forum-page forum-editor-page">
    <header class="forum-heading"><RouterLink :to="id ? { path: `/forum/${id}`, query: detailContext(route.query) } : listReturn(route.query.from) || '/forum'">返回</RouterLink><h1>{{ id ? '编辑帖子' : '写帖子' }}</h1></header>
    <div class="forum-editor-body">
    <RequestState v-if="loading || loadError" :loading="loading" :error="loadError" @retry="load" />
    <form v-else id="forum-post-editor-form" class="forum-panel" :aria-busy="saving" @submit.prevent="submit">
      <fieldset :disabled="saving || uploading">
        <label class="forum-field">标题<input v-model="form.title" aria-label="帖子标题" maxlength="120" required placeholder="你想分享什么校园经验？" /></label>
        <label class="forum-field">分类<select v-model="form.category" aria-label="帖子分类"><option v-for="cat in forumCategories" :key="cat">{{ cat }}</option></select></label>
        <label class="forum-field">正文<textarea v-model="form.content" aria-label="帖子正文" maxlength="10000" rows="6" required placeholder="写下具体的经验、地点或实用建议…" /></label>
        <p class="forum-count">{{ form.content.length }} / 10000</p>
        <TagPicker v-model="selectedTags" :disabled="saving || uploading" />
        <label class="forum-field">帖子图片（选填，{{ photoList.length }}/6）<input ref="fileInputRef" type="file" multiple accept="image/jpeg,image/png,image/webp" aria-label="帖子图片" @change="onFilesSelected" /></label>
        <p class="forum-subtitle">最多6张，支持JPEG、PNG或WebP，每张不超过5 MB。正文以纯文本保存。</p>
        <p v-if="photoList.length" id="post-photo-order-help" class="forum-subtitle post-photo-order-help">按编号从左到右、从上到下浏览。点击“前移”或“后移”调整顺序，第一张自动作为封面。</p>
        <div class="post-photo-grid" :aria-describedby="photoList.length ? 'post-photo-order-help' : undefined">
          <figure v-for="(photo, index) in photoList" :key="photo.url" class="post-photo">
            <img :src="photo.url" :alt="`帖子图片${index + 1}`" class="forum-cover post-photo-img" />
            <figcaption>{{ index === 0 ? '第1张（封面）' : `第${index + 1}张` }}</figcaption>
            <div class="post-photo-actions">
              <button type="button" class="forum-button post-move-prev" :disabled="index === 0" :aria-label="`前移帖子图片${index + 1}`" @click="reorderPhoto(index, -1)">前移</button>
              <button type="button" class="forum-button post-move-next" :disabled="index === photoList.length - 1" :aria-label="`后移帖子图片${index + 1}`" @click="reorderPhoto(index, 1)">后移</button>
              <button type="button" class="forum-button post-set-cover" :disabled="index === 0" :aria-label="`将帖子图片${index + 1}设为封面`" @click="reorderPhoto(index, -index)">{{ index === 0 ? '当前封面' : '设为封面' }}</button>
              <button type="button" class="forum-button danger post-remove-image" :aria-label="`删除帖子图片${index + 1}`" @click="removePhoto(index)">删除</button>
            </div>
          </figure>
        </div>
      </fieldset>
      <p v-if="!id" class="forum-subtitle">草稿只保存在当前浏览器中，发布成功后清除。离开前可先存草稿。</p>
    </form>
    </div>
    <div v-if="uploading || error || message" class="forum-editor-feedback">
      <p v-if="uploading" role="status">图片上传中…</p><p v-if="error" class="forum-error" role="alert">{{ error }}</p><p v-if="message" class="forum-success" role="status">{{ message }}</p>
    </div>
    <footer v-if="!loading && !loadError" class="forum-editor-footer">
      <button v-if="!id" class="forum-button" type="button" :disabled="saving || uploading" @click="saveDraft">存草稿</button>
      <button class="forum-button primary" form="forum-post-editor-form" type="submit" :disabled="saving || uploading || !form.title.trim() || !form.content.trim()">{{ saving ? '保存中…' : id ? '保存修改' : '发布帖子' }}</button>
    </footer>
  </div>
</template>
<script setup lang="ts">
import { computed, reactive, ref, watch, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '../stores/user';
import { forumCategories, getForumPost, saveForumPost } from '../api/forum';
import { useProductCover } from '../composables/useProductCover';
import { errorMessage } from '../api/request';
import type { ForumPostPayload } from '../types';
import RequestState from '../components/common/RequestState.vue';
import TagPicker from '../components/common/TagPicker.vue';
import { detailContext, listReturn } from '../composables/detailNavigation';
import '../styles/forum.css';
const route = useRoute(), router = useRouter(), session = useUserStore();
const id = computed(() => route.params.id ? String(route.params.id) : undefined);
const draftKey = computed(() => `campuslink:forum-draft:${session.user?.id}`);
const form = reactive<ForumPostPayload>({ title: '', content: '', category: '生活', image_url: '' });
const selectedTags = ref<number[]>([]);
const loading = ref(false), loadError = ref(''), saving = ref(false), error = ref(''), message = ref('');
let version = 0;
const fileInputRef = ref<HTMLInputElement | null>(null);
const { photoList, uploading, setImages, movePhoto, removePhoto, onFilesSelected } = useProductCover({ fileInputRef, isSubmitting: saving, error, maxImagesMessage: '每篇帖子最多上传6张图片', getVersion: () => version });
function imagePayload() { return { image_url: photoList.value[0]?.url || '', image_urls: photoList.value.map(photo => photo.url) }; }
function reorderPhoto(index: number, delta: number) {
  if (saving.value || uploading.value) return;
  movePhoto(index, delta);
  message.value = id.value ? '图片顺序已调整，点击“保存修改”后生效' : '图片顺序已调整，请存草稿或发布帖子';
}
async function load() {
  const current = ++version; loadError.value = ''; error.value = ''; message.value = ''; loading.value = true;
  Object.assign(form, { title: '', content: '', category: '生活', image_url: '' });
  selectedTags.value = [];
  setImages([]);
  try {
    if (id.value) {
      const post = await getForumPost(id.value);
      if (current !== version) return;
      if (post.author.id !== session.user?.id) throw new Error('只能编辑自己发布的帖子');
      Object.assign(form, { title: post.title, content: post.content || '', category: post.category, image_url: post.image_url });
      selectedTags.value = (post.tags || []).map(tag => tag.id);
      setImages(post.image_urls?.length ? post.image_urls : post.image_url ? [post.image_url] : []);
    } else {
      const draft = JSON.parse(localStorage.getItem(draftKey.value) || 'null');
      if (draft && typeof draft.title === 'string' && typeof draft.content === 'string' && forumCategories.includes(draft.category)) {
        Object.assign(form, { title: draft.title.slice(0, 120), content: draft.content.slice(0, 10000), category: draft.category, image_url: typeof draft.image_url === 'string' && /^\/api\/uploads\/[a-f0-9]{32}\.webp$/.test(draft.image_url) ? draft.image_url : '' });
        message.value = '已恢复本机草稿';
        const images = Array.isArray(draft.image_urls) ? draft.image_urls : [draft.image_url];
        setImages(images.filter((url: unknown): url is string => typeof url === 'string' && /^\/api\/uploads\/[a-f0-9]{32}\.webp$/.test(url)));
        selectedTags.value = Array.isArray(draft.tag_ids) ? [...new Set(draft.tag_ids.filter((id: unknown) => typeof id === 'number' && Number.isInteger(id) && id > 0))].slice(0, 3) as number[] : [];
      }
    }
  } catch (e) { if (current === version) { if (id.value) loadError.value = errorMessage(e); else error.value = '无法读取本机草稿，可以直接写新帖子'; } }
  finally { if (current === version) loading.value = false; }
}
function saveDraft() {
  if (saving.value || uploading.value) return;
  error.value = '';
  try { localStorage.setItem(draftKey.value, JSON.stringify({ ...form, ...imagePayload(), tag_ids: selectedTags.value })); message.value = '草稿已保存'; }
  catch { error.value = '浏览器存储不可用，草稿未保存'; }
}
async function submit() {
  if (saving.value || uploading.value || !form.title.trim() || !form.content.trim()) return;
  saving.value = true; error.value = ''; message.value = '';
  try {
    const post = await saveForumPost({ ...form, ...imagePayload(), title: form.title.trim(), content: form.content.trim(), tag_ids: selectedTags.value }, id.value);
    if (!id.value) { try { localStorage.removeItem(draftKey.value); } catch { /* The server save already succeeded. */ } }
    await router.replace({ path: `/forum/${post.id}`, query: detailContext(route.query) });
  } catch (e) { error.value = errorMessage(e); }
  finally { saving.value = false; }
}
watch(id, () => void load(), { immediate: true });
onUnmounted(() => version++);
</script>
<style scoped>
.post-photo-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
.post-photo-order-help { line-height:1.7; }
.post-photo { min-width:0; border:1px solid var(--color-border-regular); border-radius:var(--radius-md); overflow:hidden; }
.post-photo-img { display:block; width:100%; aspect-ratio:1; height:auto; max-height:none; object-fit:cover; margin:0; border-radius:0; }
.post-photo figcaption { text-align:center; font-size:var(--font-size-sm); padding:4px; color:var(--color-primary-dark); }
.post-photo button { width:100%; padding:4px; font-size:var(--font-size-sm); border-radius:0; }
.post-photo-actions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1px; background:var(--color-border-light); }
.post-photo button:disabled { opacity:.45; cursor:default; }
.forum-editor-page { height: 100%; min-height: 0; padding: 0; display: flex; flex-direction: column; overflow: hidden; }
.forum-editor-page > .forum-heading { flex-shrink: 0; margin: 0; padding: 10px 16px; min-height: 56px; }
.forum-editor-body { flex: 1; min-height: 0; overflow-y: auto; overflow-x: hidden; padding: 12px 16px; overscroll-behavior: contain; }
.forum-editor-body .forum-panel { margin-bottom: 0; }
.forum-editor-body textarea { min-height: 160px; max-height: 320px; }
.forum-editor-footer { flex-shrink: 0; display: flex; gap: 12px; padding: 10px 16px max(10px, env(safe-area-inset-bottom)); border-top: 1px solid #e6ece6; background: #fff; }
.forum-editor-footer button { min-height: 44px; }
.forum-editor-footer .primary { flex: 1; }
.forum-editor-feedback { flex-shrink: 0; max-height: 88px; overflow-y: auto; padding: 8px 16px; font-size: var(--font-size-md); }
fieldset { min-width: 0; border: 0; padding: 0; margin: 0; }
</style>
