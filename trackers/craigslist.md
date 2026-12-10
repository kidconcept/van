# Craigslist regional search

The [official directory](https://www.craigslist.org/about/sites) listed 420 US links, resolving to 416 distinct regional marketplace URLs (south Florida aliases share one marketplace). The registry covers all 50 states, DC and the listed US territories.

- [Clickable filtered regional searches](craigslist.html)
- [Regional tracker registry](craigslist_regions.csv)
- [Craigslist terms](https://www.craigslist.org/about/terms): direct automated searches and collection require separate permission. This implementation does not scrape Craigslist or bypass its access controls.
- [Offline query planner](../scripts/craigslist_tracker.py): produces one query per regional market for an authorized general web search service; it does not contact Craigslist.

## Latest run — December 9, 2026

416/416 regional indexed-search queries were submitted in batches. `last_indexed_check` records query submission, **not** successful inspection of live Craigslist inventory. Search providers may omit results, return nearby markets, or expose stale pages. Do not infer that a region has no matching vans from this run.

One potential low-mileage listing was surfaced but its detail page was inaccessible and it appeared to refer to a van already recorded in the database. No new verified findings were added.

## Run

```sh
python scripts/craigslist_tracker.py --queries
python scripts/craigslist_tracker.py --state California --queries
python scripts/craigslist_tracker.py
```

For a new authorized indexed-search run, record only the regional URLs actually submitted (a JSON array of URL strings):

```sh
python scripts/craigslist_tracker.py --record-run submitted-urls.json --date YYYY-MM-DD
```

Import verified matching vehicle records using the existing findings schema:

```sh
python scripts/merge_findings.py --ingest verified-listings.csv
```

A true live-inventory tracker remains pending an authorized listing feed or other permission from Craigslist.
