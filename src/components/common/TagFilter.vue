<template>
  <label class="tag-filter">主题标签
    <select aria-label="按共享标签筛选" :value="modelValue" :disabled="loading" @change="change">
      <option value="">全部标签</option><option v-for="tag in tags" :key="tag.id" :value="tag.id">{{ tag.name }}</option>
    </select>
    <button v-if="error" type="button" @click="load">标签加载失败，重试</button>
  </label>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getTags } from '../../api/tags';
import type { SharedTag } from '../../types';
defineProps<{ modelValue: string }>();
const emit = defineEmits<{ (e: 'update:modelValue', value: string): void }>();
const tags = ref<SharedTag[]>([]), loading = ref(false), error = ref(false);
async function load() { loading.value = true; error.value = false; try { tags.value = await getTags(); } catch { error.value = true; } finally { loading.value = false; } }
function change(event: Event) { emit('update:modelValue', (event.target as HTMLSelectElement).value); }
onMounted(load);
</script>
<style scoped>
.tag-filter { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; font-size: 12px; color: #637268; margin: 8px 0; }
.tag-filter select { min-width: 0; min-height: 36px; border: 1px solid #e6ece6; border-radius: 10px; background: #f7faf7; color: #276340; padding: 5px 9px; font: inherit; }
.tag-filter button { color: #a13b35; font-size: 11px; }
</style>
