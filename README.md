# Fubangbang — Beta

A campus platform for second-hand sales, wanted items and shared guides.

**Latest candidate: [Beta Sprint 4](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint4).** The `main` branch retains the Sprint 1 implementation; Sprints 2–4 are under integration review. Select `beta-sprint4` to inspect or run the latest code.

## Start here

| What to review | Link |
| --- | --- |
| Latest source and operating instructions | [Sprint 4 branch](https://github.com/RederChen/fubangbang-beta/tree/beta-sprint4) · [Run guide](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint4/docs/BETA_SPRINT4_REPORTING.md) |
| Test steps, outcomes and screenshots | [Sprint 4 test report](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint4/docs/beta/sprint4/TEST_REPORT_EN.md) |
| Fresh Windows delivery verification | [Startup, version, port fallback and restart](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint4/docs/beta/sprint4/delivery/FINAL_DELIVERY_CHECK_EN.json) |
| Member submissions and original Commits | [Contribution index](docs/contributions/README.md) |
| All sprint evidence and earlier materials | [Documentation index](docs/README.md) |
| Integration reviews | [Sprint 4 PR #17](https://github.com/RederChen/fubangbang-beta/pull/17) · [Sprint 2 PR #8](https://github.com/RederChen/fubangbang-beta/pull/8) · [Sprint 3 PR #13](https://github.com/RederChen/fubangbang-beta/pull/13) |

## Current candidate

- Selling and wanted publication, filtering, contact, reservations and owner management.
- Shared tags, transaction-campus filters and compact search.
- Related products/wanted items and guides linked in both directions.
- Nine visible market categories, retained return context and university-shared guides.
- Authenticated reports for selling/wanted resources and guides; duplicate-safe PENDING receipts and private My Reports history.

Sprint 4 technical records: **256 backend passes** (3 PostgreSQL-only skips), **16 source/export integrity passes**, **39 reporting browser checks**, **33 association regression checks**, **23 earlier-feature regression checks**, **12 navigation checks**, and **144 layout checks**. Suites overlap and must not be added together. Fresh extracted-delivery checks are recorded separately. B05 report intake, persistence and private receipts are implemented. Human usability acceptance, integration into `main`, public release and full moderation remain separate work.

## Run the latest source

Use Node.js 24+ and Python 3.11+. First-time dependency setup needs Internet access.

```text
git clone --branch beta-sprint4 https://github.com/RederChen/fubangbang-beta.git
cd fubangbang-beta
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

Open the exact address printed by the launcher. For the separately supplied compiled Sprint 4 ZIP, extract the whole archive and run `START_BETA_SPRINT4.bat`; use its printed versioned address. Private settings, dependencies, databases, user uploads and generated deliveries stay outside Git.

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
