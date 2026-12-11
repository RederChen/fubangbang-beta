<template>
  <div
    class="product-card"
    :class="[layoutMode === 'horizontal' ? 'mode-horizontal' : 'mode-grid']"
    @click="handleClick"
  >
    <!-- 商品封面图 -->
    <div v-if="hasProductImage(product)" class="image-box">
      <img
        :src="product.image_url"
        :alt="product.title"
        class="product-image"
        loading="lazy"
      />
      <!-- 预留状态标签（如已预订/已售出） -->
      <span
        v-if="product.post_type === 'WANTED' || (product.status && product.status !== 'AVAILABLE')"
        class="status-badge"
        :class="[`status-${product.status.toLowerCase()}`]"
      >
        {{ productStatusLabel(product) }}
      </span>
    </div>

    <!-- 商品信息区 -->
    <div class="product-info">
      <div v-if="!hasProductImage(product)" class="text-post-meta">
        <span>{{ product.post_type === 'WANTED' ? '求购' : '出售' }}，{{ product.category }}</span>
        <span>{{ productStatusLabel(product) }}</span>
      </div>
      <!-- 标题 -->
      <h4 class="product-title truncate-1" :title="product.title">
        {{ product.title }}
      </h4>
      <p v-if="!hasProductImage(product) && product.description" class="wanted-summary">{{ product.description }}</p>

      <!-- 价格 -->
      <TagList :tags="product.tags" />
      <div class="price-row">
        <span v-if="product.post_type !== 'WANTED'" class="currency-symbol">¥</span>
        <span class="price-value">{{ product.post_type === 'WANTED' ? productPriceLabel(product) : formatPrice(product.price) }}</span>
      </div>

      <!-- 卖家头像与发布时间 -->
      <div class="seller-meta">
        <div class="seller-user">
          <img
            :src="product.seller.avatar"
            :alt="product.seller.name"
            class="seller-avatar"
          />
          <span class="seller-name truncate-1">{{ product.seller.name }}</span>
        </div>
        <span class="time-ago">{{ product.time_ago }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Product } from '../../types';
import TagList from '../common/TagList.vue';
import { hasProductImage, productPriceLabel, productStatusLabel } from '../../api/product';

interface Props {
  product: Product;
  layoutMode?: 'horizontal' | 'grid';
}

const props = withDefaults(defineProps<Props>(), {
  layoutMode: 'horizontal'
});

const emit = defineEmits<{
  (e: 'click', product: Product): void;
}>();

const handleClick = () => {
  emit('click', props.product);
};

const formatPrice = (price: number) => {
  return price % 1 === 0 ? price : price.toFixed(2);
};

</script>

<style scoped>
.text-post-meta { display: flex; flex-wrap: wrap; gap: var(--space-sm); justify-content: space-between; color: var(--color-primary-dark); font-size: var(--font-size-sm); margin-bottom: var(--space-sm); }
.wanted-summary { color: var(--color-text-secondary); font-size: var(--font-size-sm); line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin: 0 0 var(--space-sm); }
.product-card {
  background-color: var(--color-bg-card);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease;
  user-select: none;
  border: 1px solid rgba(241, 245, 249, 0.85);
  box-sizing: border-box;
}

.product-card:active {
  transform: scale(0.97);
}

/* 首页横向滚动模式卡片宽度适配 440px 屏宽 */
.product-card.mode-horizontal {
  width: 154px;
  flex-shrink: 0;
}

/* 列表页网格模式卡片自适应 */
.product-card.mode-grid {
  width: 100%;
}

.image-box {
  width: 100%;
  aspect-ratio: 1.55 / 1;
  overflow: hidden;
  position: relative;
  background-color: #F8FAFC;
}

.mode-grid .image-box {
  aspect-ratio: 1.25 / 1;
}

.product-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.product-card:hover .product-image {
  transform: scale(1.03);
}

.status-badge {
  position: absolute;
  top: 6px;
  left: 6px;
  font-size: var(--font-size-sm);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
  backdrop-filter: blur(4px);
}

.status-reserved {
  background: rgba(245, 158, 11, 0.9);
  color: #FFFFFF;
}

.status-available {
  background: var(--color-primary);
  color: var(--color-bg-card);
}

.status-sold {
  background: rgba(100, 116, 139, 0.88);
  color: #FFFFFF;
}

.status-offline {
  background: rgba(15, 23, 42, 0.75);
  color: #FFFFFF;
}

.product-info {
  padding: 8px 10px 10px 10px;
  display: flex;
  flex-direction: column;
}

.product-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: #1E293B;
  line-height: 1.35;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: -0.2px;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 3px;
  color: #FF2442;
  margin-bottom: 6px;
}

.currency-symbol {
  font-size: var(--font-size-sm);
  font-weight: 700;
}

.price-value {
  font-size: var(--font-size-lg);
  font-weight: 700;
  font-family: var(--font-family-base);
  letter-spacing: -0.3px;
}

.seller-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2px;
  font-size: var(--font-size-sm);
}

.seller-user {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  flex: 1;
}

.seller-avatar {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.seller-name {
  color: #64748B;
  font-weight: 400;
  font-size: var(--font-size-sm);
}

.time-ago {
  color: #94A3B8;
  font-size: var(--font-size-sm);
  flex-shrink: 0;
  letter-spacing: -0.2px;
}
</style>
