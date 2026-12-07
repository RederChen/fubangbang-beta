# Beta Sprint 3 — Related Resources and Usability

## Delivered scope

- B04 / FR-GR-02 and FR-GR-03: a guide links to related available selling/wanted resources; a market resource links back to related guides.
- Issue #10: all nine market categories are displayed in a three-column grid. Every option has a native button, an identified selected state and a minimum 44 CSS-pixel target height. No hidden horizontal scrolling is required.
- Issue #11: campus selection explicitly filters transaction locations in the market. Guides and forum posts are shared across the university. The classroom SRS does not prescribe a separate guide-campus filter for this increment. Existing transaction locations are preserved.
- Cross-module and editor return paths retain the originating list filters.

## Related-content contract

Public endpoints:

```text
GET /api/products/{product_id}/related-guides?limit=6
GET /api/forum/posts/{post_id}/related-products?limit=6
```

The optional limit must be an integer from 1 through 12. Results use the existing public product/guide response schemas; private contact details are not exposed.

Match at least one persisted shared tag ID. Rank by the number of common tags, then creation time descending, then ID descending. Each target appears once. Default to six cards. Untagged sources and sources without matches return an empty list. Missing/deleted sources return 404.

Guide recommendations include both available selling and open wanted resources. Reserved, sold, offline/closed and deleted market resources are excluded. Product details may show related guides even if the product has subsequently closed. Guide matching is independent of transaction campus: the guide is shared across the university, and the market campus filter applies when browsing market results.

Relations are read from current tag associations on each request. Editing/clearing tags, changing availability and deleting content affect the next request without updating a separate recommendation cache. Loading/error/retry and empty states are independent of the main detail.

## Navigation

Related links carry an immediate detail source and a bounded list origin. They do not recursively embed the previous full detail URL. An explicit return action restores the source detail and then the original list filters. The source context survives refresh and editor save/cancel. External or unsupported return values use a local fallback.

## Start the runnable delivery

Extract the complete ZIP to a new folder and run `START_BETA_SPRINT3.bat`. Node.js 24+ and Python 3.11+ are required. First launch installs backend dependencies and needs Internet access. The compiled frontend is included; `npm install` is not required to run this package.

The default port is 8083. If occupied, the launcher selects a separate available port without stopping another service. Open the exact URL printed after startup, ending in `?version=beta-sprint3-20261207`. `GET /version.json` identifies the compiled build. The launcher rejects a build with a different expected identity and verifies source/build checksums before serving.

To retain an existing local database and uploads, stop the old service first, back up its `backend/data` folder, and copy that complete folder to the new package's `backend/data`. Preserve the old `backend/.env` as well to retain the local session-signing key. Keep the old installation until the copied data is verified. Do not copy its virtual environment. This increment adds no database columns or replacement seed data.

## Acceptance and boundaries

See [the technical report](beta/sprint3/TEST_REPORT_EN.md) for steps, expected/actual outcomes and screenshots. All automated acceptance uses disposable local accounts and isolated SQLite. It does not substitute for a human usability trial or PostgreSQL/public-deployment acceptance. Reporting (B05) and final Beta release closure remain later work.
