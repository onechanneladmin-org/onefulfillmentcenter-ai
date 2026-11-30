import json, re
from seeds_data import SOURCES, GROUPS, SEEDS

DATE = "2026-11-28"
INTENT = {"C": "Commercial investigation", "T": "Transactional", "I": "Informational", "P": "Comparison", "N": "Navigational (brand)", "L": "Local commercial"}
COMP_NAME = {"FLOW": "Flowspace", "STORD": "Stord", "SB": "ShipBob", "SM": "ShipMonk", "DCL": "DCL Logistics", "RYDER": "Ryder", "SC": "Saddle Creek",
             "RS": "Red Stag Fulfillment", "AMZ": "AMZ Prep", "PP": "Prep Prime"}
AC = json.load(open("autocomplete-2026-11-28.json"))

# Autocomplete suggestions kept as new seeds: suggestion -> (group, subcategory, intent, priority, relevance, note)
AC_KEEP = {
 "3pl services in usa for amazon": ("fba", "Customer language", "C", "High", 10, ""),
 "3pl company in usa": ("home", "Geography", "C", "High", 10, ""),
 "third party logistics warehouse": ("wh", "Provider modifier", "C", "High", 10, ""),
 "fulfillment services for ecommerce": ("ecom", "Service modifier", "C", "High", 10, ""),
 "order fulfillment services for small business": ("sol", "Customer fit", "C", "High", 10, "Ecommerce Fulfillment"),
 "order fulfillment services usa": ("home", "Geography", "C", "High", 10, ""),
 "product fulfillment services": ("core", "Service modifier", "C", "Medium", 9, ""),
 "ecommerce fulfillment warehouse": ("ecom", "Facility", "C", "High", 10, ""),
 "dtc fulfillment services": ("ecom", "DTC", "T", "High", 10, ""),
 "dtc fulfillment center": ("ecom", "DTC", "C", "Medium", 10, ""),
 "dtc order fulfillment": ("ecom", "DTC", "C", "Medium", 10, ""),
 "shopify fulfillment services": ("ecom", "Platform", "T", "High", 9, "Confirm Shopify integration"),
 "b2b fulfillment center": ("b2b", "Facility", "C", "Medium", 10, ""),
 "b2b fulfillment companies": ("b2b", "Provider modifier", "T", "High", 10, ""),
 "b2b order fulfillment services": ("b2b", "Process", "T", "High", 10, ""),
 "wholesale fulfillment center": ("b2b", "Wholesale", "C", "Medium", 10, ""),
 "fba prep logistics": ("fba", "Service modifier", "C", "Medium", 9, ""),
 "fba prep center florida": ("geo", "State", "L", "High", 9, "Kissimmee FL is the only verified address"),
 "fba prep center texas": ("geo", "State", "L", "Medium", 7, "Verify facility"),
 "fba prep center california": ("geo", "State", "L", "Medium", 7, "Verify facility"),
 "amazon prep center tax free state": ("fba", "Customer language", "C", "Medium", 8, "Sales-tax-driven search; OFC's FL location is not a no-sales-tax state for this purpose - check before targeting"),
 "amazon prep center florida": ("geo", "State", "L", "High", 9, ""),
 "amazon prep center usa": ("fba", "Geography", "C", "High", 10, ""),
 "amazon fnsku labeling service": ("fba", "Labeling", "T", "High", 10, ""),
 "outsource warehousing and distribution": ("wh", "Outsourcing", "C", "High", 10, ""),
 "third party warehousing and distribution": ("wh", "Provider modifier", "C", "High", 10, ""),
 "third party warehousing services": ("wh", "Provider modifier", "T", "High", 10, ""),
 "third party warehouse for amazon": ("fba", "Storage", "C", "High", 10, "Core value proposition"),
 "third party warehouse in usa": ("wh", "Geography", "C", "High", 10, ""),
 "3pl kitting services": ("kit", "Provider modifier", "T", "High", 10, ""),
 "pick and pack warehouse services": ("pp", "Facility", "T", "High", 10, ""),
 "reverse logistics service providers": ("rl", "Provider modifier", "T", "High", 10, ""),
 "reverse logistics companies in usa": ("rl", "Geography", "T", "High", 10, ""),
 "returns management company": ("rm", "Provider modifier", "T", "High", 9, ""),
 "returns management solutions": ("rm", "Solution modifier", "C", "Medium", 8, "Software-leaning"),
 "cross docking warehouse near me": ("geo", "Proximity", "L", "Medium", 8, ""),
 "cross dock warehouse dallas tx": ("geo", "City", "L", "Low", 7, "Verify DFW facility"),
 "warehouse overflow storage": ("is", "Overflow", "C", "High", 10, ""),
 "omnichannel fulfillment solutions": ("home", "Positioning", "C", "Medium", 9, ""),
 "3pl pricing calculator": ("cost", "Tools", "C", "Medium", 9, ""),
 "3pl pricing structure": ("cost", "Pricing", "I", "Medium", 9, ""),
 "3pl cost per pallet": ("cost", "Storage", "C", "High", 10, ""),
 "3pl cost per unit": ("cost", "Pricing", "C", "Medium", 10, ""),
 "3pl cost per order": ("cost", "Pricing", "C", "High", 10, ""),
 "fba prep center cost": ("cost", "FBA", "C", "High", 10, ""),
 "warehouse storage cost per cubic foot": ("cost", "Storage", "C", "Medium", 9, ""),
 "warehouse storage cost per month": ("cost", "Storage", "C", "Medium", 9, ""),
 "3pl for amazon": ("sol", "Customer fit", "C", "High", 10, "Amazon FBA Prep"),
 "3pl for tiktok shop": ("sol", "Customer fit", "C", "Medium", 8, "Ecommerce Fulfillment - confirm TikTok Shop integration"),
 "3pl for ecommerce": ("sol", "Customer fit", "C", "High", 10, "Ecommerce Fulfillment"),
 "fulfillment for walmart": ("ecom", "Marketplace", "C", "Medium", 8, "Mixed with Walmart's own WFS program"),
 "fulfillment for target": ("ret", "Retailer type", "C", "Low", 7, "Retailer-compliance angle"),
 "3pl vs warehouse": ("cmp", "Facility", "P", "Medium", 9, ""),
 "3pl vs distributor": ("cmp", "Provider type", "P", "Low", 7, ""),
 "best 3pl companies in usa": ("cmp", "Listicle", "P", "High", 10, ""),
 "best 3pl in usa": ("cmp", "Listicle", "P", "High", 10, ""),
 "3pl warehouse near me": ("geo", "Proximity", "L", "High", 8, ""),
 "3pl fulfillment near me": ("geo", "Proximity", "L", "Medium", 8, ""),
 "3pl in california": ("geo", "State", "L", "Medium", 7, ""),
 "3pl in dallas": ("geo", "City", "L", "Medium", 8, ""),
 "how to choose a 3pl provider": ("info", "Selection", "I", "High", 10, ""),
 "what is a 3pl company": ("info", "Definition", "I", "Medium", 9, ""),
 "what is a 3pl provider": ("info", "Definition", "I", "Medium", 9, ""),
 "omnichannel fulfillment software": ("soft", "Platform", "C", "Low", 4, "Software intent"),
 "3pl edi integration": ("soft", "Integrations", "C", "Medium", 7, ""),
 "shopify fulfillment network": ("comp", "Competing program", "N", "Low", 5, "Shopify's own network - competing option"),
 "walmart fulfillment services": ("comp", "Competing program", "N", "Low", 4, "Walmart's own WFS - competing option, not an OFC service"),
}

