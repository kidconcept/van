# Trackers

63 sources across private marketplaces, dealers, commercial vehicles, auctions and aggregators. [Source registry](sources.csv). The `homepage` column stores a native source search or inventory entry point. No external search engine is used as a tracker. Existing `last_checked` dates are preserved; historical unverified outcomes are blank (Unknown). Earlier indexed-search runs are not proof of live inventory coverage. The documented partial Craigslist native search on December 9 is recorded as failed.

## Native search workflow

1. Open the tracker URL and use the source's own search interface; log in only with authorization, if necessary. Do not bypass access controls or terms.
2. Search Ford Transit Connect, years 2010–2013 inclusive, mileage 0–49,999. Where the exact maximum is unavailable, choose the next higher available mileage bucket and manually reject 50,000 or above. No other filters. Clear default title, seller, price, condition and geography restrictions where the source permits, or cover all available markets.
3. After each filter change, wait for the native results to settle and verify the applied-filter label and resulting URL before changing another filter. When opening listing details, wait for actual detail content (not a loading page), then return to the search results and verify that filters and pagination are preserved. Inspect the live results, pagination, and listing detail pages for year, actual mileage, location, price and title/link. If no numerical filter exists, search by model/keyword and inspect individual lots. A failed page, sign-in wall, inaccessible inventory or partial market coverage is not a completed check.
4. Record every finished attempt by stable tracker ID, even if unsuccessful. Import verified qualifying records via the existing six required fields plus optional `vin`.

## Duplicate review (required for every search run)

**Mandatory final batch audit:** Match known VINs across every folder and every source, using the optional `vin` field or VINs embedded in URLs; do not require extra VIN lookup. Missing prices and changed URL/price/location values do not make a VIN-matched record unique. Check that the same VIN does not resolve to multiple displayed groups. Extend existing reviewed groups with every newly identified URL and original exact key, even when it already matches an exact group; this keeps it grouped if its price changes later. Run this audit on the entire latest database before every batch commit, preserving Trash/Pinned status, and report newly discovered distinct vehicles separately from alternate source links. Apply the batching rules in [AGENTS.md](../AGENTS.md).

Before committing new findings, compare each incoming listing against **all three folders** in the latest `findings/database.json`, including other listings found during the same run.

1. Start with the same normalized city/state and model year. Flag candidates within 500 miles and $500 (or 5% of asking price). Identical odometers are especially strong evidence; differences in prices may be dealer fees, marketplace markups or price changes.
2. Check VINs where published (including listing URLs). Equal VINs establish identity; different VINs rule out a merge. Compare trim, body/fuel type, seller, stock number, photos and mileage when available. Nearby city names can be the same dealer location; verify corroborating details. Do not merge solely on similar mileage/price if identity is ambiguous, and do not treat an auction bid as a fixed asking price.
3. Keep the six original fields plus optional `vin` for each source URL. Copy a VIN when readily available (including the URL); leave null otherwise, without spending time on additional lookups. For confirmed/high-confidence duplicates, add or extend a single `duplicate_groups` entry in the database: `key` is the stable existing primary group key, `urls` lists the primary URL first and all other source URLs, and `keys` contains the original exact keys (use `key_string(row)` from `scripts/merge_findings.py`). Exact matches already group automatically. Never round or overwrite observations just to force a match. Preserve existing aliases when a price or listing URL changes; avoid overlapping groups.
4. Preserve disposition: Trash takes precedence over Pinned, then Review. Do not reintroduce a trashed vehicle into Review under a different source or price. If an observation matches an existing reviewed group, import it with the existing group disposition.
5. Report any ambiguous candidates separately instead of merging them. Run the findings tests and confirm the number of displayed groups and retained URLs before committing.

## Check outcomes

The registry records only the latest attempt using three fields:

- `last_checked`: UTC timestamp of the most recent attempt (historical date-only values are retained).
- `last_check_status`: `complete` if live native inventory was fully inspected with the configured criteria, including pagination and market coverage; `failed` if any required coverage or verification was missing. Zero qualifying results is still complete. Blank means Unknown.
- `last_check_reason`: brief explanation, including any blockers or zero matches.

Examples:

```sh
python scripts/mark_tracker_checked.py ksl --status complete --reason "Native inventory fully inspected; zero matches"
python scripts/mark_tracker_checked.py offerup --status failed --reason "Login required; inventory inaccessible"
```

Both outcomes replace all three fields. The default timestamp is now in UTC; `--checked-at` accepts an ISO timestamp with a timezone, or a historical date. Commit the updated registry to share outcomes across devices. For Craigslist use the regional run command below instead of marking the parent independently.

