"""Offline regional Craigslist indexed-search planner.

This does not request Craigslist or scrape listings. Run the emitted queries
through an authorized general web search service; verify any results before
using the existing six-field findings importer.
"""
import argparse
import csv
import json
import re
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


def query(row):
    name = re.split(r"[/\-]", row["region"], maxsplit=1)[0].strip()
    return f'site:craigslist.org "Ford Transit Connect" (2010 OR 2011 OR 2012 OR 2013) "{name}" "{row["state"]}" miles'


def record_run(path, submitted_urls, checked_date):
    rows = read_regions(path)
    known = {r["url"] for r in rows}
    submitted = set(submitted_urls)
    if submitted - known:
        raise ValueError("Run contains unknown marketplace URLs")
    for row in rows:
        if row["url"] in submitted:
            row["last_indexed_check"] = checked_date.isoformat()
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", help="Limit the emitted query plan to this state")
    parser.add_argument("--queries", action="store_true", help="Emit JSON Lines for the regional query plan")
    parser.add_argument("--record-run", type=Path, help="JSON array of URL strings submitted to the search provider")
    parser.add_argument("--date", type=date.fromisoformat, default=date.today())
    args = parser.parse_args()
    if args.record_run:
        record_run(REGISTRY, json.loads(args.record_run.read_text()), args.date)
    rows = read_regions()
    if args.state:
        rows = [row for row in rows if row["state"].casefold() == args.state.casefold()]
    if args.queries:
        for row in rows:
            print(json.dumps({"url": row["url"], "query": query(row)}))
    else:
        print(f"{len(rows)} unique markets; {sum(bool(r['last_indexed_check']) for r in rows)} with indexed queries submitted")
        print("Indexed search does not establish current live listing coverage.")


if __name__ == "__main__":
    main()
