"""Per-page keyword targets (primary / secondary / long-tail) for onefulfillcenter.com, from Google Keyword Planner data.

1. Registers the 2026-12-05 Keyword Planner collection (page-keywords/kp-exports/*.csv) as a new immutable run in
   seo-research/runs/ (same format as the earlier runs; an existing run folder is never overwritten).
2. Merges every run. For a keyword found in several runs the newest rounded value wins; keywords only seen in the
   bucketed runs keep their Keyword Planner range (e.g. "100–1K"), never a made-up number.
3. Drops noise (job/location searches for Amazon and Walmart warehouses, retailer distribution centres, carrier
   calculators, irrelevant brands) and assigns every remaining relevant keyword to exactly ONE page (first matching
   rule wins, most specific rules first), so no two pages target the same keyword.
4. Per page: primary = highest-volume keyword matching the page's head pattern; secondary = next strongest short
   terms; long-tail = 3+ word terms (lower volume, more specific), plus question-style searches.
Outputs page-keywords.json, OneFulfillCenter-Page-Keywords-2026-12-05.xlsx and PAGE-KEYWORDS.md in this folder.

No keyword difficulty is included: Keyword Planner "competition" is paid-search competition, not organic difficulty."""
import json, os, re, sys
from datetime import datetime, timezone

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, "lib"))
from kp_csv import parse, volume_type  # noqa: E402

RUN_ID = "run-2026-12-05-page-research"
DATE = "2026-12-05"
EXPORTS = {  # file -> (theme, seeds typed into "Discover new keywords")
    "kp-p01-marketplaces": ("Marketplace and channel fulfillment", ["walmart fulfillment", "tiktok shop fulfillment", "amazon fbm fulfillment", "walmart fulfillment services", "shopify fulfillment", "ebay fulfillment", "etsy fulfillment", "omnichannel fulfillment", "woocommerce fulfillment", "marketplace fulfillment"]),
    "kp-p02-florida": ("Florida locations", ["fulfillment center orlando", "3pl orlando", "fulfillment services florida", "amazon prep center florida", "3pl miami", "fulfillment center tampa", "warehouse space orlando", "3pl florida", "fulfillment center near me", "distribution center florida"]),
    "kp-p03-industries-a": ("Industries", ["auto parts fulfillment", "automotive fulfillment", "apparel fulfillment", "cosmetics fulfillment", "electronics fulfillment", "supplement fulfillment", "pet products fulfillment", "health and wellness fulfillment", "home goods fulfillment", "beauty fulfillment"]),
    "kp-p04-industries-b": ("Industries", ["furniture fulfillment", "oversized item fulfillment", "sporting goods fulfillment", "toy fulfillment", "jewelry fulfillment", "food fulfillment", "heavy item fulfillment", "medical supply fulfillment", "cpg fulfillment", "footwear fulfillment"]),
    "kp-p05-problems-comparison": ("Customer problems and comparison", ["shipbob alternatives", "shipmonk alternatives", "3pl for small business", "affordable 3pl", "3pl no minimum", "switching 3pl providers", "outsource order fulfillment", "reduce shipping costs", "3pl pricing", "fulfillment cost calculator"]),
    "kp-p06-services-tech": ("Packaging, freight and technology", ["branded packaging fulfillment", "custom packaging fulfillment", "freight consolidation", "ai fulfillment", "fulfillment software", "shipping cost calculator", "us fulfillment for international brands"]),
}
FAILED = ["First attempt at kp-p06 (10 seeds incl. freight forwarding services, inventory forecasting, fulfillment analytics) "
          "hit a Keyword Planner 'Something went wrong' error before export; it was re-run with the 7 seeds listed."]
BUCKET_LABEL = {0: "0", 5: "0–10", 50: "10–100", 500: "100–1K", 5000: "1K–10K", 50000: "10K–100K", 500000: "100K–1M"}


