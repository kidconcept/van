import unittest
import tempfile
from pathlib import Path
from scripts.merge_findings import FIELDS, REQUIRED_FIELDS, merge, render, ingest, key_string, reviewed_key, read_rows, vin_value

CONFIG = {"model_years": [2010, 2011, 2012, 2013], "mileage_under": 50000}


def record(url="https://example.com/a", **overrides):
    return dict({"url": url, "title": "2012 Ford Transit Connect",
                 "year": "2012", "mileage": "32000", "price": "12500",
                 "location": "Oakland, CA"}, **overrides)


class TestMerge(unittest.TestCase):
    def test_schema(self):
        self.assertEqual(REQUIRED_FIELDS, ("title", "url", "year", "mileage", "location", "price"))
        self.assertEqual(FIELDS, (*REQUIRED_FIELDS, "vin"))
        self.assertEqual(set(merge([record()], CONFIG)[0]), set(FIELDS) | {"duplicate_urls"})

    def test_optional_vin(self):
        vin = "NM0LS6BN8DT129253"
        url = "https://example.com/" + vin.lower()
        self.assertEqual(vin_value(record(url)), vin)
        self.assertEqual(vin_value(record(vin=vin.lower())), vin)
        self.assertIsNone(vin_value(record(vin="unknown")))
        db = {"review": [], "pinned": [], "trash": []}
        ingest(db, [record(vin=vin), record("https://example.com/b")])
        self.assertEqual(db["review"][0]["vin"], vin)
        self.assertIsNone(db["review"][1]["vin"])
        ingest(db, [record(price="12000")])
        self.assertEqual(db["review"][-1]["vin"], vin)

    def test_legacy_and_optional_vin_csv(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "listings.csv"
            for fields in (REQUIRED_FIELDS, FIELDS):
                path.write_text(",".join(fields) + "\n" + ",".join([""] * len(fields)) + "\n")
                self.assertEqual(set(read_rows(path)[0]), set(fields))

    def test_exact_match(self):
        rows = [record(), record("https://example.com/b", location=" oakland,ca ",
                mileage="32,000", price="$12,500.00", title="Different title")]
        groups = merge(rows, CONFIG)
        self.assertEqual(len(groups), 1)
        self.assertEqual(groups[0]["duplicate_urls"], ["https://example.com/b"])
        self.assertIn("[2012 Ford Transit Connect](<https://example.com/a>) [1](<https://example.com/b>)", render(groups))
        self.assertIn("https://www.google.com/maps/search/?api=1&query=Oakland%2C+CA", render(groups))

    def test_every_key_field_matters(self):
        for overrides in [{"location": "Berkeley, CA"}, {"year": "2013"},
                          {"mileage": "32001"}, {"price": "12501"}]:
            self.assertEqual(len(merge([record(), record("https://example.com/b", **overrides)], CONFIG)), 2)

    def test_missing_fields(self):
        for missing in ["price", "location"]:
            self.assertEqual(len(merge([record(**{missing: ""}),
                record("https://example.com/b", **{missing: ""})], CONFIG)), 2)

    def test_year_and_mileage_strict(self):
        for bad in [{"year": "2014"}, {"year": ""}, {"mileage": "50000"}, {"mileage": ""}]:
            self.assertEqual(merge([record(**bad)], CONFIG), [])
        self.assertEqual(len(merge([record(mileage="49999", price="99999", location="NY")], CONFIG)), 1)

    def test_latest_observation(self):
        groups = merge([record(), record(price="11000"), record("https://example.com/b", price="11000")], CONFIG)
        self.assertEqual(len(groups), 1)
        self.assertEqual(groups[0]["price"], "11000")
        self.assertEqual(groups[0]["duplicate_urls"], ["https://example.com/b"])

    def test_ingest_preserves_disposition(self):
        db = {"review": [], "pinned": [record()], "trash": []}
        ingest(db, [record("https://example.com/b")])
        self.assertEqual(len(db["pinned"]), 2)
        ingest(db, [record(price="14000")])
        self.assertEqual(len(db["pinned"]), 2)
        self.assertEqual(db["pinned"][-1]["price"], "14000")

    def test_reviewed_alias_preserves_disposition(self):
        a = record()
        b = record("https://example.com/b", price="12450")
        group = {"key": key_string(a), "urls": [a["url"], b["url"]],
                 "keys": [key_string(a), key_string(b)]}
        db = {"review": [], "pinned": [], "trash": [a], "duplicate_groups": [group]}
        ingest(db, [b, record("https://example.com/c", price="12450")])
        self.assertEqual(len(db["trash"]), 3)
        self.assertEqual(db["trash"][1]["price"], "12450")
        self.assertEqual(reviewed_key(db, record(b["url"], price="12000")), group["key"])
        self.assertEqual(db["duplicate_groups"], [group])

    def test_numbered_duplicate_links(self):
        groups = merge([record()] + [record(f"https://example.com/{n}") for n in range(1, 5)], CONFIG)
        for n in range(1, 5):
            self.assertIn(f"[{n}](<https://example.com/{n}>)", render(groups))


if __name__ == "__main__":
    unittest.main()
