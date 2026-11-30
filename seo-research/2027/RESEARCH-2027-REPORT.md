# OneFulfillCenter: 2027 Keyword Research, Gap Analysis and Content Plan

Built 2026-11-28. Market: United States, English, Google Search. Dashboard: `/seo-dashboard/` (tabs listed below). Workbook: `seo-research/2027/OneFulfillCenter-2027-Keyword-Research-2026-11-28.xlsx`.

**Measured** = Google Keyword Planner metrics stored per research run, the Google US page-1 snapshot (27 Nov 2026, 19 keywords) and competitor websites as fetched (28 Nov 2026). **Analyst classification** = intent, funnel, category, clusters, scores, page mapping, gaps and the content plan. **Not available** = organic keyword difficulty, ranking positions, traffic and Search Console data; those fields are blank, never estimated.

## Final deliverables

| # | Deliverable | Result |
|---|---|---|
| 1 | Seed keywords researched | 99 unique brief seeds (102 listed; 3 duplicates). 89 returned volume. 10 returned no volume: fbm fulfillment services, distributed warehousing, freight fulfillment, in house vs 3pl cost, medical supply fulfillment, 3pl vs fulfillment center, fulfillment provider comparison, in house vs outsourced fulfillment, 3pl alternatives, fulfillment center comparison. Seed database total: 740 (incl. round-1 and round-3 seeds). |
| 2 | Expanded keywords discovered | 17,131 unique keywords across 3 research runs (12,227 with exact rounded monthly averages). |
| 3 | Validated long-tail keywords | 4,896 (3+ words, ≤1,000 searches/mo, relevant). Validated keywords overall: 5,825; 10,307 excluded with a reason; 840 competitor-brand terms kept separately. |
| 4 | High-priority keywords | 244 High (provisional score ≥80) + 2,728 Medium-high. |
| 5 | Competitor keyword gaps | 3,179: long-tail 1,628, commercial 895, content 639, missing keyword 17. Weak ranking, CTR and content-update gaps are blocked (no ranking/Search Console data). |
| 6 | Existing pages requiring optimization | 13 (homepage + 12 service pages all have High/Medium-high keywords they don't fully cover). |
| 7 | New blog opportunities | 79 topics: 67 new posts + 12 updates of existing OFC posts. |
| 8 | Topic clusters | 11 pillars (the brief's 10 categories + Returns and reverse logistics). |
| 9 | 2027 blog calendar | Below and in the dashboard's Blog planner tab (with briefs: H1, H2 outline, FAQs, links). |
| 10 | Data source and research date | run-2026-11-27-service-ideas (2026-11-27, English, bucketed); run-2026-11-28-2027-categories (2026-11-28, English, rounded); run-2026-11-28-seed-plan (2026-11-28, All languages, bucketed) |
| 11 | Keyword Planner connection | Collected through the signed-in Keyword Planner interface (exports via Google Sheets). Google Ads API not connected (no developer token); collector ready at `seo-research/2027/kp_api_collect.py`. |
| 12 | Competitor research source | Google US page-1 snapshot + the 8 competitor websites (sitemaps, landing pages, blogs). Organic ranking keywords/positions/traffic: not available (Ahrefs not authorized, no Search Console). |
| 13 | Dashboard components updated | Overview (2027 KPI strip added); new tabs: Keyword research 2027, Seeds, Long-tail explorer, Competitor analysis, Gap analysis, Topic clusters, Blog planner 2027, KP import, Research history. All existing tabs kept. |
| 14 | Database changes | No SQL database exists in this project; storage is versioned JSON: `seo-research/runs/<run>/` (immutable run snapshots: meta.json + rows.json), `seo-research/db/` (seeds.json, blog-status.json, keyword-overrides.json). Dev-only write API at `/api/seo-dashboard/*` (403 in production). No migrations needed. |
| 15 | Limitations / missing credentials | See the Limitations section. |

## What the data says

- **Keyword Planner now returns exact averages.** The 2027 run has rounded monthly averages, 12 monthly values and a competition index (e.g. 'third party logistics provider' 22,200/mo, '3pl services' 2,900/mo). Earlier runs were bucketed ranges; both are kept as history.
- **Most ideas are not 3PL buyers.** 10,307 of 17,131 keywords are excluded (software vendors such as SAP/Oracle, consumer parcel tracking, jobs, equipment and real estate, other countries, distributors).
- **Top commercial terms (High priority):** third party logistics provider (22,200), third party logistics companies (6,600), 3pl logistics company (6,600), third party warehousing companies (6,600), 3pl companies (6,600), logistics provider (22,200), 3pl third party logistics provider (22,200), amazon fulfillment companies (14,800), 3rd party logistics companies (6,600), 3 party logistics companies (6,600), third party logistics 3pl company (6,600), 3pl company (1K-10K), warehousing services (1K-10K), cross docking services (1K-10K).
- **Freight-carrier searches** ('ltl shipping services' 6,600/mo, 'ltl trucking companies' 1,900/mo) are scored low-relevance: OneFulfillCenter arranges LTL for B2B orders but is not a carrier.
- **'Near me' and city terms** are capped at Medium until a facility or Google Business Profile is confirmed; only Kissimmee/Orlando is verified.
- **Competitors:** none of the 8 sites has a cross-docking service page (OFC does). Most have pricing, integration (Shopify), industry, location and comparison pages that OFC lacks — the source of the 895 commercial gaps. ShipMonk and ShipNetwork run 'vs' pages; Red Stag, ShipMonk and ShipNetwork publish calculators.

## Topic clusters

| Pillar | Pillar page | Primary keyword | Validated | High/Med-high | Coverage (mapped / in copy) |
|---|---|---|---|---|---|
| 3PL and third-party logistics | Homepage | 3pl services (2,900) | 694 | 304 | 61% / 29% |
| Amazon FBA and FBM | Amazon FBA Prep | amazon fba prep services (100-1K) | 510 | 454 | 85% / 39% |
| Ecommerce fulfillment | Ecommerce Fulfillment | ecommerce fulfillment services (1,600) | 694 | 605 | 81% / 27% |
| Warehousing and storage | Warehousing | warehousing services (1K-10K) | 706 | 494 | 93% / 26% |
| Shipping and logistics | NEW: Shipping & carrier rates (current URL redirects) | ecommerce shipping (390) | 623 | 209 | 0% / 0% |
| Warehouse management and technology | Warehousing | inventory tracking (880) | 1416 | 80 | 21% / 1% |
| Fulfillment costs and pricing | NEW: 3PL Pricing | 3pl pricing (70) | 446 | 204 | 0% / 0% |
| Industry-specific fulfillment | NEW: Industry pages (validate) | apparel fulfillment (260) | 84 | 44 | 0% / 0% |
| B2B, B2C and omnichannel | B2B Fulfillment | b2b fulfillment (260) | 150 | 116 | 87% / 36% |
| Comparison and buying guides | Comparison / alternatives page | best 3pl companies (480) | 282 | 266 | 87% / 38% |
| Returns and reverse logistics | Returns Management | returns processing (100-1K) | 220 | 148 | 75% / 31% |

## Scoring model (100 points)

Intent & commercial relevance 30 · Organic keyword difficulty 25 · Search volume 20 · Business relevance 15 · Conversion potential 10. Keyword difficulty is unavailable, so it scores 0/25 and is flagged; the priority class uses the provisional score (the 75 scorable points rescaled to 100). Every keyword's points and explanation are in the dashboard's keyword drawer.

## 2027 blog calendar

79 topics, about 7 a month. Fewer than 8–10/month because keyword variations with the same search intent are merged into one article and topics with no Keyword Planner data were dropped. Word counts are format defaults (no SERP content crawl).

| Publish | Title | Primary keyword | Searches/mo | Action |
|---|---|---|---|---|
| 2027-01-05 | LTL Shipping Costs: How LTL Freight Is Priced | ltl quote | 2,400 | New post |
| 2027-01-09 | Amazon FBA Fees in 2027: A Complete Breakdown | amazon fba cost | 2,400 | New post |
| 2027-01-13 | Auto Parts Fulfillment and Warehousing: Handling SKUs, Bulky Items and Fitment | auto parts warehousing | 5,400 | Update existing post |
| 2027-01-17 | Best 3PL Companies in 2027 and How to Compare Them | top 3pl companies | 480 | New post |
| 2027-01-21 | Amazon FBA Fee Calculator: How to Estimate Your Real Costs | fba fee calculator | 590 | New post |
| 2027-01-25 | Dimensional Weight Explained: How DIM Pricing Changes Your Shipping Bill | dimensional weight calculator | 1K-10K | New post |
| 2027-01-28 | Warehousing Costs in 2027: Storage, Handling and Pricing Models | warehouse prices | 720 | New post |
| 2027-02-05 | What Is an FNSKU and How to Print FNSKU Labels | amazon fnsku barcode | 10K-100K | New post |
| 2027-02-09 | FBA vs FBM: Which Amazon Fulfillment Method Is Right for You? | fba vs fbm | 100-1K | New post |
| 2027-02-13 | Overflow Storage: What to Do When You've Outgrown Your Warehouse | overflow warehouse | 100-1K | New post |
| 2027-02-17 | Inventory Carrying Costs: Formula, Benchmarks and How to Lower Them | carrying cost | 720 | New post |
| 2027-02-21 | Inventory Tracking Methods: Barcodes, RFID and Real-Time Visibility | inventory tracking | 880 | New post |
| 2027-02-25 | Warehouse Automation in 2027: What It Means for Outsourced Fulfillment | warehouse robotics | 1,900 | Update existing post |
| 2027-02-28 | Warehouse Picking Methods: Zone, Batch and Wave Picking Compared | order picking | 720 | New post |
| 2027-03-05 | 3PL vs 4PL vs 5PL: What's the Difference? | 3pl vs 4pl | 100-1K | New post |
| 2027-03-09 | In-House vs Outsourced Fulfillment: Cost, Control and Speed Compared | in house order fulfillment | 210 | New post |
| 2027-03-13 | Amazon Multi-Channel Fulfillment (MCF): Fees and Alternatives | multichannel fulfillment amazon | 390 | New post |
| 2027-03-17 | What Is a 3PL? Third-Party Logistics Explained | what is a 3pl | 1K-10K | New post |
| 2027-03-21 | Best Ecommerce Fulfillment Companies in 2027 | best ecommerce fulfillment services | 90 | New post |
| 2027-03-25 | Marketplace Fulfillment: Selling on Amazon, Walmart and TikTok Shop with One 3PL | tiktok shop fulfillment | 100-1K | New post |
| 2027-03-28 | LTL vs FTL Shipping: Which Is Right for Your Freight? | ftl ltl | 390 | New post |
| 2027-04-05 | Ecommerce Inventory Management: Methods, Metrics and Mistakes | inventory management for ecommerce | 100-1K | Update existing post |
| 2027-04-09 | Apparel Fulfillment: What Fashion Brands Need from a 3PL | apparel fulfillment | 260 | Update existing post |
| 2027-04-13 | Ecommerce Fulfillment Costs: What Fulfillment Services Charge in 2027 | cost fulfillment | 170 | New post |
| 2027-04-17 | Subscription Box Fulfillment: Process, Costs and Choosing a Partner | subscription box fulfillment cost | 10-100 | New post |
| 2027-04-21 | EDI Compliance for Retail Suppliers: 850, 856 and 810 Explained | edi compliance | 100-1K | New post |
| 2027-04-25 | FBA Replenishment: How to Stay In Stock Without High Storage Fees | amazon inventory management | 390 | New post |
| 2027-04-28 | Best Fulfillment Services for Shopify Stores | best 3pl for shopify | 40 | New post |
| 2027-05-05 | Supplement Fulfillment: Lot Control, Expiry Dates and Compliance | supplement fulfillment | 110 | New post |
| 2027-05-09 | FBA Returns: Fees, Restocking and How Returns Processing Works | fba return fees | 10-100 | New post |
| 2027-05-13 | Best FBA Prep Centers in the USA | best prep center in usa | 10-100 | New post |
| 2027-05-17 | Best Reverse Logistics Companies and How to Choose One | top reverse logistics companies | 10-100 | New post |
| 2027-05-21 | What Is a Fulfillment Center and How Does It Work? | what is a fulfillment center | 1K-10K | New post |
| 2027-05-25 | What Is Last-Mile Delivery? Costs, Challenges and Options | last mile logistics | 720 | New post |
| 2027-05-28 | Pallet Storage Costs: What You'll Pay per Pallet per Month | pallet storage cost | 10-100 | New post |
| 2027-06-05 | What Is Cross Docking? How It Works and When It Saves Money | what is cross docking | 1K-10K | New post |
| 2027-06-09 | Amazon FBA Alternatives: Other Ways to Fulfill Amazon Orders | amazon fba alternatives | 40 | New post |
| 2027-06-13 | How Much Does a 3PL Cost? 2027 Pricing Guide | 3pl costs | 90 | New post |
| 2027-06-17 | Pick and Pack Fees Explained: What You'll Pay per Order | pick and pack costs | 10-100 | New post |
| 2027-06-21 | Amazon FBA Storage Fees and Capacity Limits: How to Plan Inventory | amazon storage limits | 10-100 | New post |
| 2027-06-25 | Beauty and Cosmetics Fulfillment: Lot Tracking, Kitting and Retail Compliance | cosmetics fulfillment | 110 | Update existing post |
| 2027-06-28 | Kitting Fees: What a Kitting Service Costs and Why | kitting fee | 10-100 | New post |
| 2027-07-05 | Best Fulfillment Companies for Small Businesses and Startups | best 3pl for small business | 90 | Update existing post |
| 2027-07-09 | Home Goods and Furniture Fulfillment: Bulky Items Without the Damage | ltl furniture shipping | 110 | New post |
| 2027-07-13 | What Is a WMS, and Do You Need One If You Use a 3PL? | 3pl wms | 390 | New post |
| 2027-07-17 | Electronics Fulfillment: Serial Tracking, Security and Returns | electronics fulfillment | 70 | New post |
| 2027-07-21 | FBA vs 3PL: When to Use Amazon Fulfillment and When to Use a 3PL | fba vs 3pl | 10-100 | New post |
| 2027-07-25 | Ecommerce Shipping Costs: How to Lower What You Pay per Order | ecommerce shipping rates | 40 | New post |
| 2027-07-28 | Fulfillment Cost Calculator: Estimate Your Real Cost per Order | 3pl cost calculator | 10-100 | New post |
| 2027-08-05 | 3PL Pricing Models: Per-Order, Per-Pallet and Activity-Based Pricing | 3pl pricing model | 10-100 | New post |
| 2027-08-09 | Fulfillment Center vs Warehouse vs 3PL: Which Do You Need? | fulfillment center vs warehouse | 10-100 | New post |
| 2027-08-13 | What Is Amazon FBM? Fulfilled by Merchant Explained | amazon fbm meaning | 140 | New post |
| 2027-08-17 | What Is Reverse Logistics? Process, Types, Costs and Examples | reverse logistics meaning | 100-1K | New post |
| 2027-08-21 | Dropshipping vs 3PL Fulfillment: Which Model Fits Your Store? | dropshipping vs 3pl | 10-100 | New post |
| 2027-08-25 | Shipping Automation for Ecommerce: Rules, Labels and Carrier Selection | shipping automation | 50 | New post |
| 2027-08-28 | Retail Chargebacks and Routing Guides: How Suppliers Avoid Penalties | retail chargebacks | 10-100 | New post |
| 2027-09-05 | FBA Prep Center Pricing: What Prep Services Cost | fba prep pricing | 10 | New post |
| 2027-09-09 | Shipping Rate Shopping: How Multi-Carrier Rates Cut Ecommerce Costs | parcel rate shopping | 10 | New post |
| 2027-09-13 | What Is a 3PL Warehouse? How Third-Party Warehousing Works | what is a 3pl warehouse | 100-1K | New post |
| 2027-09-17 | Shopify Order Fulfillment: Options, Costs and When to Use a 3PL | shopify fulfillment costs | 10 | New post |
| 2027-09-21 | Amazon FBA Prep Requirements: Labeling, Polybagging and Packaging | amazon fba packaging | 50 | New post |
| 2027-09-25 | Ecommerce Fulfillment Best Practices for 2027 | order fulfillment strategies | 30 | Update existing post |
| 2027-09-28 | What Is Kitting? Kitting vs Assembly vs Bundling | what is kitting | 100-1K | New post |
| 2027-10-05 | What Is B2B Fulfillment? B2B vs B2C Fulfillment Explained | what is b2b fulfillment | 10-100 | New post |
| 2027-10-09 | What Is Pick and Pack? How It Works in a Fulfillment Center | what is pick and pack | 100-1K | New post |
| 2027-10-13 | Distributed Warehousing: Splitting Inventory Across Multiple Warehouses | multi warehouse | 20 | New post |
| 2027-10-17 | How to Send Inventory to Amazon FBA (Step-by-Step) | how to send inventory to fba | 10-100 | New post |
| 2027-10-21 | Multichannel vs Omnichannel Fulfillment: What's the Difference? | omnichannel fulfillment strategy | 40 | New post |
| 2027-10-25 | What Is Ecommerce Fulfillment? Process, Models and Costs | what is ecommerce fulfillment | 100-1K | Update existing post |
| 2027-10-28 | Returns Management vs Reverse Logistics: What's the Difference? | what is return logistics | 10-100 | New post |
| 2027-11-05 | The Order Fulfillment Process: 7 Steps from Order to Delivery | what is order fulfillment | 100-1K | Update existing post |
| 2027-11-09 | How Does a 3PL Work? What a 3PL Does, Step by Step | what do 3pls do | 10-100 | New post |
| 2027-11-13 | Ecommerce Returns Process: How to Handle Returns Efficiently | order return process | 10-100 | Update existing post |
| 2027-11-17 | What Is an FBA Prep Center and Do You Need One? | what is fba prep | 10-100 | New post |
| 2027-11-21 | Inventory Replenishment: Methods, Reorder Points and Safety Stock | store replenishment process | 10-100 | New post |
| 2027-11-25 | How to Choose a 3PL: 15 Questions to Ask Before You Sign | how to choose a 3pl | 10-100 | Update existing post |
| 2027-11-28 | Public vs Private vs Contract Warehousing: Which Fits Your Business? | types of public warehouse | 10-100 | New post |
| 2027-12-05 | What Is Retail Fulfillment? Store Replenishment and Compliance | what is retail fulfillment | 10-100 | New post |
| 2027-12-09 | When Should You Outsource Fulfillment to a 3PL? | benefits of 3pl | 10-100 | Update existing post |

## Limitations

- **Google Keyword Planner (UI export):** Connected via signed-in browser. Collected through the Keyword Planner interface and exported to Google Sheets; every run is stored with its settings.
- **Google Ads API (KeywordPlanIdeaService):** Not connected. Needs GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET, GOOGLE_ADS_REFRESH_TOKEN, GOOGLE_ADS_LOGIN_CUSTOMER_ID and GOOGLE_ADS_CUSTOMER_ID. Collector: seo-research/2027/kp_api_collect.py.
- **Google Search Console:** Not connected. No property access in this session. Blocks gap types 2 (weak ranking), 6 (CTR) and 7 (content update), and current-ranking fields.
- **Ahrefs / third-party SEO database:** Not authorized. Needs authorization via /mcp. Blocks organic keyword difficulty, competitor ranking keywords, traffic estimates.
- Volumes from earlier runs are bucketed (e.g. 50 = 10–100); the 2027 run's rounded averages replace them where available. Plan run language was 'All languages'.
- Seed attribution for idea exports is the closest seed in the same search (Keyword Planner does not report which seed produced an idea).
- Long-tail gap check compares keywords with the service-page copy in `src/data/serviceLandings.ts`, not the rendered live page.
- Editing (seeds, statuses, categories, imports, rebuild) works in local development only; the deployed page is read-only and publicly reachable (noindex).

## How to update

1. Collect: Keyword Planner export → dashboard 'KP import' tab (or `kp_api_collect.py` once API credentials exist). Each import is a new run.
2. Rebuild: 'Research history' → Rebuild, or `python3 seo-research/2027/build_2027.py`.
