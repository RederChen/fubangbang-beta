# Issue #10 and #11 — Corrective Code

## Issue #10 — Visible and selectable categories

```vue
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
```

```css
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
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}
```

## Issue #11 — Transaction-only campus scope

```vue
<div class="campus-switch"><span>交易校区</span><FilterSelect v-model="activeCampus" :options="campusOptions" label="校区筛选" title="选择交易校区" /></div>
      </div>
      <p class="campus-scope">校区仅筛选物品的交易地点，攻略面向全校共享。</p>
```

```vue
<p class="forum-subtitle">攻略与校园经验面向全校共享，不按交易校区筛选。</p>
```

