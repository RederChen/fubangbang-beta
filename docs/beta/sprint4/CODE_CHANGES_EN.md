# Beta Sprint 4 — Change Map and Corrective Review

| Record | Implementation | Team responsibility |
| --- | --- | --- |
| B05 / Issue #14 | Validated authenticated reports, persistence, duplicate races and private history | Chen Jiayuan, main feature/integration |
| Issue #15 | Shared form, validation, request/receipt states, narrow-screen reachability and history return paths | Frontend/UI with Chen Haoyang corrective review/materials |
| Issue #16 | Backups, legacy fingerprints, regressions and new extraction/startup/restart | Chen Junjie test-record coordination and integration support |

Git authorship remains the maintainer's actual identity; automated implementation/testing assistance is recorded in the test report. This document does not assert a teammate has already uploaded this sprint's prepared materials.

## 1. Durable snapshots, duplicate constraints and deletion safety

```python
class ContentReport(Base):
    __tablename__ = "content_reports"
    __table_args__ = (
        UniqueConstraint("reporter_id", "product_id", name="uq_reporter_product"),
        UniqueConstraint("reporter_id", "guide_id", name="uq_reporter_guide"),
        CheckConstraint("target_type IN ('PRODUCT', 'GUIDE')", name="ck_report_target_type"),
        CheckConstraint("status = 'PENDING'", name="ck_report_initial_status"),
        CheckConstraint("target_id > 0", name="ck_report_target_positive"),
        Index("ix_reports_owner_created", "reporter_id", "created_at", "id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    reporter_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    target_type: Mapped[str] = mapped_column(String(7))
    target_id: Mapped[int] = mapped_column()
    product_id: Mapped[int | None] = mapped_column(ForeignKey("products.id", ondelete="SET NULL"), nullable=True)
    guide_id: Mapped[int | None] = mapped_column(ForeignKey("forum_posts.id", ondelete="SET NULL"), nullable=True)
    target_title: Mapped[str] = mapped_column(String(120))
    reason: Mapped[str] = mapped_column(String(20))
    description: Mapped[str] = mapped_column(Text, default="")
    status: Mapped[str] = mapped_column(String(20), default="PENDING", server_default="PENDING")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
```

## 2. Authenticated, race-safe intake

```python
def submit_report(db: Session, user: User, payload: ReportWrite):
    model = target_model(payload.target_type)
    owner = model.seller_id if payload.target_type == "PRODUCT" else model.author_id
    target = db.execute(select(model.id, model.title, owner).where(model.id == payload.target_id).with_for_update()).first()
    if target is None:
        raise AppError(404, "举报对象不存在或已删除")
    if target[2] == user.id:
        raise AppError(400, "不能举报自己发布的内容，请使用编辑或删除功能")
    live_column = ContentReport.product_id if payload.target_type == "PRODUCT" else ContentReport.guide_id
    query = select(ContentReport).where(
        ContentReport.reporter_id == user.id,
        live_column == payload.target_id,
    )
    existing = db.scalar(query)
    if existing:
        return existing, False
    report = ContentReport(reporter_id=user.id, target_type=payload.target_type,
                           target_id=payload.target_id, target_title=target[1],
                           product_id=payload.target_id if payload.target_type == "PRODUCT" else None,
                           guide_id=payload.target_id if payload.target_type == "GUIDE" else None,
                           reason=payload.reason, description=payload.description, status="PENDING")
    db.add(report)
    try:
        db.commit()
    except IntegrityError:
        # Concurrent double-clicks converge on the original durable receipt.
        db.rollback()
        existing = db.scalar(query)
        if existing is None:
            raise
        return existing, False
    db.refresh(report)
    return report, True
```

## 3. Shared form validation and request locking

```typescript
async function send() {
  if (sending.value || loginIfNeeded()) return;
  error.value = '';
  if (!reasons.value.some(item => item.value === reason.value)) { error.value = '请选择举报原因'; return; }
  const detail = description.value.trim();
  if (reason.value === 'OTHER' && [...detail].length < 5) { error.value = '选择其他问题时，请填写至少 5 个字的说明'; return; }
  const current = ++requestVersion;
  submitController = new AbortController(); sending.value = true;
  try {
    const saved = await submitReport({ target_type: props.kind, target_id: props.targetId, reason: reason.value, description: detail }, submitController.signal);
    if (current === requestVersion) receipt.value = saved;
  } catch (e) { if (current === requestVersion) error.value = errorMessage(e); }
  finally { if (current === requestVersion) sending.value = false; }
}
```

## 4. Reachable form controls

```css
.report-reasons { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-sm); margin-top: var(--space-sm); }
.report-reasons label { display: flex; align-items: center; gap: var(--space-xs); min-height: 44px; padding: var(--space-sm); border: 1px solid var(--color-border-regular); border-radius: var(--radius-md); overflow-wrap: anywhere; cursor: pointer; }
.report-reasons label.selected { border-color: var(--color-primary-dark); background: var(--color-primary-light); }
.report-reasons input { flex-shrink: 0; accent-color: var(--color-primary-dark); }
```

## 5. Compatibility and delivery

The reporting table is added without rewriting legacy tables. A consistent SQLite backup is required before the first addition on an existing installation. The 12-table fingerprint check, upload hash check and repeated start are preserved in UPGRADE_CHECK_EN.json. Prior Sprint 2/3 launchers are excluded from the runnable source export while remaining in Git. START_BETA_SPRINT4.bat selects an unoccupied port and checks the compiled version identity.
