"""Excel workbook for the 2027 research (called at the end of build_2027.py). Written to seo-research/2027/ and copied
to public/seo-dashboard/ for the dashboard's 'Download XLSX' link."""
import os, shutil
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HF = PatternFill("solid", fgColor="0F766E"); HFONT = Font(bold=True, color="FFFFFF")


def sheet(wb, title, head, rows, widths=None):
    ws = wb.create_sheet(title[:31])
    ws.append(head)
    for c in ws[1]: c.fill, c.font, c.alignment = HF, HFONT, Alignment(wrap_text=True, vertical="top")
    for r in rows: ws.append([("; ".join(map(str, v)) if isinstance(v, list) else v) for v in r])
    ws.freeze_panes = "B2"; ws.auto_filter.ref = ws.dimensions
    for i, h in enumerate(head, 1): ws.column_dimensions[get_column_letter(i)].width = (widths or {}).get(h, max(12, min(45, len(h) + 4)))
    return ws


def write(K, R, here, pub, date):
    wb = Workbook(); ws = wb.active; ws.title = "README"
    st = R["stats"]
    for line in [
        ["OneFulfillCenter - 2027 Keyword Research"], [f"Built {st['built']} from {len(R['runs'])} research runs (latest {st['last_update']}). Market: United States, English, Google Search."],
        ["Measured: Google Keyword Planner metrics (per run), Google US page-1 snapshot (2026-11-27), competitor websites (2026-11-28)."],
        ["Analyst classification: intent, funnel, category, cluster, priority score, page mapping, gaps, content plan."],
        ["Not available: organic keyword difficulty, ranking positions, traffic, Search Console. Left blank, never estimated."],
        [R["score_model"]["note"]], [""],
        *[[k, v] for k, v in st.items()],
    ]: ws.append(line)
    ws.column_dimensions["A"].width = 40; ws.column_dimensions["B"].width = 90
    runs = R["run_names"]
    sheet(wb, "Research runs", ["Run ID", "Name", "Collected", "Location", "Language", "Network", "Source", "Method", "Volume type", "Seeds", "Discovered", "Validated", "Gaps", "Errors", "Status", "Notes"],
          [[r["id"], r["name"], r["collected"], r["location"], r["language"], r["network"], r["source"], r["method"], r["volume_type"], len(r["seeds"]), r["counts"]["unique_keywords"], r["validated"], r["gaps"], r["errors"], r["status"], r["notes"]] for r in R["runs"]],
          {"Errors": 80, "Notes": 60, "Name": 40})
    sheet(wb, "Seeds", ["Seed keyword", "Category", "Status", "Searches/mo", "Competition", "Ideas found", "Sources", "Notes"],
          [[s["keyword"], s["category"], s["computed_status"], (s["metrics"] or {}).get("v"), (s["metrics"] or {}).get("c"), s["ideas"], s["sources"], s["notes"]] for s in R["seeds"]], {"Seed keyword": 40, "Sources": 40})
    KH = ["Keyword", "Seed keyword", "Category", "Cluster", "Avg monthly searches", "Volume type", "3-month change", "YoY change", "Competition (Google Ads)", "Competition index",
          "Top of page bid low (USD)", "Top of page bid high (USD)", "Keyword difficulty", "Search intent", "Funnel stage", "Keyword type", "Raw score /100 (KD unscored)", "Provisional score",
          "Priority", "Recommended page", "Mapped OFC URL", "Long-tail", "Data source run", "Collected", "Exclusion reason"]
    def kr(o): return [o["k"], o["sd"], o["cat"], o["cl"], o["n"], "Rounded average" if o["vt"] == "r" else "Bucketed range", o["m3"], o["yoy"], o["c"], o["ci"], o["bl"], o["bh"], "Not available",
                       o["i"], o["fs"], o["kt"], o["s"], o["sp"], o["pr"], o.get("pn", o["p"]), o["u"], "Yes" if o["lt"] else "", runs[o["ru"]], R["runs"][o["ru"]]["collected"], o["x"]]
    val = sorted([o for o in K if o["val"]], key=lambda o: (-o["sp"], -(o["n"] or 0)))
    sheet(wb, "Keywords (validated)", KH, [kr(o) for o in val], {"Keyword": 42, "Seed keyword": 30, "Recommended page": 34, "Mapped OFC URL": 40})
    sheet(wb, "Long-tail", KH, [kr(o) for o in val if o["lt"]], {"Keyword": 42})
    sheet(wb, "Keyword gaps", ["Gap type", "Keyword", "Competitor", "Competitor URL", "OFC URL", "Search volume", "Keyword difficulty", "Intent", "Funnel", "Category", "Business relevance %", "Recommended action", "Priority score", "Priority", "Evidence"],
          [[g["type"], g["keyword"], g["competitor"], g["competitor_url"], g["ofc_url"], g["v"], "Not available", g["intent"], g["fs"], g["cat"], g["rel"], g["action"], g["prio"], g["pclass"], g["why"]] for g in R["gaps"]],
          {"Keyword": 40, "Competitor URL": 45, "Recommended action": 60, "Evidence": 50})
    sheet(wb, "Blocked gap types", ["Gap type", "Why blocked"], [[k, v] for k, v in R["blocked_gaps"].items()], {"Why blocked": 80})
    sheet(wb, "Competitor SERP", ["Keyword", "Competitor", "Domain", "URL", "Position", "Searches/mo", "Keyword difficulty", "Est. traffic", "Intent", "OFC position", "Gap type"],
          [[r["keyword"], r["competitor"], r["domain"], r["url"], r["pos"], r["v"], "Not available", "Not available", r["intent"], r["ofc_pos"] or "Not in top 10", r["gap"]] for r in R["comp_rows"]], {"URL": 60})
    sheet(wb, "Topic clusters", ["Pillar", "Pillar page", "URL", "Primary keyword", "Volume", "Validated keywords", "High/med-high", "Coverage % (mapped)", "Coverage % (in copy)", "Supporting keywords", "Related questions", "Blog titles", "Internal links"],
          [[p["pillar"], p["page_name"], p["url"], p["primary"], p["primary_v"], p["total"], p["high"], p["coverage_mapped"], p["coverage_content"], [x["k"] for x in p["supporting"]], p["questions"], [b["title"] for b in p["blogs"]], p["links"]] for p in R["pillars"]],
          {"Supporting keywords": 70, "Related questions": 60, "Blog titles": 70, "Internal links": 60})
    sheet(wb, "Blog calendar 2027", ["Publish date", "Month", "Blog title", "Pillar", "Action", "Primary keyword", "Searches/mo", "Secondary keywords", "Long-tail keywords", "Intent", "Funnel", "Ranking difficulty",
                                     "Competitor references", "Content gap", "Word count", "Word count basis", "H1", "H2 outline", "FAQs", "Target service page", "Related posts", "Priority score", "Status"],
          [[b["publish_date"], b["month"], b["title"], b["pillar"], b["action"], b["primary"], b["v"], b["secondary"], b["longtail"], b["intent"], b["fs"], "Not available", b["refs"], b["gap"], b["words"],
            b["words_basis"], b["h1"], b["h2"], b["faqs"], b["links"]["service_name"], [x["title"] for x in b["links"]["siblings"]], b["score"], b["status"]] for b in sorted(R["blog"], key=lambda b: b["publish_date"])],
          {"Blog title": 60, "H1": 60, "H2 outline": 80, "FAQs": 70, "Content gap": 60, "Secondary keywords": 60})
    sheet(wb, "Excluded", ["Keyword", "Avg monthly searches", "Reason"], [[o["k"], o["n"], o["x"]] for o in sorted([o for o in K if o["pr"] == "Excluded"], key=lambda o: -(o["n"] or 0))], {"Keyword": 50, "Reason": 80})
    sheet(wb, "Connections", ["Source", "Status", "Detail"], [[x["name"], x["status"], x["detail"]] for x in R["integrations"]], {"Detail": 100, "Source": 40})
    out = os.path.join(here, f"OneFulfillCenter-2027-Keyword-Research-{date}.xlsx")
    wb.save(out)
    shutil.copyfile(out, os.path.join(pub, "OneFulfillCenter-2027-Keyword-Research.xlsx"))
    return out
