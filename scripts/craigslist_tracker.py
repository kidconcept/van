"""Offline native regional Craigslist search-link planner.

Opens no network connections. Inspect links manually or use an explicitly authorized
Craigslist feed. Verify actual year and mileage before importing findings.
"""
import argparse
import csv
import json
from urllib.parse import urlencode, urlparse
from datetime import date
from pathlib import Path

REGISTRY = Path(__file__).resolve().parents[1] / "trackers/craigslist_regions.csv"
FIELDS = ("state", "region", "url", "last_indexed_check")


def read_regions(path=REGISTRY):
    with path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        if tuple(reader.fieldnames or []) != FIELDS:
            raise ValueError("Unexpected regional registry schema")
        rows = list(reader)
    if len({r["url"] for r in rows}) != len(rows):
        raise ValueError("Duplicate marketplace URLs")
    return rows


def native_url(row):
    slug = urlparse(row["url"]).path.rstrip("/").split("/")[-1]
    if not slug or not all(c.isalnum() or c == "-" for c in slug):
        raise ValueError("Invalid marketplace slug")
    filters = urlencode({"query": "Ford Transit Connect", "min_auto_year": 2010,
                         "max_auto_year": 2013, "max_auto_miles": 49999})
    return f"https://{slug}.craigslist.org/search/cta?{filters}"


def record_run(path, checked_urls, checked_date):
    rows = read_regions(path)
    known = {r["url"] for r in rows}
    checked = set(checked_urls)
    if checked - known:
        raise ValueError("Run contains unknown marketplace URLs")
    for row in rows:
        if row["url"] in checked:
            row["last_indexed_check"] = checked_date.isoformat()
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", help="Limit the emitted native links to this state")
    parser.add_argument("--urls", action="store_true", help="Emit JSON Lines for native regional search links")
    parser.add_argument("--record-run", type=Path, help="JSON array of registry URL strings for regions whose live inventory was fully checked")
    parser.add_argument("--date", type=date.fromisoformat, default=date.today())
    args = parser.parse_args()
    if args.record_run:
        record_run(REGISTRY, json.loads(args.record_run.read_text()), args.date)
    rows = read_regions()
    if args.state:
        rows = [row for row in rows if row["state"].casefold() == args.state.casefold()]
    if args.urls:
        for row in rows:
            print(json.dumps({"url": row["url"], "search_url": native_url(row)}))
    else:
        print(f"{len(rows)} unique markets; {sum(bool(r['last_indexed_check']) for r in rows)} with historical check dates")
        print("Legacy check dates may reflect earlier indexed submissions; verify live coverage.")


if __name__ == "__main__":
    main()
