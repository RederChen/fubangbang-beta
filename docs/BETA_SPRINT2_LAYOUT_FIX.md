# Beta Sprint 2 - Layout Fix (December 6, 2026)

This revision fixes the unreachable forum publish action reported by the testing group. It also restores scrolling for long forum details, replaces native tag/campus dropdowns with contained selection panels and prevents narrow-screen home entry text from overflowing.

## Running the ZIP

Extract the complete archive into a new folder and double-click `START_BETA_SPRINT2.bat`. Open the local address printed by the launcher (normally http://127.0.0.1:8080). Node.js 24 or later and Python 3.11 or later are required. The first launch downloads backend dependencies, so network access is required. Keep the launcher running while testing.

The compiled frontend is included; a frontend development installation is unnecessary for normal local testing. This package does not contain the previous local database, credentials or uploaded pictures. Keep your earlier folder if you need its data. A fresh extraction creates its own local data. Public deployment is separate from this local delivery.

## What to check manually

1. Write a forum post, scroll to the tags and optional cover with the mouse wheel or a finger, and publish using the bottom button. Open it again and edit it.
2. Save a draft, reload and confirm the restored draft can still be published.
3. Open a long post, scroll through the full content and comments and reach the comment controls.
4. Open shared-tag and campus filters. Options should be readable, fit inside the phone frame, and scroll inside the panel on a short screen. Select a value and check the actual list results.
5. Check publication/editing, login/registration, profile settings, notifications, favorites, transactions and both My Posts entry routes on a narrow or short window.

## Evidence and team attribution

[Detailed English test report](beta/sprint2-layout-fix/TEST_REPORT_EN.md).

[GitHub Issue #9](https://github.com/RederChen/fubangbang-beta/issues/9).

The team identified the discovery as Testing Group work, code-test reproduction/verification as Chen Junjie work, and Issue remediation responsibility as Chen Haoyang work. Git retains the actual authenticated committer. Automated implementation, browser execution and evidence assembly used Codex assistance; automated screenshots are labeled separately from the two original user-submitted screenshots.
