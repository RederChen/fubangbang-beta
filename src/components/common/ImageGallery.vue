<template>
  <section class="image-gallery" aria-label="帖子图片">
    <div ref="track" class="gallery-track" tabindex="0" @scroll.passive="onScroll" @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)">
      <img v-for="(image, i) in images" :key="image" :src="image" :alt="`${title}，图片${i + 1}`" class="forum-cover gallery-photo" draggable="false" />
    </div>
    <div v-if="images.length > 1" class="gallery-controls">
      <button type="button" aria-label="上一张帖子图片" :disabled="index === 0" @click="move(-1)">‹ 上一张</button>
      <span aria-live="polite">{{ index + 1 }} / {{ images.length }}</span>
      <button type="button" aria-label="下一张帖子图片" :disabled="index >= images.length - 1" @click="move(1)">下一张 ›</button>
    </div>
    <p v-if="images.length > 1" class="gallery-hint">左右滑动查看图片</p>
  </section>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
const props = defineProps<{ images: string[]; title: string }>();
const track = ref<HTMLElement | null>(null), index = ref(0);
let observer: ResizeObserver | undefined;
function onScroll() { if (track.value?.clientWidth) index.value = Math.max(0, Math.min(props.images.length - 1, Math.round(track.value.scrollLeft / track.value.clientWidth))); }
function move(delta: number) {
  if (!track.value) return;
  index.value = Math.max(0, Math.min(props.images.length - 1, index.value + delta));
  track.value.scrollTo({ left: index.value * track.value.clientWidth, behavior: 'smooth' });
}
onMounted(() => { observer = new ResizeObserver(() => track.value?.scrollTo({ left: index.value * track.value.clientWidth })); if (track.value) observer.observe(track.value); });
onUnmounted(() => observer?.disconnect());
</script>
<style scoped>
.image-gallery { margin:16px 0; min-width:0; }
.gallery-track { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; overscroll-behavior-x:contain; border-radius:var(--radius-md); background:var(--color-bg-subtle); }
.gallery-photo { flex:0 0 100%; width:100%; min-width:0; max-width:none; height:min(360px,72vw); max-height:none; object-fit:contain; margin:0; border-radius:0; scroll-snap-align:start; }
.gallery-controls { display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:var(--font-size-md); }
.gallery-controls button { min-height:44px; padding:8px; color:var(--color-primary-dark); }
.gallery-hint { font-size:var(--font-size-sm); color:var(--color-text-secondary); text-align:center; }
</style>
