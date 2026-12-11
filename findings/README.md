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
