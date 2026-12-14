# Findings

[Database](database.json) — Review, Pinned and Trash, plus reviewed duplicate groups. Each original listing retains its six original fields plus optional `vin`. The web view groups exact matches and reviewed cross-site duplicates into one row with numbered alternate links. Pin, Trash and Delete are browser-local actions; existing saved actions on merged aliases are retained.

[View the web application](https://kidconcept.github.io/van/) · [Duplicate review procedure](../trackers/README.md#duplicate-review-required-for-every-search-run)

## Window-configuration audit — December 10, 2026

Reviewed all 11 previously trashed distinct vehicles (56 source listings) against their matched VIN body codes. Two S7C vans were incorrectly labeled as lacking rear glass by a marketplace:

- [2013 XL, Slatington, PA](https://ssl-kyleskarssalesandservicecom.dcs-cms.com/vdp/24409960/Used-2013-Ford-Transit-Connect-1146-XL-wrear-door-privacy-glass-for-sale-in-Slatington-PA-18080), VIN NM0LS7CN9DT142193: dealer explicitly describes rear-door privacy glass.
- [2011 XL, Fitchburg, MA](https://www.edmunds.com/used-ford-transit-connect-fitchburg-ma/), VIN NM0LS7CN6BT058541: listed with rear glass, consistent with the Ford S7C factory code.

Both complete listing groups were restored to Review. Nine existing solid-rear-door groups remain in Trash; the 2013 Rockwall, TX XL (NM0LS7AN4DT167439, S7A) was moved there. CNG/electric groups remain excluded, independent of their window configuration. See [the VIN guidelines](../AGENTS.md#window-configuration-and-fuel-type-review).

## Chicago 2010 XLT price and duplicate review — December 11, 2026

- [Craigslist owner ad](https://www.craigslist.org/view/d/chicago-2010-ford-transit-connect-low/8WFH2GtkTpFApvTT1y7rEK), post 8013619392: live asking price $15,100, advertised 16,000 miles, red, clean title, wheelchair-accessible rear-entry ramp. VIN not published.
- [Feng Auto Sales](https://fengauto.com/ford-and-lincoln#3c03c114-ca3a-44df-a028-83e4cf4bff8f) and [OfferUp dealer listing](https://offerup.com/item/detail/83b6530a-860d-3438-be95-81b069c5e0ba): both live at $17,000 and 15,281 miles, VIN NM0KS9BN3AT030431. Dealer listings describe the wheelchair ramp, red paint, and clean title.
- Compared the Craigslist and dealer photographs: distinctive matching chrome wheels, body color and trim, lowered gray carpeted wheelchair floor and rear ramp. High-confidence same-vehicle match despite 719-mile and $1,900 discrepancies; the Craigslist VIN and seller's ownership have not been independently confirmed. Merged the two groups, retained original observations and stable dealer group key, and made the lower currently advertised Craigslist price primary. Confirm seller, VIN and final price before purchase.

- December 10 auction audit: South Beloit, IL 2013 XLT (NM0LS7BN7DT136166, S7B), 39,147 miles, [Proxibid lot 104161170](https://www.proxibid.com/Cars-Vehicles/Cars/South-Beloit-IL-2013-Ford-Transit-Connect-1660735/lotInformation/104161170) photo 4 shows solid rear doors despite the auction description saying rear glass. Moved all three matching source records to Trash; driver-side sliding door also reported stuck.

## Morgantown WV university auction — December 10, 2026

- [GovDeals lot 7396-5102](https://www.govdeals.com/en/asset/5102/7396), [GovAuctions alternate](https://govauctions.app/auction/2010-ford-transit-connect-20-west-virginia-govdeals-5102-7396): 2010 white cargo van, 36,338 miles (accurate as visually inspected), $1,750 **current bid**, plus 5% buyer's premium and applicable taxes, closes Dec 17 at 9 AM Eastern. Rear and sliding-door windows verified in photos; right rear glass broken out and covered by board, left rear glass intact. Runs/drives with jump, bad ABS module/ABS light, patched rocker panels, rear bumper removed. Retain in Review as rear-glass configuration, not a recommendation to purchase without inspection.
- Seller lists VIN NM0L56BN4AT021899, which fails the VIN check digit. NM0LS6BN4AT021899 would pass and agree with the S6B original glass configuration, but do not silently correct; VIN left unset pending physical VIN verification.

## Copart low-mileage audit — December 10, 2026

Four actual-odometer lots below 50,000 miles, all with masked VINs (full VIN unset):
- [Richmond VA lot 73846246](https://www.copart.com/lot/73846246/salvage-2010-ford-transit-connect-xl-va-richmond): 2010 XL, 36,480 mi, silver, S9A, actual rear glass in photo, salvage title, front-end damage, Run and Drive, Dec 16 noon Eastern, no bids at observation. Review.
- [Seaford DE lot 82351474](https://www.copart.com/lot/82351474/salvage-2013-ford-transit-connect-xlt-de-seaford): 2013 XLT S9B wagon, 49,659 mi, white, gas, salvage certificate, front-end/minor dents, Run and Drive, upcoming unscheduled and not yet eligible to bid. Review.
- [Seaford DE lot 62350186](https://www.copart.com/lot/62350186/clean-title-2013-ford-transit-connect-xlt-de-seaford): 2013 XLT S7B, 42,954 mi, front-end damage on search card, clean title, actual rear gallery photo shows solid doors. Trash.
- [Staten Island NY lot 78301546](https://www.copart.com/lot/78301546/clean-title-2013-ford-transit-connect-xlt-ny-newburgh): 2013 XLT S7B, 41,412 mi, gas, rear-end damage, title absent, Run and Drive; sale yard Newburgh but actual sublot Staten Island. $1,100 current bid; $6,385 Buy It Now. Solid rear doors in photo; merged existing A Better Bid record and moved both to Trash.

## IAA low-mileage audit — December 10, 2026

Four US lots with verified Actual odometers and gasoline engines, masked VIN body codes visible (do not store partial VIN):
- [Minneapolis/St. Paul MN stock 46478627](https://www.iaai.com/VehicleDetail/46979006~US): 2012 white XLT cargo S7D, 12,125 mi, clear MN title, right-rear damage, stationary, keys, airbag intact, $5,900 Buy Now, sale Dec 16 9:30 AM CT. Original S7D rear-glass configuration; inspect rear damage before purchase.
- [Detroit MI stock 46828409](https://www.iaai.com/VehicleDetail/47329313~US): 2010 white XL wagon S9A, 38,753 mi, normal wear, Run & Drive, title pending, not ready for sale, no images yet. Original window-van configuration inferred from partial VIN/body style, verify rear photos when posted.
- [Austin TX stock 46086681](https://www.iaai.com/VehicleDetail/46586288~US): 2010 white XLT cargo S7D, 32,330 mi, original TX title, visible front-end collision, Run & Drive, no sale assigned.
- [Portland OR stock 45651969](https://www.iaai.com/VehicleDetail/46150524~US): 2012 blue XLT Premium wagon S9C, 30,213 mi, rear glass visible, right-front collision, title pending, Run & Drive, no sale assigned.
IAA's 13,346-mile Denver salvage lot is explicitly Not Actual; one-mile Inoperable Digital Dash lots are not credible mileage.
- AutoBidMaster confirmed full VIN NM0LS7BN0DT133867 for Copart 78301546 (Staten Island) and NM0LS7BN5DT149143 for Copart 62350186 (Seaford). Both source URLs added to their existing Trash groups; same-lot identities verified on the broker detail pages.
- SCA independently exposed full VINs and matching IAA stock IDs: Minneapolis/St. Paul 46478627 = NM0LS7DN2CT107508; Austin/Dale 46086681 = NM0LS7DN7AT014304; Portland 45651969 = NM0KS9CN1CT081086. Added as source aliases. Austin/Dale has an explicit title conflict: IAA displays ORIGINAL (Texas), SCA detail displays Salvage Texas. Treat as unverified title status until documentation is confirmed, not a clean-title recommendation.
- A Better Bid confirmed Copart Richmond/Sandston lot 73846246 VIN NM0KS9AN0AT022420 and the two S7B solid-door lots. Added Richmond and Seaford broker URLs; refreshed the existing Staten Island broker row to $6,385 Buy It Now while preserving its prior key. All are grouped by matching original lot ID/full VIN.

## Craigslist recheck — December 11, 2026

- All seven radius searches screened. Pacoima ad used 150 miles in its odometer field but stated 150k miles in the description; Rochester ad used 2 miles but indicated odometer rollover and high mileage. Excluded both.
- Added 15 San Antonio electric-van aliases to the existing Trash group. Eight ads report 41,715 mi without VIN, seven report 41,708 mi and VIN NM0LS6BN5AT019739; both variants share Bracken Motors, identical exterior details/black wheels, white XLT electric configuration, $10,995 price and matching sale location. Preserved each original mileage and URL; no extra distinct vehicle.
- Added older Chicago wheelchair conversion ad at $15,900/16,000 miles to the existing $15,100 Craigslist/dealer group; primary remains the current $15,100 ad. No new distinct qualifying vehicle.

## Used inventory recheck — December 11, 2026

- No newly identified distinct qualifying vehicles. Price changes verified directly on individual marketplace detail pages: Kansas City 2013 XLT Premium, 46,544 mi (VIN NM0KS9CN7DT151059), Cars.com $12,781 (was $12,995), CARFAX $12,980 (was $13,194). Slatington 2013 XL, 49,046 mi (VIN NM0LS7CN9DT142193), VehiSales $8,999 (was $9,426), eBay $9,426 (was $10,426). CarStory also confirms $8,999. Direct dealer website did not load; confirm final asking price and fees with seller. Retained source-specific prices and stable group keys.
- AutoTrader card totals included dealer fees; its three checked base Listing Prices were unchanged. Do not substitute a fee-inclusive result card total for a previously verified base asking price.

## December 13, 2026 vehicle recheck

Added two distinct vans to Review. Both vehicles are listed as gasoline models with no published price. Window descriptions below refer to the factory VIN codes. Confirm current glass and availability with the sellers.

- [2010 XLT cargo van in Tucson, AZ](https://www.jimclicknissan.com/used-Tucson-2010-Ford-Transit+Connect-XLT-NM0LS7DNXAT024096), 42,906 miles, NM0LS7DNXAT024096, stock N405067A. Jim Click Nissan lists a $599 documentation fee. S7D indicates rear glass and solid cargo sides. Nine other source links match the same vehicle. [Driving distance to Santa Cruz](https://www.travelmath.com/drive-distance/from/Tucson%2C%2BAZ/to/Santa%2BCruz%2C%2BCA) is about 832 miles.
- [2012 XLT Premium wagon in Jacksonville, FL](https://arlingtonautosales.com/for-sale/used-ford-transit-connect-xlt-premium-jacksonville-fl/2012-ford-transit-connect-xlt-premium-nm0ks9cn1ct108867), 42,212 miles, NM0KS9CN1CT108867, stock 108867. Arlington Auto Sales describes a one-owner former government vehicle. S9C indicates a window wagon. The [AutosToday listing](https://www.autostoday.com/cars-for-sale/used-cars/listing/NM0KS9CN1CT108867/2012-ford-transit-connect-xlt-wagon-premium-jacksonville-fl) shows a conflicting Texas dealer profile. The dealer's own Jacksonville listing matches the VIN, stock number and mileage. No dealer fee amount was published. [Driving distance to Santa Cruz](https://www.travelmath.com/drive-distance/from/Jacksonville%2C%2BFL/to/Santa%2BCruz%2C%2BCA) is about 2,755 miles.

[Gladstone Auto Sales](https://gladstoneautosales.com/vehicle-details/used-2013-ford-transit-connect-xlt-premium-nm0ks9cn7dt151059-in-kansas-city-mo/) verifies the Kansas City 2013 XLT Premium at $12,781 plus a $399 doc fee, or $13,180 before tax and registration. [Edmunds](https://www.edmunds.com/ford/transit-connect/2013/vin/NM0KS9CN7DT151059/?radius=6000) changed from $12,995 to $12,781. The prior key and other sites' prices are retained. [CarPalace](https://www.carpalace.com/search/used/?tp=used) lists a $599 processing fee. For Chantilly, AutoList shows $12,998 including fees and [CARFAX](https://www.carfax.com/vehicle/NM0LS6BN9CT094480) shows $12,399 including fees. Confirm the total with the dealer.

The [San Antonio electric repost](https://www.craigslist.org/view/d/san-antonio-2010-ford-transit-connect/aOWhBk328RG9H55Mb95sGg) matches the existing Trash VIN at 41,708 miles. The two one-mile Louisville ads and the Tiverton C7090A ad without mileage remain unverified. No new distinct auction match.

## December 14, 2026 vehicle recheck

The initial pass completed 45 of 61 native searches. The access recheck below raised that total to 53. No new distinct qualifying vehicle was verified. Twelve additional listing URLs matched existing VINs. The database retained 35 qualifying Review groups and 20 Trash groups, with 266 source observations including historical rows. Browser-local pins and other actions remain attached to the original group keys.

- [Whitman, MA, 2013 XL](https://carzum.com/customer/buy/vehicle-info/2013-ford-transit-connect-van-nm0ls6an6dt153245), 48,991 miles. Carzüm shows **sale pending with another buyer** at $10,470 including its $475 documentation fee. Other sources do not show a price. The direct link now leads the group.
- [Gladstone Auto Sales](https://gladstoneautosales.com/vehicle-details/used-2013-ford-transit-connect-xlt-premium-nm0ks9cn7dt151059-in-kansas-city-mo/) confirms $12,781 plus $399 for the Kansas City wagon. VehiSales changed from $12,995 to $12,781. Phoenix VIN NM0LS7BN4DT136013 now shows 45,340 miles on both VehiSales and the dealer site, up from the earlier 45,282 on VehiSales. Both prior keys remain saved.
- The dealership listings in Tucson and Jacksonville still have no price. The Tucson S7D VIN indicates factory rear-door glass despite the generic AutosToday title. Tiverton C7090A remains unverified. No one-mile Louisville listing was imported.
- [Morgantown, WV](https://www.govdeals.com/en/asset/5102/7396) still shows 36,338 miles and a $1,750 bid, closing December 17 at 9 a.m. Eastern. See [auction leads](../trackers/pending-auctions.md) for the new Gambier exclusion and missing odometers.

### December 14 access recheck

Ten of twelve searches loaded on retry. Eight were completed, bringing the total to **53 of 61**. Comvoy returned HTTP 403. Magpie Stack displayed six of 522 listings and required membership for the rest. [Six auction trackers](../trackers/pending-auctions.md#december-14-access-recheck) still lacked credible mileage for some lots, including Copart and IronPlanet. No new distinct van qualified. There are now 267 source observations, 35 displayed Review groups and 20 Trash groups.

- The remaining Craigslist searches returned six ads around Minneapolis, five around Philadelphia and none around Anchorage. All seven radius checks are complete. Carvana’s 15 listings were 2016 or newer. Auctions International’s 17 results included only 2016 and 2018 Connects.
- [MyLittleSalesman](https://www.mylittlesalesman.com/all-equipment-for-sale?minyear=2010&maxyear=2013&q=Ford+Transit+Connect) returned five results. [South Beloit 14801399](https://www.mylittlesalesman.com/2013-ford-transit-connect-xlt-with-rear-door-glass-mini-cargo-van-14801399) matches NM0LS7BN7DT136166 at 39,147 miles. The auction description conflicts with the previously checked solid rear doors. The new link joins the existing Trash group. Dixon and both Spokane cards were above 50,000 miles. The remaining result was a part.
- iSeeCars returned 11 known VINs and zero results for the separate Cargo and Wagon searches. The Phoenix listing now agrees with the dealer at 45,340 miles and $12,999. Both mileage keys remain grouped.
- CarStory returned 169 cards across eight pages. Six sub-50,000-mile listings had individual links already saved. Seven other cards had only page fragments and matched existing year, mileage and price combinations. Their mileages were 35,311, 48,767, 24,696, 34,498, 41,053, 41,360 and 42,604. No fragment links were imported. The [Saginaw 2012](https://www.carstory.com/inventory/ford-transit-connect-2012-NM0LS7DN5CT097816?range=2001&zip=11377) and a 2011 XLT on page eight lacked mileage.
