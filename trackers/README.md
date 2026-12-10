# Trackers

62 sources across private marketplaces, dealers, commercial vehicles, auctions and aggregators. The CSV is the machine-readable registry: [sources.csv](sources.csv). The `last_checked` column is an ISO date (YYYY-MM-DD) recording the most recent completed check. Blank means not checked. Only update it after a real check. The existing `homepage` column now stores a clickable search URL rather than a homepage. Native search links encode the Ford Transit Connect, model years 2010–2013 and maximum mileage 49,999 where URL parameters are known. The Craigslist link opens the regional search directory. Other sources use a site-restricted Google indexed search with the same criteria as search terms; these are discovery links, not guaranteed numeric filters or live inventory. Always confirm year and mileage before saving a finding. Native link parameters may be interpreted differently by each site and have not been live-verified.

**Status:** planned = no automated connector implemented or scheduled. Search observed = manually surfaced through web search, not a tested automated integration. Not tested = candidate domain, inventory and access still to be validated. Priority is an editorial starting point, not measured coverage.

[Craigslist regional tracker](craigslist.md) — 416 unique marketplace URLs and indexed-query coverage.

## Private-party

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [Facebook Marketplace](https://www.google.com/search?q=site%3Afacebook.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | Regional searches; login may be required |
| [Craigslist](https://kidconcept.github.io/van/trackers/craigslist.html) | high | Search observed | Regional city marketplaces; include owner and dealer |
| [OfferUp](https://www.google.com/search?q=site%3Aofferup.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | Local classifieds |
| [eBay Motors](https://www.google.com/search?q=site%3Aebay.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | Fixed-price and auction listings; evaluate official API |
| [PrivateAuto](https://www.google.com/search?q=site%3Aprivateauto.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Private listings |
| [KSL Cars](https://www.google.com/search?q=site%3Acars.ksl.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Mountain West |
| [Nextdoor](https://www.google.com/search?q=site%3Anextdoor.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Local marketplace; permission and login review needed |
| [Oodle](https://www.google.com/search?q=site%3Aoodle.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Classifieds; watch duplicates |

## Traditional used-car

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [AutoTrader](https://www.autotrader.com/cars-for-sale/ford/transit-connect?startYear=2010&endYear=2013&maxMileage=49999) | high | Not tested | Dealer and owner listings |
| [CarGurus](https://www.cargurus.com/Cars/l-Used-Ford-Transit-Connect-d2037?startYear=2010&endYear=2013&maxMileage=49999) | high | Not tested | Dealer listings |
| [Cars.com](https://www.cars.com/shopping/results/?makes%5B%5D=ford&models%5B%5D=ford-transit_connect&year_min=2010&year_max=2013&mileage_max=49999&maximum_distance=all&stock_type=used) | high | Not tested | Dealer and owner listings |
| [CarsForSale](https://www.google.com/search?q=site%3Acarsforsale.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Small dealers |
| [CARFAX](https://www.google.com/search?q=site%3Acarfax.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | History and listings |
| [TrueCar](https://www.google.com/search?q=site%3Atruecar.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Dealer listings |
| [Edmunds](https://www.google.com/search?q=site%3Aedmunds.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Dealer listings |
| [Kelley Blue Book](https://www.google.com/search?q=site%3Akbb.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Check overlap with AutoTrader |
| [CarSoup](https://www.google.com/search?q=site%3Acarsoup.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Dealer listings |
| [AutoNation](https://www.google.com/search?q=site%3Aautonation.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | low | Not tested | Direct dealer inventory |
| [CarMax](https://www.carmax.com/cars/ford/transit-connect?year=2010-2013&mileage=49999) | low | Not tested | Direct retail inventory |
| [Carvana](https://www.google.com/search?q=site%3Acarvana.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | low | Not tested | Direct retail inventory |
| [AutosToday](https://www.google.com/search?q=site%3Aautostoday.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Additional source discovered during initial research |

## Commercial vehicle

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [Commercial Truck Trader](https://www.google.com/search?q=site%3Acommercialtrucktrader.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | Cargo vans and work vehicles |
| [TruckPaper](https://www.google.com/search?q=site%3Atruckpaper.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | Commercial inventory |
| [Work Truck Solutions](https://www.google.com/search?q=site%3Aworktrucksolutions.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | Dealer work-truck inventory; verify listing entry point |
| [MyLittleSalesman](https://www.google.com/search?q=site%3Amylittlesalesman.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Commercial classifieds |
| [Commercial Truck Source](https://www.google.com/search?q=site%3Acomtrucksource.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | Candidate source; verify inventory and site current status |
| [MachineryTrader](https://www.google.com/search?q=site%3Amachinerytrader.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | low | Not tested | Equipment listings; verify van coverage |
| [Equipment Trader](https://www.google.com/search?q=site%3Aequipmenttrader.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | low | Not tested | Equipment listings; verify van coverage |

## Government surplus

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [GovDeals](https://www.google.com/search?q=site%3Agovdeals.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [Public Surplus](https://www.google.com/search?q=site%3Apublicsurplus.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [JJ Kane Auctions](https://www.google.com/search?q=site%3Ajjkane.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [Municibid](https://www.google.com/search?q=site%3Amunicibid.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [GSA Fleet Vehicle Sales](https://www.google.com/search?q=site%3Avms.gsafleet.gov%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [GSA Auctions](https://www.google.com/search?q=site%3Agsaauctions.gov%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | No usable indexed inventory |
| [GovPlanet](https://www.google.com/search?q=site%3Agovplanet.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [Purple Wave](https://www.google.com/search?q=site%3Apurplewave.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [Auctions International](https://www.google.com/search?q=site%3Aauctionsinternational.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Not tested | No usable indexed inventory |

## Auction platform

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [HiBid](https://www.google.com/search?q=site%3Ahibid.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [Proxibid](https://www.google.com/search?q=site%3Aproxibid.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [Ritchie Bros.](https://www.google.com/search?q=site%3Arbauction.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [IronPlanet](https://www.google.com/search?q=site%3Aironplanet.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [Bar None Auction](https://www.google.com/search?q=site%3Abarnoneauction.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | No usable indexed inventory |
| [TNT Auction](https://www.google.com/search?q=site%3Atntauction.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | No usable indexed inventory |
| [Sierra Auction](https://www.google.com/search?q=site%3Asierraauction.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [BigIron](https://www.google.com/search?q=site%3Abigiron.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | No usable indexed inventory |
| [Auction Nation](https://www.google.com/search?q=site%3Aauctionnation.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | No usable indexed inventory |
| [AuctionZip](https://www.google.com/search?q=site%3Aauctionzip.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |

## Auction aggregator

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [GovAuctions](https://www.google.com/search?q=site%3Agovauctions.app%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [FleetBid](https://www.google.com/search?q=site%3Afleetbid.co%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [Magpie Stack](https://www.google.com/search?q=site%3Amagpiestack.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |
| [UXSearch](https://www.google.com/search?q=site%3Auxsearch.app%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | high | Search observed | Indexed query reviewed |

## Used-car search engine

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [AutoTempest](https://www.autotempest.com/results?make=ford&model=transitconnect&minyear=2010&maxyear=2013&maxmiles=49999) | medium | Not tested | No usable indexed inventory |
| [AutoList](https://www.google.com/search?q=site%3Aautolist.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | No usable indexed inventory |
| [iSeeCars](https://www.google.com/search?q=site%3Aiseecars.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [CarStory](https://www.google.com/search?q=site%3Acarstory.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Not tested | No usable indexed inventory |
| [J.D. Power](https://www.google.com/search?q=site%3Ajdpower.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [VehiSales](https://www.google.com/search?q=site%3Avehisales.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |

## Insurance and salvage

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [Copart](https://www.google.com/search?q=site%3Acopart.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [IAA](https://www.google.com/search?q=site%3Aiaai.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [AutoBidMaster](https://www.google.com/search?q=site%3Aautobidmaster.com%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [SCA Auctions](https://www.google.com/search?q=site%3Asca.auction%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |
| [A Better Bid](https://www.google.com/search?q=site%3Aabetter.bid%20%22Ford%20Transit%20Connect%22%20(2010%20OR%202011%20OR%202012%20OR%202013)%20(0..49999%20miles%20OR%200..49999%20mi%20OR%200..49999%20mileage)) | medium | Search observed | Indexed query reviewed |

## Tracker implementation checklist

- [ ] Confirm permitted access and the actual search endpoint for each source.
- [ ] Implement enabled adapters using documented APIs, feeds, exports or other authorized access.
- [ ] Test model/year/mileage filtering (strictly under 50,000 miles) and pagination, including Craigslist region coverage.
- [x] Store the date last checked in the registry.
- [x] Merge findings using exact normalized location, year, mileage and USD price; preserve all listing links. See [findings workflow](../README.md#findings-storage-and-refresh).
- [ ] Never treat failed/partial runs as proof that a vehicle was removed.

Record a completed check using the stable tracker ID, e.g. `python scripts/mark_tracker_checked.py craigslist --date YYYY-MM-DD` (the current search URL also works).

Do not commit credentials or seller contact information. No automated trackers are running yet.
