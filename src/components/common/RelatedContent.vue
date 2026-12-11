<template>
  <section class="related-content" :aria-label="heading" :aria-busy="loading" :data-source-id="sourceId" :data-kind="kind">
    <header class="related-heading"><h2>{{ heading }}</h2><span>共同主题</span></header>
    <p class="related-hint">{{ kind === 'product' ? '看看同学分享的相关经验。' : '寻找同一主题下正在出售或求购的物品。' }}</p>
    <p v-if="loading" class="related-state" role="status">正在查找相关内容…</p>
    <div v-else-if="error" class="related-state" role="alert"><p>{{ error }}</p><button type="button" @click="load">重新加载</button></div>
    <p v-else-if="!entries.length" class="related-state">{{ tags?.length ? '暂时没有匹配的内容，稍后再来看看。' : '当前内容尚未添加共享标签，暂时没有关联推荐。' }}</p>
    <div v-else class="related-items">
      <RouterLink v-for="entry in entries" :key="entry.id" :to="relatedDestination(entry.path, route)" class="related-card">
        <img v-if="entry.image" :src="entry.image" alt="" loading="lazy" />
        <div class="related-card-body"><h3>{{ entry.title }}</h3><p class="related-summary">{{ entry.summary }}</p><TagList :tags="entry.tags" /><p class="related-meta">{{ entry.meta }} <span aria-hidden="true">›</span></p></div>
      </RouterLink>
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getRelatedGuides, getRelatedProducts } from '../../api/related';
import { errorMessage } from '../../api/request';
import { hasProductImage, productPriceLabel } from '../../api/product';
import { relatedDestination } from '../../composables/detailNavigation';
import type { ForumPost, Product, SharedTag } from '../../types';
import TagList from './TagList.vue';

const props = defineProps<{ kind: 'product' | 'post'; sourceId: number; tags?: SharedTag[] }>();
const route = useRoute();
const heading = computed(() => props.kind === 'product' ? '相关攻略' : '相关闲置与求购');
const items = ref<(Product | ForumPost)[]>([]), loading = ref(false), error = ref('');
const entries = computed(() => items.value.map(item => {
  const tags = item.tags?.filter(tag => props.tags?.some(source => source.id === tag.id)) || [];
  if ('seller' in item) return { id: item.id, title: item.title, summary: item.description || item.category,
    image: hasProductImage(item) ? item.image_url : '', tags, path: `/product/${item.id}`,
    meta: `${productPriceLabel(item)}，${item.post_type === 'WANTED' ? '求购中' : '出售中'}` };
  return { id: item.id, title: item.title, summary: item.summary, image: item.image_url, tags,
    path: `/forum/${item.id}`, meta: `${item.author.name}，${item.category || item.tag}` };
}));
let sequence = 0, controller: AbortController | undefined;
async function load() {
  const current = ++sequence; controller?.abort(); controller = new AbortController();
  loading.value = true; error.value = ''; items.value = [];
  try {
    const rows = props.kind === 'product' ? await getRelatedGuides(props.sourceId, controller.signal) : await getRelatedProducts(props.sourceId, controller.signal);
    if (current === sequence) items.value = rows;
  } catch (e) { if (current === sequence) error.value = errorMessage(e); }
  finally { if (current === sequence) loading.value = false; }
}
watch(() => [props.kind, props.sourceId, props.tags?.map(tag => tag.id).join(',')], () => void load(), { immediate: true });
onUnmounted(() => { sequence++; controller?.abort(); });
</script>
<style scoped>
.related-content { flex-shrink: 0; margin: 0 16px 16px; padding: 16px; border: 1px solid #e6eee7; border-radius: 16px; background: #fff; color: #1e293b; min-width: 0; overflow-wrap: anywhere; }
.related-heading { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
.related-heading h2 { margin: 0; font-size: var(--font-size-lg); line-height: 1.5; }
.related-heading > span { font-size: var(--font-size-sm); color: #237142; background: #edf9ef; border-radius: 8px; padding: 3px 7px; }
.related-hint, .related-state { font-size: var(--font-size-sm); color: #64748b; line-height: 1.7; margin: 8px 0 0; }
.related-state { padding: 12px; border-radius: 10px; background: #f7faf8; }
.related-state button { min-height: 44px; padding: 6px 12px; color: #168642; }
.related-items { display: grid; gap: 10px; margin-top: 12px; }
.related-card { display: flex; align-items: flex-start; gap: 10px; min-width: 0; min-height: 44px; padding: 12px; border: 1px solid #e6eee7; border-radius: 12px; color: inherit; text-decoration: none; background: #fbfdfb; }
.related-card > img { width: 56px; height: 56px; object-fit: cover; border-radius: 8px; flex-shrink: 0; }
.related-card-body { min-width: 0; flex: 1; }
.related-card h3 { font-size: var(--font-size-md); line-height: 1.5; margin: 0 0 4px; }
.related-summary { margin: 0; font-size: var(--font-size-sm); color: #64748b; line-height: 1.6; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
.related-meta { font-size: var(--font-size-sm); margin: 6px 0 0; color: #237142; line-height: 1.6; }
.related-meta span { float: right; }
.related-card:focus-visible, .related-state button:focus-visible { outline: 2px solid #168642; outline-offset: 2px; }
</style>
