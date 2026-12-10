"""Merge and ingest listing observations into the repository database."""
import argparse
import csv
import json
import re
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_FIELDS = ("title", "url", "year", "mileage", "location", "price")
FIELDS = (*REQUIRED_FIELDS, "vin")


def clean(value):
    return " ".join(str(value if value is not None else "").split())


def vin_value(row):
    """Use an available VIN without requiring extra lookup or rejecting missing VINs."""
    explicit = clean(row.get("vin")).upper()
    if re.fullmatch(r"[A-HJ-NPR-Z0-9]{17}", explicit):
        return explicit
    match = re.search(r"(?<![A-Z0-9])NM0[A-HJ-NPR-Z0-9]{14}(?![A-Z0-9])",
                      clean(row.get("url")), re.IGNORECASE)
    return match.group().upper() if match else None


def number(value):
    text = clean(value).replace(",", "").removeprefix("$")
    if not text:
        return None
    try:
        n = Decimal(text)
        return n if n.is_finite() and n >= 0 else None
    except InvalidOperation:
        return None


def whole(value):
    n = number(value)
    return int(n) if n is not None and n == n.to_integral_value() else None


def location(value):
    value = clean(value)
    if value.casefold() in {"unknown", "n/a", "none", "-", "—"}:
        return ""
    return re.sub(r"\s*,\s*", ", ", value)


def valid_url(value):
    try:
        p = urlsplit(value)
        return p.scheme in ("http", "https") and bool(p.hostname)
    except ValueError:
        return False


def eligible(row, config):
    miles, year = whole(row.get("mileage")), whole(row.get("year"))
    return year in config["model_years"] and miles is not None and miles < config["mileage_under"]


def merge(rows, config):
    # Latest row for the same listing URL replaces its current observation.
    latest = {}
    for row in rows:
        url = clean(row.get("url"))
        if valid_url(url):
            latest[url] = row
    groups = {}
    for url, row in latest.items():
        if not eligible(row, config):
            continue
        year, miles = whole(row["year"]), whole(row["mileage"])
        price = number(row.get("price"))
        loc = location(row.get("location"))
        key = (loc.casefold(), year, miles, price) if loc and price is not None else (url,)
        if key not in groups:
            groups[key] = {
                "title": clean(row.get("title")) or "Ford Transit Connect",
                "url": url, "duplicate_urls": [], "year": year, "mileage": miles,
                "location": loc, "price": str(price) if price is not None else None,
                "vin": vin_value(row),
            }
        else:
            groups[key]["duplicate_urls"].append(url)
            if not groups[key]["vin"]:
                groups[key]["vin"] = vin_value(row)
    return sorted(groups.values(), key=lambda g: (g["mileage"], g["year"], g["location"].casefold()))


def escape(value):
    return re.sub(r"([\\|\[\]_*<>])", r"\\\1", clean(value))


def link(label, url):
    # Angle-bracketed Markdown destinations also support URLs with parentheses.
    safe = url.replace(" ", "%20").replace("<", "%3C").replace(">", "%3E").replace("|", "%7C")
    return f"[{escape(label)}](<{safe}>)"


def price_label(value):
    if value is None:
        return "—"
    price = Decimal(value)
    return f"${price:,.0f}" if price == price.to_integral_value() else f"${price:,.2f}"


def render(groups):
    lines = [
        "# Findings",
        "",
        "| Title | Year | Mileage | Location | Price |",
        "|---|---:|---:|---|---:|",
    ]
    for group in groups:
        title = link(group["title"], group["url"])
        title += "".join(f" {link(str(i), url)}" for i, url in enumerate(group["duplicate_urls"], 1))
        loc = group["location"]
        map_url = "https://www.google.com/maps/search/?" + urlencode({"api": 1, "query": loc})
        lines.append(
            f"| {title} | {group['year']} | {group['mileage']:,} | "
            f"{link(loc, map_url) if loc else '—'} | {price_label(group['price'])} |"
        )
    if not groups:
        lines += ["", "No qualifying listings recorded yet."]
    lines += ["", "[Merged data (JSON)](merged.json) · [Raw listing observations (CSV)](listings.csv)",
              "", "Listing availability and prices are not independently confirmed.", ""]
    return "\n".join(lines)


def read_rows(path):
    with path.open(newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        if (reader.fieldnames is None or len(reader.fieldnames) != len(set(reader.fieldnames))
                or set(reader.fieldnames) not in (set(REQUIRED_FIELDS), set(FIELDS))):
            raise ValueError(f"Expected {', '.join(REQUIRED_FIELDS)} with optional vin")
        return list(reader)


def write_rows(path, rows):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, extrasaction="raise")
        writer.writeheader()
        writer.writerows(rows)


def merge_key(row):
    loc = location(row.get("location")).casefold()
    price = number(row.get("price"))
    if loc and price is not None:
        return (loc, whole(row.get("year")), whole(row.get("mileage")), price)
    return (clean(row.get("url")),)


def key_string(row):
    key = merge_key(row)
    values = [float(v) if isinstance(v, Decimal) and v != v.to_integral_value()
              else int(v) if isinstance(v, Decimal) else v for v in key]
    return json.dumps(values, ensure_ascii=False, separators=(",", ":"))


def reviewed_key(database, row):
    key = key_string(row)
    for group in database.get("duplicate_groups", []):
        if row.get("url") in group["urls"] or key in group["keys"]:
            return group["key"]
    return key


def ingest(database, rows):
    folders = ("review", "pinned", "trash")
    for row in rows:
        url = clean(row.get("url"))
        prior_vin = next((vin_value(r) for folder in folders for r in database[folder]
                          if r["url"] == url and vin_value(r)), None)
        key = reviewed_key(database, row)
        bucket = "review"
        # Retain existing disposition for the listing itself or an exact duplicate.
        for folder in folders:
            if any(r["url"] == url or reviewed_key(database, r) == key for r in database[folder]):
                bucket = folder
        for folder in folders:
            database[folder] = [r for r in database[folder] if r["url"] != url]
        record = {field: row.get(field, "") for field in REQUIRED_FIELDS}
        record["vin"] = vin_value(row) or prior_vin
        database[bucket].append(record)
    return database


def main():
    parser = argparse.ArgumentParser(description="Import listing CSVs into the repository database.")
    parser.add_argument("--ingest", type=Path, help="Add or update listings from a CSV with the six required fields and optional vin.")
    args = parser.parse_args()
    path = ROOT / "findings/database.json"
    config = json.loads((ROOT / "config/search.json").read_text(encoding="utf-8"))
    database = json.loads(path.read_text(encoding="utf-8"))
    if args.ingest:
        rows = read_rows(args.ingest)
        if any(not valid_url(clean(r.get("url"))) for r in rows):
            parser.error("Every incoming observation needs a valid http(s) url.")
        ingest(database, rows)
        path.write_text(json.dumps(database, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    for folder in ("review", "pinned", "trash"):
        rows = database[folder]
        count = len({reviewed_key(database, row) for row in rows if eligible(row, config)})
        print(f"{folder}: {count} qualifying groups; {len(rows)} stored listings")


if __name__ == "__main__":
    main()
