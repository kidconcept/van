# Transit Connect Finder

A US vehicle search project focused strictly on 2010–2013 Ford Transit Connect vans with fewer than 50,000 miles. No other listing filters apply (price, geography, title, body, glass and seller type are unrestricted).

## Review

The web view is in [index.html](index.html). It reads the repository data directly and provides two tabs: Vans and Trackers. To preview locally, run `python -m http.server 8000` from the repository root and open http://localhost:8000.

- [Trackers](trackers/README.md) — source inventory and last checked dates.
- [Findings](findings/README.md) — deduplicated table of qualifying vehicles with listing and map links.
- [Search criteria](config/search.json) — editable search rules.

## Findings database

[findings/database.json](findings/database.json) is the source of truth. Its three arrays are Review, Pinned and Trash. Each underlying listing has only `title, url, year, mileage, location, price`. The web view groups listing URLs using only exact location, year, mileage and price; the title links to the primary source and other URLs are numbered. Year and mileage are the only filters on findings supplied by Ford Transit Connect trackers.

The web view moves every matching listing when pinning, unpinning or trashing a van. Deleting from Trash removes it and all matching listing URLs from the current database, not historic Git commits.

Viewing is public; to save a change from the web view, authorize with a fine-grained GitHub token limited to this repository with Contents read/write permission. The token is held in browser memory only and sent only to GitHub's API. Nothing is stored in browser storage. Saves use GitHub's file SHA to reject conflicting writes.

Import new listings using the same six-column CSV schema:

```sh
python scripts/merge_findings.py --ingest new-listings.csv
```

Existing pinned and trashed dispositions are preserved when matching listings are imported. Commit the updated database after imports. Run tests with `python -m unittest discover -s tests -v`.

## Tracker sources

Private-party marketplaces, traditional and commercial used-car websites, government surplus, auction platforms, auction aggregators, additional car search engines, and salvage auctions.

The initial source registry is a plan, not an assertion that automated scraping is supported. Each tracker must first be checked for permitted access methods, terms, rate limits and data quality. Prefer official APIs, feeds and alerts; do not bypass access controls. Findings are provisional observations, not live availability guarantees.

This public repository stores vehicle listing facts and URLs, not private seller contact details, account tokens or credentials.
