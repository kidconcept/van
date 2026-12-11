# Transit Connect Finder

A US vehicle search project focused strictly on 2010–2013 Ford Transit Connect vans with fewer than 50,000 miles. Native searches remain broad (price, geography, title, body, glass and seller type are unrestricted in source filters). Review disposition excludes confirmed vans without rear-door glass and CNG/electric conversions; see the [VIN configuration guidelines](AGENTS.md#window-configuration-and-fuel-type-review).

## Review

The web view is in [index.html](index.html). It reads the repository data directly and provides two tabs: Vans and Trackers. To preview locally, run `python -m http.server 8000` from the repository root and open http://localhost:8000.

- [Trackers](trackers/README.md) — source inventory and latest check outcomes.
- [Findings](findings/README.md) — deduplicated table of qualifying vehicles with listing and map links.
- [Search criteria](config/search.json) — editable search rules.

## Findings database

[findings/database.json](findings/database.json) is the source of truth. Its three arrays are Review, Pinned and Trash. Each underlying listing has `title, url, year, mileage, location, price` and optional `vin` (uppercase 17-character VIN, or null when unavailable). The web view groups listing URLs by exact location, year, mileage and price, plus manually reviewed aliases in the optional top-level `duplicate_groups` array. Each alias group keeps its stable key, primary URL, contributing URLs and original exact keys. The title links to the primary source and other URLs are numbered; source-specific facts remain unchanged. Year and mileage are the only filters on findings supplied by Ford Transit Connect trackers.

The web view applies Pin, Unpin, Trash and Delete to every matching listing locally. Only the group key and its disposition are saved in browser localStorage; the repository database is read-only in the web view. New tracker findings are loaded from the repository and matching duplicate groups inherit the locally saved disposition. Delete hides the group in this browser, including matching future listings, without removing it from the repository.

No GitHub token or sign-in is needed. Actions persist across reloads and browser sessions on the same site, but do not sync between browsers or devices. Clearing site data resets local actions.

Import listings with the existing six required CSV columns, optionally adding a seventh `vin` column. Capture VINs when readily visible or embedded in a URL; no separate VIN lookup is required:

```sh
python scripts/merge_findings.py --ingest new-listings.csv
```

Existing pinned and trashed dispositions are preserved when matching listings are imported. Follow the [duplicate review procedure](trackers/README.md#duplicate-review-required-for-every-search-run) before committing findings. Commit the updated database after imports. Run tests with `python -m unittest discover -s tests -v`.

## Tracker sources

Private-party marketplaces, traditional and commercial used-car websites, government surplus, auction platforms, auction aggregators, additional car search engines, and salvage auctions.

The initial source registry is a plan, not an assertion that automated scraping is supported. Each tracker must first be checked for permitted access methods, terms, rate limits and data quality. Prefer official APIs, feeds and alerts; do not bypass access controls. Findings are provisional observations, not live availability guarantees.

This public repository stores vehicle listing facts and URLs, not private seller contact details, account tokens or credentials.
