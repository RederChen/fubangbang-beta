# Beta Sprint 4 — Reporting Contract and Delivery

## Planned scope and acceptance

Opened December 9, 2026 from Sprint 3 source `9c3a178` on `beta-sprint4`.

1. B05 / Issue #14: authenticated PRODUCT (selling/wanted) and GUIDE reports with a valid reason, optional explanation (required at least five characters for OTHER), durable PENDING status, race-safe duplicate handling and private own-history access.
2. Issue #15: a shared report form, detail-page login return, inline validation, loading/error/retry and saved-receipt states; My Reports, safe back navigation, narrow/short-screen and keyboard/touch operation.
3. B06/B08 slice: preserve old accounts, market resources, posts, tags and transactions during additive schema creation; keep deleted-target snapshots and prevent links to reused SQLite IDs.
4. Issue #16: backend, real-input browser and prior-feature regression; verified compiled source, fresh Windows extraction, version/occupied-port behavior and real restart; compact member evidence.

## API

- GET /api/reports/reasons — public reason catalog.
- POST /api/reports — authenticated JSON: target_type PRODUCT or GUIDE, positive integer target_id, reason, description (up to 1000 characters).
- GET /api/reports/mine?page=1&page_size=20 — authenticated own records, newest first; page_size 1–50, page 1–1000000.
- GET /api/reports/{id} — owned receipt only; another user's record returns 404.

A new record returns HTTP/envelope 201 and created=true. Repeating a report for the same live target returns 200 and the original unchanged receipt with created=false. The reporter/status/title cannot be supplied by the client. Unknown/deleted targets return 404; self-reporting returns 400; invalid input returns 422; authentication failures return 401. No public report list or status-changing/deleting endpoint is exposed.

Reasons: SPAM, FRAUD, PROHIBITED, HARASSMENT, MISLEADING, OTHER. Text is trimmed and rendered as text, never raw HTML. All saved records have PENDING status. There is no claim that a moderation operator has reviewed them.

## Data and upgrade

content_reports is an additive table. It stores an immutable title/ID/type snapshot. Nullable product/guide foreign keys use ON DELETE SET NULL; history survives target deletion and cannot link to a replacement reusing a SQLite ID. Unique reporter/live-target keys converge duplicate concurrent submissions; a different user may submit their own report.

Existing SQLite installations receive a consistent backup before the new table is added. The old tables are not rewritten. PostgreSQL schema upgrades must use the existing explicit backed-up deployment workflow; SQLite automation does not establish PostgreSQL deployment acceptance.

## Operation

Extract the full runnable ZIP and run START_BETA_SPRINT4.bat. Open the exact printed URL with version beta-sprint4-20261209. Preferred port 8084; occupied ports are not stopped. Node 24+ and Python 3.11+ are required. First-time dependency setup needs Internet access. Historical Sprint 2/3 launcher files remain in Git but are excluded from this runnable source export to prevent selecting an outdated launcher.

Before moving existing data, stop and back up the old installation. Copy backend/data and backend/.env to the new folder; do not copy dependencies or virtual environments. Keep the old installation until the copied data is checked.

## Boundaries

B05 is the report intake/persistence/private receipt increment. Full moderation/admin workflows, target-user research, main-branch integration and final public/PostgreSQL release acceptance remain separate work. Team responsibilities retain the existing mapping: Chen Jiayuan — main feature/integration; Chen Junjie — test-record coordination; Chen Haoyang — corrective-code review/materials. Git authorship and automated assistance retain their actual identities.
