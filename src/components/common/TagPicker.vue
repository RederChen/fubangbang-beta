<template>
  <section class="tag-picker" aria-label="共享标签选择">
    <div class="picker-heading"><h2>共享标签 <span>选填</span></h2><span>{{ modelValue.length }}/3</span></div>
    <p class="picker-hint">选择课程或校园主题，方便同学查找；标签与商品分类分别保存。</p>
    <p v-if="loading" role="status">正在加载标签…</p>
    <p v-else-if="error" class="picker-error" role="alert">{{ error }} <button type="button" @click="load">重试</button></p>
    <div v-else class="picker-options">
      <button v-for="tag in tags" :key="tag.id" type="button" :aria-pressed="modelValue.includes(tag.id)"
        :disabled="disabled || (!modelValue.includes(tag.id) && modelValue.length >= 3)" @click="toggle(tag.id)">{{ tag.name }}</button>
    </div>
    <div class="picker-bottom"><span>{{ modelValue.length >= 3 ? '已选满 3 个，可取消后更换' : '最多选择 3 个，可再次点击取消' }}</span>
      <button v-if="modelValue.length" type="button" :disabled="disabled" @click="$emit('update:modelValue', [])">清空标签</button></div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { getTags } from '../../api/tags';
import { errorMessage } from '../../api/request';
import type { SharedTag } from '../../types';
const props = withDefaults(defineProps<{ modelValue: number[]; disabled?: boolean }>(), { disabled: false });
const emit = defineEmits<{ (e: 'update:modelValue', value: number[]): void }>();
const tags = ref<SharedTag[]>([]), loading = ref(false), error = ref('');
async function load() {
  loading.value = true; error.value = '';
  try { tags.value = await getTags(); } catch (e) { error.value = errorMessage(e); }
  finally { loading.value = false; }
}
function toggle(id: number) {
  if (props.disabled) return;
  if (props.modelValue.includes(id)) emit('update:modelValue', props.modelValue.filter(value => value !== id));
  else if (props.modelValue.length < 3) emit('update:modelValue', [...props.modelValue, id]);
}
onMounted(load);
</script>

<style scoped>
.tag-picker { background: #fff; border: 1px solid #edf1e9; border-radius: 16px; padding: 16px; margin: 0; }
.picker-heading { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: var(--font-size-sm); color: #819079; }
.picker-heading h2 { font-size: var(--font-size-md); color: #233125; margin: 0; }
.picker-heading h2 span { font-size: var(--font-size-sm); font-weight: 400; color: #718270; margin-left: 6px; }
.picker-hint, .picker-bottom { font-size: var(--font-size-sm); line-height: 1.6; color: #738273; margin: 8px 0 12px; }
.picker-options { display: flex; gap: 8px; flex-wrap: wrap; }
.picker-options button { min-height: 36px; padding: 7px 12px; border-radius: 18px; background: #f5f7f4; border: 1px solid #e5ebe2; color: #526552; font-size: var(--font-size-sm); }
.picker-options button[aria-pressed="true"] { background: #edfaef; border-color: #48c46c; color: #15853e; }
.picker-options button:disabled { opacity: .45; }
.picker-bottom { display: flex; justify-content: space-between; gap: 8px; margin: 10px 0 0; }
.picker-bottom button, .picker-error button { color: #168541; text-decoration: underline; }
.picker-error { color: #b83a3a; font-size: var(--font-size-sm); }
</style>