def register_run():
    out = os.path.join(ROOT, "runs", RUN_ID)
    if os.path.exists(os.path.join(out, "meta.json")):
        return
    os.makedirs(out, exist_ok=True)
    rows, errors, files, period, first = [], list(FAILED), [], "", {}
    for name, (theme, seeds) in EXPORTS.items():
        path = os.path.join(HERE, "kp-exports", name + ".csv")
        _, per, rs, errs = parse(open(path, encoding="utf-8").read(), name + ".csv")
        period = period or per
        errors += [f"{name}: {e}" for e in errs]
        files.append(dict(file=f"page-keywords/kp-exports/{name}.csv", export=name, rows=len(rs), seeds=seeds, category=theme))
        for r in rs:
            if r["keyword"] in first:
                first[r["keyword"]]["also_in"].append(name)
            else:
                r.update(export=name, also_in=[]); first[r["keyword"]] = r; rows.append(r)
    meta = dict(id=RUN_ID, name="Page keyword targeting (ChatGPT research follow-up)", collected=DATE,
                created_at=datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S+00:00"), period=period,
                location="United States", language="English", network="Google Search", currency="USD",
                source="Google Keyword Planner", method="Discover new keywords (idea export via Google Sheets), built-in browser",
                volume_type=volume_type(rows), seeds=sorted({s for _, ss in EXPORTS.values() for s in ss}), files=files,
                counts=dict(raw_rows=sum(f["rows"] for f in files), unique_keywords=len(rows)), errors=errors,
                status="completed", notes="Seeds come from the ChatGPT 'Digital Marketing Features' research: marketplaces, Florida locations, industries, customer problems, competitor alternatives, packaging, freight and technology.")
    json.dump(rows, open(os.path.join(out, "rows.json"), "w"))
    json.dump(meta, open(os.path.join(out, "meta.json"), "w"), indent=1)


def universe():
    """keyword -> best row (newest rounded value wins; bucketed only when nothing else exists)."""
    runs = sorted(d for d in os.listdir(os.path.join(ROOT, "runs")) if d.startswith("run-"))
    best = {}
    for rid in runs:
        meta = json.load(open(os.path.join(ROOT, "runs", rid, "meta.json")))
        rounded = meta["volume_type"] == "rounded"
        for r in json.load(open(os.path.join(ROOT, "runs", rid, "rows.json"))):
            k = r["keyword"]; cur = best.get(k)
            if r["avg"] is None and cur:
                continue
            if cur is None or rounded or not cur["_rounded"]:
                best[k] = dict(r, _run=rid, _rounded=rounded)
    return best


def vol_label(r):
    if r["avg"] is None: return "n/a"
    return f"{r['avg']:,}" if r["_rounded"] else BUCKET_LABEL.get(r["avg"], str(r["avg"]))


