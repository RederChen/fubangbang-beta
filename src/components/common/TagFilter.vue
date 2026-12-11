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
.tag-filter { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: var(--font-size-sm); color: #637268; margin: 8px 0; }
.tag-filter > button:last-child:not(.filter-select-trigger) { color: #a13b35; font-size: var(--font-size-sm); min-height: 44px; }
</style>