**Scope:** Native URLs and manual instructions are not automated adapters. KSL and CarsForSale filter URLs were generated through live controls; other parameterized dealer links and Craigslist regional links require validation when opened. Other sites use their own model inventory/search entry points and may require manual filters or login. Some entry points could not be accessed during the audit, as noted per source. Do not infer zero inventory from an error or external search result. Existing prior discovery statuses and check dates are historical.

[Craigslist regional tracker](craigslist.md) — 412 native regional search links.


## Private-party

| Tracker | Native search procedure |
|---|---|
| [Facebook Marketplace](https://www.facebook.com/marketplace/) | Login and regional vehicle search; select Ford Transit Connect, years 2010–2013 and mileage limit if offered; inspect each market. |
| [Craigslist](https://kidconcept.github.io/van/trackers/craigslist.html) | Native per-region car/truck search links; 412 mainland US and Alaska markets, query and numeric year/mileage filters; manual inspection only without permission for automation. |
| [LotScout (Craigslist)](https://lotscout.app/dashboard/listings?sources=craigslist&q=Transit&city=market%3Aall&year_min=2010&year_max=2013) | Supplemental public Craigslist aggregator for AZ, CA, NV, CO and NM only. All Listings, All markets, All Cities; More Filters: Craigslist source, title Transit, years 2010–2013. Check both Private Sellers Only and Show all sources separately; the latter unexpectedly returns fewer listings. Leave mileage unset to retain missing odometers; inspect original Craigslist links and reject >=50,000 miles or unverified model/year/mileage. Never interpret this as full Craigslist coverage. See [aggregator audit](craigslist.md#aggregator-audit). |
| [OfferUp](https://offerup.com/) | Native search requires login per OfferUp support; search Ford Transit Connect in Cars & Trucks across regional markets; verify year and odometer in description (structured mileage may be inaccurate). |
| [eBay Motors](https://www.ebay.com/b/Ford-Transit-Connect-Cars/6001/bn_24014322) | Model-specific Motors inventory; select all 2010–2013 model years and mileage range, include auction and fixed-price; check individual odometers. |
| [PrivateAuto](https://privateauto.com/buy/) | Native All Locations inventory. Open Make and model, click Ford, check Transit Connect, click Apply and wait for model results. Open Filters, set Min year 2010, Max year 2013 and Max miles 49999, click Apply; wait for settled result count or explicit No Results. Reopen filters to verify values. URL does not retain selections; repeat these native controls on future runs. |
| [KSL Cars](https://cars.ksl.com/search/make/Ford/model/Transit+Connect/yearFrom/2010/yearTo/2013/mileageFrom/0/mileageTo/49999) | Live UI verified Ford Transit Connect, 2010–2013 and 0–49,999 miles; no matches at inspection. Link generated by native filters. |
| [Nextdoor](https://nextdoor.com/) | Login and locality required; browse native For Sale listings; keyword Ford Transit Connect, manually validate year and mileage. Nationwide coverage not established. |
| [Oodle](https://vehicles.oodle.com/) | Native Vehicles classifieds; search Ford Transit Connect, use year/mileage controls if offered and inspect listing details. |

## Traditional used-car

| Tracker | Native search procedure |
|---|---|
| [AutoTrader](https://www.autotrader.com/cars-for-sale/ford/transit-connect?startYear=2010&endYear=2013&maxMileage=49999) | Native URL encodes model, year and mileage; verify applied filters and nationwide coverage before counting a check. |
| [CarGurus](https://www.cargurus.com/search?zip=11377&sortType=BEST_MATCH&sortDirection=ASC&distance=50000&makeModelTrimPaths=m2%2Cm2%2Fd2037&startYear=2010&endYear=2013&isDeliveryEnabled=true&maxMileage=49999&srpVariation=DEFAULT_SEARCH) | Native nationwide search verified in UI with exact year and mileage filters; reference ZIP is for distance/delivery display, not a local radius. |
| [Cars.com](https://www.cars.com/shopping/results/?makes%5B%5D=ford&models%5B%5D=ford-transit_connect&year_min=2010&year_max=2013&mileage_max=49999&maximum_distance=all&stock_type=used) | Native year/mileage filters and all-mile nationwide search verified; 11 results reviewed, 2 one-mile readings excluded pending verification. |
| [CarsForSale](https://www.carsforsale.com/search?maxmileage=50000&minmodelyear=2010&maxmodelyear=2013&pagenumber=1&pageresultsize=24&pricedvehiclesonly=false&filterimageless=false&hiderepairable=false&orderby=Relevance&orderdirection=Desc&conditions=Used&conditions=Certified&makes=Ford&models=Transit%20Connect&) | Native nationwide filtered search verified (Any radius, Used and Certified). Site rounds 49,999 to the 50,000-mile bucket; reject mileage >=50,000 manually. When changing filters, commit each field and wait for applied-filter label/results and updated URL before changing the next. Open listing links from results in the same browser tab and wait for detail content; return to the filtered results and wait before opening the next. Respect access controls. |
| [CARFAX](https://www.carfax.com/Used-Ford-Transit-Connect_w250) | Native model inventory: change Location to Unlimited, then select minimum year 2010 and maximum year 2013; open Mileage, enter 49999 into Max Mileage and blur with Tab. Wait for the rendered filter summary and result count to settle; the URL may not retain the filters. Inspect all matching cards and details; exclude unrelated suggested vehicles, which may appear after the actual matches. |
| [TrueCar](https://www.truecar.com/used-cars-for-sale/listings/ford/transit-connect-van/) | Native Mileage and year controls offer Min year 2010, Max year 2013, and 50,000 or less; reject exact mileage >=50,000 manually. Distance default is 75 miles with Include non-local listings checked; do not assume nationwide coverage. Verify maximum available distance and inspect any separately classified Transit Connect Wagon inventory. Press-and-hold human verification may block interactive filters; stop if challenged and use human-assisted inspection or an authorized inventory feed. Do not bypass access controls. |
| [Edmunds](https://www.edmunds.com/inventory/srp.html?inventorytype=used%2Ccpo&make=ford&mileage=0-50000&model=ford%7Ctransit-connect&radius=6000&year=2010-2013) | Native prefiltered nationwide Used/CPO inventory; radius=6000 is labeled Nationwide, year 2010–2013 and mileage 0–50,000 (UI may normalize minimum to existing inventory lower bound). Reject mileage >=50,000. If controls reset, set Search radius slider to End/Nationwide and wait for URL and result count; set Max Year 2013 and Max Mileage 50,000 using Tab, verifying each settled filter. Use Pagination navigation's Go to the next page, not generic Next ad controls. Details have two layouts; wait for Dealer Information heading or dealer external link before extracting mileage, dealer city/state and price. Keep Not Priced as null. |
| [Kelley Blue Book](https://www.kbb.com/cars-for-sale/all/ford/transit-connect/woodside-ny?endYear=2013&maxMileage=49999&newSearch=true&searchRadius=0&startYear=2010) | Native prefiltered nationwide results verified; searchRadius=0 is labeled Nationwide, city in URL is reference location. Choose min year 2010, max year 2013 and Mileage Maximum 49999, committing on Tab and waiting for result count. Ignore unrelated sponsored vehicles; inspect each exact-match detail page because cards round mileage and can include different prices. Record detail listing price and exact mileage. |
| [CarSoup](https://www.carsoup.com/) | Native site entry; access not confirmed in this audit. Use vehicle search by model, year and mileage if available. |
| [AutoNation](https://www.autonation.com/used-cars/ford/transit_connect?yr=2010%7C2013&mmn=0&mmx=50000) | Native prefiltered model URL verified; Distance must be Nationwide. Years and Mileage inputs apply on Tab/blur; enter 2010–2013 and maximum 49,999. Site rounds to 50,000, so manually reject mileage >=50,000. Wait for refreshed result count; ignore unrelated All available inventory recommendations beneath explicit zero results. |
| [CarMax](https://www.carmax.com/cars/ford/transit-connect?year=2010-2013&mileage=49999) | Native exact year and mileage filters and nationwide distance verified; no matches. |
| [Carvana](https://www.carvana.com/cars/ford-transit-connect) | Open native model inventory with only Ford and Transit Connect applied, no shipping restriction; inspect Year & Mileage slider endpoints and every card. Sliders are bounded by current available inventory; if the oldest year is newer than 2013 and all cards confirm it, the check is complete with zero matches. Otherwise filter or inspect every eligible card and verify actual odometer. |
| [AutosToday](https://www.autostoday.com/cars-for-sale/used-cars/ford/transit-connect/year-2010-2013?mileage_max=50000&radius=nationwide&has_photos=0&hide_price_0=0) | Native nationwide filtered URL verified. Remove both default Cars with photos and Cars with price restrictions; these changes can reset radius to 50 miles, so restore Nationwide. Wait for URL and applied state to settle after every individual selection. Year range 2010–2013; mileage slider steps 5,000, so choose 50,000 then exclude >=50,000 on listing details. Inspect every page and deduplicate URLs; keep qualifying no-price observations with null price. |

## Commercial vehicle

| Tracker | Native search procedure |
|---|---|
| [Commercial Truck Trader](https://www.commercialtrucktrader.com/) | Native site entry; access not confirmed. Search Ford Transit Connect across vehicle categories and apply year/mileage controls when available. |
| [TruckPaper](https://www.truckpaper.com/listings/for-sale/ford/transit-connect/vans/16071) | Native model van inventory; apply year and mileage filters where offered; inspect odometer on every candidate. |
| [Work Truck Solutions](https://www.worktrucksolutions.com/) | Native vendor site is a dealer inventory platform, not a confirmed nationwide consumer search. Use its linked Comvoy marketplace or dealer inventory and search model across categories. |
| [MyLittleSalesman](https://www.mylittlesalesman.com/) | Native search field supports make/model/keyword; search Ford Transit Connect across categories, then inspect year and mileage. |
| [Commercial Truck Source](https://www.comtrucksource.com/) | Native site entry; availability and search controls not confirmed. Do not count a check until accessible inventory is inspected. |
| [MachineryTrader](https://www.machinerytrader.com/) | Native equipment inventory search; search exact model across vehicle categories; inspect year and odometer for each candidate. |
| [Equipment Trader](https://www.equipmenttrader.com/) | Native site entry; access not confirmed. Search exact model and inspect year and odometer. |

## Government surplus

| Tracker | Native search procedure |
|---|---|
| [GovDeals](https://www.govdeals.com/) | Native auction inventory: keyword Ford Transit Connect; search all active categories; use available filters and inspect year/odometer on each lot. |
| [Public Surplus](https://www.publicsurplus.com/sms/browse/search?keyWord=ford+transit&posting=y) | Native auction keyword link format observed; Ford Transit search includes Connect; manually verify exact model, year and mileage on each live lot. Filtered page not accessible in audit. |
| [JJ Kane Auctions](https://www.jjkane.com/) | Native current/upcoming auctions and nationwide inventory; search Ford Transit Connect, inspect year and odometer in lot detail. |
| [Municibid](https://municibid.com/vehicles/ford/transit-connect) | Native Ford Transit Connect government-auction model page; review live lots and inspect year and odometer. |
| [GSA Fleet Vehicle Sales](https://vms.gsafleet.gov/vehicles/) | Native GSA Fleet vehicle sales; search available cars/vans by Ford, Transit Connect, year and mileage where offered; interactive inventory not verified. |
| [GSA Auctions](https://gsaauctions.gov/) | Native GSA Auctions entry; direct inventory not accessible in audit; use search and inspect current lot details. |
| [GovPlanet](https://www.govplanet.com/) | Native website has keyword search; use US inventory and search Ford Transit Connect; verify year and odometer, avoid regional redirect if it is not US inventory. |
| [Purple Wave](https://www.purplewave.com/inventory/passenger-vehicles-boats-and-rvs/pickups-and-vans/compact-pickup-or-van/ford/transit-connect/for-sale) | Native Ford Transit Connect model inventory; review current sale listings, check year and odometer. |
| [Auctions International](https://www.auctionsinternational.com/) | Native auction catalog; search Ford Transit Connect and inspect current lot details; search controls not verified. |

## Auction platform

| Tracker | Native search procedure |
|---|---|
| [HiBid](https://hibid.com/lots?q=Ford+Transit+Connect) | Native lots search URL pattern observed; search exact phrase across active auctions and inspect year/odometer on candidate lots. |
| [Proxibid](https://www.proxibid.com/) | Native site entry; access not verified; search auction lots for Ford Transit Connect, inspect year/odometer. |
| [Ritchie Bros.](https://www.rbauction.com/cp/vans) | Native van inventory category; search Ford Transit Connect and inspect model year and odometer; include all sale formats. |
| [IronPlanet](https://www.ironplanet.com/) | Native inventory search; search Ford Transit Connect, inspect year and odometer in lot details. |
| [Bar None Auction](https://barnoneauction.com/) | Native View Auctions; inspect upcoming vehicle/fleet catalogs, search model and verify year/odometer. |
| [TNT Auction](https://www.jjkane.com/auctions/salt-lake-city/) | TNT redirects to JJ Kane Salt Lake City auction site; inspect current vehicle lots, model, year and odometer. |
| [Sierra Auction](https://sierraauction.com/) | Native auction home; open current vehicle/fleet catalogs and search model; inspect year and odometer. |
| [BigIron](https://www.bigiron.com/) | Native site entry; access not confirmed; search active auctions by exact model, inspect years and odometers. |
| [Auction Nation](https://auctionnation.com/) | Native Search Auctions input observed; search Ford Transit Connect and inspect lot detail, year and mileage. |
| [AuctionZip](https://www.auctionzip.com/) | Native auction directory; search Ford Transit Connect and open live catalog lots to verify year and mileage. |

## Auction aggregator

| Tracker | Native search procedure |
|---|---|
| [GovAuctions](https://govauctions.app/) | Native aggregator search; enter Ford Transit Connect, apply available year/mileage filters and follow active lot source. |
| [FleetBid](https://fleetbid.co/vans/ford/transit-connect) | Native model-specific inventory page; use its search/filters if available; verify year and mileage on active lot and original source. |
| [Magpie Stack](https://www.magpiestack.com/auctions) | Native auction aggregation page; search Ford Transit Connect if offered, inspect source lot year and odometer. |
| [UXSearch](https://uxsearch.app/) | Native aggregator entry; access not confirmed; search Ford Transit Connect and verify original source lot year, mileage and status. |

## Used-car search engine

| Tracker | Native search procedure |
|---|---|
| [AutoTempest](https://www.autotempest.com/results?make=ford&model=transitconnect&minyear=2010&maxyear=2013&maxmiles=49999) | Native filtered result page verified; direct result cards reviewed; external comparison links are not a substitute for separate source checks. |
| [AutoList](https://www.autolist.com/listings#city=Queens&latitude=40.7465&limit=20&longitude=-73.909&make_models[Ford][]=Transit%20Connect&makes[]=Ford&mileage=50000&models[]=Transit%20Connect&page=1&radius=any&state=NY&year_max=2013&year_min=2010) | Native prefiltered nationwide model inventory (radius=any), years 2010–2013, mileage 50,000; use the exact filter hash. If reset, choose Ford/Transit Connect, radius Any; enter min/max year and mileage then Tab, waiting for hash and results to settle. Setting 49,999 rounds down to 49,000; use 50,000 and manually reject mileage >=50,000. Do not apply a price filter: confirm exclude_no_price is absent from the hash (the switch may display stale state). Inspect all pages and open each card's exact VIN-bearing detail hash; wait for the matching VIN and verify title, dealer city/state, mileage and price. Dealer fees may be included in displayed asking price. |
| [iSeeCars](https://www.iseecars.com/) | Native make/model selectors observed; select Ford Transit Connect, apply years and mileage, inspect full inventory. |
| [CarStory](https://www.carstory.com/) | Native site entry; access and consumer inventory not confirmed; do not count a check until valid native inventory is visible. |
| [J.D. Power](https://www.jdpower.com/cars-for-sale/make-ford/model-transit-connect?range=5000&mileage=under-50000&year=2010-2013) | Native prefiltered model inventory, Any distance (range=5000), years 2010–2013, mileage Under 50,000. Reject the cookie notice if it obscures controls. Set radius, min/max years and Mileage radio one at a time; wait for URL and results after each. Check all pages and direct native or linked source details. Some cards point to Cars.com; reuse exact canonical verified source URLs and do not import implausible one-mile readings pending confirmation. |
| [VehiSales](https://vehisales.com/) | Native Range Filters include Year and Odometer; select Ford and Transit Connect, 2010–2013, <=49,999; verify listing not marked sold. |

## Insurance and salvage

| Tracker | Native search procedure |
|---|---|
| [Copart](https://www.copart.com/vehicle-search-model/ford/transit-connect?modelDisplayStr=TRANSIT+CONNECT) | Native model-specific vehicle search observed; apply years and odometer filters, inspect live lot details including odometer status. |
| [IAA](https://www.iaai.com/) | Native IAA US entry; search vehicle inventory, apply Ford Transit Connect, 2010–2013, mileage if available; validate odometer and lot status. |
| [AutoBidMaster](https://www.autobidmaster.com/en/search/salvage-cars/ford/transit/) | Native Ford Transit inventory includes Transit Connect; choose exact model and years/mileage in native filters; verify live lot details. |
| [SCA Auctions](https://sca.auction/en/search/type-cars/make-ford/model-transit_connect) | Native Ford Transit Connect search path observed with model/state variants; use all US locations, years and odometer controls, inspect live lots. |
| [A Better Bid](https://abetter.bid/en/car-finder/type-automobiles/make-ford/model-transit_connect) | Native Ford Transit Connect vehicle finder; apply years and mileage if available; inspect exact odometer and live auction status. |
