<template>
  <section class="product-section">
    <!-- 区域顶部标题栏 -->
    <div class="section-header">
      <div class="header-left">
        <span class="indicator-bar"></span>
        <h3 class="section-title">{{ title }}</h3>
      </div>
      <RouterLink class="header-right" :to="moreRoute" @click="emit('more-click')">
        <span class="more-text">查看更多</span>
        <svg class="more-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M6 3.5L10.5 8L6 12.5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </RouterLink>
    </div>

    <div class="products-list">
      <ProductCard
        v-for="item in products"
        :key="item.id"
        :product="item"
        layout-mode="grid"
        @click="handleProductClick"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import ProductCard from '../product/ProductCard.vue';
import type { Product } from '../../types';

interface Props {
  title?: string;
  products: Product[];
  moreRoute?: string;
}

withDefaults(defineProps<Props>(), {
  title: '最新闲置',
  moreRoute: '/idle'
});

const emit = defineEmits<{
  (e: 'product-click', product: Product): void;
  (e: 'more-click'): void;
}>();

const handleProductClick = (product: Product) => {
  emit('product-click', product);
};
</script>

<style scoped>
.product-section {
  width: 100%;
  min-width: 0;
  margin-top: 14px;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px 10px 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 7px;
}

.indicator-bar {
  width: 3.5px;
  height: 15px;
  background-color: var(--color-primary);
  border-radius: 2px;
  display: inline-block;
}

.section-title {
  font-size: var(--font-size-lg);
  font-weight: 700;
  color: #1E293B;
  letter-spacing: -0.2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: var(--font-size-sm);
  color: #8E9BAE;
  cursor: pointer;
  transition: color 0.15s ease;
  user-select: none;
  min-height: 44px;
  text-decoration: none;
}

.header-right:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 6px;
}

.header-right:active {
  color: var(--color-text-main);
}

.more-text {
  font-weight: 400;
}

.more-arrow {
  width: 13px;
  height: 13px;
  color: #8E9BAE;
}

.products-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 11px;
  padding: 0 16px;
  width: 100%;
  box-sizing: border-box;
}

.products-list :deep(.product-card) {
  min-width: 0;
}
</style>
