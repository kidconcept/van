# Transit Connect Finder

A US vehicle search project focused strictly on 2010–2013 Ford Transit Connect vans with fewer than 50,000 miles. Native searches remain broad (price, geography, title, body, glass and seller type are unrestricted in source filters). Review disposition excludes confirmed vans without rear-door glass and CNG/electric conversions; see the [VIN configuration guidelines](AGENTS.md#window-configuration-and-fuel-type-review).

## Live finder

Ruth includes [research guidelines](AGENTS.md#live-van-workspace) in the first page of `list_vans`, `list_van_trackers`, `list_material_sources` and `list_material_findings` on desktop and mobile. Routine edits use the existing record tools.

[Open the finder](https://kidconcept.github.io/van/). The **Vans** and **Materials** tabs show findings. **Trackers** lists [vehicle searches](https://kidconcept.github.io/van/#trackers) and [material suppliers](https://kidconcept.github.io/van/#suppliers).

Local mode uses the December 14 data and stores decisions only in this browser. [Copy van decisions](https://kidconcept.github.io/van/copy.html) exports a backup without changing any records.

For an assisted import, compare the version 1 JSON with a current Ruth MCP snapshot using `node scripts/plan-decisions.js /path/to/decisions.json /path/to/snapshot.json`. Keep inputs and output outside Git. Resolve conflicting or unmatched entries, send only the required edits using current revisions and new request IDs, then read the rows back through Ruth.

## Storage

Ruth MCP is the current source. [Agent instructions](AGENTS.md) cover reads, writes, retries and duplicate checks.

| Table | Contents |
|---|---|
| `van.vehicles` | One vehicle per group, including status, price, miles, source listings and research |
| `van.trackers` | Vehicle source searches, latest check and pending research |
| `van.materials` | Supplier directory, storefront and pricing progress |
| `van.findings` | Products, categories and unit offers linked by supplier ID |

Pinned vans have two additional sortable columns: **Out-the-door price** and **Distance to Santa Cruz**. The estimated total uses seller-specific fee-inclusive listing prices or disclosed additional dealer fees from `research.fees`. Otherwise it adds a clearly labeled seller-specific or statutory-cap estimate if supported, or a $85 California / $500 out-of-state dealer-fee planning allowance. A statutory documentary fee limit is not a confirmed dealer charge or a cap on other charges. Conflicting fee disclosures are labeled. It includes Santa Cruz city sales/use tax (9.75% as of December 2026), estimated California VLF (0.65% of asking price) and a $250 allowance for other registration, title, weight and local fees. The actual registered address, seller charges and DMV invoice can differ. Auction bids, auction buy-now offers without verified buyer fees, and missing prices have no automatic estimate. An entered confirmed total is saved to `van.vehicles.final_price`. Clear it to restore the estimate. Source asking prices are unchanged. Brief VIN-specific purchase research, when available, appears under the **Report** disclosure in a pinned van’s title cell from `research.report`. The distance column links to Google Maps driving directions and uses approximate one-way city-to-city route miles from `research.route`; actual routes and seller addresses can differ. New locations without an estimate still link to driving directions.

## Publishing UI changes

GitHub Pages serves the finder directly from this repository. Run `python3 -m unittest discover -s tests` and each JavaScript test under `tests/` with Node. Verify the Pages deployment and the finder after updating main.

The [original Git snapshot](https://github.com/kidconcept/van/tree/b368ab6456b0a34dd3bd37165bbecbd6dad5cb1f) and prior commits remain available for audit. To reproduce the original conversion from these frozen inputs, run `python3 scripts/migration-snapshot.py b368ab6456b0a34dd3bd37165bbecbd6dad5cb1f` from this directory. The output is a migration document. Keep it out of Git. Original CSV and JSON maintenance scripts apply to the historical format only.

## Materials

**Materials → Fabric** (`#materials/fabric`) shows the same live findings as cards or table rows. Select a photo or title to open the retailer directly. The default filter shows prices below $10 per yard and omits prints labeled taupe. **All fabrics** includes the other comparisons. Stars save to Ruth on each individual finding, including colorways on a shared product page. Refresh on another device to see the latest changes.

The signed-in gallery reads older stars from this site's browser storage once when opened. It imports a star only when the matching fabric has no cloud decision. Explicitly removing a star takes precedence over older copies. Stars on a different domain are inaccessible. New saves require confirmation from Ruth.

Keep fabric photos as HTTPS retailer links in `product.specs.image_url`. Record the print in `pattern`, width in `width`, published abrasion results in `double_rubs`, and any required code in `coupon`. Keep the one-yard price before tax and shipping in `product.price` for `quantity: 1`, `unit: "yd"`. Suppliers stay in **Trackers → Materials**.

The **Materials** selector uses the categories on the shared sources. **Source details** opens the linked record. Keep the product link for direct verification. For foam, record thickness and sheet dimensions in inches, nominal 25% ILD and density in lb/ft³. Compare single-sheet totals in USD divided by area in square feet. For a new category such as fabric, add it through `upsert_material_source` and use `upsert_material_finding` with `category`, `supplier_id`, `position` and a product containing `description`, `url`, `unit`, `quantity`, `price` and optional `specs`. The finder compares like units automatically.

Each supplier has a single row. Open [Sources](https://kidconcept.github.io/van/#suppliers) to filter by pricing progress, delivery and business location. Choose a material column to sort by progress. Choose **Without price** to see every supplier that still needs a rate. **Best $/ft** shows the lowest observed rate per product after filters. Choose **All lengths** to see each individual offer. **Parcel only** excludes oversize and freight lengths. Shipping classes assume a small order and actual delivery costs depend on order size and destination.

Store pricing progress in `van.materials.categories.<category>`. Use `pricing_status`, `pricing_checked` (YYYY-MM-DD, omitted until the first attempt) and a short `pricing_note` describing any unresolved step. Keep `last_checked` for the directory listing. Update prices and progress together, linking by supplier UUID.

| Progress | Stored value | When to use it |
| --- | --- | --- |
| Not started | `pending` | The directory entry has no pricing check yet. |
| Needs review | `review` | The unit, stock, access or price still needs verification. |
| Catalog only | `catalog` | The checked catalog lists stock or capabilities without a usable selling price. |
| Quote needed | `quote` | The next step is a quote or a call to sales. No request is implied. |
| Unavailable | `unavailable` | The selected item is unavailable. Recheck before importing. |
| Priced | `priced` | At least one imported angle has a numeric price per foot. This does not guarantee current availability or cover every product. |

Compare the cost of buying one bar at a time. Use quantity one in product calculators and skip bulk discounts. Record store or ZIP-specific pricing in the supplier notes.

For each refresh, check the supplier’s own product and shipping pages. Confirm the exact finish, bar length, piece count, sale price and availability before updating the supplier’s date. Keep quote-only prices as JSON null. Record both legs and the wall in inches. Use `prices` for the total USD price by individual bar length in feet, with `pieces` for packs. For per-foot listings use `per_ft` with `lengths_ft`. The site calculates USD per linear foot before shipping and taxes. Weights use nominal cross sections and a density of 0.0975 lb/in³ for [6061](https://asm.matweb.com/search/SpecificMaterial.asp?bassnum=MA6061T6) and [6063](https://asm.matweb.com/search/SpecificMaterial.asp?bassnum=MA6063T5). For irregular offcuts, divide exact inches by 12 before storing the length. Keep pickup-only items out of parcel results. Run `node tests/test_materials.js` and `node tests/test_suppliers.js` after changes.

## Tracker sources

Private-party marketplaces, traditional and commercial used-car websites, government surplus, auction platforms, auction aggregators, additional car search engines, and salvage auctions.

The initial source registry is a plan, not an assertion that automated scraping is supported. Each tracker must first be checked for permitted access methods, terms, rate limits and data quality. Prefer official APIs, feeds and alerts; do not bypass access controls. Findings are provisional observations, not live availability guarantees.

This public repository stores vehicle listing facts and URLs, not private seller contact details, account tokens or credentials.
