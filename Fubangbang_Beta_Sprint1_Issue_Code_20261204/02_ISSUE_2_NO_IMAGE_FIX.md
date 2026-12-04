# Beta Sprint 1 — Issue implementation and correction excerpts

| Work | Team-reported responsible member | Evidence mapping |
| --- | --- | --- |
| Testing and test documentation | Chen Junjie | Backend/delivery logs, test cases and screenshots in this pack |
| Issue remediation and follow-up for #1–#3 | Chen Haoyang | Issue records, corrective changes for #2/#3, patches and verification links |
| Main Beta wanted-information implementation | Chen Jiayuan | Core publishing/filtering/contact/owner lifecycle increment in Issue #1 |

The responsibility mapping was supplied by Chen Jiayuan on 4 December 2026. GitHub integration uses the existing RederChen account; this mapping does not rewrite historical Git author identities. Automated execution and evidence assembly were assisted by Codex. Issue #1 is a feature enhancement; its main implementation is credited separately from issue remediation.

The excerpts below are taken from the actual linked commits. They are review excerpts; the complete changes, tests and compatibility handling are preserved in the accompanying `.patch` files. Apply patches only against their corresponding parent revision, not again on an already updated checkout.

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

