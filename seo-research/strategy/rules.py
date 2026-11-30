"""Shared classification rules (analyst rules, not measured data). Used by strategy/analyze.py and 2027/build_2027.py."""
import re

def stem(k):
    out = []
    for w in k.replace("-", " ").split():
        if w in ("for", "in", "the", "a", "of", "and", "&"): continue
        w = {"usa": "us", "3rd": "third", "e-commerce": "ecommerce"}.get(w, w)
        w = re.sub(r"ies$", "y", w); w = re.sub(r"(?<!s)s$", "", w); w = re.sub(r"(ing|ed|e)$", "", w)
        out.append(w)
    return " ".join(sorted(out))

# ---------------- Phase 3/4 rules ----------------
US_STATES = "alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|georgia|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming"
US_CITIES = "los angeles|la|dallas|houston|austin|san antonio|chicago|atlanta|newark|miami|orlando|kissimmee|tampa|jacksonville|phoenix|las vegas|reno|salt lake city|denver|seattle|portland|sacramento|san diego|san francisco|bay area|inland empire|ontario ca|riverside|fresno|memphis|nashville|charlotte|columbus|indianapolis|detroit|minneapolis|kansas city|st louis|philadelphia|pittsburgh|baltimore|boston|nyc|brooklyn|long island|edison|savannah|louisville|cincinnati|cleveland|oklahoma city|albuquerque|boise|norfolk|richmond|raleigh|buffalo|fort worth|dfw|sweetwater"
NON_US = r"\b(uk|united kingdom|england|london|india|uae|dubai|pakistan|malaysia|canada|toronto|mississauga|vancouver|germany|europe|eu|australia|sydney|melbourne|china|shenzhen|mexico|philippines|singapore|nigeria|south africa|kenya|ireland|netherlands|poland|spain|italy|france|japan|korea|vietnam|bangladesh|sri lanka|saudi|qatar|egypt|brazil|chile|colombia|peru|new zealand|ontario canada|bangalore|delhi|mumbai|chennai|hyderabad|karachi|lahore)\b"
COMPETITOR_BRANDS = r"\b(amazon warehousing|awd|amazon multi ?channel fulfillment|amazon mcf|shopify fulfillment network|shipbob|ship bob|shipmonk|ship monk|flowspace|flow space|stord|dcl logistics|dclcorp|ryder|saddle creek|red stag|amz prep|amzprep|prep prime|prepprime|deliverr|efulfillment service|fbaprep4u|shiphero|ship hero|rakuten|whiplash|ware2go|flexport|shipfusion|easyship|fulfillrite|shipnetwork|ships ?station|shipstation|extensiv|3pl central|veracore|logiwa|deposco|radial|geodis|dhl|fedex|ups|xpo|gxo|c\.?h\.? robinson|chrobinson|expeditors|kenco|nfi|uline|tagg|ruby has|byrd|whitebox|cahoot|shopify fulfillment network|walmart fulfillment services|wfs|liberty warehousing|wavepoint|crossdocks storage|omni transloading|24 7 crossdock|247 crossdock|warehousecrossdock|green seed|inmar|premium retail services|r ?& ?b distributors|rb distributors|cwr|aero fulfillment|westrock|kelly services|onedaybundle|prepcenter|prepvia|launchhub|riteprep|smartprepcenter|fba prep finder|fbaprepfinder|preppartners|simple distribution|curagroup|3plhub|3plogistics|3plcenter|efulfillment|essendant|dp wagner|gw world|averitt|iron mountain|universal logistics|covenant|hub group|boxzooka|argents|ksp|salesupply|jaygroup|legacy scs|bain|salesforce|loop returns|shippo|cin7|gominimal)\b"
IRRELEVANT = [
 (r"\b(jobs?|careers?|hiring|employment|salary|salaries|wage|pay rate|associate|job description|resume|indeed|glassdoor|part time|full time|shift|work from home)\b", "Job search"),
 (r"\b(login|log in|sign in|tracking number|track (my )?(order|package)|phone number|customer service|contact number|hours|address)\b", "Account / lookup"),
 (NON_US, "Outside the US market"),
 (r"\b(course|courses|certification|certificate|training|degree|exam|tesda|nc ii|pdf|ppt|quizlet|essay|thesis|book)\b", "Training / academic"),
 (r"\b(self storage|storage units?|public storage|extra space|cubesmart|u-?haul|life storage|mini storage|storage unit near me|climate controlled storage unit)\b", "Consumer self-storage"),
 (r"\b(rack|racks|racking|shelving|shelves|shelf|bins?|pallet jack|forklift|conveyor|mezzanine|for sale|lease|leasing|rent|rental|for rent|realtor|real estate|square feet for)\b", "Equipment / real estate"),
 (r"amazon (warehouse|fulfillment center|fc)( jobs| near| close| closest|$)|closest amazon warehouse|walmart (warehouse|fulfillment center|distribution center)|target (warehouse|distribution)|costco|sam's club|ups warehouse|fedex warehouse|usps warehouse", "Retailer's own facility / job intent"),
 (r"\b(estate liquidation|home liquidation|furniture liquidation|garage door|bathroom|kitchen|house refurbishment|window refurbishment|front door|pallet liquidation|truckload liquidation|liquidation pallets?)\b", "Consumer liquidation / home refurbishment"),
 (r"\b(food ?service distributors?|food distributors?|grocery (store )?distributors?|beverage distributors?|specialty food|produce|meat|seafood|restaurant|wholesale food|food and beverage distributors?|liquor|beer|wine)\b", "Food distribution (distributor intent)"),
 (r"\b(co[- ]?packing|copacking|co[- ]?packer|contract manufacturing|private label manufacturer)\b", "Contract manufacturing / co-packing"),
 (r"\b(pharmaceutical|pharma|drug|cannabis|cbd|hemp|firearms?|ammunition|alcohol|tobacco|vape)\b", "Regulated product - verify capability first"),
 (r"\b(minecraft|fs25|game|meaning in hindi|in hindi|in urdu|tamil|telugu|wikipedia|definition of supply chain)\b", "Unrelated"),
 (r"\b(rma risk|risk management association)\b", "Different meaning of acronym"),
 (r"\b(magazine subscription|newspaper subscription)\b", "Publishing subscription fulfillment"),
 (r"liquidat|refurbish", "Liquidation / refurbishment - not an OneFulfillCenter service"),
 (r"(amazon|walmart|target) (warehouse )?(returns?|return pallets?|pallets?)\b|return policy|returns? on shopify|shopify returns|pallet returns", "Consumer returns / resale pallets"),
 (r"^(wholesale )?distribution (services|companies|company)$|wholesale distribut|wholesale (and|&) distribution compan|wholesale retail distributors|distributors? (companies|near)|\bdistributors?\b", "Distributor intent (buyers looking for product distributors, not a 3PL)"),
 (r"(walmart|target|amazon|costco|dollar general|nike|publix|kroger)\b.*\b(warehous\w*|distribution cent\w*|fulfillment cent\w*|distribution)", "Retailer's own facility / program"),
 (r"s & s warehousing|southern warehousing|wave ?point|new era warehousing|worley|jillamy|mclane|unfi|ferguson", "Company name"),
 (r"\binternational\b(?! sellers)|\bglobal\b", "International / global logistics - outside US-focused offer"),
 (r"cold storage|temperature controlled|refrigerated|frozen", "Cold chain - not offered (temperature-controlled page redirects)"),
]
VOCAB_EXTRA = set("""a an and or the for in of to on with by at from my me near best top cheap affordable small large business businesses company companies service services
provider providers partner partners center centers centre warehouse warehouses warehousing storage store stores inventory fulfillment fulfilment fulfil fulfill fulfilled logistics logistic
3pl 3pls 3 pl 4pl third 3rd party order orders ecommerce e-commerce ecom online seller sellers amazon fba fbm prep prepping preparation shopify walmart ebay etsy tiktok shop
b2b b2c dtc d2c wholesale retail retailer retailers kitting kit kits assembly bundling bundle bundles pick pack packing picking ship shipping shipment shipments returns return reverse
cross dock docking docks transloading transload freight pallet pallets case bulk overflow subscription box boxes recurring monthly edi compliance routing guide chargeback chargebacks
cost costs price prices pricing rate rates fee fees quote calculator per unit month what is how does do are why when which vs versus guide meaning definition process examples types
us usa united states nationwide outsourced outsource outsourcing solutions solution management managed distribution distributing services processing handling labeling label labels
fnsku barcode polybag polybagging inbound replenishment replenish forwarding forwarder omnichannel multichannel multi channel omni marketplace marketplaces channel channels
software system systems platform integration integrations app apps api technology visibility real time sync tracking support value added custom packaging contract public shared
commercial short long term space facility facilities provider's industry industries brands brand manufacturers manufacturer importers importer startups startup ltl ftl asn
apparel clothing fashion beauty cosmetics skincare supplement supplements auto parts automotive car accessories cpg consumer goods outdoor sporting medical dental electronics home
benefits choose choosing hire find need needs reduce costs ship-from receiving putaway inspection grading restocking restock exchanges rma 2 day two same next
& e commerce delivery largest biggest difference mean that not your only between fast location local mile charges items ordering start based integrated national worldwide 2pl 5pl 1pl 3th pls crossdock control midwest sq ft fulfill magento netsuite quickbooks operations demand forward it s""".split())

