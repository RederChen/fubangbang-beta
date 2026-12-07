# Beta Sprint 2 — Shared Tags, Campus Filtering and Search

## Scope and requirement mapping

- B03 / classroom SRS FR-GR-01: shared persisted tags for products and campus guides/forum posts.
- B06: the user's search-spacing and missing campus-switch feedback.
- B07: focused technical acceptance and regression evidence.

The classroom SRS and the Beta preparation plan define this increment. The older Assignment 3 SRS describes an earlier implementation baseline and must not be treated as evidence that all current features already existed.

## Shared-tag contract

`GET /api/tags` returns the maintained catalog as `{id, name}` records. The catalog is readable without login. The initial ten names are 高等数学, 大学英语, 计算机, 考研, 四六级, 新生入学, 宿舍生活, 毕业季, 运动健身 and 数码设备.

Product and guide writes accept `tag_ids: number[]`. Select zero to three distinct positive integer IDs from the catalog. Unknown, duplicate, null, boolean/string or over-limit input is rejected with HTTP 422. Tags are optional and separate from existing category fields.

Responses expose `tags: [{id, name}]` in stable ID order. Selling and wanted products use `product_tags`; guides/forum posts use `forum_post_tags`. Both reference the same `tags` table. These association tables use composite primary keys and cascading foreign keys. Existing category/tag display aliases remain compatible.

- Creation without `tag_ids` produces an untagged record.
- Updating a product without `tag_ids` preserves its existing tags.
- Updating a guide with a legacy full payload that omits `tag_ids` also preserves its existing tags.
- Explicit `tag_ids: []` clears associations.
- Only the content owner can modify tags. Contact privacy and selling/wanted status rules remain unchanged.
- Invalid tag resolution occurs before other changes are persisted.

Product and forum lists accept `tag_id` as a positive integer. It composes with existing filters. Unknown IDs yield empty results. Forum totals and pagination use the same filter as their items.

## Campus browsing contract

`GET /api/products?campus=旗山校区` filters stored location text. Supported values match existing publication controls: 旗山校区, 铜盘校区 and 怡山校区. Omitting `campus` means All Campuses. Unknown values return HTTP 422.

No location rewrite or guessed campus assignment occurs. An older record such as “图书馆” remains visible under All Campuses and does not appear in a specific-campus result. Campus, selling/wanted type, keyword, category and tag filters compose. Filter changes reset pagination; query parameters retain state on refresh and return from a market detail. A market publication entry passes its chosen campus as a new-form default.

This is a bounded market-browsing improvement. It does not claim university identity integration or completeness of every campus-related SRS requirement.

## Search behavior

The home search uses a compact panel instead of a full-height blank layer. It retains real product/guide previews, full-result navigation, clear and cancel controls. Up to eight recent keywords are stored locally from actual search activity; new browsers start with empty history. History can be cleared. Input focus, Escape, Tab traversal and return focus are handled by the panel.

## Upgrade and compatibility

Startup adds three new tables through existing metadata initialization and idempotently inserts the maintained vocabulary. Existing accounts, products, forum posts, transactions and uploads are preserved. No existing business columns are changed for tags or campus browsing. Back up `backend/data` and retain the previous release before upgrading an existing local installation.

Backup/migration fingerprints now order rows by their actual primary keys, including composite keys. PostgreSQL sequence updates are limited to tables with an `id` column. These code paths are adapted, but PostgreSQL-specific integration acceptance was not run in this increment.

## Boundaries

Guide-to-resource association (B04), product/guide reporting (B05), final target-user research and public-release acceptance remain later work. Technical automation is not a human usability study.

## Local operation

For the packaged delivery, extract the entire ZIP into a new folder. Install Node.js 24+ and Python 3.11+ before first use. Double-click `START_BETA_SPRINT2.bat`. Initial backend setup requires network access. Open `http://127.0.0.1:8080/` after startup and register a local account.

The launcher serves the packaged compiled site together with the backend. It does not require an additional frontend build. Existing legacy frontend-only preview launchers do not provide this full-stack acceptance environment.

For source development:

```text
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

For focused browser acceptance after dependency setup:

```text
node node_modules/vite/bin/vite.js build --outDir .cache/sprint2-site
node scripts/test_sprint2_e2e.js
```

The acceptance script starts and stops its own isolated SQLite service. Its accounts, database and uploads are stored under a unique `.cache/sprint2-e2e-*` directory rather than the user's application data.
