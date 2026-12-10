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

Record only the registry URL strings of regions whose live inventory was fully inspected, not merely opened:

```sh
python scripts/craigslist_tracker.py --record-run checked-regions.json --date YYYY-MM-DD
```

The legacy `last_indexed_check` column is retained to preserve the registry schema. As of December 9, 2026, the historical dates in the registry reflected indexed-query submissions, not live inventory checks. Future updates must reflect completed native checks. A failed or partial search is not a completed check.

Import verified matching records using the existing findings schema:

```sh
python scripts/merge_findings.py --ingest verified-listings.csv
```

## Native regional check — December 9, 2026

Manually inspected native 1,000-mile radius results centered on Washington, DC (6 results), Wichita, KS (26), Fresno, CA (30), and Anchorage, AK (0). Five individual matching listings verified and imported; two misleading odometer values rejected. The broad searches overlap and do not establish that all 412 active regional marketplaces were individually checked, so no new full-coverage check date is claimed.
