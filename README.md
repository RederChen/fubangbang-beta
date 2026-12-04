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

- [Consolidated test proof, steps, results and screenshots](docs/beta/sprint1-proof/TEST_REPORT_EN.md)
- [Standalone visual evidence report](docs/beta/sprint1-proof/REPORT_EN.html)
- [Issue code excerpts and full patches](docs/beta/sprint1-proof/CODE_CHANGES_EN.md)
- [Earlier no-image validation record](docs/beta/no-image-fix/TEST_RECORD_EN.txt)
- [Earlier step-by-step acceptance record](docs/beta/manual-acceptance/TEST_RECORD_EN.txt)
- [GitHub Issue and Commit index](docs/beta/ISSUES.md)
- [Remaining work](docs/beta/REMAINING_WORK.md)
- [Team responsibility mapping](docs/beta/TEAM_CONTRIBUTIONS.md)
- [Imported source provenance](docs/beta/IMPORT_PROVENANCE.json)
- [Wanted API and upgrade notes](docs/BETA_SPRINT1_WANTED.md)

After the My Posts navigation correction: **183 backend tests passed, 3 PostgreSQL-only cases skipped; 16 delivery checks passed; 12 new navigation browser cases passed, with zero browser runtime errors**. Type checking and the compiled build passed. The **9 earlier no-image browser checks** remain preserved under their original source identity; they are separate from the navigation run. These are technical acceptance records, not a four-person student trial or team discussion evidence.

## Commit history and contributors

The first three commits import preserved Alpha, wanted-feature and no-placeholder source snapshots in order so their code differences can be reviewed. Their dates are the actual repository import dates. They do not reconstruct earlier Git activity. The later navigation correction is committed separately. Responsibility mapping supplied by Chen Jiayuan: **Chen Jiayuan** — main wanted feature and repository integration; **Chen Haoyang** — issue remediation/follow-up; **Chen Junjie** — testing and test documentation. Git integration uses RederChen; automated execution and evidence assembly were assisted by Codex. See the linked contribution record for scope.

The application now lives at the repository root; the Alpha repository placed it under `source/CampusLink`.
