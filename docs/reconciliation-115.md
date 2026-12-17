# Reconciliation backlog · 2026-12-17

Both bicipark.com and www.bicipark.com resolve in Vercel to production
`dpl_CWU28wmSPk3kvWzhKDdipGkR5K2f`, SHA `84b3bfedf7295914d8e4b23a9bbccb102824bc32`,
the exact head of draft #115 (feat/bike-battle-duel-20261122).
[GitHub Preview for that SHA](https://bicipark-2uj7z15tp-dfalip-gmailcoms-projects.vercel.app)
was READY in Vercel. This is deployment metadata, not a remote gameplay test.

1. Keep #115 as the integration candidate. The full tree comparison against
   main `2744eb3b79b9250e6203e9dd70889ce27905dd61` has 0 left / 72 right commits,
   90 changed files (+4033/-45), zero deleted files, clean diff check. Reproduce with
   `git diff 2744eb3 84b3bfe`. Review map location and route filters, home and
   catalogue, game controls, SW v6 to v28 and 22 test files. All five reported
   checks passed. A clean ancestry comparison does not certify gameplay parity.
2. Compare #133 and #132 against the latest games before selecting changes.
   Each has one unique commit and lacks 12 commits from #115. #114, #113,
   #112 and #111 have 27, 36, 4 and 4 unique commits respectively and each
   lacks all 72. Inspect overlapping changes before porting individual fixes.
3. Keep the offline fix stacked for review only. Do not merge into the live
   branch. After explicit release approval and a fresh alias, CI and preview
   check, integrate #115 into main preserving history, then retarget the fix
   to main and rerun tests. Confirm production branch settings before any merge.
4. If a future authorized release regresses, freeze releases, compare both
   aliases and request explicit rollback approval for the known deployment
   above after verifying its SHA and availability. Recheck both hosts, maps,
   games and existing service worker clients. Revert via reviewed PR, never
   force-push. No release or rollback performed here.