# ---------------------------------------------------------------- relevance filter
NOISE = re.compile("|".join([
    r"\bjobs?\b", r"career", r"hiring", r"\bhire\b", r"salary", r"\bpay\b", r"\bhours\b", r"apply", r"employ", r"interview", r"\bshift",
    r"amazon (warehouse|facility|fulfil+ment cent|distribution|sort|factory|delivery station|locations?)", r"(closest|nearest|new) amazon",
    r"amazon .*near me", r"walmart .*(center|centre|dc|distribution|sort|warehouse)", r"walmart dc", r"walmart .*near me", r"wfs walmart|walmart wfs",
    r"publix|kroger|\bcvs\b|michaels|target dc|home depot|lowe'?s|costco|chewy|fedex ground|ups store|usps|\bups\b|fedex|\bdhl\b",
    r"track(ing)? (number|my|order|package)", r"\blogin\b", r"phone number", r"customer service", r"\bstock price\b", r"\bstock\b(?! keeping)",
    r"orange connex|almo|jones sausage|ruskin|arcadia|alachua|davenport|vero beach|chino|lakeland",
    r"\bfree\b(?! quote)", r"\bdiy\b", r"\bcourse\b", r"\bpdf\b", r"\bsalesforce\b", r"\bsap\b", r"\boracle\b", r"netsuite", r"\bodoo\b",
    r"frozen|cold chain|refrigerat|pharmac|hazmat|firearm|cannabis|\bcbd\b", r"\bprinting\b|print on demand|t shirt",
    r"fulfill?ment by amazon(?! prep)", r"amazon fba (fees? )?calc|fba (fee|cost|price|fulfil+ment fees?|shipping) calc|amazon fulfil+ment (fee|price|cost) calc|fba calculator|amazon fba (price|cost|shipping|storage fees) calc",
    r"meaning$|definition|\bwiki", r"germany|\buk\b|canada|australia|europe|india|china|mexico|dubai|philippines",
    # brands / navigational searches for other companies
    r"\b(target|ross|meijer|kohl'?s|sam'?s club|dollar tree|dollar general|tj ?maxx|best buy|ikea|unfi|ferguson|family dollar|ulta|macy'?s|coca cola|liberty|new era|schneider|bnsf|mclane|whole foods?|aldi|ryder|whiplash|readers|rb distributors|r ?& ?b|cwr|unique wholesale|j ?& ?l|tcb|carolinas|tennis warehouse|runn(ers|ing) warehouse|sportsman|premium retail services|ruspak|direct liquidation|stord freight|bed bath|wayfair|staples|office depot|nike|sysco|us foods|gordon food|kehe|c&s|uline)\b",
    r"^(shipbob|shipmonk|red stag fulfillment|stord|flowspace|deliverr)( llc| inc| fulfillment| reviews?| login| careers?)?$", r"red stag fulfillment llc",
    # wrong intent: equipment, real estate, manufacturing, consumer tools
    r"rack|racking|shelv|shelf|conveyor|mezzanine|forklift|pallet jack|machinery|\bbins?\b(?! storage)", r"\b(rent|rental|rentals|lease|leases|leasing|for sale|sublease)\b",
    r"pcb|circuit|harness|\bwire\b|\bcable\b|mechanical assembly|electronic assembly|board assembly|assembler furniture|furniture assembl",
    r"(estate|home|garage|furniture|office|pallet|truckload|liquidation center|liquidation sales?)( |$).*liquidat|liquidat.*(near me|sales?|pallets?|center|store|auction)|estate liquidation|home liquidation|pallet liquidations",
    r"garage door|front door|door refurb", r"tax return|\birs\b|return policy|\brma risk|risk management association", r"retail (lease|space)|micro retail|\bppt\b",
    r"postal|postage|us mail|united parcel|freight class|class (calculator|estimator)|\btruck(s|ing)?\b|common carrier|order (status|number)|tracking (number|system)?$|shipping tracking|guest order|order tracking",
    r"dropship|pickup|pick up|whole food", r"wholesale distributors?( clothing)?$|apparel wholesale|wholesale (clothing|food|grocery|drug|bulk)|grocery wholesale|foodservice|food service distrib|food (and beverage )?distrib|beverage distrib|specialty food|bulk food|food distribution|drug wholesale|wholesale trading|wholesale dis$|wholesale dist$",
    r"amazon fba (sales|seller|business|charges|means|account|program|sellers)|selling on (fba|amazon)|amazon sellers fba|fba business|fulfilment centres amazon|amazon fulfilled by amazon|amazon product fulfillment|walmart warehousing|amazon warehousing",
    r"shopify (inventory tracking|calculate|shipping (app|international)|apps?)|calculate shipping|shipping apps|returns? on shopify|shopify returns?$",
    r"received at cross dock|cold storage|bonded",
    r"\b(new beginnings|pickpackship|pick pack direct|primo|pick pack n post|gxo|tap warehouse|abc warehouse|max warehouse|warehouse one|zendesk|happy returns|optoro|tritek|apple|jd|usmr|crossdocks storage|reliance|co op|wave ?point|aldis?|tagg|prologix|anex|dominion|fastenal|dematic|symbotic|autostore|returnly|return magic|federal express|farm fulfillment|5r|ie)\b|\b(xpo|h ?& ?m|rlg|tic|dell|zara|inmar|genco|newegg|usda|walgreens|toyota|hallett|worley|midwest warehousing|southern warehousing|warehouse services incorporated|omni transloading|american transloading|anchor 3pl|dynamic distribution|eshipping|bland distribution|global distribution|grocery distribution|the fulfillment lab|green seed|contract packaging inc|contract packaging services inc)\b",
    r"warehouse (construction|building)|build(ing)? a warehouse|cost per (sq|square)|per square foot|warehouse prices|cheap warehouse|warehouse lofts|to let\b|amazon florida fulfillment",
    r"self storage|mini storage|car storage|garage storage|wood pallet|freezer|office refurbishment|it return process|risk management|reddit|beginner|regist(er|ration)|\bcourse|\bapi\b|return (apps?|page)|apps? shopify|pick list",
    r"fba account|my fba prep|fba (wholesale|whole sale|items|products|reddit)|fulfilment charges|fba fulfillment centers|^(amazon )?fba$|^amazon fulfil+ment$|industry$|warehousing (systems|management)$|management system for small|software small business|management systems? for small|warehouse management (software|system) (small|for small)|warehousecrossdock",
]))
RELEVANT = re.compile(r"fulfil|3pl|third party logistic|warehous|storage|logistic|prep|fnsku|kitting|bundl|assembl|pick|pack|return|reverse|cross dock|transload|"
                      r"subscription|retail|wholesale|b2b|b2c|distribut|freight|ltl|ftl|shipping|ship |inventory|order|ecommerce|e commerce|omni|multichannel|"
                      r"multi channel|fbm|fba|shipbob|shipmonk|\bwms\b|software|calculator|outsourc|co ?pack|liquidat|refurb|rma\b")

