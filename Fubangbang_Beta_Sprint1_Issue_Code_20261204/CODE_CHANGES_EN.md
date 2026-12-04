# Beta Sprint 1 — Issue implementation and correction excerpts

| Work | Team-reported responsible member | Evidence mapping |
| --- | --- | --- |
| Testing and test documentation | Chen Junjie | Backend/delivery logs, test cases and screenshots in this pack |
| Issue remediation and follow-up for #1–#3 | Chen Haoyang | Issue records, corrective changes for #2/#3, patches and verification links |
| Main Beta wanted-information implementation | Chen Jiayuan | Core publishing/filtering/contact/owner lifecycle increment in Issue #1 |

The responsibility mapping was supplied by Chen Jiayuan on 4 December 2026. GitHub integration uses the existing RederChen account; this mapping does not rewrite historical Git author identities. Automated execution and evidence assembly were assisted by Codex. Issue #1 is a feature enhancement; its main implementation is credited separately from issue remediation.

The excerpts below are taken from the actual linked commits. They are review excerpts; the complete changes, tests and compatibility handling are preserved in the accompanying `.patch` files. Apply patches only against their corresponding parent revision, not again on an already updated checkout.

## Issue #1 — Wanted-item feature

[Issue](https://github.com/RederChen/fubangbang-beta/issues/1) · [Commit af1a019](https://github.com/RederChen/fubangbang-beta/commit/af1a01939290080a215eb3d5a0729bd702b000f7) · [Complete patch](code-patches/01-wanted-feature.patch)

### Persist a distinct wanted type while keeping old selling clients compatible

Source: [backend/src/models/product.py](https://github.com/RederChen/fubangbang-beta/blob/af1a01939290080a215eb3d5a0729bd702b000f7/backend/src/models/product.py)

```python
class ProductType(str, Enum):
    SELLING = "SELLING"
    WANTED = "WANTED"


class Product(Base):
    __tablename__ = "products"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    seller_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    post_type: Mapped[ProductType] = mapped_column(
        SqlEnum(ProductType, native_enum=False, length=7),
        default=ProductType.SELLING, server_default="SELLING", index=True,
    )
```

### Combine type, keyword, category and status filters

Source: [backend/src/services/product_service.py](https://github.com/RederChen/fubangbang-beta/blob/af1a01939290080a215eb3d5a0729bd702b000f7/backend/src/services/product_service.py)

```python
def list_products(
    db: Session,
    *,
    seller_id: int | None = None,
    post_type: ProductType | None = None,
    keyword: str | None = None,
    category: str | None = None,
    status: ProductStatus | None = None,
    page: int = 1,
    page_size: int = 20,
) -> list[Product]:
    statement = select(Product).options(selectinload(Product.seller))

    if seller_id is not None:
        statement = statement.where(Product.seller_id == seller_id)
    if post_type is not None:
        statement = statement.where(Product.post_type == post_type)
    if keyword:
        pattern = f"%{keyword.strip()}%"
        statement = statement.where(
            or_(Product.title.ilike(pattern), Product.description.ilike(pattern))
        )
    if category and category != "全部":
        statement = statement.where(Product.category == category)
    if status:
        statement = statement.where(Product.status == status)

    statement = (
        statement.order_by(Product.created_at.desc(), Product.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return list(db.scalars(statement).all())
```

### Restrict wanted lifecycle states

Source: [backend/src/services/product_service.py](https://github.com/RederChen/fubangbang-beta/blob/af1a01939290080a215eb3d5a0729bd702b000f7/backend/src/services/product_service.py)

```python
def _ensure_status_editable(db: Session, product: Product, status: ProductStatus) -> None:
    if product.post_type == ProductType.WANTED:
        if status not in {ProductStatus.AVAILABLE, ProductStatus.OFFLINE}:
            raise AppError(422, "求购信息只能开放或关闭")
        return
    active = db.scalar(select(TransactionRequest.id).where(
        TransactionRequest.product_id == product.id,
        TransactionRequest.status == TransactionStatus.ACCEPTED,
    ))
    if active is not None and status != ProductStatus.RESERVED:
        raise AppError(409, "商品有已接受的交易，请先在我的交易中完成或取消")
```

## Issue #2 — No-image correction

[Issue](https://github.com/RederChen/fubangbang-beta/issues/2) · [Commit 9fa2207](https://github.com/RederChen/fubangbang-beta/commit/9fa2207dfd9d90261f7d7cdd399d4332da9582bb) · [Complete patch](code-patches/02-no-image-fix.patch)

### Recognize the legacy automatic wanted image as absent

Source: [src/api/product.ts](https://github.com/RederChen/fubangbang-beta/blob/9fa2207dfd9d90261f7d7cdd399d4332da9582bb/src/api/product.ts)

```typescript
export function hasProductImage(product: Pick<Product, 'post_type' | 'image_url'>): boolean {
  const image = product.image_url?.trim();
  // Older wanted posts saved the brand asset as an automatic fallback.
  return Boolean(image) && !(product.post_type === 'WANTED' && image === '/assets/images/logo_brand_transparent.png');
}
```

### Save new unpictured wanted posts with an empty URL

Source: [backend/src/schemas/product.py](https://github.com/RederChen/fubangbang-beta/blob/9fa2207dfd9d90261f7d7cdd399d4332da9582bb/backend/src/schemas/product.py)

```python
@model_validator(mode="after")
def require_selling_price(self):
    if self.post_type == ProductType.SELLING and self.price <= 0:
        raise ValueError("出售商品的价格必须大于 0")
    if self.post_type == ProductType.WANTED and 'image_url' not in self.model_fields_set:
        self.image_url = ""
    return self
```

### Render a hero only when a real product image exists

Source: [src/views/ProductDetail.vue](https://github.com/RederChen/fubangbang-beta/blob/9fa2207dfd9d90261f7d7cdd399d4332da9582bb/src/views/ProductDetail.vue)

```vue
<div v-if="hasProductImage(product)" class="hero-image-box">
  <img :src="product.image_url" :alt="product.title" class="hero-image" />
  <span class="category-chip">{{ isWanted ? '求购 · ' : '' }}{{ product.category }}</span>
</div>
```

## Issue #3 — My Posts navigation correction

[Issue](https://github.com/RederChen/fubangbang-beta/issues/3) · [Commit 61b457a](https://github.com/RederChen/fubangbang-beta/commit/61b457ae16011b6b19e0fb853bde70cc120f7dfe) · [Complete patch](code-patches/03-my-posts-navigation.patch)

### Visible return link and explicit Forum entry context

Source: [src/views/ForumList.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/ForumList.vue)

```vue
<RouterLink v-if="mine" class="forum-back forum-link" :to="returnTo">‹ {{ returnTo === '/profile' ? '返回我的' : '返回论坛' }}</RouterLink>
<header class="forum-heading"><h1>{{ mine ? '我的帖子' : '校园论坛' }}</h1><RouterLink to="/forum/new">写帖子</RouterLink></header>
<p class="forum-subtitle">分享学习经验与校园生活，交流真实有用的信息。</p>
<div class="forum-actions"><RouterLink class="forum-button" :to="mine ? '/forum' : { path: '/my-posts', query: { from: route.fullPath } }">{{ mine ? '浏览全部帖子' : '我的帖子' }}</RouterLink></div>
<form v-if="!mine" class="forum-search" @submit.prevent="search"><input v-model="keyword" aria-label="搜索帖子" maxlength="120" placeholder="搜索标题或正文" /><button class="forum-button" type="submit">搜索</button></form>
```

### Allow known return destinations and provide a direct-entry fallback

Source: [src/views/ForumList.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/ForumList.vue)

```typescript
// Only known entry pages may be used as a return destination. Direct entries
// and unrelated history fall back to the forum instead of leaving the app.
const returnTo = computed(() => {
  const from = route.query.from;
  return typeof from === 'string' && (from === '/profile' || from === '/forum' || from.startsWith('/forum?')) ? from : '/forum';
});
```

### Keep the origin when paginating owned posts

Source: [src/views/ForumList.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/ForumList.vue)

```typescript
function navigate(nextPage: number, nextCategory = category.value) {
  void router.push({ path: props.mine ? '/my-posts' : '/forum', query: { from: props.mine ? returnTo.value : undefined, keyword: props.mine ? undefined : keyword.value.trim() || undefined, category: nextCategory === '全部' || props.mine ? undefined : nextCategory, page: nextPage > 1 ? String(nextPage) : undefined } });
}
```

### Select Forum for /my-posts

Source: [src/components/common/BottomNavigation.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/components/common/BottomNavigation.vue)

```typescript
const currentPath = computed(() => {
  if (route.path === '/notifications') return '/profile';
  if (route.path.startsWith('/idle')) return '/idle';
  if (route.path === '/my-posts' || route.path.startsWith('/forum')) return '/forum';
  if (route.path.startsWith('/profile')) return '/profile';
  return '/';
});
```

### Record Profile as the return origin

Source: [src/views/Profile.vue](https://github.com/RederChen/fubangbang-beta/blob/61b457ae16011b6b19e0fb853bde70cc120f7dfe/src/views/Profile.vue)

```vue
<div class="stat-item" @click="router.push({ path: '/my-posts', query: { from: '/profile' } })">
```
