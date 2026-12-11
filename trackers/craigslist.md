# Craigslist coverage

Craigslist has seven active native 1,000-mile radius trackers. The previous 412-market regional registry, regional page and offline planner are retired at the user's direction. No existing vehicle findings are removed.

## Historical coverage

- December 9, 2026: four broad-radius searches (Washington DC, Wichita, Fresno and Anchorage) were inspected; five qualifying listings were imported and two misleading odometer readings rejected.
- December 10, 2026: all ten individual Washington marketplaces were checked, with zero qualifying vans. The other 402 individual markets were not separately checked. The seven broad-radius searches completed, so future checks use those seven instead.

Historical individual outcomes remain recoverable in Git history; broad searches do not guarantee every individual ad is included.

[Craigslist terms](https://www.craigslist.org/about/terms): automated searching or collection requires separate permission. Use the public search UI manually, or obtain an authorized feed.

## Aggregator audit

Other services evaluated from their documented search methods:
- SearchTempest and AutoTempest provide Craigslist comparison/search links rather than their own Craigslist inventory. AutoTempest is already registered.
- AllCraigslistSearch, Listhopper and Crazedlist rely on Google-indexed Craigslist results; not eligible under the native live-inventory workflow.
- Claz describes its own marketplace and partner links, not a confirmed current Craigslist feed.
- Deelz offers marketplace alerts, but an accessible live public inventory check was not verified. Not added.

## Broad radius trackers

Seven active native searches use the maximum 1,000-mile radius. They overlap and are intended to provide broad coverage, not proof that all local listings or remote Alaska are covered. Record each outcome by its stable tracker ID in sources.csv with scripts/mark_tracker_checked.py. Open the URL normally in a browser, verify the ZIP and radius, year and odometer filters, review all cards and open potentially qualifying ads. Some cards use incorrect mileage (e.g. 150 for 150,000 miles or a rolled-over odometer); use the detail description and exclude unverified mileage. Preserve repost URLs with original source-specific mileage and prices, grouping confirmed duplicates. No automated retrieval is implemented. Native saved searches/email alerts can optionally be set up by the account holder [using Craigslist instructions](https://www.craigslist.org/about/help/account/features/alerts).

| Center | ZIP | Native search |
|---|---|---|
| Sacramento, CA | 95814 | [Open search](https://www.craigslist.org/search/city/sacramento-ca?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=95814&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Salt Lake City, UT | 84101 | [Open search](https://www.craigslist.org/search/city/salt-lake-city-ut?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=84101&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Dallas, TX | 75201 | [Open search](https://www.craigslist.org/search/city/dallas-tx?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=75201&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Minneapolis, MN | 55401 | [Open search](https://www.craigslist.org/search/city/minneapolis-mn?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=55401&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Atlanta, GA | 30303 | [Open search](https://www.craigslist.org/search/city/atlanta-ga?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=30303&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Philadelphia, PA | 19103 | [Open search](https://www.craigslist.org/search/city/philadelphia-pa?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=19103&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |
| Anchorage, AK | 99501 | [Open search](https://www.craigslist.org/search/city/anchorage-ak?cat=cta&max_auto_miles=49999&max_auto_year=2013&min_auto_year=2010&postal=99501&query=Ford%20Transit%20Connect&radius=1000#search=2~gallery~0) |

Initial run, December 10, 2026: all seven searches completed; five distinct qualifying vehicles were already represented in the database. Two candidates were excluded because their listed numerical odometer conflicted with the description or rollover disclosure.