# Removal rules for the quality-control report
RULES = [
 (r"\b(jobs?|careers?|hiring|associate|job description|glassdoor|salary|from home)\b", "Job search"),
 (r"\b(login|tracking|phone number|customer service|data breach|ceo|inc|llc|ltd|pvt|private limited)\b", "Navigational / account lookup for another company"),
 (r"\b(uk|india|uae|pakistan|malaysia|dubai|canada|germany|south africa|mississauga|bangalore|winnipeg|ontario|baku|costa rica|europe|china|chipping norton|stoney creek)\b", "Outside the US market"),
 (r"\b(nc ii|nc2|tesda|assessment|training|certification|course|hsn code)\b", "Training / certification / tax code"),
 (r"\b(minecraft|fs25|foam|forklift|forks|forestry|mulcher|mats|wrestling|3play|3place|3plus|shopmonkey|keeta|peptides|bins|boxes|shed|racks|shelves|ideas|container)\b", "Unrelated product or term"),
 (r"\b(for sale|template|excel|reddit|analyst|agreement|meaning in|adalah|là gì|spanish)\b", "Template, job role, forum or language query"),
 (r"\b(api|status|create|app)\b", "Platform/software feature lookup"),
 (r"\bmagazine\b|people magazine|time magazine|selden", "Publishing subscription fulfillment - different industry"),
 (r"\b(bip|black american|african|tether|fa in aba|fbs vs fcs|aba)\b", "Unrelated acronym (not Amazon FBA)"),
 (r"walmart warehousing|amazon warehouse (near|close|closest)|closest amazon warehouse|sam's club|nordstrom|macy's|po box|whiteland|coatesville|alburtis|vz drive", "Retailer's own facility / consumer lookup"),
]
def removal_reason(s):
    for pat, why in RULES:
        if re.search(pat, s, re.I): return why
    return None

