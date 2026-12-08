# Beta Sprint 3 — Code Changes

## Change map

| Issue / requirement | Change | Responsibility |
| --- | --- | --- |
| #12 / B04 | Persisted-tag matching, public related-content endpoints, ranked links and bounded return context | Chen Jiayuan, integration |
| #10 | Visible nine-category grid, native selectable buttons, keyboard and touch usability | Chen Haoyang, remediation |
| #11 | Explicit transaction-campus labels and university-shared guide scope; existing locations retained | Chen Haoyang, remediation |
| Delivery | Versioned launcher, occupied-port fallback and extracted-package acceptance | Integration and testing |

The integration Git commit uses the maintainer's configured identity. This responsibility table does not change Git authorship. Chen Junjie coordinates the separate test-record package.

## Issue #12 — Current persisted-tag matches

```python
"""Read current cross-module matches from persisted shared tag IDs."""
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from src.models.forum import ForumPost
from src.models.product import Product, ProductStatus
from src.models.tag import forum_post_tags, product_tags
from src.services.forum_service import get_post, read_post
from src.services.product_service import get_product, serialize_product


def related_guides(db: Session, product_id: int, limit: int):
    source = get_product(db, product_id)
    ids = [tag.id for tag in source.tags]
    if not ids:
        return []
    scores = (
        select(forum_post_tags.c.post_id, func.count().label("matches"))
        .where(forum_post_tags.c.tag_id.in_(ids))
        .group_by(forum_post_tags.c.post_id).subquery()
    )
    posts = db.scalars(
        select(ForumPost).join(scores, scores.c.post_id == ForumPost.id)
        .options(selectinload(ForumPost.author), selectinload(ForumPost.tags))
        .order_by(scores.c.matches.desc(), ForumPost.created_at.desc(), ForumPost.id.desc())
        .limit(limit)
    ).all()
    return [read_post(db, post) for post in posts]


def related_products(db: Session, post_id: int, limit: int):
    source = get_post(db, post_id)
    ids = [tag.id for tag in source.tags]
    if not ids:
        return []
    scores = (
        select(product_tags.c.product_id, func.count().label("matches"))
        .where(product_tags.c.tag_id.in_(ids))
        .group_by(product_tags.c.product_id).subquery()
    )
    products = db.scalars(
        select(Product).join(scores, scores.c.product_id == Product.id)
        .where(Product.status == ProductStatus.AVAILABLE)
        .options(selectinload(Product.seller), selectinload(Product.tags))
        .order_by(scores.c.matches.desc(), Product.created_at.desc(), Product.id.desc())
        .limit(limit)
    ).all()
    return [serialize_product(product) for product in products]

```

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

## Bounded cross-module return context

```typescript
import type { LocationQuery, RouteLocationNormalizedLoaded, RouteLocationRaw } from 'vue-router';

// Carry one immediate source and one list origin instead of nesting whole URLs.
function localUrl(value: unknown): URL | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\') || value.length > 1600) return null;
  try { const url = new URL(value, 'https://app.invalid'); return url.origin === 'https://app.invalid' ? url : null; }
  catch { return null; }
}

export function listReturn(value: unknown): string | null {
  const url = localUrl(value);
  if (!url || !['/', '/idle', '/forum', '/my-posts', '/my-products', '/favorites', '/profile'].includes(url.pathname)) return null;
  const query = new URLSearchParams();
  const allowed = new Set(['keyword', 'category', 'tag_id', 'campus', 'post_type', 'page']);
  for (const [key, value] of url.searchParams) {
    if (allowed.has(key) && value && !query.has(key)) query.set(key, value);
  }
  if (url.pathname === '/my-posts') {
    const from = url.searchParams.get('from');
    if (from === '/profile' || from === '/forum' || from?.startsWith('/forum?')) query.set('from', from);
  }
  return url.pathname + (query.size ? `?${query}` : '');
}

function detailPath(value: unknown): string | null {
  const url = localUrl(value);
  return url && /^\/(product|forum)\/[1-9]\d*$/.test(url.pathname) ? url.pathname : null;
}

export function detailContext(query: LocationQuery): Record<string, string> {
  const from = listReturn(query.from) || detailPath(query.from);
  const origin = listReturn(query.origin);
  return { ...(from ? { from } : {}), ...(origin ? { origin } : {}) };
}

export function relatedDestination(path: string, route: RouteLocationNormalizedLoaded): RouteLocationRaw {
  const fallback = route.path.startsWith('/product/') ? '/idle' : '/forum';
  const origin = listReturn(route.query.origin) || listReturn(route.query.from) || fallback;
  return { path, query: { from: route.path, origin } };
}

export function detailReturn(route: RouteLocationNormalizedLoaded, fallback: string): RouteLocationRaw {
  const list = listReturn(route.query.from);
  if (list) return list;
  const detail = detailPath(route.query.from);
  if (detail && detail !== route.path) return { path: detail, query: { from: listReturn(route.query.origin) || fallback } };
  return fallback;
}

```

## Validation

See [the technical report](TEST_REPORT_EN.md) for reproducible steps, expected/actual outcomes, screenshots and current result counts. The separate Issue-fix package includes only #10/#11 excerpts plus complete affected source files; the complete runnable package contains the related-content implementation.
