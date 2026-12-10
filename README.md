# Fubangbang — Beta

A campus platform for second-hand sales, wanted items and shared guides.

**Latest candidate: [Beta Release follow-up](https://github.com/RederChen/fubangbang-beta/tree/beta-release).** This branch follows the five sprints and adds avatar replacement, product galleries and password changing. The `main` branch retains the Sprint 1 implementation; integration and public deployment are pending. Select `beta-release` for the latest application.

[Release changes, verification and manual acceptance](docs/beta/release/README.md).

## Start here

| What to review | Link |
| --- | --- |
| Latest source and operating instructions | [Release branch](https://github.com/RederChen/fubangbang-beta/tree/beta-release) / [Release guide](docs/beta/release/README.md) |
| Test steps, outcomes and screenshots | [Sprint 5 test report](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint5/docs/beta/sprint5/TEST_REPORT_EN.md) |
| Fresh Windows delivery verification | [Startup, version, port fallback and restart](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint5/docs/beta/sprint5/delivery/FINAL_DELIVERY_CHECK_EN.json) |
| Member submissions and original Commits | [Contribution index](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint5/docs/contributions/README.md) |
| All sprint evidence and earlier materials | [Documentation index](docs/README.md) |
| Integration reviews | [Sprint 5 PR #21](https://github.com/RederChen/fubangbang-beta/pull/21) / [Sprint 4 PR #17](https://github.com/RederChen/fubangbang-beta/pull/17) / [Sprint 2 PR #8](https://github.com/RederChen/fubangbang-beta/pull/8) / [Sprint 3 PR #13](https://github.com/RederChen/fubangbang-beta/pull/13) |

## Sprint 5 baseline

- Selling and wanted publication, filtering, contact, reservations and owner management.
- Shared tags, transaction-campus filters and compact search.
- Related products/wanted items and guides linked in both directions.
- Nine visible market categories, retained return context and university-shared guides.
- Authenticated reports for selling/wanted resources and guides; duplicate-safe receipts and private My Reports history.
- Administrator-only review, upheld/dismissed feedback, reversible content hiding/restoration and immutable audit.
- Database-backed profile counters, including publications above the 100-item list limit.

Sprint 5 technical records: **298 backend passes** (3 PostgreSQL-only skips; 42 new moderation/configuration/count cases), **19 source/export integrity passes**, **39 moderation browser checks**, **39 reporting regression checks**, **33 association checks**, **23 earlier-feature checks**, **12 navigation checks**, and **144 layout checks**. Suites overlap. The additive upgrade preserves 13 legacy tables and reports. Fresh extracted-delivery checks are recorded separately. Core team manual acceptance is complete with ten original screenshots. Both Sprint 5 member uploads are verified (95 test files and 22 corrective-review files). The independent user survey, integration into main and public/PostgreSQL release acceptance remain separate work. The 29-row SRS audit retains two optional-profile field mappings.

To review reports, register a separate reviewer account, stop the backend, run `CONFIGURE_ADMIN.bat`, enter that username and restart. The administrator entry appears in Profile. There is no default administrator password.

## Run the latest source

Use Node.js 24+ and Python 3.11+. First-time dependency setup needs Internet access.

```text
git clone --branch beta-release https://github.com/RederChen/fubangbang-beta.git
cd fubangbang-beta
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

Open the exact address printed by the launcher. For the separately supplied compiled Beta Release ZIP, extract the whole archive and run `START_BETA_RELEASE.bat`; use its printed versioned address. Private settings, dependencies, databases, user uploads and generated deliveries stay outside Git.

## Repository layout

| Directory | Contents |
| --- | --- |
| `src/`, `public/` | Frontend and application assets |
| `backend/` | API, data models and backend tests |
| `scripts/`, `deploy/` | Development, verification and delivery tools |
| `docs/beta/` | Canonical sprint reports, screenshots and patches |
| `docs/contributions/` | Member Commit links and upload provenance |
| `docs/archive/alpha/`, `prototype/`, `resource/` | Earlier design and requirement references |

Team-reported responsibilities: **Chen Jiayuan** — main feature development and integration; **Chen Haoyang** — issue remediation; **Chen Junjie** — testing and test documentation. Commit authors and timestamps retain their actual Git identities. Automated execution and evidence preparation used Codex assistance.
