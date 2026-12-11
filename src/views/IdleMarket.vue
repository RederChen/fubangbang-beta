<template>
  <div class="idle-market-page">
    <!-- 顶部状态栏及导航 -->
    <header class="page-top-bar">
      <div class="top-title-row">
        <h2 class="page-main-title">闲置与求购</h2>
        <div class="campus-switch"><span>交易校区</span><FilterSelect v-model="activeCampus" :options="campusOptions" label="校区筛选" title="选择交易校区" /></div>
      </div>
      <p class="campus-scope">校区仅筛选物品的交易地点，攻略面向全校共享。</p>

      <TagFilter :model-value="activeTag" @update:model-value="updateFilters({ tag_id: $event || undefined })" />
      <form class="market-search" @submit.prevent="search">
        <input v-model="keyword" aria-label="搜索闲置" placeholder="搜索商品名称或描述" maxlength="120" />
        <button type="submit">搜索</button>
      </form>
      <div class="post-type-tabs" aria-label="信息类型筛选">
        <button v-for="choice in typeChoices" :key="choice.value" type="button" :aria-pressed="activeType === choice.value" @click="changeType(choice.value)">{{ choice.label }}</button>
      </div>
      <nav class="category-tabs-wrapper" aria-label="商品分类">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="cat-tab-pill"
          :class="{ 'is-active': activeCategory === cat }"
          :aria-pressed="activeCategory === cat"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </nav>

      <!-- 排序过滤条 -->
      <div class="filter-bar">
        <span class="result-count">已加载 {{ filteredList.length }} 条{{ activeType === 'WANTED' ? '求购' : '闲置与求购' }}信息</span>
        <div class="sort-options">
          <button
            class="sort-btn"
            :class="{ 'is-active': sortBy === 'latest' }"
            @click="sortBy = 'latest'"
          >
            最新
          </button>
          <span class="sort-divider">|</span>
          <button
            class="sort-btn"
            :class="{ 'is-active': sortBy === 'price-asc' }"
            @click="sortBy = 'price-asc'"
          >
            价格从低到高
          </button>
        </div>
      </div>
    </header>

    <!-- 商品双列网格 -->
    <main class="products-grid-container">
      <RequestState v-if="loading || loadError" :loading="loading" :error="loadError" @retry="load(false)" />
      <div v-else-if="filteredList.length > 0" class="products-grid">
        <ProductCard
          v-for="item in filteredList"
          :key="item.id"
          :product="item"
          layout-mode="grid"
          @click="handleProductClick"
        />
      </div>
      <div v-else class="empty-state">
        <div class="empty-icon">📦</div>
        <p>当前筛选下暂无{{ activeType === 'WANTED' ? '求购信息' : '闲置商品或求购信息' }}</p>
        <button class="reset-btn" @click="router.replace('/idle')">清除筛选，查看全部信息</button>
      </div>
      <button v-if="hasMore && !loadError" type="button" class="load-more" :disabled="loading" @click="load(true)">加载更多</button>
    </main>

    <!-- 浮动快速发布闲置原型按钮 -->
    <Teleport to="#app-mobile-frame">
      <button class="fab-publish-btn" @click="handlePublish">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="fab-icon">
          <line x1="12" y1="5" x2="12" y2="19" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="5" y1="12" x2="19" y2="12" stroke-width="2.5" stroke-linecap="round"/>
        </svg>
        <span>发布</span>
      </button>
    </Teleport>

    <!-- 原型提示 Toast -->
    <Teleport to="#app-mobile-frame">
      <Transition name="toast">
        <div v-if="toastMessage" class="prototype-toast">
          {{ toastMessage }}
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import ProductCard from '../components/product/ProductCard.vue';
import RequestState from '../components/common/RequestState.vue';
import TagFilter from '../components/common/TagFilter.vue';
import FilterSelect from '../components/common/FilterSelect.vue';
import { campusChoices, validCampus } from '../api/campus';
import { getProductList, productCategories } from '../api/product';
import { errorMessage } from '../api/request';
import type { Product, ProductType } from '../types';
const router = useRouter();
const route = useRoute();
const campusOptions = [{ value: '', label: '全部校区' }, ...campusChoices.map(campus => ({ value: campus, label: campus }))];
const typeChoices = [{ value: '', label: '全部信息' }, { value: 'SELLING', label: '出售' }, { value: 'WANTED', label: '求购' }] as const;
const activeType = computed<ProductType | ''>(() => route.query.post_type === 'WANTED' ? 'WANTED' : route.query.post_type === 'SELLING' ? 'SELLING' : '');
function changeType(value: ProductType | '') { void router.replace({ path: '/idle', query: { ...route.query, post_type: value || undefined } }); }
const categories = ['全部', ...productCategories];
function updateFilters(values: Record<string, string | undefined>) { void router.replace({ path: '/idle', query: { ...route.query, ...values } }); }
const activeCategory = computed({
  get: () => typeof route.query.category === 'string' && productCategories.includes(route.query.category) ? route.query.category : '全部',
  set: value => updateFilters({ category: value === '全部' ? undefined : value }),
});
const activeCampus = computed({ get: () => validCampus(route.query.campus), set: value => updateFilters({ campus: value || undefined }) });
const activeTag = computed(() => typeof route.query.tag_id === 'string' && /^[1-9]\d*$/.test(route.query.tag_id) ? route.query.tag_id : '');
const keyword = ref(typeof route.query.keyword === 'string' ? route.query.keyword : '');
const sortBy = computed<'latest' | 'price-asc'>({ get: () => route.query.sort === 'price-asc' ? 'price-asc' : 'latest', set: value => updateFilters({ sort: value === 'latest' ? undefined : value }) });
const toastMessage = ref('');
const allProducts = ref<Product[]>([]);
const loading = ref(false);
const loadError = ref('');
const hasMore = ref(false);
let page = 1;
let sequence = 0;
let controller: AbortController | undefined;
const filteredList = computed(() => allProducts.value);
async function load(append = false) {
  const current = ++sequence;
  controller?.abort();
  controller = new AbortController();
  loading.value = true;
  loadError.value = '';
  if (!append) allProducts.value = [];
  const requestedPage = append ? page + 1 : 1;
  try {
    const items = await getProductList({ post_type: activeType.value || undefined, keyword: String(route.query.keyword || '').trim(), category: activeCategory.value,
      campus: activeCampus.value || undefined, tag_id: activeTag.value ? Number(activeTag.value) : undefined, page: requestedPage, page_size: 20, sort: sortBy.value }, controller.signal);
    if (sequence !== current) return;
    allProducts.value = append ? [...allProducts.value, ...items] : items;
    page = requestedPage;
    hasMore.value = items.length === 20;
  } catch (error) { if (sequence === current) loadError.value = errorMessage(error); }
  finally { if (sequence === current) loading.value = false; }
}
function search() {
  if (String(route.query.keyword || '') === keyword.value.trim()) void load();
  else updateFilters({ keyword: keyword.value.trim() || undefined });
}
watch(() => [route.query.post_type, route.query.category, route.query.campus, route.query.tag_id, route.query.keyword, route.query.sort], () => {
  keyword.value = typeof route.query.keyword === 'string' ? route.query.keyword : '';
  void load();
}, { immediate: true });
onUnmounted(() => { sequence++; controller?.abort(); });
function handleProductClick(product: Product) { void router.push({ path: `/product/${product.id}`, query: { from: route.fullPath } }); }
function handlePublish() { void router.push({ path: '/publish', query: { from: route.fullPath, post_type: activeType.value === 'WANTED' ? 'WANTED' : undefined, campus: activeCampus.value || undefined } }); }
</script>

