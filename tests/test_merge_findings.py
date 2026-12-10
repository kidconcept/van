import unittest
from scripts.merge_findings import merge, render

CONFIG = {"make": "Ford", "model": "Transit Connect", "model_years": [2010, 2011, 2012, 2013], "mileage_under": 50000}


def record(url="https://example.com/a", **overrides):
    return dict({"listing_url": url, "title": "2012 Ford Transit Connect",
                 "make": "Ford", "model": "Transit Connect", "year": "2012",
                 "mileage": "32000", "price_usd": "12500", "city": "Oakland",
                 "state": "CA", "source_id": "test", "observed_on": "2026-12-09"}, **overrides)


class TestMerge(unittest.TestCase):
    def test_exact_match_ignores_other_fields(self):
        rows = [record(vin="AAA"), record("https://example.com/b", vin="BBB",
                city=" oakland ", state="ca", mileage="32,000", price_usd="$12,500.00", title="Different title")]
        groups = merge(rows, CONFIG)
        self.assertEqual(len(groups), 1)
        self.assertEqual(len(groups[0]["listings"]), 2)
        self.assertIn("[2012 Ford Transit Connect](<https://example.com/a>) [1](<https://example.com/b>)", render(groups))
        self.assertIn("https://www.google.com/maps/search/?api=1&query=Oakland%2C+CA", render(groups))

    def test_every_key_field_matters(self):
        for overrides in [{"city": "Berkeley"}, {"state": "OR"}, {"year": "2013"},
                          {"mileage": "32001"}, {"price_usd": "12501"}]:
            with self.subTest(overrides=overrides):
                self.assertEqual(len(merge([record(vin="AAA"), record("https://example.com/b", vin="AAA", **overrides)], CONFIG)), 2)

    def test_missing_fields_do_not_merge_or_filter_price_location(self):
        for missing in ["price_usd", "city", "state"]:
            a = record(**{missing: ""})
            b = record("https://example.com/b", **{missing: ""})
            self.assertEqual(len(merge([a, b], CONFIG)), 2)

    def test_year_and_mileage_strict(self):
        for bad in [{"year": "2014"}, {"year": ""}, {"mileage": "50000"},
                    {"mileage": ""}, {"model": "Transit"}]:
            self.assertEqual(merge([record(**bad)], CONFIG), [])
        self.assertEqual(len(merge([record(mileage="49999", price_usd="99999", state="NY")], CONFIG)), 1)

    def test_latest_observation_per_url(self):
        rows = [record(), record(observed_on="2026-12-10", price_usd="11000"),
                record("https://example.com/b", price_usd="11000")]
        groups = merge(rows, CONFIG)
        self.assertEqual(len(groups), 1)
        self.assertEqual(groups[0]["price_usd"], "11000")
        self.assertEqual(len(groups[0]["listings"]), 2)

    def test_numbered_duplicate_links(self):
        groups = merge([record()] + [record(f"https://example.com/{n}") for n in range(1, 5)], CONFIG)
        for n in range(1, 5):
            self.assertIn(f"[{n}](<https://example.com/{n}>)", render(groups))


if __name__ == "__main__":
    unittest.main()
