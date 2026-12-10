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

Other services evaluated from their documented search methods:
- SearchTempest and AutoTempest provide Craigslist comparison/search links rather than their own Craigslist inventory. AutoTempest is already registered.
- AllCraigslistSearch, Listhopper and Crazedlist rely on Google-indexed Craigslist results; not eligible under the native live-inventory workflow.
- Claz describes its own marketplace and partner links, not a confirmed current Craigslist feed.
- Deelz offers marketplace alerts, but an accessible live public inventory check was not verified. Not added.

## Broad radius trackers

Seven supplemental native searches use the maximum 1,000-mile radius. They overlap and are intended to provide broad coverage, not proof that all 412 regions or remote Alaska are covered. Keep the regional tracker separate. Open the URL normally in a browser, verify the ZIP and radius, year and odometer filters, review all cards and open potentially qualifying ads. Some cards use incorrect mileage (e.g. 150 for 150,000 miles or a rolled-over odometer); use the detail description and exclude unverified mileage. Preserve repost URLs with original source-specific mileage and prices, grouping confirmed duplicates. No automated retrieval is implemented. Native saved searches/email alerts can optionally be set up by the account holder [using Craigslist instructions](https://www.craigslist.org/about/help/account/features/alerts).

| Center | ZIP | Native search |
|---|---|---|
| Sacramento, CA | 95814 | [Open search](https://www.craigslist.org/search/city/sacramento-ca?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=95814&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Salt Lake City, UT | 84101 | [Open search](https://www.craigslist.org/search/city/salt-lake-city-ut?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=84101&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Dallas, TX | 75201 | [Open search](https://www.craigslist.org/search/city/dallas-tx?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=75201&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Minneapolis, MN | 55401 | [Open search](https://www.craigslist.org/search/city/minneapolis-mn?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=55401&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Atlanta, GA | 30303 | [Open search](https://www.craigslist.org/search/city/atlanta-ga?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=30303&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Philadelphia, PA | 19103 | [Open search](https://www.craigslist.org/search/city/philadelphia-pa?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=19103&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Anchorage, AK | 99501 | [Open search](https://www.craigslist.org/search/city/anchorage-ak?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=99501&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |

Initial run, December 10, 2026: all seven searches completed; five distinct qualifying vehicles were already represented in the database. Two candidates were excluded because their listed numerical odometer conflicted with the description or rollover disclosure.
