# Trackers

62 sources across private marketplaces, dealers, commercial vehicles, auctions and aggregators. The CSV is the machine-readable registry: [sources.csv](sources.csv). The `last_checked` column is an ISO date (YYYY-MM-DD) recording the most recent completed check. Blank means not checked. Only update it after a real check.

**Status:** planned = no automated connector implemented or scheduled. Search observed = manually surfaced through web search, not a tested automated integration. Not tested = candidate domain, inventory and access still to be validated. Priority is an editorial starting point, not measured coverage.

[Craigslist regional tracker](craigslist.md) — 416 unique marketplace URLs and indexed-query coverage.

## Private-party

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [Facebook Marketplace](https://www.facebook.com/marketplace/) | high | Not tested | Regional searches; login may be required |
| [Craigslist](https://www.craigslist.org/) | high | Search observed | Regional city marketplaces; include owner and dealer |
| [OfferUp](https://offerup.com/) | high | Not tested | Local classifieds |
| [eBay Motors](https://www.ebay.com/motors) | high | Not tested | Fixed-price and auction listings; evaluate official API |
| [PrivateAuto](https://privateauto.com/) | medium | Not tested | Private listings |
| [KSL Cars](https://cars.ksl.com/) | medium | Not tested | Mountain West |
| [Nextdoor](https://nextdoor.com/) | medium | Not tested | Local marketplace; permission and login review needed |
| [Oodle](https://www.oodle.com/) | medium | Not tested | Classifieds; watch duplicates |

## Traditional used-car

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [AutoTrader](https://www.autotrader.com/) | high | Not tested | Dealer and owner listings |
| [CarGurus](https://www.cargurus.com/) | high | Not tested | Dealer listings |
| [Cars.com](https://www.cars.com/) | high | Not tested | Dealer and owner listings |
| [CarsForSale](https://www.carsforsale.com/) | high | Search observed | Small dealers |
| [CARFAX](https://www.carfax.com/) | high | Search observed | History and listings |
| [TrueCar](https://www.truecar.com/) | medium | Not tested | Dealer listings |
| [Edmunds](https://www.edmunds.com/) | medium | Search observed | Dealer listings |
| [Kelley Blue Book](https://www.kbb.com/) | medium | Not tested | Check overlap with AutoTrader |
| [CarSoup](https://www.carsoup.com/) | medium | Not tested | Dealer listings |
| [AutoNation](https://www.autonation.com/) | low | Not tested | Direct dealer inventory |
| [CarMax](https://www.carmax.com/) | low | Not tested | Direct retail inventory |
| [Carvana](https://www.carvana.com/) | low | Not tested | Direct retail inventory |
| [AutosToday](https://www.autostoday.com/) | medium | Search observed | Additional source discovered during initial research |

## Commercial vehicle

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [Commercial Truck Trader](https://www.commercialtrucktrader.com/) | high | Not tested | Cargo vans and work vehicles |
| [TruckPaper](https://www.truckpaper.com/) | high | Not tested | Commercial inventory |
| [Work Truck Solutions](https://www.worktrucksolutions.com/) | high | Not tested | Dealer work-truck inventory; verify listing entry point |
| [MyLittleSalesman](https://www.mylittlesalesman.com/) | medium | Not tested | Commercial classifieds |
| [Commercial Truck Source](https://www.comtrucksource.com/) | medium | Not tested | Candidate source; verify inventory and site current status |
| [MachineryTrader](https://www.machinerytrader.com/) | low | Not tested | Equipment listings; verify van coverage |
| [Equipment Trader](https://www.equipmenttrader.com/) | low | Not tested | Equipment listings; verify van coverage |

## Government surplus

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [GovDeals](https://www.govdeals.com/) | high | Search observed | Indexed query reviewed |
| [Public Surplus](https://www.publicsurplus.com/) | high | Search observed | Indexed query reviewed |
| [JJ Kane Auctions](https://www.jjkane.com/) | high | Search observed | Indexed query reviewed |
| [Municibid](https://municibid.com/vehicles/ford/transit-connect) | high | Search observed | Indexed query reviewed |
| [GSA Fleet Vehicle Sales](https://vms.gsafleet.gov/) | high | Search observed | Indexed query reviewed |
| [GSA Auctions](https://gsaauctions.gov/) | high | Not tested | No usable indexed inventory |
| [GovPlanet](https://www.govplanet.com/) | high | Search observed | Indexed query reviewed |
| [Purple Wave](https://www.purplewave.com/) | high | Search observed | Indexed query reviewed |
| [Auctions International](https://www.auctionsinternational.com/) | high | Not tested | No usable indexed inventory |

## Auction platform

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [HiBid](https://hibid.com/) | medium | Search observed | Indexed query reviewed |
| [Proxibid](https://www.proxibid.com/) | medium | Search observed | Indexed query reviewed |
| [Ritchie Bros.](https://www.rbauction.com/) | medium | Search observed | Indexed query reviewed |
| [IronPlanet](https://www.ironplanet.com/) | medium | Search observed | Indexed query reviewed |
| [Bar None Auction](https://www.barnoneauction.com/) | medium | Not tested | No usable indexed inventory |
| [TNT Auction](https://www.tntauction.com/) | medium | Not tested | No usable indexed inventory |
| [Sierra Auction](https://sierraauction.com/) | medium | Search observed | Indexed query reviewed |
| [BigIron](https://www.bigiron.com/) | medium | Not tested | No usable indexed inventory |
| [Auction Nation](https://auctionnation.com/) | medium | Not tested | No usable indexed inventory |
| [AuctionZip](https://www.auctionzip.com/) | medium | Search observed | Indexed query reviewed |

## Auction aggregator

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [GovAuctions](https://govauctions.app/) | high | Search observed | Indexed query reviewed |
| [FleetBid](https://fleetbid.co/) | high | Search observed | Indexed query reviewed |
| [Magpie Stack](https://www.magpiestack.com/auctions) | high | Search observed | Indexed query reviewed |
| [UXSearch](https://uxsearch.app/) | high | Search observed | Indexed query reviewed |

## Used-car search engine

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [AutoTempest](https://www.autotempest.com/) | medium | Not tested | No usable indexed inventory |
| [AutoList](https://www.autolist.com/) | medium | Not tested | No usable indexed inventory |
| [iSeeCars](https://www.iseecars.com/) | medium | Search observed | Indexed query reviewed |
| [CarStory](https://www.carstory.com/) | medium | Not tested | No usable indexed inventory |
| [J.D. Power](https://www.jdpower.com/) | medium | Search observed | Indexed query reviewed |
| [VehiSales](https://vehisales.com/) | medium | Search observed | Indexed query reviewed |

## Insurance and salvage

| Source | Priority | Discovery | Notes |
|---|---|---|---|
| [Copart](https://www.copart.com/) | medium | Search observed | Indexed query reviewed |
| [IAA](https://www.iaai.com/) | medium | Search observed | Indexed query reviewed |
| [AutoBidMaster](https://www.autobidmaster.com/) | medium | Search observed | Indexed query reviewed |
| [SCA Auctions](https://sca.auction/) | medium | Search observed | Indexed query reviewed |
| [A Better Bid](https://abetter.bid/) | medium | Search observed | Indexed query reviewed |

## Tracker implementation checklist

- [ ] Confirm permitted access and the actual search endpoint for each source.
- [ ] Implement enabled adapters using documented APIs, feeds, exports or other authorized access.
- [ ] Test model/year/mileage filtering (strictly under 50,000 miles) and pagination, including Craigslist region coverage.
- [x] Store the date last checked in the registry.
- [x] Merge findings using exact normalized location, year, mileage and USD price; preserve all listing links. See [findings workflow](../README.md#findings-storage-and-refresh).
- [ ] Never treat failed/partial runs as proof that a vehicle was removed.

Record a completed check with `python scripts/mark_tracker_checked.py "https://www.craigslist.org/" --date YYYY-MM-DD`.

Do not commit credentials or seller contact information. No automated trackers are running yet.
