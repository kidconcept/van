# Findings

[Database](database.json) — Review, Pinned and Trash, plus reviewed duplicate groups. Each original listing retains its six original fields plus optional `vin`. The web view groups exact matches and reviewed cross-site duplicates into one row with numbered alternate links. Pin, Trash and Delete are browser-local actions; existing saved actions on merged aliases are retained.

[View the web application](https://kidconcept.github.io/van/) · [Duplicate review procedure](../trackers/README.md#duplicate-review-required-for-every-search-run)

## Window-configuration audit — December 10, 2026

Reviewed all 11 previously trashed distinct vehicles (56 source listings) against their matched VIN body codes. Two S7C vans were incorrectly labeled as lacking rear glass by a marketplace:

- [2013 XL, Slatington, PA](https://ssl-kyleskarssalesandservicecom.dcs-cms.com/vdp/24409960/Used-2013-Ford-Transit-Connect-1146-XL-wrear-door-privacy-glass-for-sale-in-Slatington-PA-18080), VIN NM0LS7CN9DT142193: dealer explicitly describes rear-door privacy glass.
- [2011 XL, Fitchburg, MA](https://www.edmunds.com/used-ford-transit-connect-fitchburg-ma/), VIN NM0LS7CN6BT058541: listed with rear glass, consistent with the Ford S7C factory code.

Both complete listing groups were restored to Review. Nine existing solid-rear-door groups remain in Trash; the 2013 Rockwall, TX XL (NM0LS7AN4DT167439, S7A) was moved there. CNG/electric groups remain excluded, independent of their window configuration. See [the VIN guidelines](../AGENTS.md#window-configuration-and-fuel-type-review).