# ---------------------------------------------------------------- pages (first matching rule wins; specific -> generic)
PAGES = [
    # id, name, url, status, rule (regex over keyword), head (regex the primary must match), notes
    ("fbm", "Amazon FBM fulfillment", "/amazon-fbm-fulfillment/", "new", r"\bfbm\b|merchant fulfill|fulfilled by merchant|seller fulfilled|amazon seller fulfil|amazon order fulfil", r"fbm|merchant", "FBM orders shipped from OFC; FBA backup."),
    ("compare", "ShipBob & ShipMonk alternatives", "/compare/shipbob-alternatives/", "new",
     r"shipbob|shipmonk|alternative|\bvs\b|versus|best (3pl|fulfil|fba prep|prep cent)|top (3pl|fulfil)|3pl (comparison|companies list)|deliverr|flexport|red stag|stord|flowspace|ware2go|shiphero|fulfillment by shipbob|shipbob competitors",
     r"shipbob|shipmonk|best 3pl|best fulfil", "Competitor-alternative searches. Split into /compare/shipbob-alternatives/ and /compare/shipmonk-alternatives/ when both have enough volume."),
    ("small-business", "3PL for small business", "/3pl-for-small-business/", "new",
     r"small business|small businesses|startup|start up|no minimum|small 3pl|smaller 3pl|low volume", r"small business|small 3pl", "Problem: high minimums and enterprise-only 3PLs."),
    ("pricing", "3PL & fulfillment pricing", "/3pl-pricing/", "new",
     r"pric|cost|fees?\b|\brates?\b|calculator|quote|cheap|affordable|budget|how much", r"3pl pric|fulfil+ment (pric|cost)|3pl cost|pricing|cost",
     "Pricing explainer + cost calculator (ChatGPT lead-tool idea). Shipping-cost terms go to the shipping page."),
    ("shipping", "Shipping & freight", "/shipping-and-freight/", "new",
     r"shipping cost|shipping rate|shipping price|reduce shipping|lower shipping|save on shipping|decrease shipping|minimi[sz]e shipping|cheap(est)? shipping|discount(ed)? shipping|freight|\bltl\b|\bftl\b|truckload|parcel|carrier|last mile|rate shop|shipping (service|solution|compan|logistic|fulfil)|ecommerce shipping",
     r"freight|shipping", "Problem: shipping costs eating margins. Covers rate shopping, parcel, LTL/FTL, freight consolidation."),
    ("florida", "Fulfillment center Orlando / Florida", "/locations/orlando-florida/", "new",
     r"orlando|florida|\bfl\b|miami|tampa|jacksonville|kissimmee|sanford", r"orlando|florida|miami|tampa",
     "Only build this if the Florida warehouse is operational (verify before publishing). Searches are US-wide volumes for Florida terms."),
    ("walmart", "Walmart fulfillment", "/walmart-fulfillment/", "new", r"walmart|\bwfs\b", r"walmart", "Walmart Fulfillment Services alternative / Walmart marketplace orders."),
    ("tiktok", "TikTok Shop fulfillment", "/tiktok-shop-fulfillment/", "new", r"tiktok|tik tok", r"tiktok", "TikTok Shop orders and spikes."),
    ("shopify", "Shopify fulfillment", "/shopify-fulfillment/", "new", r"shopify", r"shopify", "Shopify app integration + Shopify Fulfillment Network alternative."),
    ("multichannel", "Multichannel / omnichannel fulfillment", "/multichannel-fulfillment/", "new",
     r"omni ?channel|multi ?channel|multiple channel|ebay|etsy|woocommerce|bigcommerce|magento|marketplace fulfil|marketplace order", r"omni|multi", "Sell everywhere, fulfill from one inventory (ChatGPT P0)."),
    ("auto", "Auto parts fulfillment", "/industries/auto-parts-fulfillment/", "new", r"auto ?parts|automotive|car parts|aftermarket|tire", r"auto|automotive", "ChatGPT priority industry; tie-in with OneChannelAdmin / OneDirectBuy."),
    ("apparel", "Apparel fulfillment", "/industries/apparel-fulfillment/", "new", r"apparel|clothing|fashion|garment|footwear|shoe", r"apparel|clothing", ""),
    ("beauty", "Beauty & cosmetics fulfillment", "/industries/beauty-cosmetics-fulfillment/", "new", r"cosmetic|beauty|skincare|skin care|makeup", r"cosmetic|beauty", ""),
    ("supplements", "Supplement & health fulfillment", "/industries/supplement-fulfillment/", "new", r"supplement|nutraceutical|vitamin|health and wellness|wellness", r"supplement", ""),
    ("industries", "Industries hub (electronics, toys, food, home, furniture & more)", "/industries/", "new",
     r"electronic|toy|food|beverage|cpg|consumer goods|furniture|oversized|bulky|heavy item|jewelry|sporting|pet |home goods|medical|building material", r".", "Hub linking every industry page; low-volume industries live here until they earn their own page."),
    ("packaging", "Custom & branded packaging", "/custom-packaging/", "new", r"branded packag|custom packag|custom box|packaging fulfil|packaging service|unboxing|gift wrap|insert", r"packag", "Premium unboxing, inserts, branded boxes."),
    ("software", "Fulfillment software (OneChannelAdmin)", "/fulfillment-software/", "new",
     r"software|\bwms\b|warehouse management system|order management system|\boms\b|inventory management (system|software|tool|app)|\bai\b|artificial intel|automation|analytics|forecast|platform|integration|\bapi\b|\bedi\b(?! compliance)",
     r"software|wms|system", "Technology differentiator: WMS + OMS + ERP + AI on one platform."),
    ("fba", "Amazon FBA prep", "/amazon-fba-prep/", "existing", r"\bfba\b|fnsku|amazon prep|prep cent|prep service|prep warehouse|amazon (inbound|labeling|label)|prep and ship|fulfil+ment by amazon prep|amazon fulfil", r"fba prep|prep cent|amazon prep", ""),
    ("kitting", "Kitting", "/kitting/", "existing", r"kitting|bundl|assembl|co ?pack|contract packag|display", r"kitting", ""),
    ("pickpack", "Pick and pack", "/pick-and-pack/", "existing", r"pick ?(and|&|n)? ?pack|pick pack|order picking|picking and packing|pick and ship", r"pick and pack", ""),
    ("reverse", "Reverse logistics", "/reverse-logistics/", "existing", r"reverse logistic|liquidat|refurb|recommerce|repair", r"reverse logistic", ""),
    ("returns", "Returns management", "/returns-management/", "existing", r"return|\brma\b", r"return", ""),
    ("crossdock", "Cross docking", "/cross-docking/", "existing", r"cross ?dock|transload|container unload|devann", r"cross ?dock", ""),
    ("subscription", "Subscription fulfillment", "/subscription-fulfillment/", "existing", r"subscription|monthly box|recurring order", r"subscription", ""),
    ("retail", "Retail fulfillment", "/retail-fulfillment/", "existing", r"retail|store replenish|replenishment|big box|vendor compliance|edi compliance", r"retail", ""),
    ("b2c-b2b", "B2C & B2B wholesale fulfillment (solutions)", "/solutions/b2c-b2b-wholesale-fulfillment/", "existing",
     r"b2c|wholesale|dtc and b2b|b2b and dtc|distributor fulfil|dealer", r"wholesale|b2c", "Owns 'wholesale' and 'B2B + B2C' terms; the B2B page owns 'B2B fulfillment'."),
    ("b2b", "B2B fulfillment", "/b2b-fulfillment/", "existing", r"\bb2b\b|business to business|pallet (fulfil|order|ship)|case pick|bulk order", r"b2b", ""),
    ("inventory", "Inventory storage", "/inventory-storage/", "existing", r"inventory storage|inventory warehouse|overflow|storage (for|space|unit|service|solution|warehouse)|store inventory|product storage|stock storage|bulk storage|pallet storage|seasonal storage", r"storage", ""),
    ("whsolutions", "Warehousing & inventory storage (solutions)", "/solutions/warehousing-and-inventory-storage/", "existing",
     r"warehous(e|ing) and distribution|distribution (service|center|centre|warehouse|compan|logistic)|distributed (warehous|inventory)|multi ?warehouse|warehouse network|warehouse storage|warehouse space|warehouse for rent|warehouse rental|lease warehouse",
     r"distribution|warehouse storage|warehouse space", "Distribution-network angle so it doesn't compete with /warehousing/."),
    ("warehousing", "Warehousing", "/warehousing/", "existing", r"warehous", r"warehous", ""),
    ("ecommerce", "Ecommerce fulfillment", "/ecommerce-fulfillment/", "existing",
     r"e ?commerce|online (order|store|retail|business)|\bdtc\b|\bd2c\b|direct to consumer|online fulfil|webstore|web store", r"e ?commerce", ""),
    ("home", "Home page (3PL / fulfillment services)", "/", "existing",
     r"3pl|third party logistic|third party fulfil|fulfil+ment (center|centre|service|compan|provider|partner|warehouse|solution|house|firm|agency)|order fulfil|outsourc|logistics (service|compan|provider)|fulfil+ment",
     r"3pl|third party|fulfil+ment (center|service|compan)", "Brand + head terms; every service page links back here."),
]