SOFTWARE = r"\b(software|wms|magento|netsuite|quickbooks|sap|oracle|zoho|d365|warehousing management|warehousing systems?|stock management|warehouse management system|warehouse management systems|warehouse management|inventory management system|inventory software|oms|order management system|erp|api|apps?|platform|returns? solutions?|saas|edi software|edi provider|edi 835|edi 850|edi 856|edi 810|barcode software|label printer|label maker|scanner)\b"

CLUSTERS = [  # (cluster, regex) - first match wins; order matters
 ("Software and technology", SOFTWARE),
 ("Cost and pricing", r"\b(cost|costs|price|prices|pricing|rates?|fees?|quote|calculator|cheap|affordable|per pallet|per order|per unit|per month|budget)\b"),
 ("Amazon FBA replenishment", r"(fba|amazon).*(replenish|inventory storage|overflow|storage|awd|capacity|restock|forward)|(replenish|overflow).*(amazon|fba)|third party warehouse for amazon|store inventory (before|and) (send|ship)"),
 ("Amazon FBA preparation", r"\bfba\b|fnsku|amazon prep|prep center|prep service|amazon (fba )?(labeling|bundling|polybag|inbound|3pl|seller)|walmart wfs prep|wfs prep|amazon removal|fulfilled by merchant|\bfbm\b"),
 ("Subscription fulfillment", r"subscription"),
 ("Kitting", r"kitting|\bkit\b|kits\b|bundl|assembly|gift set|value added"),
 ("Cross docking", r"cross ?dock|crossdock|transload|devann|container unload|freight consolidation"),
 ("Returns management", r"\breturns?\b(?! to vendor)|\brma\b|restock|exchanges?"),
 ("Reverse logistics", r"reverse (logistic|supply|fulfillment)|refurbish|liquidat|return to vendor|inventory recovery|repair"),
 ("Pick and pack", r"pick.{0,6}pack|order picking|picking and packing|pick and ship|order packing|pick pack"),
 ("Retail fulfillment", r"retail|\bedi\b|routing guide|chargeback|store replenish|big box|walmart (supplier|marketplace|chargeback)|fulfillment for target"),
 ("B2B fulfillment", r"\bb2b\b|wholesale|bulk order|case pick|pallet (fulfillment|pick|build)|mixed pallet|\bltl\b|distributor|manufacturer|asn|distribution (services|center services)|warehouse and distribution services"),
 ("Inventory storage", r"inventory storage|storage warehouse|overflow|pallet storage|bulk storage|product storage|business storage|warehouse storage|short term (warehouse )?storage|long term (warehouse )?storage|seasonal (inventory )?storage|storage space|storage services|storage solutions|inventory warehous"),
 ("Warehousing", r"warehous|bonded"),
 ("Ecommerce fulfillment", r"e ?-?commerce|shopify|woocommerce|bigcommerce|etsy|ebay|tiktok|online (store|order|seller)|\bdtc\b|\bd2c\b|direct to consumer|order fulfillment|order processing|multi ?channel|omni ?channel|marketplace|dropship|fulfillment for (amazon|walmart|shopify)"),
 ("Core 3PL", r"\b3pl\b|3 pl|3pls|3 party logistic|3th party|third logistics|third party logistic|3rd party logistic|third party fulfillment|3rd party fulfillment|fulfillment (company|companies|service|services|center|centers|warehouse|provider|partner|solution|network)|fulfilment|logistics (company|companies|provider|services|partner)|\b4pl\b"),
]
INDUSTRY = r"\b(apparel|clothing|fashion|shoe|footwear|beauty|cosmetic|cosmetics|skincare|skin care|makeup|supplement|nutraceutical|vitamin|auto parts|automotive|car parts|car accessories|cpg|consumer goods|consumer packaged|outdoor|camping|hunting|sporting goods|fitness|medical|dental|building (supplies|materials)|arts and crafts|craft|home goods|furniture|electronics|toys?|jewelry|book|pet|baby|health)\b"

