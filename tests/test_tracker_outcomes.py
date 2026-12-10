import csv
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from scripts.mark_tracker_checked import CHECK_FIELDS, mark_checked, check_time
from scripts.craigslist_tracker import FIELDS, record_run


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
        self.regions = Path(self.temp.name) / "regions.csv"
        write(self.sources, ("id", "homepage", *CHECK_FIELDS), [
            {"id": "ksl", "homepage": "https://example.com/ksl", "last_checked": "2026-12-09"},
            {"id": "craigslist", "homepage": "https://example.com/cl", "last_checked": "2026-12-09"}
        ])
        self.urls = ["https://www.craigslist.org/area/auburn", "https://www.craigslist.org/area/bham"]
        write(self.regions, FIELDS, [
            {"state": "Alabama", "region": city, "url": url, "last_checked": "2026-12-09"}
            for city, url in zip(("auburn", "birmingham"), self.urls)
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

    def test_partial_region_run_preserves_omitted_rows(self):
        record_run(self.regions, [{"url": self.urls[0], "status": "complete", "reason": "Zero matches"}],
                   "2026-12-10T03:00:00Z", self.sources)
        first, second = read(self.regions)
        self.assertEqual(first["last_check_status"], "complete")
        self.assertEqual(second["last_check_status"], "")
        self.assertEqual(second["last_checked"], "2026-12-09")
        parent = read(self.sources)[1]
        self.assertEqual(parent["last_check_status"], "failed")
        self.assertIn("1 not checked", parent["last_check_reason"])

    def test_full_run_with_failure_then_success(self):
        run = [{"url": self.urls[0], "status": "complete", "reason": "Zero matches"},
               {"url": self.urls[1], "status": "failed", "reason": "Timeout"}]
        record_run(self.regions, run, None, self.sources)
        self.assertEqual(read(self.sources)[1]["last_check_status"], "failed")
        self.assertEqual(read(self.regions)[1]["last_check_status"], "failed")
        run[1].update(status="complete", reason="Fully inspected")
        record_run(self.regions, run, None, self.sources)
        self.assertEqual(read(self.sources)[1]["last_check_status"], "complete")
        self.assertIn("2/2 regions complete", read(self.sources)[1]["last_check_reason"])

    def test_invalid_manifest_does_not_mutate(self):
        before = self.regions.read_bytes(), self.sources.read_bytes()
        for run in [[{"url": "unknown", "status": "complete", "reason": "Done"}], [self.urls[0], self.urls[0]]]:
            with self.assertRaises(ValueError):
                record_run(self.regions, run, None, self.sources)
            self.assertEqual((self.regions.read_bytes(), self.sources.read_bytes()), before)
