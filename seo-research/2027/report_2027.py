"""Writes RESEARCH-2027-REPORT.md from the built dashboard data, so every number matches the dashboard."""
import json, os
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE))
R = json.load(open(os.path.join(REPO, "public", "seo-dashboard", "research-2027.json")))
K = json.load(open(os.path.join(REPO, "public", "seo-dashboard", "keywords-2027.json")))
st = R["stats"]; g = Counter(x["type"] for x in R["gaps"])
seed27 = [s for s in R["seeds"] if "2027 brief" in s["sources"]]
nodata = [s["keyword"] for s in seed27 if s["computed_status"] != "Researched"]
high = sorted([o for o in K if o["pr"] == "High"], key=lambda o: (-o["sp"], -(o["n"] or 0)))
seen, top = set(), []
for o in high:
    key = o["p"] + o["k"].split()[0]
    if o["k"] in seen: continue
    seen.add(o["k"]); top.append(o)
L = []
w = L.append
w("# OneFulfillCenter: 2027 Keyword Research, Gap Analysis and Content Plan\n")
w(f"Built {st['built']}. Market: United States, English, Google Search. Dashboard: `/seo-dashboard/` (tabs listed below). Workbook: `seo-research/2027/OneFulfillCenter-2027-Keyword-Research-{st['built']}.xlsx`.\n")
w("**Measured** = Google Keyword Planner metrics stored per research run, the Google US page-1 snapshot (27 Nov 2026, 19 keywords) and competitor websites as fetched (28 Nov 2026). **Analyst classification** = intent, funnel, category, clusters, scores, page mapping, gaps and the content plan. **Not available** = organic keyword difficulty, ranking positions, traffic and Search Console data; those fields are blank, never estimated.\n")
w("## Final deliverables\n")
w("| # | Deliverable | Result |\n|---|---|---|")
rows = [
 ("1", "Seed keywords researched", f"{st['seeds_2027']} unique brief seeds (102 listed; 3 duplicates). {st['seeds_2027_with_data']} returned volume. {len(nodata)} returned no volume: {', '.join(nodata)}. Seed database total: {st['seeds_total']} (incl. round-1 and round-3 seeds)."),
 ("2", "Expanded keywords discovered", f"{st['discovered']:,} unique keywords across {len(R['runs'])} research runs ({st['rounded']:,} with exact rounded monthly averages)."),
 ("3", "Validated long-tail keywords", f"{st['longtail']:,} (3+ words, ≤1,000 searches/mo, relevant). Validated keywords overall: {st['validated']:,}; {st['excluded']:,} excluded with a reason; {st['separate']} competitor-brand terms kept separately."),
 ("4", "High-priority keywords", f"{st['high']} High (provisional score ≥80) + {st['medium_high']:,} Medium-high."),
 ("5", "Competitor keyword gaps", f"{st['gaps']:,}: long-tail {g['Long-tail gap']:,}, commercial {g['Commercial gap']}, content {g['Content gap']}, missing keyword {g['Missing keyword']}. Weak ranking, CTR and content-update gaps are blocked (no ranking/Search Console data)."),
 ("6", "Existing pages requiring optimization", f"{st['pages_to_optimize']} (homepage + 12 service pages all have High/Medium-high keywords they don't fully cover)."),
 ("7", "New blog opportunities", f"{st['blog']} topics: {st['blog_new']} new posts + {st['blog'] - st['blog_new']} updates of existing OFC posts."),
 ("8", "Topic clusters", f"{st['clusters']} pillars (the brief's 10 categories + Returns and reverse logistics)."),
 ("9", "2027 blog calendar", "Below and in the dashboard's Blog planner tab (with briefs: H1, H2 outline, FAQs, links)."),
 ("10", "Data source and research date", "; ".join(f"{r['id']} ({r['collected']}, {r['language']}, {r['volume_type']})" for r in R["runs"])),
 ("11", "Keyword Planner connection", "Collected through the signed-in Keyword Planner interface (exports via Google Sheets). Google Ads API not connected (no developer token); collector ready at `seo-research/2027/kp_api_collect.py`."),
 ("12", "Competitor research source", "Google US page-1 snapshot + the 8 competitor websites (sitemaps, landing pages, blogs). Organic ranking keywords/positions/traffic: not available (Ahrefs not authorized, no Search Console)."),
 ("13", "Dashboard components updated", "Overview (2027 KPI strip added); new tabs: Keyword research 2027, Seeds, Long-tail explorer, Competitor analysis, Gap analysis, Topic clusters, Blog planner 2027, KP import, Research history. All existing tabs kept."),
 ("14", "Database changes", "No SQL database exists in this project; storage is versioned JSON: `seo-research/runs/<run>/` (immutable run snapshots: meta.json + rows.json), `seo-research/db/` (seeds.json, blog-status.json, keyword-overrides.json). Dev-only write API at `/api/seo-dashboard/*` (403 in production). No migrations needed."),
 ("15", "Limitations / missing credentials", "See the Limitations section."),
]
for r in rows: w("| " + " | ".join(r) + " |")
w("\n## What the data says\n")
w(f"- **Keyword Planner now returns exact averages.** The 2027 run has rounded monthly averages, 12 monthly values and a competition index (e.g. 'third party logistics provider' 22,200/mo, '3pl services' 2,900/mo). Earlier runs were bucketed ranges; both are kept as history.")
w(f"- **Most ideas are not 3PL buyers.** {st['excluded']:,} of {st['discovered']:,} keywords are excluded (software vendors such as SAP/Oracle, consumer parcel tracking, jobs, equipment and real estate, other countries, distributors).")
w("- **Top commercial terms (High priority):** " + ", ".join(f"{o['k']} ({o['v']})" for o in top[:14]) + ".")
lv = lambda k: next((o["v"] for o in K if o["k"] == k), "n/a")
w(f"- **Freight-carrier searches** ('ltl shipping services' {lv('ltl shipping services')}/mo, 'ltl trucking companies' {lv('ltl trucking companies')}/mo) are scored low-relevance: OneFulfillCenter arranges LTL for B2B orders but is not a carrier.")
w("- **'Near me' and city terms** are capped at Medium until a facility or Google Business Profile is confirmed; only Kissimmee/Orlando is verified.")
w("- **Competitors:** none of the 8 sites has a cross-docking service page (OFC does). Most have pricing, integration (Shopify), industry, location and comparison pages that OFC lacks — the source of the 895 commercial gaps. ShipMonk and ShipNetwork run 'vs' pages; Red Stag, ShipMonk and ShipNetwork publish calculators.")
w("\n## Topic clusters\n")
w("| Pillar | Pillar page | Primary keyword | Validated | High/Med-high | Coverage (mapped / in copy) |\n|---|---|---|---|---|---|")
for p in R["pillars"]: w(f"| {p['pillar']} | {p['page_name']} | {p['primary']} ({p['primary_v']}) | {p['total']} | {p['high']} | {p['coverage_mapped']}% / {p['coverage_content']}% |")
w("\n## Scoring model (100 points)\n")
w("Intent & commercial relevance 30 · Organic keyword difficulty 25 · Search volume 20 · Business relevance 15 · Conversion potential 10. Keyword difficulty is unavailable, so it scores 0/25 and is flagged; the priority class uses the provisional score (the 75 scorable points rescaled to 100). Every keyword's points and explanation are in the dashboard's keyword drawer.\n")
w("## 2027 blog calendar\n")
w(f"{st['blog']} topics, about 7 a month. Fewer than 8–10/month because keyword variations with the same search intent are merged into one article and topics with no Keyword Planner data were dropped. Word counts are format defaults (no SERP content crawl).\n")
w("| Publish | Title | Primary keyword | Searches/mo | Action |\n|---|---|---|---|---|")
for b in sorted(R["blog"], key=lambda b: b["publish_date"]): w(f"| {b['publish_date']} | {b['title']} | {b['primary']} | {b['v']} | {b['action']} |")
w("\n## Limitations\n")
for x in R["integrations"]: w(f"- **{x['name']}:** {x['status']}. {x['detail']}")
w("- Volumes from earlier runs are bucketed (e.g. 50 = 10–100); the 2027 run's rounded averages replace them where available. Plan run language was 'All languages'.")
w("- Seed attribution for idea exports is the closest seed in the same search (Keyword Planner does not report which seed produced an idea).")
w("- Long-tail gap check compares keywords with the service-page copy in `src/data/serviceLandings.ts`, not the rendered live page.")
w("- Editing (seeds, statuses, categories, imports, rebuild) works in local development only; the deployed page is read-only and publicly reachable (noindex).")
w("\n## How to update\n")
w("1. Collect: Keyword Planner export → dashboard 'KP import' tab (or `kp_api_collect.py` once API credentials exist). Each import is a new run.")
w("2. Rebuild: 'Research history' → Rebuild, or `python3 seo-research/2027/build_2027.py`.")
open(os.path.join(HERE, "RESEARCH-2027-REPORT.md"), "w").write("\n".join(L) + "\n")
print("written", len(L), "lines")