def geo_of(k):
    if re.search(r"\bnear me\b", k): return "Near me"
    m = re.search(rf"\b({US_STATES})\b", k)
    if m: return m.group(1).title()
    m = re.search(rf"\b({US_CITIES})\b", k)
    if m and m.group(1) != "la" or re.search(r"\bla\b(?! (fitness|times))", k) and re.search(r"\b3pl|fulfil|warehous|prep", k):
        return (m.group(1) if m else "la").title()
    if re.search(r"\b(usa|us|united states|america|american|nationwide|east coast|west coast|midwest)\b", k): return "US-wide"
    return ""

QUESTION = r"^(what|how|why|when|where|which|who|is|are|does|do|can|should|will)\b|\b(meaning|definition|define|explained|examples?|guide|process|steps|types of|vs|versus|difference|benefits|pros and cons|advantages|requirements|checklist)\b"
def intent_of(k, geo, brand, cluster):
    sec, note = "", ""
    if brand: p = "Navigational"
    elif re.search(r"\b(vs|versus|compare|comparison|alternatives?|competitors?|reviews?|best|top|leading|largest|biggest)\b", k): p = "Comparison"
    elif geo and geo not in ("US-wide",): p = "Local"
    elif re.search(QUESTION, k): p = "Informational"
    elif re.search(r"\b(services?|company|companies|provider|providers|partner|outsourc\w*|hire|quote|near me|agency|firm|for (small business|startups|amazon|shopify|ecommerce|wholesalers|manufacturers|importers|tiktok shop))\b", k): p = "Transactional"
    else: p = "Commercial investigation"
    if cluster == "Cost and pricing" and p not in ("Informational", "Comparison"): p, sec = "Commercial investigation", "Informational"
    if p in ("Commercial investigation", "Transactional") and len(k.split()) <= 2:
        sec, note = "Informational", "Short head term: Google mixes definitions with provider pages"
    if re.search(r"\bfulfillment centers?\b|\bwarehouse\b$", k) and not re.search(r"services?|company|3pl|ecommerce|prep", k):
        sec, note = "Navigational / job", "Also used by job seekers and people looking for Amazon/Walmart facilities"
    if cluster == "Returns management" and re.search(r"management$|solutions?$|platform|portal", k):
        sec, note = "Software", "Returns-software vendors dominate this SERP"
    if cluster == "Inventory storage" and not re.search(r"business|ecommerce|pallet|overflow|3pl|amazon|fba|inventory", k):
        sec, note = "Consumer", "Self-storage intent risk"
    if p == "Local" and geo == "Near me": note = note or "Needs a Google Business Profile at a real facility"
    return p, sec, note

