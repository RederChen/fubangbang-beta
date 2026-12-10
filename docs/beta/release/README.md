# Beta release follow-up

This is a release follow-up after the five sprints, not a sixth sprint. It implements the user's approved fixes and two extensions. No real user database was modified by automated verification.

## Implemented

- Avatar upload, preview, explicit save and reset to the default avatar; saved profile survives re-login and restart.
- Product galleries with up to six JPEG/PNG/WebP uploads (5 MB per file), cover selection, removal, draft restoration, edit retention and detail navigation. Existing single covers remain compatible; wanted posts can stay image-free.
- Password change verifies the current password and matching confirmation. A saved password change invalidates all previous sessions of that account, including after restart; other accounts remain signed in.
- Personal settings and owner management now highlight the Profile navigation tab.
- Removed the unsupported scanner and middle-dot separators from fixed interface wording.
- Seller-downlisted/closed resources disappear from public list/search/detail, favorites and related results. Owners retain management and reopening. Moderator visibility rules remain enforced.
- Owner management paginates beyond 100 publications. Price sorting runs on the server before pagination. Search treats percent and underscore literally.
- Profile input validation rejects blank/null identifiers. Upload failures retain saved state; upload/save controls avoid overlapping submissions.
- Release startup adds two tables after backing up an existing local database. Cloud initialization seeds tags and refuses a legacy schema missing the wanted discriminator. Render configuration now selects beta-release.

## Verification

| Check | Result | Record |
| --- | --- | --- |
| Full backend regression | 321 passed, 3 PostgreSQL-only skips | [JUnit](BACKEND_RESULTS.xml) |
| Export and deployment-start checks | 25 passed | [JUnit](DELIVERY_RESULTS.xml) |
| Browser feature acceptance | 21 passed, two backend restarts, no browser runtime errors | [Results and images](browser/RESULTS_EN.json) |
| Moderation browser regression | 39 passed, no browser runtime errors | [Results and screenshots](moderation/RESULTS_EN.json) |
| Original Sprint 5 upgrade | All 16 legacy tables and original uploads retained; two additive tables, verified backup, gallery/avatar/password and original audit retained after restart | [Upgrade record](UPGRADE_RESULTS_EN.json) |

Browser automation uses a disposable database and real file inputs. Password tests include wrong current password, successful change, old token rejection, unaffected other account and new-password login. The final results above are from completed runs.

[Manual acceptance in Chinese](MANUAL_ACCEPTANCE_ZH.txt). A fresh ZIP startup and moderation regression record are added after delivery verification.

## Run and retain existing local data

Extract the entire compiled ZIP and run START_BETA_RELEASE.bat. Open its printed URL and confirm beta-release-20261210. Node.js 24+ and Python 3.11+ are required; initial dependency installation needs Internet.

To reuse a local Sprint 5 installation, stop its backend first. Before the first new launch, copy the old backend/data folder and backend/.env into the corresponding new locations; preserve the old installation as a backup. Keep custom database/upload paths if the previous installation used them. Never commit private data or environment settings. Do not overwrite newly created data during a later transfer.

Only product_images and user_security are added. The old product image_url is still read as the gallery fallback; old image files are not renamed or deleted. A local pre-upgrade backup is stored beside the database in .backups.

## Remaining release work

Integration into main, real PostgreSQL acceptance, public deployment and independent user trials remain pending. This branch and local test evidence do not claim those tasks are complete. Cloud configuration is prepared; no real cloud account was changed in this follow-up.
