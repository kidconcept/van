# Agent guidelines

Read [the tracker workflow](trackers/README.md) before running any vehicle search or editing tracker results. Follow its native search, check-status and duplicate-review requirements. Before committing any findings, review matches across Review, Pinned and Trash, preserve every source URL and its original observed data, maintain reviewed duplicate groups, and run the findings tests. Do not treat near matches as confirmed without checking identifying details.

## Batch tracker updates and deployments

- Record each tracker attempt and its findings as it finishes in the working copy, but do not commit after every tracker or individual file change.
- Batch related tracker results, findings imports, duplicate merges, status changes, tests and reusable search instructions into one commit. Aim for 5–10 tracker attempts per batch, or commit once at the end of a shorter run. Checkpoint a longer run when necessary to avoid losing work, not after every attempt.
- Before committing to `main`, refresh the latest repository state and reconcile concurrent changes without discarding other agents' findings or tracker statuses. Prefer one atomic commit containing the entire batch.
- Check the [GitHub Pages deployment history](https://github.com/kidconcept/van/actions). Avoid pushing another batch while a Pages deployment is queued or running; continue working locally while it finishes. Once the final batch is committed, verify the latest deployment completes and the live site reflects the changes. Do not create extra commits merely to retrigger deployment.
- Report the latest completed tracker outcomes and any remaining uncommitted work accurately. If deployment is delayed, distinguish committed changes from changes verified on the live site.
