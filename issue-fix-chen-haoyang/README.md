# Beta Sprint 2 - Issue Correction Submission

Team-supplied Issue remediation responsibility: **Chen Haoyang**. Original discovery: **Testing Group**. Code-test reproduction/verification responsibility: **Chen Junjie**. Original wanted-information functionality: **Chen Jiayuan**. Git authorship remains the actual authenticated committer. Implementation and technical execution used Codex assistance.

## Corrected Issue

[Issue #9](https://github.com/RederChen/fubangbang-beta/issues/9): the post editor did not scroll and its publish button was outside the phone frame; the tag dropdown was poorly sized. The corrective change also addressed long-detail scrolling, narrow home-entry text and long contact-email overflow.

- [Corrective code blocks](issue-09/CODE_CHANGES_EN.md).
- [Exact patch](issue-09/layout-fix.patch): baseline 8e72b50 to corrective source bc4f564.
- Full changed files and test scripts: issue-09/source/.
- [Real implementation commit](https://github.com/RederChen/fubangbang-beta/commit/bc4f564b44c4cd41c885889f9c6ef5316778729a).
- [English technical report and screenshots](https://github.com/RederChen/fubangbang-beta/blob/beta-sprint2/docs/beta/sprint2-layout-fix/TEST_REPORT_EN.md).
- [Machine-readable result summary](issue-09/RESULTS_EN.json).

## Validation

144 layout/input checks, 23 Sprint 2 browser cases, 12 navigation cases, 208 backend tests and 16 delivery/startup checks passed. Three PostgreSQL-only tests were skipped. The final source was rebuilt as a runnable ZIP and verified after extraction, including a real publish action and service restart. This package contains corrective-code evidence, not the standalone runnable application.

## What is not fixed here

- Issue [#10](https://github.com/RederChen/fubangbang-beta/issues/10): category switching/discoverability. Deferred.
- Issue [#11](https://github.com/RederChen/fubangbang-beta/issues/11): campus scope differs between market items and guides. Design decision and remediation deferred; no campus feature was deleted.
- B04: product-guide related-content panels and cross-module navigation. Shared tagging/filtering is implemented; full discovery is pending.

The original Sprint 2 shared-tag/campus/search work is traced to [14781c1](https://github.com/RederChen/fubangbang-beta/commit/14781c1cdd7f895820888c21a39cee01ca86e7bc) and Issues #5/#6/#7. Those feature tasks are not relabeled as new corrections by this package.

## Upload without overwriting the application

Use branch beta-sprint2. Suggested commit: `docs(beta2): submit Issue #9 corrective-code evidence (Chen Haoyang)`.

Upload this ZIP as a new artifact, or extract and upload its docs folder. The source/ files are historical evidence copies, intentionally nested under documentation. Do not copy them over the application source just to create a new commit: the real fixes are already on beta-sprint2. The submitted archive/documents form a new material-delivery commit; they do not change who authored the earlier source commit.

Review the evidence before submitting from your own account. Do not reset another member's branch, alter Git author metadata, or revert/reapply existing fixes merely to manufacture development history. [PR #8](https://github.com/RederChen/fubangbang-beta/pull/8) remains a draft and is not merged into main.
