# Craigslist regional search

The [official directory](https://www.craigslist.org/about/sites) listed 420 US links, resolving to 416 distinct regional marketplaces across all 50 states, DC and listed territories. The active tracker registry retains 412 markets across the contiguous United States, Alaska and DC; Hawaii, Guam/Micronesia, Puerto Rico and the U.S. Virgin Islands are excluded.

- [Native filtered regional searches](craigslist.html)
- [Regional tracker registry](craigslist_regions.csv)
- [Offline native URL planner](../scripts/craigslist_tracker.py) — emits direct search links and makes no network requests.
- [Craigslist terms](https://www.craigslist.org/about/terms): automated searching or collection requires separate permission. Use the public search UI manually, or obtain an authorized feed.

Each link opens the regional cars and trucks search with Ford Transit Connect, years 2010–2013 inclusive and maximum mileage 49,999. Inspect the actual results and listing details, including pagination. Do not apply other filters.

## Run

```sh
python scripts/craigslist_tracker.py --urls
python scripts/craigslist_tracker.py --state California --urls
```

Record the outcomes for all attempted regions using a JSON array. Example (illustrative only):

```json
[
  {"url": "https://www.craigslist.org/area/auburn", "status": "complete", "reason": "Fully inspected; zero matches"},
  {"url": "https://www.craigslist.org/area/bham", "status": "failed", "reason": "Search unavailable"}
]
```

```sh
python scripts/craigslist_tracker.py --record-run regional-results.json
```

The command updates each included region's `last_checked`, `last_check_status`, and `last_check_reason` plus the parent Craigslist row in `sources.csv`. Both complete and failed attempts are recorded. Omitted regions retain their previous state but count as unchecked in this run. The parent is complete only when the manifest includes a complete result for every registered market. Its reason reports complete, failed and unchecked counts. A partial run is failed, not a zero-result success.

When resuming an unfinished search, submit the cumulative manifest of the same run, replacing earlier failed results with newly verified outcomes. Do not combine unrelated historical checks to claim current coverage. Use the same explicit `--checked-at` run timestamp when resubmitting a cumulative manifest. Commit both CSV files together.

The old `last_indexed_check` dates were migrated to `last_checked` with blank (Unknown) status: they reflected indexed-query submissions, not verified live inventory. The older JSON array of fully inspected URL strings is still accepted as explicit complete outcomes.

Import verified matching records using the existing findings schema:

```sh
python scripts/merge_findings.py --ingest verified-listings.csv
```

## Native regional check — December 9, 2026

Manually inspected native 1,000-mile radius results centered on Washington, DC (6 results), Wichita, KS (26), Fresno, CA (30), and Anchorage, AK (0). Five individual matching listings verified and imported; two misleading odometer values rejected. The broad searches overlap and do not establish that all 412 active regional marketplaces were individually checked. The parent latest outcome is therefore failed; individual region outcomes remain Unknown.


## Aggregator audit

LotScout exposes its own browsable vehicle inventory with Craigslist source links and filters, without a login. It covers Arizona, California, Nevada, Colorado and New Mexico, not the whole United States. Added as a separate supplemental private-party tracker; its results do not update the 412-region Craigslist tracker.

Native test: All markets + Craigslist + title “Transit” + 2010–2013 returned five candidates in Private Sellers Only (the unfiltered exact phrase “Transit Connect” returned nine, including newer vans). Verified all five original Craigslist pages: San Jose 2013 (127,000 mi), Yuma 2013 (229,000 mi), Globe 2011 (213,000 mi), San Diego 2011 (263,007 mi), Fremont 2010 (118,112 mi). The Yuma ad does not include “Connect” in its title, and two cards omitted mileage, so search broadly and leave the mileage filter unset before verifying the originals. Zero qualifying vehicles. No findings imported.

“Show all sources” unexpectedly returned zero with the same filters even when private mode returned five. Record the run as failed due to inconsistent coverage, not as an exhaustive zero-result check. Recheck both modes on future runs. Keep the original Craigslist regional tracker separate.

Other services evaluated from their documented search methods:
- SearchTempest and AutoTempest provide Craigslist comparison/search links rather than their own Craigslist inventory. AutoTempest is already registered.
- AllCraigslistSearch, Listhopper and Crazedlist rely on Google-indexed Craigslist results; not eligible under the native live-inventory workflow.
- Claz describes its own marketplace and partner links, not a confirmed current Craigslist feed.
- Deelz offers marketplace alerts, but an accessible live public inventory check was not verified. Not added.