SERVICE = r"fulfil|3pl|third party|warehous|logistic|storage|prep|packag|co ?pack|distribution service|outsourc|order (processing|management)"
NEED = {  # a keyword assigned to the page must also show buying intent for the service, not just share a word
    "compare": r"^(?!.*(4pl|fba|fbm)).*(alternative|\bvs\b|versus|best|top|compar|competitor|review)", "small-business": SERVICE + r"|shipping",
    "pricing": r"3pl|fulfil|warehous|storage|pick|prep|kitting|logistic|outsourc",
    "shipping": r"shipping|freight|ltl|ftl|parcel|carrier|last mile|rate shop", "florida": SERVICE,
    "auto": SERVICE, "apparel": SERVICE, "beauty": SERVICE, "supplements": SERVICE, "industries": SERVICE,
    "walmart": r"fulfil|wfs|3pl|warehous|order|logistic|reverse", "multichannel": r"fulfil|inventory|order manage|3pl|warehous|logistic",
    "software": r"fulfil|3pl|logistic|warehouse automation|ai warehouse|order management",
    "b2c-b2b": r"fulfil|3pl|warehous|logistic|b2c|order", "whsolutions": r"service|logistic|3pl|fulfil|network|solution|compan|distributed|multi",
    "warehousing": r"warehousing|warehouse (service|solution|compan|provider|fulfil|logistic|and fulfil|storage|space near me)|3pl warehouse|ecommerce warehouse|third party warehous|public warehouse|contract warehous|outsourced warehous|fulfil+ment warehouse|warehouse near me|what is",
    "inventory": r"inventory|overflow|storage (service|solution|warehouse|space)|product storage|business storage|pallet storage$|pallet storage (service|warehouse)|seasonal",
    "kitting": r"kit|bundl|co ?pack|assembly (service|and packag)|light assembly|product assembly|contract packag|display",
    "reverse": r"reverse|returns?|refurb(ishment)? (service|electronic)|recommerce|repair (service|logistic)", "returns": r"return|rma",
    "retail": r"fulfil|logistic|distribution|replenish|compliance|warehous|edi|3pl|big box",
    "home": r"3pl|third party|3rd party|fulfil|logistics (service|compan|provider)|outsourc",
}
PREFER = {  # primary keyword, in priority order (first one present in the data wins); chosen for commercial intent, then volume
    "home": ["fulfillment center", "3pl fulfillment", "fulfillment services", "3pl companies", "third party logistics", "3pl"],
    "compare": ["shipbob alternatives", "shipmonk alternatives", "best 3pl companies", "top 3pl companies"],
    "small-business": ["3pl for small business", "small business 3pl", "best 3pl for small business", "fulfillment for small business"],
    "pricing": ["3pl pricing", "3pl costs", "fulfillment pricing", "3pl fulfillment pricing", "3pl warehouse pricing"],
    "shipping": ["freight consolidation", "ecommerce shipping", "ltl shipping", "shipping services"],
    "florida": ["3pl florida", "fulfillment center orlando", "3pl orlando", "3pl miami", "3pl warehouse miami"],
    "walmart": ["walmart fulfillment services", "walmart fulfillment", "fulfillment for walmart"],
    "shopify": ["shopify fulfillment", "shopify fulfillment services", "shopify fulfillment company", "shopify 3pl"],
    "fbm": ["amazon fbm", "fbm amazon", "merchant fulfilled amazon"], "multichannel": ["omnichannel fulfillment", "multichannel fulfillment", "multi channel fulfillment"],
    "auto": ["auto parts fulfillment", "automotive fulfillment", "auto parts warehousing"], "apparel": ["apparel fulfillment", "clothing fulfillment"],
    "beauty": ["cosmetics fulfillment", "beauty products fulfillment", "beauty fulfillment"], "supplements": ["supplement fulfillment"],
    "industries": ["food fulfillment", "electronics fulfillment", "toy fulfillment"], "packaging": ["custom packaging fulfillment", "branded packaging fulfillment", "contract packaging services", "packaging fulfillment"],
    "software": ["fulfillment software", "3pl software", "ecommerce fulfillment software", "order fulfillment software"],
    "fba": ["amazon fba prep", "amazon prep center", "fba prep center", "fba prep services", "amazon fba prep services", "fba prep"],
    "kitting": ["kitting services", "kitting", "kitting and assembly"], "pickpack": ["pick and pack services", "pick and pack", "pick and pack fulfillment"],
    "reverse": ["reverse logistics services", "reverse logistics", "reverse logistics company"], "returns": ["returns management", "ecommerce returns", "returns processing"],
    "crossdock": ["cross docking services", "cross docking", "cross dock warehouse"], "subscription": ["subscription box fulfillment", "subscription fulfillment"],
    "retail": ["retail fulfillment", "retail distribution", "retail logistics"], "b2c-b2b": ["wholesale fulfillment", "b2b and b2c fulfillment", "wholesale warehousing"],
    "b2b": ["b2b fulfillment", "b2b fulfillment services", "b2b logistics"], "inventory": ["inventory storage", "inventory storage services", "overflow warehouse"],
    "whsolutions": ["distribution services", "warehousing and distribution", "warehouse and distribution", "distributed warehousing"],
    "warehousing": ["warehousing services", "3pl warehousing", "warehousing", "ecommerce warehousing"], "ecommerce": ["ecommerce fulfillment", "ecommerce fulfillment services", "e commerce fulfillment center"],
}


