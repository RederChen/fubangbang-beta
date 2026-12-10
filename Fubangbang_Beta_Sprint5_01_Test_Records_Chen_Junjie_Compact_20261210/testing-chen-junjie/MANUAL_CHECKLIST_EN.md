# Sprint 5 — Four Core Manual Checks

Extract the full package, run START_BETA_SPRINT5.bat and open the exact printed URL with version beta-sprint5-20261210.

Use three separate accounts: A publishes, B reports, C reviews. Register C, stop the backend, run CONFIGURE_ADMIN.bat and enter C's exact username. Restart and sign in as C; Profile exposes Report review. Do not review your own report or live content.

| Check | Action | Expected evidence |
| --- | --- | --- |
| 1. Uphold and hide | B reports A's item/wanted post; C chooses upheld, hides it and gives an explanation | Screenshot 1: decision, hidden state and audit. Check public list/search/direct access deny the hidden content. |
| 2. Reporter feedback | B opens My Reports or its review notification | Screenshot 2: original ID, decision, explanation and hidden target. A's own report history must not expose B's records. |
| 3. Dismiss a guide report | B reports A's guide; C dismisses with an explanation | Screenshot 3: dismissed result; the guide remains available. Ordinary accounts cannot enter admin review. |
| 4. Restore and restart | C restores the first target with a note; stop and restart the service | Screenshot 4: restoration audit, original decision retained, content visible and report history preserved. |

Record whether ordinary-account denial, hidden surfaces and restart persistence behaved correctly. Add screenshots for failures only. These focused internal checks do not replace the separate user survey.