def parse():
    rows = []
    for g, text in SEEDS.items():
        sheet, cat, service, cust, prob, page = GROUPS[g]
        for line in text.strip().split("\n"):
            parts = [p.strip() for p in line.split("|")] + [""] * 8
            kw, sub, it, pri, rel, src, note, extra = parts[:8]
            if g in ("prob", "sol"):  # extra = associated service / target page
                svc = extra or service; tgt = extra or page
            else:
                svc, tgt = service, page
            src_url = SOURCES.get(src, "") if src else "Analyst seed from service terminology"
            comp = next((v for k, v in COMP_NAME.items() if src == k or src.startswith(k + "-")), "")
            rows.append(dict(keyword=kw.lower(), group=g, sheet=sheet, category=cat, subcategory=sub, service=svc, intent=INTENT[it],
                             customer=cust, problem=(kw if g == "prob" else prob), competitor=comp, source=src or "Analyst", source_url=src_url,
                             target=tgt, relevance=int(rel), priority=pri, notes=note, origin="Curated"))
    for s, (g, sub, it, pri, rel, note) in AC_KEEP.items():
        sheet, cat, service, cust, prob, page = GROUPS[g]
        svc = note if g == "sol" and note else service
        tgt = note if g == "sol" and note else page
        rows.append(dict(keyword=s, group=g, sheet=sheet, category=cat, subcategory=sub, service=svc, intent=INTENT[it], customer=cust,
                         problem=prob, competitor="", source="AC", source_url=SOURCES["AC"], target=tgt, relevance=rel, priority=pri,
                         notes=("" if g == "sol" else note), origin="Google autocomplete"))
    return rows

rows = parse()
# Related variations from autocomplete (kept suggestions only, excluding the keyword itself)
for r in rows:
    vs = []
    for head, sugg in AC.items():
        if r["keyword"] == head or r["keyword"].startswith(head + " ") or head.startswith(r["keyword"]):
            vs += [x for x in sugg if x != r["keyword"] and not removal_reason(x)]
    r["variations"] = "; ".join(dict.fromkeys(vs))[:400]

# Dedupe within each group, then across groups (first occurrence = home group)
dupes, seen_group, master = [], set(), {}
clean = []
for r in rows:
    key = (r["group"], r["keyword"])
    if key in seen_group:
        dupes.append(dict(keyword=r["keyword"], action="Removed", reason="Exact duplicate inside the same group", kept_in=r["sheet"])); continue
    seen_group.add(key); clean.append(r)
    if r["keyword"] in master:
        dupes.append(dict(keyword=r["keyword"], action="Kept in both groups (cross-group)", reason=f"Also seeded under {master[r['keyword']]['sheet']}", kept_in=r["sheet"]))
    else:
        master[r["keyword"]] = r
# Near-duplicates: same words in a different order / plural
def norm(k): return " ".join(sorted(re.sub(r"s\b", "", w) for w in k.split()))
groups = {}
for k in master: groups.setdefault(norm(k), []).append(k)
for n, ks in groups.items():
    if len(ks) > 1:
        dupes.append(dict(keyword=" | ".join(ks), action="Kept all (near-duplicates)", reason="Plural or word-order variant. Keyword Planner often merges these; keep until Stage 2 shows separate data", kept_in=master[ks[0]]["sheet"]))

# Autocomplete suggestions that were removed or not kept
removed = []
for head, sugg in AC.items():
    for x in sugg:
        why = removal_reason(x)
        if why: removed.append(dict(keyword=x, action="Removed", reason=why, kept_in="—", from_head=head))
        elif x not in master: removed.append(dict(keyword=x, action="Not added", reason="Covered by an existing seed, too generic, or off-service", kept_in="—", from_head=head))

json.dump(dict(rows=clean, master=list(master.values()), dupes=dupes, removed=removed), open("seed_build.json", "w"), indent=1)
open("kp_input.txt", "w").write("\n".join(master.keys()))
print("seeds (rows incl. cross-group):", len(clean), "unique:", len(master), "dupe notes:", len(dupes), "removed/not added AC:", len(removed))
from collections import Counter
print(Counter(r["sheet"] for r in clean))
print("longest keyword words:", max(len(k.split()) for k in master))
