# Beta Sprint 2 — Actual Code Excerpts

Source commit: [14781c1](https://github.com/RederChen/fubangbang-beta/commit/14781c1cdd7f895820888c21a39cee01ca86e7bc). Excerpts are copied from the actual source. The [full patch](code-patches/sprint2-full.patch) contains all changes, including validation, UI integration and tests. Apply it against `877d48f` only; do not reapply it on an already updated checkout.

## Issue #5 — Persist a shared tag vocabulary

Source: [backend/src/models/tag.py](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/backend/src/models/tag.py#L1)

```python
from sqlalchemy import Column, ForeignKey, Integer, String, Table
from sqlalchemy.orm import Mapped, mapped_column

from src.database.base import Base


product_tags = Table(
    "product_tags", Base.metadata,
    Column("product_id", ForeignKey("products.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True, index=True),
)

forum_post_tags = Table(
    "forum_post_tags", Base.metadata,
    Column("post_id", ForeignKey("forum_posts.id", ondelete="CASCADE"), primary_key=True),
    Column("tag_id", ForeignKey("tags.id", ondelete="CASCADE"), primary_key=True, index=True),
)


class Tag(Base):
    __tablename__ = "tags"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(40), unique=True)
```

## Issue #5 — Validate distinct known tag IDs

Source: [backend/src/services/tag_service.py](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/backend/src/services/tag_service.py#L32)

```python
def resolve_tags(db: Session, ids: list[int]) -> list[Tag]:
    if not ids:
        return []
    tags = list(db.scalars(select(Tag).where(Tag.id.in_(ids)).order_by(Tag.id)).all())
    if len(tags) != len(ids):
        raise AppError(422, "所选标签不存在，请刷新标签列表后重试")
    return tags
```

## Issue #5 — Owner form selection and limits

Source: [src/components/common/TagPicker.vue](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/src/components/common/TagPicker.vue#L16)

```vue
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
```

## Issue #6 — Composable campus/tag filtering

Source: [backend/src/services/product_service.py](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/backend/src/services/product_service.py#L53)

```python
def list_products(
    db: Session,
    *,
    seller_id: int | None = None,
    post_type: ProductType | None = None,
    keyword: str | None = None,
    category: str | None = None,
    status: ProductStatus | None = None,
    campus: str | None = None,
    tag_id: int | None = None,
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
    if campus:
        statement = statement.where(Product.location.contains(campus, autoescape=True))
    if tag_id is not None:
        statement = statement.where(Product.tags.any(Tag.id == tag_id))

    statement = (
        statement.order_by(Product.created_at.desc(), Product.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    return list(db.scalars(statement).all())
```

## Issue #6 — Preserve market return context

Source: [src/views/ProductDetail.vue](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/src/views/ProductDetail.vue#L208)

```typescript
function handleBack() {
  const from = route.query.from;
  void router.push(typeof from === 'string' && (from === '/idle' || from.startsWith('/idle?')) ? from : '/idle');
}
```

## Issue #7 — Keyboard behavior

Source: [src/views/Home.vue](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/src/views/Home.vue#L205)

```typescript
function handleSearchKeys(event: KeyboardEvent) {
  if (!isSearchActive.value) return;
  if (event.key === 'Escape') { event.preventDefault(); isSearchActive.value = false; return; }
  if (event.key !== 'Tab' || !modalPanel.value) return;
  const controls = [...modalPanel.value.querySelectorAll<HTMLElement>('input, button:not(:disabled), a[href], select')].filter(el => el.offsetParent !== null);
  const first = controls[0], last = controls[controls.length - 1];
  if (!first || !last) return;
  const outside = !modalPanel.value.contains(document.activeElement);
  if (event.shiftKey && (document.activeElement === first || outside)) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && (document.activeElement === last || outside)) { event.preventDefault(); first.focus(); }
}
```

## Composite-key backup compatibility

Source: [backend/tools/db_admin.py](https://github.com/RederChen/fubangbang-beta/blob/14781c1cdd7f895820888c21a39cee01ca86e7bc/backend/tools/db_admin.py#L44)

```python
def table_rows(connection, table, *, include_post_type=None):
    available = {c['name'] for c in inspect(connection).get_columns(table.name)}
    columns = [c for c in table.columns if not (
        table.name == 'products' and c.name == 'post_type' and
        (include_post_type is False or c.name not in available))]
    return connection.execute(select(*columns).order_by(*table.primary_key.columns)).mappings().all()


def snapshot(connection, *, missing_as_empty=False, include_post_type=None):
    result = {}
    existing = set(inspect(connection).get_table_names())
    for table in Base.metadata.sorted_tables:
        if table.name not in existing and not missing_as_empty:
            continue
        rows = table_rows(connection, table, include_post_type=include_post_type) if table.name in existing else []
        payload = [{k: normalized(v) for k, v in row.items()} for row in rows]
        encoded = json.dumps(payload, sort_keys=True, ensure_ascii=False).encode('utf-8')
        result[table.name] = {'rows': len(rows), 'sha256': hashlib.sha256(encoded).hexdigest()}
    return result


def ensure_empty(connection):
    names = inspect(connection).get_table_names()
    if any(name not in Base.metadata.tables for name in names):
        raise RuntimeError('Destination contains unrelated tables; refusing to change it')
    for name in names:
        table = Base.metadata.tables[name]
        if connection.execute(select(*table.primary_key.columns).limit(1)).first():
            raise RuntimeError('Destination database contains data; refusing to overwrite it')
```

