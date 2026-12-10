"""Build the findings table from listing observations; no network requests."""
import argparse
import csv
import json
import re
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[1]
FIELDS = (
    "title", "vin", "source_id", "year", "make", "model", "trim", "body",
    "glass", "price_usd", "mileage", "city", "state", "seller_type",
    "title_status", "dealer", "listing_url", "observed_on", "status", "notes",
)


def clean(value):
    return " ".join(str(value if value is not None else "").split())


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


def location_part(value):
    part = clean(value)
    return "" if part.casefold() in {"unknown", "n/a", "none", "-", "—"} else part


def location(row):
    return ", ".join(filter(None, [location_part(row.get("city")), location_part(row.get("state"))]))


def valid_url(value):
    try:
        p = urlsplit(value)
        return p.scheme in ("http", "https") and bool(p.hostname)
    except ValueError:
        return False


def eligible(row, config):
    miles, year = whole(row.get("mileage")), whole(row.get("year"))
    return (clean(row.get("make")).casefold() == config["make"].casefold()
            and clean(row.get("model")).casefold() == config["model"].casefold()
            and year in config["model_years"]
            and miles is not None and miles < config["mileage_under"])


def merge(rows, config):
    # Repeated observations of one URL are updates to that listing, not
    # cross-listing duplicate decisions. Keep the newest, last input wins ties.
    latest = {}
    for row in rows:
        url = clean(row.get("listing_url"))
        if not valid_url(url):
            continue
        if url not in latest or clean(row.get("observed_on")) >= clean(latest[url].get("observed_on")):
            latest[url] = row
    groups = {}
    for url, row in latest.items():
        if not eligible(row, config):
            continue
        year, miles = whole(row["year"]), whole(row["mileage"])
        price = number(row.get("price_usd"))
        city, state = location_part(row.get("city")), location_part(row.get("state"))
        # No VIN, seller, title, source, or vehicle configuration in this key.
        # Missing values cannot establish an exact match.
        if city and state and price is not None:
            key = ("complete", city.casefold(), state.casefold(), year, miles, price)
        else:
            key = ("incomplete", url)
        if key not in groups:
            title = clean(row.get("title")) or " ".join(
                filter(None, [str(year), config["make"], config["model"], clean(row.get("trim"))])
            )
            groups[key] = {
                "title": title, "year": year, "mileage": miles,
                "location": location(row), "price_usd": str(price) if price is not None else None,
                "listings": [],
            }
        groups[key]["listings"].append({"url": url, "source_id": clean(row.get("source_id"))})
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
        sources = group["listings"]
        title = link(group["title"], sources[0]["url"])
        title += "".join(f" {link(str(i), src['url'])}" for i, src in enumerate(sources[1:], 1))
        loc = group["location"]
        map_url = "https://www.google.com/maps/search/?" + urlencode({"api": 1, "query": loc})
        lines.append(
            f"| {title} | {group['year']} | {group['mileage']:,} | "
            f"{link(loc, map_url) if loc else '—'} | {price_label(group['price_usd'])} |"
        )
    if not groups:
        lines += ["", "No qualifying listings recorded yet."]
    lines += ["", "[Merged data (JSON)](merged.json) · [Raw listing observations (CSV)](listings.csv) · [Unverified leads](leads.md)",
              "", "Listing availability and prices are not independently confirmed.", ""]
    return "\n".join(lines)


def read_rows(path):
    with path.open(newline="", encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))


def write_rows(path, rows):
    with path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ingest", type=Path, help="Append observations from a CSV and regenerate findings.")
    args = parser.parse_args()
    path = ROOT / "findings/listings.csv"
    config = json.loads((ROOT / "config/search.json").read_text(encoding="utf-8"))
    rows = read_rows(path)
    if args.ingest:
        new_rows = read_rows(args.ingest)
        if any(not valid_url(clean(r.get("listing_url"))) for r in new_rows):
            parser.error("Every incoming observation needs a valid http(s) listing_url.")
        rows += new_rows
        write_rows(path, rows)
    groups = merge(rows, config)
    (ROOT / "findings/merged.json").write_text(json.dumps(groups, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    (ROOT / "findings/README.md").write_text(render(groups), encoding="utf-8")
    print(f"{len(rows)} observations; {len(groups)} qualifying merged findings")


if __name__ == "__main__":
    main()