<style scoped>
.campus-switch { display: flex; align-items: center; gap: 5px; font-size: var(--font-size-sm); color: #768578; }
.campus-switch select { font: inherit; max-width: 130px; min-height: 34px; padding: 5px 8px; color: #237142; border: 1px solid #dfece1; border-radius: 17px; background: #f4faf5; }
.post-type-tabs { display: flex; gap: var(--space-sm); padding: var(--space-sm) var(--space-base); }
.post-type-tabs button { min-height: 44px; flex: 1; border: 1px solid var(--color-border-regular); border-radius: var(--radius-pill); color: var(--color-text-regular); background: var(--color-bg-card); }
.post-type-tabs button[aria-pressed="true"] { color: var(--color-primary-dark); border-color: var(--color-primary); background: var(--color-primary-light); }
.market-search { display: flex; gap: var(--space-sm); margin: var(--space-md) 0; }
.market-search input { min-width: 0; flex: 1; padding: var(--space-md); border: 1px solid var(--color-border-regular); border-radius: var(--radius-pill); background: var(--color-bg-card); }
.market-search button, .load-more { min-height: 44px; padding: var(--space-sm) var(--space-base); color: var(--color-primary-dark); }
.load-more { display: block; margin: var(--space-md) auto; }

.idle-market-page {
  width: 100%;
  padding-bottom: 24px;
  background-color: var(--color-bg-page);
  display: flex;
  flex-direction: column;
}

.page-top-bar {
  background-color: #FFFFFF;
  padding: 16px 16px 10px 16px;
  border-bottom: 1px solid #F1F5F9;
  position: sticky;
  top: 0;
  z-index: 10;
}

.top-title-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12px;
}

.page-main-title {
  font-size: var(--font-size-xl);
  font-weight: 800;
  color: #1E293B;
  letter-spacing: -0.3px;
}

.sub-location {
  font-size: var(--font-size-sm);
  color: #64748B;
  background-color: #F8FAFC;
  padding: 3px 8px;
  border-radius: 12px;
  border: 1px solid #E2E8F0;
}

.category-tabs-wrapper {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  padding-bottom: 4px;
}

.cat-tab-pill {
  min-height: 44px;
  min-width: 0;
  padding: 8px 4px;
  border-radius: 18px;
  background-color: #F8FAFC;
  color: #64748B;
  font-size: var(--font-size-sm);
  font-weight: 500;
  white-space: nowrap;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.cat-tab-pill.is-active {
  background-color: #EDFBEB;
  color: var(--color-primary);
  border-color: rgba(16, 185, 88, 0.3);
  font-weight: 600;
}
.cat-tab-pill:focus-visible { outline: 2px solid #168642; outline-offset: 2px; }
.campus-scope { margin: -4px 0 10px; font-size: var(--font-size-sm); line-height: 1.6; color: #64748b; }

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  font-size: var(--font-size-sm);
  color: #94A3B8;
}

.sort-options {
  display: flex;
  align-items: center;
  gap: 6px;
}

.sort-btn {
  color: #94A3B8;
  font-size: var(--font-size-sm);
  transition: color 0.15s ease;
}

.sort-btn.is-active {
  color: var(--color-primary);
  font-weight: 600;
}

.sort-divider {
  color: #E2E8F0;
  font-size: var(--font-size-sm);
}

.products-grid-container {
  padding: 14px 16px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #94A3B8;
  font-size: var(--font-size-md);
}

.empty-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.reset-btn {
  margin-top: 14px;
  padding: 6px 16px;
  background-color: var(--color-primary);
  color: #FFFFFF;
  border-radius: 16px;
  font-size: var(--font-size-sm);
  font-weight: 500;
}

/* 浮动发布按钮（定位在 App 手机容器右下角） */
.fab-publish-btn {
  position: absolute;
  right: 18px;
  bottom: 74px;
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--color-primary-gradient);
  color: #FFFFFF;
  padding: 10px 18px;
  border-radius: 24px;
  box-shadow: 0 4px 16px rgba(16, 185, 88, 0.35);
  font-size: var(--font-size-md);
  font-weight: 600;
  z-index: 40;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.fab-publish-btn:active {
  transform: scale(0.94);
}

.fab-icon {
  width: 16px;
  height: 16px;
}

/* Toast 原型提示 */
.prototype-toast {
  position: absolute;
  bottom: 74px;
  left: 50%;
  transform: translateX(-50%);
  background-color: rgba(15, 23, 42, 0.9);
  color: #FFFFFF;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: var(--font-size-sm);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  z-index: 300;
  white-space: nowrap;
  backdrop-filter: blur(8px);
  pointer-events: none;
}

.toast-enter-active, .toast-leave-active {
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-enter-from, .toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 15px);
}
</style>
