<template>
  <div v-if="tags?.length" class="shared-tags" aria-label="共享标签">
    <span v-for="tag in tags" :key="tag.id"># {{ tag.name }}</span>
  </div>
</template>
<script setup lang="ts">
import type { SharedTag } from '../../types';
defineProps<{ tags?: SharedTag[] }>();
</script>
<style scoped>
.shared-tags { display: flex; flex-wrap: wrap; gap: 5px; margin: 6px 0 9px; }
.shared-tags span { font-size: var(--font-size-sm); line-height: 1.5; border-radius: 6px; padding: 3px 7px; color: #237e49; background: #f0f8f2; overflow-wrap: anywhere; }
</style>
