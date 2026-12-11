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
.filter-select-sheet h2 { font-size: var(--font-size-lg); color: #1e293b; }
.filter-select-sheet header button { min-width: 44px; min-height: 44px; color: #237142; font-size: var(--font-size-md); }
.filter-select-options { min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.filter-select-option { min-height: 44px; padding: 10px 8px; border: 1px solid #e3eae4; border-radius: 12px; background: #f6f9f6; color: #425648; font-size: var(--font-size-md); line-height: 1.5; overflow-wrap: anywhere; }
.filter-select-option[aria-pressed="true"] { border-color: #09b756; color: #008b3e; background: #eaf9ed; }
button:focus-visible { outline: 2px solid #008b3e; outline-offset: 2px; }
</style>
