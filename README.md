# Fubangbang — Beta

Beta development and technical acceptance repository for the Fubangbang campus resource-sharing application.

## Current implementation

- Accounts, selling posts, wanted posts, authenticated contact and owner management.
- Wanted type filtering, keyword/category discovery, optional budgets and reference images, close/reopen/delete.
- Unpictured wanted posts use text layouts. Actual reference images remain supported.
- Existing selling reservations, forum/comment workflows, favorites, likes and notifications are retained.

The current code is the tested **4 December 2026 no-placeholder revision**. This repository has not been deployed to the public application.

## Run locally

Use Node.js 24 and Python 3.11 or newer. From this repository folder:

```text
npm ci --no-audit --no-fund
npm run setup:backend
npm start
```

Open the local address printed by the launcher. To build and run the compiled SQLite delivery instead:

```text
npm run build:release
npm run start:delivery
```

Open http://127.0.0.1:8080/ after startup. Register a local account. Backend data and uploads remain local under `backend/data`. Initial dependency installation requires Internet access. Private environment files, dependencies, databases, build output and user uploads are excluded from Git.

## Evidence and remaining work

- [Current UI revision and technical validation](docs/beta/no-image-fix/REPORT_EN.html)
- [Copyable current validation record](docs/beta/no-image-fix/TEST_RECORD_EN.txt)
- [Earlier step-by-step acceptance record](docs/beta/manual-acceptance/TEST_RECORD_EN.txt)
- [GitHub Issue and Commit index](docs/beta/ISSUES.md)
- [Remaining work](docs/beta/REMAINING_WORK.md)
- [Contribution attribution to complete from actual handoffs](docs/beta/TEAM_CONTRIBUTIONS.md)
- [Imported source provenance](docs/beta/IMPORT_PROVENANCE.json)
- [Wanted API and upgrade notes](docs/BETA_SPRINT1_WANTED.md)

Current revision validation: **183 backend tests passed, 3 PostgreSQL-only cases skipped; 16 delivery checks passed; 9 targeted agent-operated browser checks passed**. Earlier acceptance and screenshots refer to their explicitly recorded prior source snapshots. These are technical acceptance records, not a four-person student trial or team discussion evidence.

## Commit history and contributors

The first three commits import preserved Alpha, wanted-feature and no-placeholder source snapshots in order so their code differences can be reviewed. Their dates are the actual repository import dates. They do not reconstruct earlier Git activity. RederChen performs repository integration; individual code contributions must be attributed using actual team handoff records before making member-specific coursework claims. No contributor names or work hours have been invented.

The application now lives at the repository root; the Alpha repository placed it under `source/CampusLink`.
