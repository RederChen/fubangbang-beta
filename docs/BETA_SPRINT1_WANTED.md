# Beta Sprint 1 — Wanted-item posts

Date: 3 December 2026. Baseline: Alpha commit 1ebba5d0cdcb8352126c491fa21b1508512852dd.

## Purpose and scope

The classroom SRS describes selling and wanted-item posting. The Alpha audit found selling, accounts, contact, favorites and reservations already functional, but no separate wanted-item workflow. This increment adds that missing workflow. It does not claim to complete the full SRS; shared resources, guide-related requirements and reporting remain separate backlog work. The classroom SRS and the earlier public SRS use different requirement tables, so their IDs must not be substituted.

## User acceptance

1. Sign in and open Publish, then choose Wanted; or filter the market to Wanted and tap Publish.
2. Enter the required title and category, explain the desired item, and optionally enter a budget, reference cover and meeting location.
3. Publish and open the saved detail. Blank budget displays as negotiable.
4. Another signed-in account can filter Wanted, search by keyword/category and view the publisher's contact information.
5. The publisher can edit, close, reopen or delete the post through My Posts.
6. Wanted posts cannot use selling reservations. Backend ownership checks apply even if the UI is bypassed.

The product UI remains Chinese, consistent with Alpha; this document is the English coursework record.

## Data and API contract

- POST /api/products accepts post_type SELLING or WANTED. Omission remains SELLING for old clients. Type cannot be changed after creation.
- GET /api/products accepts an optional post_type filter, combined with existing keyword/category/status/pagination.
- Wanted price is an optional budget: omitted or 0 means negotiable; positive amounts have at most two decimal places. Negative, null and non-finite amounts are invalid. Selling prices remain strictly positive.
- A wanted post without a cover stores an empty image URL and uses a compact text layout. The old automatic brand fallback is hidden on legacy wanted posts, without rewriting existing data. Real reference images remain visible and can be added or removed through editing.
- Wanted states: AVAILABLE (open) and OFFLINE (closed). RESERVED and SOLD are rejected. Existing selling status behavior is preserved.
- PUT /api/products/{id}, PATCH /api/products/{id}/status and DELETE remain owner-only. Unknown create/update fields return 422.
- Contact remains available only after login. Public listing/detail does not expose email or contact.
- POST /api/products/{id}/transactions rejects WANTED with HTTP 400 and creates no order.

## Upgrade and rollback

For the local SQLite delivery, startup checks whether the products table lacks post_type. Before altering it, a consistent SQLite backup is saved under the database folder's .backups directory. Failed backup aborts the upgrade. Existing rows receive SELLING; IDs, prices, statuses, accounts and other data are preserved. Repeated startup does not repeat the migration.

Stop any running app before upgrading a working installation. Keep an independent copy of the database and uploads. For rollback, stop the new app and use the Alpha source/build with the pre-upgrade SQLite backup and its corresponding uploads. Do not overwrite a running database.

For an existing PostgreSQL deployment, automatic schema changes are refused. With the service stopped and private backup storage configured, run from backend:

    python -m tools.db_admin upgrade-wanted --output <new-private-backup-directory>
    python -m tools.db_admin init

The managed local PostgreSQL helper uses the same backed-up upgrade through npm run upgrade:postgres. pg_dump and upload backup must succeed first. Old backup fingerprints and SQLite-to-PostgreSQL imports omit post_type when the source predates this increment; imported rows use SELLING. PostgreSQL runtime validation is outside this local SQLite sprint run; do not present it as tested.

## Reproduction and evidence

From the application folder, install the locked dependencies, then run:

    npm run typecheck
    cd backend
    .venv/Scripts/python.exe -m pytest -ra
    cd ..
    backend/.venv/Scripts/python.exe -m pytest scripts/test_delivery_source.py -q
    npm run test:e2e
    npm run build:release
    backend/.venv/Scripts/python.exe scripts/package_delivery.py

Run backend pytest from the backend directory if the project is not on PYTHONPATH. Browser checks use an isolated database and Edge and include real registration/login, selling regression and wanted publishing/filtering/contact/edit/close/reopen/delete. Screenshots are software evidence; they are not group discussion photos or real-user Beta feedback.

The external sprint delivery includes actual logs, screenshots, manifest checks and fresh-install/restart results. Failed test attempts remain recorded, with the final passing run identified separately.
