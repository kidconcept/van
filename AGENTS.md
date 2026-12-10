# Agent guidelines

Read [the tracker workflow](trackers/README.md) before running any vehicle search or editing tracker results. Follow its native search, check-status and duplicate-review requirements. Before committing any findings, review matches across Review, Pinned and Trash, preserve every source URL and its original observed data, maintain reviewed duplicate groups, and run the findings tests. Do not treat near matches as confirmed without checking identifying details.

## Batch tracker updates and deployments

- Record each tracker attempt and its findings as it finishes in the working copy, but do not commit after every tracker or individual file change.
- Batch related tracker results, findings imports, duplicate merges, status changes, tests and reusable search instructions into one commit. Aim for 5–10 tracker attempts per batch, or commit once at the end of a shorter run. Checkpoint a longer run when necessary to avoid losing work, not after every attempt.
- Before committing to `main`, refresh the latest repository state and reconcile concurrent changes without discarding other agents' findings or tracker statuses. Prefer one atomic commit containing the entire batch.
- Check the [GitHub Pages deployment history](https://github.com/kidconcept/van/actions). Avoid pushing another batch while a Pages deployment is queued or running; continue working locally while it finishes. Once the final batch is committed, verify the latest deployment completes and the live site reflects the changes. Do not create extra commits merely to retrigger deployment.
- Report the latest completed tracker outcomes and any remaining uncommitted work accurately. If deployment is delayed, distinguish committed changes from changes verified on the live site.

## Mandatory duplicate audit before each tracker batch

- Review the complete latest database, not only the new rows. Match known VINs first (case-insensitive, from the optional `vin` field or embedded in URLs), then exact year/location/odometer, then near matches. A missing price, changed price, changed URL, or a neighboring city name must never be treated as proof that a vehicle is new.
- Capture VINs only when readily available in the listing or URL; missing VINs never block import, and agents must not spend time on separate VIN searches. For each known VIN, check whether its listings currently resolve to more than one displayed group. Merge them, including unpriced observations; a different known VIN is a hard no-merge. For records without VINs, compare same year and city, close mileage and price, trim and seller/stock information. Exact uncommon odometer readings and neighboring city aliases are strong evidence, but keep ambiguous candidates separate.
- Extend existing `duplicate_groups` with every newly matched URL and original exact key (including URL-only keys for missing prices), even if those listings already group by exact values. Preserve the stable group key and prior disposition. Check that all aliases belong to only one group and that any trashed match remains in Trash.
- Before pushing the batch, run the findings tests and compare the number of distinct displayed vehicles before/after grouping. Confirm no repeated known VIN spans separate qualifying groups; report unconfirmed candidates separately. Do not count additional links to a known van as newly discovered vehicles.
