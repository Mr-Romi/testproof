# TestProof

TestProof asks whether tests detect small behavior changes on JavaScript lines edited by a pull request. Changing >= to > in the discount example should fail the test at exactly 100.

## Setup

Use Git, Node.js 24 and npm. Run `npm ci` and `npm test`. In a clean checkout with two commits, set `$env:TESTPROOF_BASE_REVISION = 'HEAD~1'` in PowerShell and run `npm run check`. For a full PR, use the PR base SHA instead. Chainguard supplies CHAINGUARD_BASE_REVISION. Both commits must be available locally.

## Reuse

Copy .chainguard and scripts into your npm project, merging existing CI settings. Add @stryker-mutator/core 10.2.0 to devDependencies and update your lockfile. Adjust source directories, extensions, test command and concurrency in scripts/testproof.json.

The runner skips changes without eligible lines. Deleting or emptying a source file blocks the Check. Renames count as deletions and additions. Deleted lines select a nearby remaining line when possible. Blank lines are ignored. The configured score threshold is 100%. Review surviving mutations for equivalent behavior. A pass cannot prove correctness.

## Checkmate prework

The runner, configuration, discount example and local tests predate the event. In a local copy, we deliberately omitted the assertion for exactly 100. Ordinary tests passed but the mutation score fell to 75% (exit 1). Restoring the assertion caught all four mutations (exit 0). An empty diff skipped successfully. This was a local exercise. The hosted Check and event PR are still pending.
