"""Register every Keyword Planner collection as its own immutable research run under seo-research/runs/<run_id>/.

Each run folder holds:
  meta.json  - run id, dates, targeting, source, seeds, files, counts, errors, status
  rows.json  - normalized Keyword Planner rows exactly as exported (see lib/kp_csv.py)
Existing run folders are never overwritten (re-running this script skips them). New runs from the dashboard's
CSV import land in the same folder with the same format."""
import json, os, sys
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "lib")); sys.path.insert(0, HERE)
from kp_csv import parse, volume_type  # noqa: E402
from seeds_2027 import CATEGORIES  # noqa: E402

RUNS = os.path.join(ROOT, "runs")
R1_SEEDS = {  # recovered from the round-1 collection session (seeds typed into Discover new keywords)
 "kp-01-homepage": "3pl fulfillment services, third party logistics, 3pl company, 3pl warehouse, fulfillment warehouse, warehousing and fulfillment, third party fulfillment, omnichannel fulfillment, order fulfillment company, fulfillment center usa",
 "kp-02-ecommerce": "ecommerce fulfillment services, ecommerce fulfillment, shopify fulfillment, dtc fulfillment, order fulfillment services, ecommerce 3pl, multichannel fulfillment, ecommerce fulfillment company, d2c fulfillment, ecommerce order fulfillment",
 "kp-03-b2b": "b2b fulfillment, b2b fulfillment services, wholesale fulfillment, wholesale distribution services, b2b order fulfillment, edi fulfillment, pallet fulfillment, wholesale 3pl, b2b warehouse, distribution services",
 "kp-04c-fba": "amazon fba prep, fba prep center, fba prep services, amazon prep center, fba prep warehouse, fnsku labeling, amazon fba replenishment, fba inventory storage, amazon prep service, fba prep and ship",
 "kp-05-warehousing": "warehousing services, 3pl warehousing, warehouse services, outsourced warehousing, ecommerce warehousing, public warehouse, pallet storage, contract warehousing, warehouse space for rent, warehousing company",
 "kp-06-kitting": "kitting services, kitting and assembly, product bundling services, kitting fulfillment, kitting warehouse, light assembly services, co packing services, kitting company, contract packaging, product assembly services",
 "kp-07-pickpack": "pick and pack services, pick and pack fulfillment, pick and pack warehouse, pick and pack company, order picking services, pick pack and ship, pick and pack 3pl, order picking and packing, pick and pack logistics, pick and pack service",
 "kp-08-reverse": "reverse logistics services, reverse logistics company, reverse logistics 3pl, returns processing services, reverse logistics, returns logistics, product returns processing, reverse logistics warehouse, liquidation services, refurbishment services",
 "kp-09-returns": "returns management, ecommerce returns management, returns processing, returns fulfillment, rma management, returns 3pl, ecommerce returns, returns management system, return logistics, returns warehouse",
 "kp-10-crossdock": "cross docking services, cross dock warehouse, cross docking, transloading services, cross dock 3pl, cross docking warehouse, cross dock facility, transload warehouse, container unloading services, cross docking logistics",
 "kp-11-inventorystorage": "inventory storage, inventory storage services, ecommerce inventory storage, inventory warehouse, overflow storage, amazon inventory storage, product storage warehouse, inventory storage solutions, business inventory storage, bulk storage warehouse",
 "kp-12-subscription": "subscription fulfillment, subscription box fulfillment, subscription box fulfillment services, subscription box 3pl, recurring order fulfillment, subscription box packing service, subscription fulfillment services, subscription box warehouse, monthly box fulfillment, subscription box assembly",
 "kp-13-retail": "retail fulfillment, retail distribution services, retail replenishment, retail compliance fulfillment, big box retail fulfillment, walmart fulfillment services, retail logistics, store replenishment, edi compliance 3pl, retail distribution center",
 "kp-14-newpages": "fba replenishment, amazon fba warehouse storage, fba prep center usa, multi channel fulfillment, amazon multi channel fulfillment, wholesale distribution, marketplace fulfillment, walmart marketplace fulfillment, us warehouse for international sellers, ecommerce warehouse",
 "kp-15-informational": "what is a 3pl, fba vs fbm, how to choose a 3pl, 3pl pricing, what is cross docking, what is reverse logistics, fnsku label, how to send inventory to amazon fba, edi compliance, what is b2b fulfillment",
 "kp-16-comparison": "best 3pl companies, best fba prep center, shipbob alternatives, shipmonk alternatives, 3pl comparison, top fulfillment companies, best fulfillment centers for small business, flowspace, stord, red stag fulfillment",
}
R1_FAILED = [
 "Idea search 'kp-17 locations' (3pl los angeles, 3pl dallas, 3pl chicago, 3pl atlanta, 3pl new jersey, 3pl orlando, 3pl florida, fulfillment center los angeles, fba prep center florida, 3pl texas): not collected - Keyword Planner redirected to the Ads Overview page before export",
 "Idea search 'kp-18 industries' (apparel, cosmetics, beauty, auto parts, supplement, medical supply fulfillment, building materials warehousing, outdoor gear, consumer goods 3pl, health and beauty 3pl): not collected - same redirect",
 "Idea search 'kp-19 informational2' (what is kitting, what is pick and pack, fulfillment center vs warehouse, what is fnsku, amazon fba prep requirements, what is order fulfillment, 3pl vs 4pl, how much does a 3pl cost, what is omnichannel fulfillment, 3pl fees): not collected - same redirect",
 "Export kp-04 / kp-04b (FBA) discarded: the export captured the wrong seed set; kp-04c is the valid FBA export",
]
K27 = {  # 2027 run: export file -> brief category and the seeds typed in
 "kp27-01-3pl": ("3PL and third-party logistics", ["3pl fulfillment", "third party logistics", "3pl warehouse", "3pl companies", "3pl providers", "outsourced fulfillment", "fulfillment partner", "third party fulfillment", "3pl services"]),
 "kp27-02-3pl-comparison": ("3PL and third-party logistics + Comparison and buying guides", ["3pl warehouse services", "logistics fulfillment services", "ecommerce 3pl", "best 3pl companies", "3pl vs fulfillment center", "fulfillment provider comparison", "in house vs outsourced fulfillment", "3pl alternatives", "best fulfillment services", "fulfillment center comparison"]),
 "kp27-03-amazon": ("Amazon FBA and FBM", [s.lower() for s in CATEGORIES["Amazon FBA and FBM"]]),
 "kp27-04-ecommerce": ("Ecommerce fulfillment", [s.lower() for s in CATEGORIES["Ecommerce fulfillment"]]),
 "kp27-05-warehousing": ("Warehousing and storage", [s.lower() for s in CATEGORIES["Warehousing and storage"]]),
 "kp27-06-shipping": ("Shipping and logistics", [s.lower() for s in CATEGORIES["Shipping and logistics"]]),
 "kp27-07-wms-tech": ("Warehouse management and technology", [s.lower() for s in CATEGORIES["Warehouse management and technology"]]),
 "kp27-08-costs": ("Fulfillment costs and pricing", [s.lower() for s in CATEGORIES["Fulfillment costs and pricing"]]),
 "kp27-09-industry": ("Industry-specific fulfillment", [s.lower() for s in CATEGORIES["Industry-specific fulfillment"]]),
 "kp27-10-b2b-omni": ("B2B, B2C and omnichannel", [s.lower() for s in CATEGORIES["B2B, B2C and omnichannel"]]),
}


