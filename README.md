# Transit Connect Finder

A US vehicle search project focused strictly on 2010–2013 Ford Transit Connect vans with fewer than 50,000 miles. No other listing filters apply (price, geography, title, body, glass and seller type are unrestricted).

## Review

- [Trackers](trackers/README.md) — source inventory, priorities and coverage status.
- [Findings](findings/README.md) — deduplicated table of qualifying vehicles with listing and map links.
- [Search criteria](config/search.json) — editable search rules.

## Findings storage and refresh

- `findings/listings.csv` is the append-only source observation history: one row per observation, including the original title, URL, source, date and vehicle facts.
- `findings/merged.json` and `findings/README.md` are generated; do not edit them manually.
- Only model, year (2010–2013 inclusive), and mileage (strictly below 50,000 miles) determine eligibility. Price and location may be unknown and do not exclude otherwise qualifying vans.
- Different listing URLs merge only when the normalized city/state, model year, mileage and USD asking price all match exactly. No VIN, title, seller or source matching is used. Missing price or location prevents merging. The first stored listing in a group is the primary title link; additional listing URLs are numbered 1, 2, 3, etc.
- Repeat observations of the *same URL* update the current source record (newest observed date, last row wins ties); old observations remain stored. If a price changes, different prices do not merge. There is no fuzzy matching.

Append new observations from a CSV using the same columns (at minimum title, source_id, year, make, model, mileage, price_usd, city, state, listing_url, observed_on; unknown price/location may be blank):

```sh
python scripts/merge_findings.py --ingest new-listings.csv
```

Rebuild the table from existing data and run tests:

```sh
python scripts/merge_findings.py
python -m unittest discover -s tests -v
```

## Phase 1

Private-party marketplaces, traditional used-car websites and commercial vehicle marketplaces. Auctions are deferred to a later phase.

The initial source registry is a plan, not an assertion that automated scraping is supported. Each tracker must first be checked for permitted access methods, terms, rate limits and data quality. Prefer official APIs, feeds and alerts; do not bypass access controls. Findings are provisional observations, not live availability guarantees.

This public repository stores vehicle listing facts and URLs, not private seller contact details, account tokens or credentials.
