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

