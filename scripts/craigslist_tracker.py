"""Offline native regional Craigslist search-link planner.

Opens no network connections. Inspect links manually or use an explicitly authorized
Craigslist feed. Verify actual year and mileage before importing findings.
"""
import argparse
import csv
import json
from urllib.parse import urlencode, urlparse
from pathlib import Path
try:
    from .mark_tracker_checked import CHECK_FIELDS, REGISTRY as SOURCES, check_time, outcome, mark_checked
except ImportError:
    from mark_tracker_checked import CHECK_FIELDS, REGISTRY as SOURCES, check_time, outcome, mark_checked

REGISTRY = Path(__file__).resolve().parents[1] / "trackers/craigslist_regions.csv"
FIELDS = ("state", "region", "url", *CHECK_FIELDS)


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


def record_run(path, results, checked, sources_path=SOURCES):
    """Record regional outcomes and the parent outcome for the same run.

    Supply the full current run manifest, including prior results if resuming it.
    Omitted regions are not marked attempted and prevent a complete parent check.
    """
    rows = read_regions(path)
    known = {r["url"] for r in rows}
    checked = check_time(checked)
    if not isinstance(results, list):
        raise ValueError("Run must be a JSON array")
    updates = {}
    for result in results:
        if isinstance(result, str):  # Legacy list of fully inspected URLs.
            result = {"url": result, "status": "complete", "reason": "Live inventory fully inspected"}
        if not isinstance(result, dict) or result.get("url") not in known:
            raise ValueError("Run contains unknown marketplace URL")
        url = result["url"]
        if url in updates:
            raise ValueError("Run contains duplicate marketplace URL")
        updates[url] = outcome(checked, result.get("status"), result.get("reason"))
    complete = sum(r["last_check_status"] == "complete" for r in updates.values())
    failed = len(updates) - complete
    omitted = len(rows) - len(updates)
    parent_status = "complete" if rows and complete == len(rows) else "failed"
    reason = f"{complete}/{len(rows)} regions complete; {failed} failed; {omitted} not checked"
    for row in rows:
        if row["url"] in updates:
            row.update(updates[row["url"]])
    mark_checked(sources_path, "craigslist", checked, parent_status, reason)
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--state", help="Limit the emitted native links to this state")
    parser.add_argument("--urls", action="store_true", help="Emit JSON Lines for native regional search links")
    parser.add_argument("--record-run", type=Path, help="JSON array of regional results (url, status, reason) for the current run")
    parser.add_argument("--checked-at", "--date", dest="checked", help="ISO timestamp (default: now UTC), or historical YYYY-MM-DD")
    args = parser.parse_args()
    if args.record_run:
        try:
            record_run(REGISTRY, json.loads(args.record_run.read_text()), args.checked)
        except ValueError as exc:
            parser.error(str(exc))
    rows = read_regions()
    if args.state:
        rows = [row for row in rows if row["state"].casefold() == args.state.casefold()]
    if args.urls:
        for row in rows:
            print(json.dumps({"url": row["url"], "search_url": native_url(row)}))
    else:
        print(f"{len(rows)} unique markets; {sum(r['last_check_status'] == 'complete' for r in rows)} with complete latest checks")
        print("Blank status means the outcome is unknown; historical dates are not verified coverage.")


if __name__ == "__main__":
    main()
