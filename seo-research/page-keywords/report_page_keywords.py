"""Writes OneFulfillCenter-Page-Keywords-2026-12-05.xlsx and PAGE-KEYWORDS.md from page-keywords.json."""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, "page-keywords.json")))
PRIORITY = {  # build priority for NEW pages: ChatGPT research priority (P0/P1) combined with the measured demand
    "walmart": "High", "shopify": "High", "multichannel": "High", "fbm": "High", "compare": "High", "pricing": "High",
    "florida": "High (only if the Florida warehouse is live)", "apparel": "Medium", "beauty": "Medium", "auto": "Medium",
    "software": "Medium", "shipping": "Medium", "small-business": "Medium", "tiktok": "Low (one keyword with volume)",
    "supplements": "Low", "packaging": "Low", "industries": "Medium (hub for all industry pages)",
}
ROLE_ORDER = [("primary", "Primary"), ("secondary", "Secondary"), ("longtail", "Long-tail"), ("questions", "Question")]


def rows_for(p):
    out = []
    for key, label in ROLE_ORDER:
        items = [p[key]] if key == "primary" and p[key] else (p[key] if key != "primary" else [])
        for x in items:
            out.append((label, x))
    return out


def xlsx():
    wb = Workbook(); hdr = Font(bold=True, color="FFFFFF"); fill = PatternFill("solid", fgColor="F26522"); wrap = Alignment(wrap_text=True, vertical="top")
    ws = wb.active; ws.title = "Pages"
    cols = ["Page", "URL", "Status", "Build priority", "Primary keyword", "Primary volume", "Secondary keywords", "Long-tail keywords", "Question keywords", "Relevant keywords mapped", "Cluster volume (rounded terms)", "Notes"]
    ws.append(cols)
    for p in D["pages"]:
        pr = p["primary"] or {}
        ws.append([p["name"], p["url"], "Existing page" if p["status"] == "existing" else "New page", PRIORITY.get(p["id"], "Live now") if p["status"] == "new" else "Live now (optimise)",
                   pr.get("keyword", ""), pr.get("volume_label", ""),
                   "\n".join(f"{x['keyword']} ({x['volume_label']})" for x in p["secondary"]),
                   "\n".join(f"{x['keyword']} ({x['volume_label']})" for x in p["longtail"]),
                   "\n".join(f"{x['keyword']} ({x['volume_label']})" for x in p["questions"]),
                   p["total_keywords"], p["cluster_volume"], p["notes"]])
    widths = [30, 34, 14, 22, 28, 12, 42, 48, 40, 12, 14, 50]
    for i, w in enumerate(widths, 1): ws.column_dimensions[get_column_letter(i)].width = w
    for c in ws[1]: c.font = hdr; c.fill = fill
    for row in ws.iter_rows(min_row=2):
        for c in row: c.alignment = wrap
    ws.freeze_panes = "B2"

    ws2 = wb.create_sheet("All keywords by page")
    ws2.append(["Page", "URL", "Role", "Keyword", "Avg. monthly searches", "Volume type", "Competition (paid)", "Top-of-page bid low ($)", "Top-of-page bid high ($)", "YoY change", "Source run"])
    for p in D["pages"]:
        for role, x in rows_for(p):
            ws2.append([p["name"], p["url"], role, x["keyword"], x["volume"] if x["volume_type"] == "rounded" else x["volume_label"], x["volume_type"],
                        x["competition"], x["cpc_low"], x["cpc_high"], x["yoy"], x["run"]])
    for i, w in enumerate([30, 34, 11, 40, 14, 11, 12, 12, 12, 10, 30], 1): ws2.column_dimensions[get_column_letter(i)].width = w
    for c in ws2[1]: c.font = hdr; c.fill = fill
    ws2.freeze_panes = "D2"; ws2.auto_filter.ref = ws2.dimensions

    ws3 = wb.create_sheet("Method")
    s = D["summary"]
    for line in [
        ["Source", "Google Keyword Planner (Discover new keywords), United States, English, Google Search, Nov 2025 – Oct 2026"],
        ["New collection", f"{s['run']}: 6 idea searches seeded from the ChatGPT 'Digital Marketing Features' research (marketplaces, Florida, industries, customer problems/competitors, packaging/freight/technology)"],
        ["Merged with", ", ".join(s["runs"])],
        ["Keywords considered", s["keywords_considered"]], ["Dropped as not relevant", s["dropped_as_noise"]], ["Assigned to a page", s["assigned"]],
        ["One page per keyword", "Every keyword is assigned to exactly one page (most specific rule first) so pages don't compete with each other."],
        ["Volumes", "Rounded averages where Keyword Planner gave them; ranges such as '100–1K' where only the bucketed Nov 27 / Nov 28 seed-plan data exists. Nothing is estimated."],
        ["Not included", "Organic keyword difficulty (Keyword Planner 'competition' is paid-search competition), current rankings (no Search Console), competitor rankings (Ahrefs not authorised)."],
        ["Dropped as noise", "Amazon/Walmart warehouse job and location searches, retailer distribution centres, carrier calculators (USPS/UPS), racking/equipment, warehouse rentals and construction, PCB/harness assembly, estate liquidation, tax returns, other companies' brand names, generic WMS/inventory software (OneChannelAdmin's territory), Amazon seller-education terms."],
    ]:
        ws3.append(line)
    ws3.column_dimensions["A"].width = 26; ws3.column_dimensions["B"].width = 140
    for row in ws3.iter_rows():
        row[0].font = Font(bold=True); row[1].alignment = wrap
    path = os.path.join(HERE, "OneFulfillCenter-Page-Keywords-2026-12-05.xlsx"); wb.save(path); return path


def md():
    s = D["summary"]; L = ["# OneFulfillCenter page keyword targets (2026-12-05)", "",
        f"Google Keyword Planner, US / English, Nov 2025 – Oct 2026. New run `{s['run']}` (seeded from the ChatGPT research) merged with {len(s['runs']) - 1} earlier runs: "
        f"{s['keywords_considered']:,} keywords considered, {s['dropped_as_noise']:,} dropped as not relevant, {s['assigned']:,} assigned to exactly one page.", "",
        "Volumes are Keyword Planner's rounded monthly averages; ranges (e.g. 100–1K) mean only bucketed data exists. No organic difficulty is included.", ""]
    for status, title in [("existing", "Existing pages"), ("new", "New pages to build")]:
        L += [f"## {title}", ""]
        for p in D["pages"]:
            if p["status"] != status: continue
            pr = p["primary"]
            L += [f"### {p['name']} — `{p['url']}`" + (f" · priority: {PRIORITY.get(p['id'], '')}" if status == "new" else ""), ""]
            if p["notes"]: L += [f"_{p['notes']}_", ""]
            L += [f"- **Primary:** {pr['keyword']} ({pr['volume_label']})" if pr else "- **Primary:** none found",
                  "- **Secondary:** " + "; ".join(f"{x['keyword']} ({x['volume_label']})" for x in p["secondary"]),
                  "- **Long-tail:** " + "; ".join(f"{x['keyword']} ({x['volume_label']})" for x in p["longtail"])]
            if p["questions"]: L.append("- **Questions (FAQ / blog):** " + "; ".join(f"{x['keyword']} ({x['volume_label']})" for x in p["questions"]))
            L.append("")
    path = os.path.join(HERE, "PAGE-KEYWORDS.md"); open(path, "w").write("\n".join(L)); return path


if __name__ == "__main__":
    print(xlsx()); print(md())
