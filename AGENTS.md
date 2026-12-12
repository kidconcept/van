# Agent guidelines

Read [the tracker workflow](trackers/README.md) before running any vehicle search or editing tracker results. Follow its native search, check-status and duplicate-review requirements. Before committing any findings, review matches across Review, Pinned and Trash, preserve every source URL and its original observed data, maintain reviewed duplicate groups, and run the findings tests. Do not treat near matches as confirmed without checking identifying details.

## Batch tracker updates and deployments

- Record each tracker attempt and its findings as it finishes in the working copy, but do not commit after every tracker or individual file change.
- Batch related tracker results, findings imports, duplicate merges, status changes, tests and reusable search instructions into one commit. Aim for 5–10 tracker attempts per batch, or commit once at the end of a shorter run. Checkpoint a longer run when necessary to avoid losing work, not after every attempt.
- Before committing to `main`, refresh the latest repository state and reconcile concurrent changes without discarding other agents' findings or tracker statuses. Prefer one atomic commit containing the entire batch.
- Check the [GitHub Pages deployment history](https://github.com/kidconcept/van/actions). Avoid pushing another batch while a Pages deployment is queued or running; continue working locally while it finishes. Once the final batch is committed, verify the latest deployment completes and the live site reflects the changes. Do not create extra commits merely to retrigger deployment.
- Report the latest completed tracker outcomes and any remaining uncommitted work accurately. If deployment is delayed, distinguish committed changes from changes verified on the live site.

## Window configuration and fuel-type review

- For first-generation (2010–2013) Transit Connects with an available original Ford VIN starting `NM0`, read positions 5–7 (Python `vin[4:7]`) before relying on the listing trim or generic marketplace equipment text. Verify configuration whenever screening an existing or newly found van. Use the [Ford workshop identification codes](https://charm.li/Ford/2012/Transit%20Connect%20L4-2.0L/Repair%20and%20Diagnosis/Application%20and%20ID/Identification%20Codes/) and [2013 Ford brochure](https://cdn.dealereprocess.org/cdn/brochures/ford/2013-transitconnect.pdf#page=13) as references.

| Body code | Original rear-door glass | Original cargo-side configuration |
|---|---|---|
| S6A / S6B | Yes | Glazed sliding doors |
| S7A / S7B | No | Solid panels |
| S7C / S7D | Yes | Solid side panels (other side-glass options may exist) |
| S8A | No | Solid panels (postal) |
| S9B / S9C | Yes | Window van / wagon |

- S9A is an early XL window-van code ([2010 Ford VIN guide](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/vin-lookup-and-guides/2010-vin-guide.pdf)); confirm actual rear glass from photos or factory documentation if present. Do not apply this table to unknown codes, another generation, or non-Ford/conversion VINs.
- The VIN indicates original factory configuration, not current condition or later door/window changes. Prefer VIN-specific photos, build records and seller confirmation when they conflict. Generic aggregator titles such as “No Side/Rear Door Glass” are often wrong, particularly for S7C/S7D; never trash a rear-glass VIN solely on that title. If VIN is unavailable, keep the existing optional-VIN policy: use clear photos or specific seller details, otherwise leave in Review and flag uncertainty.
- Keep broad native year/mileage search coverage, but put confirmed solid-rear-door vehicles and confirmed CNG or electric conversions in Trash. A CNG prep package alone is not proof of conversion, nor is the VIN engine code proof that a converted vehicle still runs on gasoline. A rear-glass vehicle belongs in Review or Pinned unless another documented exclusion applies; CNG/electric conversions are exceptions. When fuel type is conflicting, verify seller-specific evidence before moving.
- During each batch, audit Trash by distinct vehicle group and all aliases. Restore incorrectly trashed rear-glass vehicles with all source URLs intact; do not restore CNG/electric conversions. Keep the stable group key and prefer a reliable, non-misleading primary listing; retain any inaccurate original marketplace title as source data.

## Auction tracker verification

- Inspect active or upcoming lots, not historical results or sold comparisons. Confirm auction date/status, exact odometer (miles, not hours or an unavailable field), location and VIN if published. Never substitute a current bid or auction estimate for a fixed asking price; label bids clearly when recorded.
- Record exact-year upcoming lots with unpublished mileage in [pending auction leads](trackers/pending-auctions.md) instead of importing invented mileage. Revisit before their auction dates; log confirmed rejections or import verified qualifying lots. If a significant set of exact-year candidates cannot yet be meaningfully screened, leave the check failed and explain the pending inspection reports.
- Search results can briefly show unfiltered inventory during hydration, particularly GovPlanet/IronPlanet. Verify the settled query, year bucket and total before screening. Shared marketplaces may return the same underlying lot ID; audit aliases and VINs before recording distinct vehicles.
- For salvage searches, verify the actual make/model/year filter chips and all pagination; a model-branded landing page is not proof the model filter is active. A 0 or 1 reading marked Not Actual, Exempt, Inoperable Digital Dash, or unpublished is not verified mileage. Record unscheduled lots with missing odometer in the pending list; distinguish scheduled auction, unscheduled upcoming lot, actual current bid, Buy Now price and retail appraisal. Use a publicly displayed partial VIN body code if positions 5–7 are visible, but never store a masked VIN as a complete VIN or silently correct an invalid published VIN. Verify current configuration from photos when possible; flag missing photos or conflicts.

## Craigslist coverage

- Run only the seven active native 1,000-mile Craigslist radius trackers in [the coverage guide](trackers/craigslist.md#broad-radius-trackers); mark each outcome independently. Do not recreate or run the retired 412-market regional tracker. Deduplicate overlap and preserve existing Craigslist findings. Broad radius completion does not guarantee all ads are included.

## Mandatory duplicate audit before each tracker batch

- Review the complete latest database, not only the new rows. Match known VINs first (case-insensitive, from the optional `vin` field or embedded in URLs), then exact year/location/odometer, then near matches. A missing price, changed price, changed URL, or a neighboring city name must never be treated as proof that a vehicle is new.
- Capture VINs only when readily available in the listing or URL; missing VINs never block import, and agents must not spend time on separate VIN searches. For each known VIN, check whether its listings currently resolve to more than one displayed group. Merge them, including unpriced observations; a different known VIN is a hard no-merge. For records without VINs, compare same year and city, close mileage and price, trim and seller/stock information. Exact uncommon odometer readings and neighboring city aliases are strong evidence, but keep ambiguous candidates separate.
- Extend existing `duplicate_groups` with every newly matched URL and original exact key (including URL-only keys for missing prices), even if those listings already group by exact values. Preserve the stable group key and prior disposition. Check that all aliases belong to only one group and that any trashed match remains in Trash.
- Before pushing the batch, run the findings tests and compare the number of distinct displayed vehicles before/after grouping. Confirm no repeated known VIN spans separate qualifying groups; report unconfirmed candidates separately. Do not count additional links to a known van as newly discovered vehicles.

## Pinned purchase planning

- Pinned-only out-the-door prices are calculated automatically, including seller fees, Santa Cruz city sales/use tax and estimated CA DMV costs. A user-entered actual total is stored locally by reviewed vehicle group. Never change source asking prices to match OTD estimates.
- For new or changed listings, inspect the exact listing and dealer website for mandatory documentation, service, add-on and other seller fees. Record verified observations in `config/dealer-fees.json` by group key, with the current asking-price basis, source URL, seller, check date and evidence note. Use `kind: included` plus the exact advertised fee-inclusive `subtotal`, or `kind: additional` plus confirmed separate `fee`; do not double-count fees already included, or infer exact fees merely from inconsistent listing prices. Use `kind: private` only when private seller status is confirmed; use `kind: undisclosed` where fees are not published or conflicting, or `kind: estimated` with a numeric `fee` for a sourced seller-specific or statutory-cap planning estimate. Clearly label the estimate and its limits, and keep conflicting disclosures with source links. Never label a statutory cap as a confirmed dealer charge. Unknown amounts use an explicit estimate, not an invented dealer fee. Recheck fee observations when prices or sellers change. Never treat a current auction bid as a purchase price or assume unknown auction buyer fees.
- When adding new Review or Pinned locations, extend `config/driving-distances.json` with verified approximate one-way driving-route mileage to Santa Cruz, California, using normalized lower-case listing city/state keys and rounded whole miles. Do not use straight-line distance or invent a route estimate; if routing is unavailable, keep the listing and show its Google Maps driving link without guessing a mileage figure.
