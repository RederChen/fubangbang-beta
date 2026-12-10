# Beta Sprint 5 — Review Workflow and Delivery Contract

Opened December 10, 2026 from the Sprint 4 branch including both teammates' uploads. Main feature/integration responsibility: Chen Jiayuan. Corrective review/materials: Chen Haoyang. Test records: Chen Junjie. Actual Git identities and automated assistance are preserved.

## Delivered scope and acceptance

1. Issue #18: maintainer-configured reviewer role; protected queue/detail/review; upheld/dismissed results, explanations, private history and reporter notification.
2. Issue #19: reversible hiding and restoration audit; consistent public visibility, blocked new interactions, preserved original content, transactions and report snapshots.
3. Compatibility and audit: additive tables backed up before SQLite upgrade; old report rows remain unchanged; explicit classroom SRS audit and corrected database-based profile counters.
4. Issue #20: backend and physical-input browser checks; previous-feature/layout/navigation regressions; new extraction, local administrator setup, version/port behavior and actual restart; compact member evidence.

## Role configuration

The server reads CAMPUSLINK_ADMIN_USER_IDS, a comma-separated allow-list of existing numeric account IDs. Empty means nobody is a reviewer. Login tokens do not carry a client-editable role. All moderation reads/writes except the signed-in capability check require the server role dependency. Registering/updating profile fields cannot grant a role. Disabled users cannot use a previously valid token.

Register a separate reviewer account. Stop the backend, run CONFIGURE_ADMIN.bat, enter that exact username and restart START_BETA_SPRINT5.bat. The local tool changes only the admin allow-list in private backend/.env, preserves other settings and does not alter user rows. The command-line --revoke option removes a role. Production configuration uses the same server-side setting and the existing explicit database-upgrade workflow. There is no default administrator password or web role-grant endpoint.

## API

- GET /api/moderation/access — signed-in capability for the current account.
- GET /api/moderation/reports?status=PENDING&target_type=PRODUCT&page=1&page_size=10 — administrator queue, optional status/type filters; page size 1–50.
- GET /api/moderation/reports/{id} — administrator detail with original report, current content preview, visibility/version and audit.
- POST /api/moderation/reports/{id}/review — decision UPHELD or DISMISSED; action KEEP or HIDE; note 5–1000 characters; expected_version integer. DISMISSED cannot HIDE.
- POST /api/moderation/targets/{id}/restore — note 5–1000 characters, expected_version and UUID request_id.
- GET /api/reports/mine and /api/reports/{id} — retain private ownership and add current review status, processing explanation, review time and hidden-content state.
- GET /api/users/me/stats — database counts for the current user's publications, posts, favorites and completed transactions.

Anonymous requests return 401; ordinary accounts cannot access moderator data (403). Reviewers cannot review a report they submitted or live content they own. Another reviewer is required for these conflicts. An identical same-reviewer review retry returns the original result; a different completed decision returns 409. Expected content versions reject stale decisions/restorations. Restore UUIDs protect lost-response retries. Decisions, state changes, audit and reporter notification commit together.

## Data and visibility

The three new tables are moderation_targets, report_decisions and moderation_audit. The old content_reports table retains its original PENDING receipt row; the API derives current status from its immutable decision. No report-table rebuild or transaction-status replacement is required. Nullable live content foreign keys prevent a deleted target from linking to a replacement reusing its ID. Deleting content does not erase an existing review snapshot/audit.

UPHELD may keep or hide content. DISMISSED keeps its current visibility and never undoes another decision's hiding. Restoring requires a separate authorized action and does not rewrite the historical review. All reviews against a live target share its current version and visibility. There is no bulk auto-judgment of other reporters' pending records.

The shared visibility predicate covers product/forum lists, keyword/tag/category discovery, related results, favorites, public detail/contact/comments/likes and new reservations. Existing transaction records remain available and may be cancelled or completed under existing role/state rules; a hidden item cannot receive a new accepted reservation. Original product status, prices, tags, comments and content are not physically removed by moderation. Hidden content cannot be edited or reopened by an ordinary owner to bypass moderation.

## User interface

Profile exposes Report review only for configured reviewers. /admin/reports and its detail retain status/type/page context. Decisions and explanations are required; saving locks input. Failed saves retain input; a saved-but-lost response is recovered by retry. Conflict feedback requires refreshing the latest record. The detail embeds current content so a reviewer can inspect hidden material without weakening public detail permissions. Restoration and all content-state events remain visible in the admin audit. My Reports renders the result and handles hidden/deleted targets without a misleading original-content link. Result notifications open the reporter's own history.

## Scope boundaries

Technical acceptance is separate from genuine target-user survey evidence, final integration review, public/PostgreSQL execution and course publication. The SRS audit retains two optional university/profile-field mapping gaps; bio is not a dedicated university field and there is no student-identity verification. The implementation is a course-project review workflow, without automated judgments, external abuse detection or arbitrary user-account punishment.
