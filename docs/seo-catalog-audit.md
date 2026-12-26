# SolarHome Energy Backup — catalog SEO audit

**Audit date:** 2026-12-26  
**Canonical host:** `https://www.solarhomenergybackup.com`

## What was applied to the catalog

The product route is template-driven across the full approved catalog. Each
product URL receives:

- a product-specific title (trimmed to avoid truncation), description and keyword set;
- a self-referencing canonical URL on the `www` host;
- Open Graph and Twitter metadata using the product's self-hosted primary image;
- `Product` JSON-LD with brand, MPN/SKU, condition, price, availability, gallery
  images, shipping and return-policy references;
- `BreadcrumbList` JSON-LD and contextual category/guide/related-product links;
- a safe fallback description assembled from the catalog specifications when
  editorial copy is not available.

This is the correct way to optimize 1,983 product pages. Semrush cannot run a
separate free campaign for every product, so keyword research is used to set
the category and product naming patterns, while the route template applies the
metadata to every product without inventing claims.

## Live technical checks

Verified against production after the latest deployment:

| Check | Result |
| --- | --- |
| Homepage, shop, priority guides | HTTP 200 |
| Product detail sample | HTTP 200; 11 gallery URLs present; sampled image heads HTTP 200 |
| Sitemap | HTTP 200; 2,109 URLs; canonical `www` host |
| Robots | HTTP 200; allows public pages and references `/sitemap.xml` |
| Merchant feed | HTTP 200; `no-store`; canonical `www` links/images |
| Merchant feed rows | 1,970 items in each US/GB/CA/AU/FR market feed |
| Gallery coverage | 1,770 US rows have additional gallery links; 200 are single-image listings |
| Build | 2,114 routes prerendered; 1,939 photos written; 0 image failures |
| Lint | `pnpm lint` passes |

## Search demand to prioritize

These are the highest-value clusters observed in the authenticated Semrush
Keyword Gap report (US database). Volume and KD are Semrush's generic metrics,
not ranking guarantees:

| Cluster | Keyword | Volume | KD | Intent |
| --- | --- | ---: | ---: | --- |
| Soft starters | soft start | 4.4K | 33% | commercial / informational |
| Portable power | ecoflow river 3 plus portable power station | 3.6K | 42% | informational |
| Portable power | ecoflow river 3 plus | 2.9K | 38% | navigational |
| Home integration | ecoflow smart home panel 3 | 2.4K | 32% | informational |
| Portable power | anker solix s2000 portable power station | 1.9K | 30% | informational |
| Solar | solar kits | 1.6K | 26% | commercial / informational |
| Charging | ecoflow 800w alternator charger | 1.3K | 30% | informational / transactional |
| HVAC | soft start for ac unit | 1.3K | 12% | informational |
| HVAC | soft start for rv ac | 1.3K | 14% | informational |
| Adapters | 50amp to 30amp adapter | 590 | 23% | transactional |

AnswerThePublic supplied the supporting questions used by the guide hub,
including refrigerator sizing during an outage, charging time for 1,000Wh
stations, portable power for camping/home backup, and generator-versus-power-
station comparisons. These belong in guides and category copy rather than being
forced into every product title.

## Backlink findings

The current Semrush backlink snapshot reports 284 referring domains and 326
backlinks, but Authority Score is only 2–3. The profile is heavily concentrated
in `.xyz` (54%) and `.shop` (45%) referring domains, with 99% of referring
domains in the 0–10 Authority Score band and 87% nofollow. Top anchors also
include unrelated SEO/vendor phrases. These are warning signals, not proof that
every link is toxic. Do not disavow blindly; review the referring-domain URLs
and remove only links that are clearly paid, automated, hacked, or unrelated.

## Google Search Console context

The latest available three-month GSC view showed 499 clicks, 15.6K
impressions, 3.2% CTR and average position 15.4. The sitemap submission is
successful with 2,109 discovered pages. Page Indexing still contains historical
redirect/canonical/discovered-not-indexed buckets; Google must recrawl the
current canonical URLs before those counts settle. The correct action is to
keep the single canonical sitemap and monitor the next crawl, not submit
duplicate sitemaps.

## Remaining work that requires external systems

1. Build legitimate editorial links from manufacturer documentation, installer
   resources, relevant trade publications and customer education—not purchased
   bulk links.
2. In Search Console, monitor the next indexing refresh and inspect any new
   URL-specific failures rather than bulk-validating old historical buckets.
3. In Merchant Center, review the remaining 71 not-showing items individually;
   the live feed itself is valid and currently produces 1,970 rows per market.

