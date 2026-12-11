import csv
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from scripts.mark_tracker_checked import CHECK_FIELDS, mark_checked, check_time
from urllib.parse import urlparse, parse_qs


def write(path, fields, rows):
    with path.open("w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def read(path):
    with path.open(newline="") as f:
        return list(csv.DictReader(f))


class TrackerOutcomes(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.sources = Path(self.temp.name) / "sources.csv"
        write(self.sources, ("id", "homepage", *CHECK_FIELDS), [
            {"id": "ksl", "homepage": "https://example.com/ksl", "last_checked": "2026-12-09"},
            {"id": "craigslist-radius-sacramento", "homepage": "https://example.com/cl", "last_checked": "2026-12-09"}
        ])

    def test_latest_outcome_replaces_previous(self):
        mark_checked(self.sources, "ksl", "2026-12-10T03:00:00Z", "complete", "No matches")
        self.assertEqual(read(self.sources)[0]["last_check_status"], "complete")
        mark_checked(self.sources, "ksl", "2026-12-10T04:00:00Z", "failed", "Timeout")
        row = read(self.sources)[0]
        self.assertEqual([row[k] for k in CHECK_FIELDS], ["2026-12-10T04:00:00Z", "failed", "Timeout"])
        self.assertEqual(read(self.sources)[1]["last_check_status"], "")

    def test_invalid_outcome_leaves_registry_unchanged(self):
        before = self.sources.read_bytes()
        for status, reason in [("partial", "Some markets"), ("complete", "")]:
            with self.assertRaises(ValueError):
                mark_checked(self.sources, "ksl", None, status, reason)
            self.assertEqual(self.sources.read_bytes(), before)

    def test_utc_timestamp(self):
        self.assertEqual(check_time("2026-12-09T22:00:00-05:00"), "2026-12-10T03:00:00Z")
        self.assertTrue(check_time().endswith("Z"))
        with self.assertRaises(ValueError):
            check_time("2026-12-10T04:00:00")

    def test_seven_active_craigslist_radius_trackers(self):
        registry = Path(__file__).resolve().parents[1] / "trackers/sources.csv"
        rows = [r for r in read(registry) if r["id"].startswith("craigslist")]
        self.assertEqual({r["id"] for r in rows}, {
            "craigslist-radius-sacramento", "craigslist-radius-saltlakecity",
            "craigslist-radius-dallas", "craigslist-radius-minneapolis",
            "craigslist-radius-atlanta", "craigslist-radius-philadelphia",
            "craigslist-radius-anchorage",
        })
        self.assertEqual(len(rows), 7)
        for row in rows:
            url = urlparse(row["homepage"])
            query = parse_qs(url.query)
            self.assertEqual(url.hostname, "www.craigslist.org")
            self.assertEqual(query["radius"], ["1000"])
            self.assertEqual(query["min_auto_year"], ["2010"])
            self.assertEqual(query["max_auto_year"], ["2013"])
            self.assertEqual(query["max_auto_miles"], ["49999"])
            self.assertEqual(query["query"], ["Ford Transit Connect"])
            self.assertTrue(query["postal"][0])

    def test_radius_checks_are_independent(self):
        mark_checked(self.sources, "craigslist-radius-sacramento", None, "complete", "Zero matches")
        first, second = read(self.sources)
        self.assertEqual(first["last_check_status"], "")
        self.assertEqual(second["last_check_status"], "complete")