CLUSTER_BASE = {  # business relevance, feasibility (estimate), conversion
 "Core 3PL": (9, 3, 7), "Ecommerce fulfillment": (10, 4, 8), "B2B fulfillment": (10, 6, 8), "Amazon FBA preparation": (10, 5, 9),
 "Amazon FBA replenishment": (10, 7, 9), "Warehousing": (9, 3, 8), "Kitting": (9, 6, 8), "Pick and pack": (9, 5, 8), "Reverse logistics": (8, 3, 7),
 "Returns management": (8, 4, 7), "Cross docking": (8, 5, 7), "Inventory storage": (9, 4, 8), "Subscription fulfillment": (9, 6, 8),
 "Retail fulfillment": (9, 4, 8), "Cost and pricing": (9, 6, 8), "Industry-specific fulfillment": (8, 6, 8), "Geographic fulfillment": (7, 5, 8),
 "Informational logistics topics": (7, 5, 3), "Software and technology": (3, 2, 2), "Competitor brands": (3, 3, 3), "Off-topic": (1, 1, 1),
}
INTENT_SCORE = {"Transactional": 10, "Commercial investigation": 8, "Local": 8, "Comparison": 7, "Informational": 3, "Navigational": 2}
CONV_INTENT = {"Transactional": 9, "Local": 8, "Commercial investigation": 7, "Comparison": 7, "Informational": 3, "Navigational": 1}
DEMAND = lambda v: 1 if not v else 3 if v <= 50 else 6 if v <= 500 else 8 if v <= 5000 else 9 if v <= 50000 else 10
BUCKET = lambda v: "No data" if v is None else "0-10" if v < 10 else "10-100" if v <= 50 else "100-1K" if v <= 500 else "1K-10K" if v <= 5000 else "10K-100K" if v <= 50000 else "100K-1M" if v <= 500000 else "1M+"