def register(run_id, name, date, files, language, tool, seeds_by_file, notes, failed=()):
    out = os.path.join(RUNS, run_id)
    if os.path.exists(os.path.join(out, "meta.json")):
        print("skip (exists, never overwritten):", run_id); return
    os.makedirs(out)
    rows, errors, file_meta, period = [], list(failed), [], ""
    seen = {}
    for path, label in files:
        _, per, rs, errs = parse(open(path, encoding="utf-8").read(), os.path.basename(path))
        period = period or per
        errors += [f"{os.path.basename(path)}: {e}" for e in errs if not e.startswith("Line")]
        for r in rs:
            r["export"] = label
            if r["keyword"] in seen:
                seen[r["keyword"]]["also_in"].append(label); continue
            r["also_in"] = []
            seen[r["keyword"]] = r; rows.append(r)
        file_meta.append(dict(file=os.path.relpath(path, ROOT), export=label, rows=len(rs), seeds=seeds_by_file.get(label, []),
                              category=seeds_by_file.get(label + "#category", "")))
    meta = dict(
        id=run_id, name=name, collected=date, created_at=datetime.now(timezone.utc).isoformat(timespec="seconds"),
        period=period, location="United States", language=language, network="Google Search", currency="USD",
        source="Google Keyword Planner", method=tool, volume_type=volume_type(rows),
        seeds=sorted({s for v in seeds_by_file.values() if isinstance(v, list) for s in v}), files=file_meta,
        counts=dict(raw_rows=sum(f["rows"] for f in file_meta), unique_keywords=len(rows)),
        errors=errors, status="completed with errors" if failed else "completed", notes=notes,
    )
    json.dump(meta, open(os.path.join(out, "meta.json"), "w"), indent=1)
    json.dump(rows, open(os.path.join(out, "rows.json"), "w"))
    print("registered", run_id, meta["counts"], meta["volume_type"], len(errors), "errors")


if __name__ == "__main__":
    os.makedirs(RUNS, exist_ok=True)
    kp = os.path.join(ROOT, "kp-exports")
    f1 = [(os.path.join(kp, f), f[:-4]) for f in sorted(os.listdir(kp)) if f.endswith(".csv")]
    register("run-2026-11-27-service-ideas", "Round 1 - service page keyword ideas", "2026-11-27", f1, "English",
             "Discover new keywords (idea export via Google Sheets)", {k: [s.strip() for s in v.split(",")] for k, v in R1_SEEDS.items()},
             "Ads account had no active spend, so Keyword Planner returned bucketed volume ranges.", failed=R1_FAILED)
    seed_csv = os.path.join(ROOT, "seed", "kp-seed-historical-2026-11-28.csv")
    seeds660 = [l.strip() for l in open(os.path.join(ROOT, "seed", "kp_input.txt")) if l.strip()]
    register("run-2026-11-28-seed-plan", "Round 3 - 660 seed keywords (plan historical metrics)", "2026-11-28", [(seed_csv, "seed-historical")],
             "All languages", "Get search volume and forecasts (plan historical metrics export)", {"seed-historical": seeds660},
             "Plan language stayed 'All languages' (English could not be applied). Cross-checked against English idea exports: 245 shared keywords, 0 differences.")
    k27 = os.path.join(HERE, "kp-exports")
    f3 = [(os.path.join(k27, f), f[:-4]) for f in sorted(os.listdir(k27)) if f.endswith(".csv")]
    sb = {k: v[1] for k, v in K27.items()}; sb.update({k + "#category": v[0] for k, v in K27.items()})
    register("run-2026-11-28-2027-categories", "2027 research - 10 seed categories (keyword ideas)", "2026-11-28", f3, "English",
             "Discover new keywords (idea export via Google Sheets), built-in browser", sb,
             "Volumes are Keyword Planner's rounded averages with 12 monthly values (no longer bucketed). One seed ('ecommerce 3pl') was dropped from the first category search by the seed editor and was re-run in the second search.")
