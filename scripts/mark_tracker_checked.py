"""Record the date of a completed tracker check."""
import argparse
import csv
from datetime import date
from pathlib import Path

REGISTRY = Path(__file__).resolve().parents[1] / "trackers/sources.csv"


def mark_checked(path, url, checked):
    with path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        fields, rows = reader.fieldnames, list(reader)
    if not fields or "last_checked" not in fields:
        raise ValueError("Registry needs a last_checked column")
    matches = [row for row in rows if row["homepage"] == url or row.get("id") == url]
    if len(matches) != 1:
        raise ValueError("Tracker ID or URL must match exactly one registry entry")
    matches[0]["last_checked"] = checked.isoformat()
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Tracker ID or current search URL")
    parser.add_argument("--date", type=date.fromisoformat, default=date.today())
    args = parser.parse_args()
    try:
        mark_checked(REGISTRY, args.url, args.date)
    except ValueError as exc:
        parser.error(str(exc))
