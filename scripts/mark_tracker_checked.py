"""Record the outcome of a tracker check (complete or failed)."""
import argparse
import csv
from datetime import date, datetime, timezone
from pathlib import Path

REGISTRY = Path(__file__).resolve().parents[1] / "trackers/sources.csv"
CHECK_FIELDS = ("last_checked", "last_check_status", "last_check_reason")
STATUSES = ("complete", "failed")


def check_time(value=None):
    """Normalize timestamps to UTC; retain explicit date-only historical input."""
    if value is None:
        value = datetime.now(timezone.utc)
    if isinstance(value, str):
        try:
            return date.fromisoformat(value).isoformat()
        except ValueError:
            value = datetime.fromisoformat(value.replace("Z", "+00:00"))
    if isinstance(value, datetime):
        if value.tzinfo is None:
            raise ValueError("Timestamp must include a timezone")
        return value.astimezone(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    return value.isoformat()


def outcome(checked, status, reason):
    if status not in STATUSES:
        raise ValueError("Status must be complete or failed")
    if not isinstance(reason, str) or not reason.strip():
        raise ValueError("A non-empty check reason is required")
    return dict(zip(CHECK_FIELDS, (check_time(checked), status, reason.strip())))


def mark_checked(path, url, checked, status, reason):
    update = outcome(checked, status, reason)
    with path.open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        fields, rows = reader.fieldnames, list(reader)
    if not fields or not set(CHECK_FIELDS).issubset(fields):
        raise ValueError("Registry is missing check fields")
    matches = [row for row in rows if row["homepage"] == url or row.get("id") == url]
    if len(matches) != 1:
        raise ValueError("Tracker ID or URL must match exactly one registry entry")
    matches[0].update(update)
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fields, quoting=csv.QUOTE_ALL)
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("url", help="Tracker ID or current search URL")
    parser.add_argument("--status", choices=STATUSES, required=True)
    parser.add_argument("--reason", required=True)
    parser.add_argument("--checked-at", "--date", dest="checked", help="ISO timestamp with timezone (default: now UTC), or historical YYYY-MM-DD")
    args = parser.parse_args()
    try:
        mark_checked(REGISTRY, args.url, args.checked, args.status, args.reason)
    except ValueError as exc:
        parser.error(str(exc))
