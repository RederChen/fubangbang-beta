# Fubangbang — Beta

Beta development and technical acceptance repository for the Fubangbang campus resource-sharing application.

## Current implementation

- Accounts, selling posts, wanted posts, authenticated contact and owner management.
- Wanted type filtering, keyword/category discovery, optional budgets and reference images, close/reopen/delete.
- Unpictured wanted posts use text layouts. Actual reference images remain supported.
- Existing selling reservations, forum/comment workflows, favorites, likes and notifications are retained.
- Sprint 2 adds shared persisted tags for selling/wanted posts and guides, composable campus/tag filters, and a compact search panel with genuine local history.

This branch contains the locally verified **Beta Sprint 2 candidate prepared on 5 December 2026**. It has not been deployed to the public application. See [Sprint 2 contract and operation](docs/BETA_SPRINT2_TAGS.md).

## Run locally

For the compiled Sprint 2 delivery ZIP, extract the entire archive and run `START_BETA_SPRINT2.bat`. It prepares the backend on first use and serves the included site at `http://127.0.0.1:8080/`. Node.js 24+ and Python 3.11+ are required; first-time dependency setup needs Internet access.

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

- [Sprint 2 test report and screenshots](docs/beta/sprint2/TEST_REPORT_EN.md)
- [Sprint 2 acceptance results](docs/beta/sprint2/BROWSER_RESULTS_EN.json)
- [Sprint 2 scope, Issues and source evidence](docs/beta/sprint2/ISSUES_EN.md)
- [Sprint 2 API and compatibility contract](docs/BETA_SPRINT2_TAGS.md)

Sprint 2 validation: **208 backend passes; 3 PostgreSQL-only skips; 16 delivery/startup passes; 23 focused browser cases with two service restarts; 12 repeated My Posts navigation cases; zero browser runtime errors in both browser runs**. Type checking and compilation passed. These are technical acceptance records; public release and structured target-user research remain separate work.

### Preserved Sprint 1 records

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
