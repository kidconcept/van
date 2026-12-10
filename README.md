# Transit Connect Finder

A US vehicle search project focused strictly on 2010–2013 Ford Transit Connect vans with fewer than 50,000 miles. No other listing filters apply (price, geography, title, body, glass and seller type are unrestricted).

## Review

The web view is in [index.html](index.html). It reads the repository data directly and provides two tabs: Vans and Trackers. To preview locally, run `python -m http.server 8000` from the repository root and open http://localhost:8000.

- [Trackers](trackers/README.md) — source inventory and last checked dates.
- [Findings](findings/README.md) — deduplicated table of qualifying vehicles with listing and map links.
- [Search criteria](config/search.json) — editable search rules.

## Findings storage and refresh

Raw CSV schema: `title, url, year, mileage, location, price`.

Merged JSON schema: `title, url, duplicate_urls, year, mileage, location, price`.

Only location, year, mileage and price are used to merge different listing URLs. All four must match after basic formatting normalization. Unknown location or price prevents merging but does not exclude a qualifying listing. Repeat observations of the same URL use the last row. All prices are USD; mileage is in miles.

Add Ford Transit Connect listings from a CSV using precisely the raw schema above:

```sh
python scripts/merge_findings.py --ingest new-listings.csv
```

Regenerate the table and merged JSON:

```sh
python scripts/merge_findings.py
python -m unittest discover -s tests -v
```

## Phase 1

Private-party marketplaces, traditional used-car websites and commercial vehicle marketplaces. Auctions are deferred to a later phase.

The initial source registry is a plan, not an assertion that automated scraping is supported. Each tracker must first be checked for permitted access methods, terms, rate limits and data quality. Prefer official APIs, feeds and alerts; do not bypass access controls. Findings are provisional observations, not live availability guarantees.

This public repository stores vehicle listing facts and URLs, not private seller contact details, account tokens or credentials.