STOP = {"for", "and", "the", "of", "in", "a", "an", "to", "by", "on", "&", "with", "is"}


def variant_key(k):
    """Same key = same search in different word order or spelling (Keyword Planner gives these one shared volume)."""
    k = k.replace("e commerce", "ecommerce").replace("fulfilment", "fulfillment").replace("3rd party", "third party").replace("multi channel", "multichannel").replace("omni channel", "omnichannel")
    return " ".join(sorted(w[:-1] if w.endswith("s") and len(w) > 3 else w for w in k.split() if w not in STOP))


def dedupe(rows):
    seen, out = set(), []
    for r in rows:
        vk = variant_key(r["keyword"])
        if vk in seen: continue
        seen.add(vk); out.append(r)
    return out


def build():
    register_run()
    kw = universe()
    pages = {p[0]: dict(id=p[0], name=p[1], url=p[2], status=p[3], rule=re.compile(p[4]), head=re.compile(p[5]), notes=p[6],
                        need=re.compile(NEED.get(p[0], ".")), prefer=PREFER.get(p[0], []), kws=[]) for p in PAGES}
    order = [p[0] for p in PAGES]
    dropped = 0
    for k, r in kw.items():
        if NOISE.search(k) or not RELEVANT.search(k) or len(k) > 80:
            dropped += 1; continue
        for pid in order:
            if pages[pid]["rule"].search(k):
                if pages[pid]["need"].search(k):
                    pages[pid]["kws"].append(r)
                else:
                    dropped += 1
                break
    out = []
    v = lambda r: r["avg"] or 0
    for pid in order:
        p = pages[pid]; ks = sorted(p["kws"], key=lambda r: (-v(r), len(r["keyword"])))
        heads = [r for r in ks if p["head"].search(r["keyword"]) and len(r["keyword"].split()) <= 4]
        by_kw = {r["keyword"]: r for r in ks}
        pref = [by_kw[k] for k in p["prefer"] if k in by_kw]
        primary = pref[0] if pref else (heads[0] if heads else (ks[0] if ks else None))
        rest = [r for r in dedupe(([primary] if primary else []) + ks) if r is not primary]
        question = lambda k: re.match(r"(what|how|why|when|where|which|who|can|do|does|is|are|should)\b", k)
        short = [r for r in rest if len(r["keyword"].split()) <= 3 and not question(r["keyword"])]
        secondary = [r for r in short if v(r) >= 20][:8] or short[:5]
        sec_set = {id(r) for r in secondary}
        longtail = [r for r in rest if id(r) not in sec_set and (len(r["keyword"].split()) >= 3) and v(r) > 0 and not question(r["keyword"])][:15]
        questions = [r for r in rest if question(r["keyword"]) and v(r) > 0][:8]
        fmt = lambda r: dict(keyword=r["keyword"], volume=r["avg"], volume_label=vol_label(r), volume_type="rounded" if r["_rounded"] else "range",
                             competition=r.get("comp") or "", cpc_low=r.get("bid_low"), cpc_high=r.get("bid_high"), yoy=r.get("yoy") or "", run=r["_run"])
        out.append(dict(id=pid, name=p["name"], url=p["url"], status=p["status"], notes=p["notes"], total_keywords=len(ks),
                        cluster_volume=sum(v(r) for r in ks if r["_rounded"]),
                        primary=fmt(primary) if primary else None, secondary=[fmt(r) for r in secondary],
                        longtail=[fmt(r) for r in longtail], questions=[fmt(r) for r in questions]))
    summary = dict(built=DATE, run=RUN_ID, keywords_considered=len(kw), dropped_as_noise=dropped,
                   assigned=sum(len(pages[p]["kws"]) for p in order), pages=len(out),
                   runs=sorted(d for d in os.listdir(os.path.join(ROOT, "runs")) if d.startswith("run-")))
    json.dump(dict(summary=summary, pages=out), open(os.path.join(HERE, "page-keywords.json"), "w"), indent=1)
    return summary, out


if __name__ == "__main__":
    s, pages = build()
    print(json.dumps(s, indent=1))
    for p in pages:
        pr = p["primary"]
        print(f"\n[{p['status']}] {p['name']} {p['url']}  ({p['total_keywords']} kws, cluster {p['cluster_volume']:,})")
        print("  P:", pr and f"{pr['keyword']} ({pr['volume_label']})")
        print("  S:", "; ".join(f"{x['keyword']} ({x['volume_label']})" for x in p["secondary"]))
        print("  L:", "; ".join(f"{x['keyword']} ({x['volume_label']})" for x in p["longtail"][:12]))
        print("  Q:", "; ".join(f"{x['keyword']} ({x['volume_label']})" for x in p["questions"][:4]))
