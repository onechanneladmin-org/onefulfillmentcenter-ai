# Seed keyword source data for OneFulfillCenter (research date 2026-11-28).
# Line format: keyword | subcategory | intent | priority | relevance | source | notes
# intent: C=Commercial investigation, T=Transactional, I=Informational, P=Comparison, N=Navigational, L=Local commercial
# source codes resolve in SOURCES below; blank = analyst seed from service terminology.
OFC = "https://onefulfillcenter.com"
SOURCES = {
    "OFC": OFC + "/", "OFC-ECOM": OFC + "/ecommerce-fulfillment/", "OFC-B2B": OFC + "/b2b-fulfillment/", "OFC-FBA": OFC + "/amazon-fba-prep/",
    "OFC-WH": OFC + "/warehousing/", "OFC-KIT": OFC + "/kitting/", "OFC-PP": OFC + "/pick-and-pack/", "OFC-RL": OFC + "/reverse-logistics/",
    "OFC-RM": OFC + "/returns-management/", "OFC-XD": OFC + "/cross-docking/", "OFC-IS": OFC + "/inventory-storage/", "OFC-SUB": OFC + "/subscription-fulfillment/",
    "OFC-RET": OFC + "/retail-fulfillment/",
    "FLOW": "https://flow.space/", "FLOW-B2B": "https://flow.space/fulfillment/retail", "FLOW-EDI": "https://flow.space/edi", "FLOW-FBA": "https://flow.space/fulfillment/amazon",
    "STORD": "https://www.stord.com/", "STORD-PRICE": "https://stord.com/pricing",
    "SB": "https://www.shipbob.com/", "SB-EDI": "https://www.shipbob.com/edi-fulfillment/", "SB-KIT": "https://www.shipbob.com/kitting/", "SB-PRICE": "https://www.shipbob.com/pricing/",
    "SB-AMZ": "https://www.shipbob.com/amazon-fulfillment/", "SB-STORE": "https://www.shipbob.com/inventory-storage/", "SB-RET": "https://www.shipbob.com/retail-distribution/",
    "SM": "https://www.shipmonk.com/", "SM-FBA": "https://www.shipmonk.com/fulfillment-solutions/marketplace-fulfillment", "SM-BOND": "https://www.shipmonk.com/bonded-warehouses",
    "SM-RL": "https://www.shipmonk.com/fulfillment-solutions/reverse-logistics", "SM-PRICE": "https://www.shipmonk.com/pricing",
    "DCL": "https://dclcorp.com/", "DCL-KIT": "https://dclcorp.com/services/kitting-assembly/", "DCL-RL": "https://dclcorp.com/services/reverse-logistics/",
    "RYDER": "https://www.ryder.com/en-us/e-commerce", "RYDER-SHARED": "https://www.ryder.com/en-us/logistics/shared-warehousing", "RYDER-WHOLE": "https://www.ryder.com/en-us/logistics/omnichannel-fulfillment/wholesale-fulfillment",
    "SC": "https://www.sclogistics.com/", "SC-SUB": "https://www.sclogistics.com/fulfillment/subscription-fulfillment/",
    "RS": "https://redstagfulfillment.com/", "RS-PALLET": "https://redstagfulfillment.com/pallet-storage-warehouse/", "RS-BIG": "https://redstagfulfillment.com/big-heavy-bulky/",
    "AMZ": "https://amzprep.com/", "AMZ-WHOLE": "https://amzprep.com/wholesale-prep/", "AMZ-B2B": "https://amzprep.com/b2b-fulfillment/", "AMZ-CALC": "https://amzprep.com/3pl-cost-calculator/",
    "PP": "https://prepprime.com/", "PP-WFS": "https://prepprime.com/walmart-wfs-prep/", "PP-STORE": "https://prepprime.com/warehouse-storage/", "PP-2STEP": "https://prepprime.com/2-step-dropshipping/",
    "SERP": "Google.com US SERP / People Also Ask, captured 2026-11-27", "AC": "Google autocomplete (US, en), captured 2026-11-28",
    "KP": "Google Keyword Planner idea export, 2026-11-27",
}

# Group defaults: sheet, category, service, customer, problem, target page
GROUPS = {
 "core": ("Core 3PL Seed Keywords", "A - Core business", "3PL (all services)", "Any business evaluating a 3PL partner", "Needs an outsourced logistics partner instead of running its own warehouse", "/ (homepage)"),
 "home": ("Homepage Seed Keywords", "B - Service (homepage cluster)", "3PL / omnichannel fulfillment", "Brands, Amazon sellers, wholesalers and importers comparing 3PLs", "Wants one partner for storage, fulfillment and FBA replenishment", "/ (homepage)"),
 "ecom": ("Ecommerce Fulfillment", "B - Service", "Ecommerce Fulfillment", "DTC / Shopify / marketplace brands", "Orders, packing and shipping are slowing growth", "/ecommerce-fulfillment/"),
 "b2b": ("B2B Fulfillment", "B - Service", "B2B Fulfillment", "Brands, manufacturers and wholesalers selling to retailers and distributors", "Needs case/pallet orders shipped accurately and on time", "/b2b-fulfillment/"),
 "fba": ("Amazon FBA Prep", "B - Service", "Amazon FBA Prep", "Amazon sellers (private label, wholesale, importers)", "Needs inventory prepped to Amazon rules and sent to FBA without rejections", "/amazon-fba-prep/"),
 "wh": ("Warehousing", "B - Service", "Warehousing", "Businesses needing outsourced warehouse space and handling", "Has outgrown its space or wants to stop running a warehouse", "/warehousing/"),
 "kit": ("Kitting", "B - Service", "Kitting", "Brands selling bundles, gift sets, sample kits or retail packs", "Needs kits assembled before orders ship", "/kitting/"),
 "pp": ("Pick & Pack", "B - Service", "Pick & Pack", "Ecommerce brands outsourcing order processing", "Packing errors and slow order turnaround", "/pick-and-pack/"),
 "rl": ("Reverse Logistics", "B - Service", "Reverse Logistics", "Brands and retailers handling B2B returns, repairs and recovery", "Returned inventory loses value or sits unprocessed", "/reverse-logistics/"),
 "rm": ("Returns Management", "B - Service", "Returns Management", "DTC brands with consumer returns", "Returns processing is slow and stock isn't restocked", "/returns-management/"),
 "xd": ("Cross Docking", "B - Service", "Cross Docking", "Importers and brands moving freight to outbound lanes", "Wants freight moved through without long storage dwell", "/cross-docking/"),
 "is": ("Inventory Storage", "B - Service", "Inventory Storage", "Sellers needing overflow, pallet or buffer storage (incl. before Amazon FBA)", "Not enough space or Amazon storage limits/fees", "/inventory-storage/"),
 "sub": ("Subscription Fulfillment", "B - Service", "Subscription Fulfillment", "Subscription box companies", "Recurring kitting and ship waves are hard to run in-house", "/subscription-fulfillment/"),
 "ret": ("Retail Fulfillment", "B - Service", "Retail Fulfillment", "Suppliers to big-box and specialty retail", "Retailer compliance, routing guides and chargebacks", "/retail-fulfillment/"),
 "prob": ("Customer Problem Keywords", "F - Problem-based", "Varies", "Business owners describing a problem", "See keyword", "Varies"),
 "sol": ("Customer Solution Keywords", "G - Solution-based", "Varies", "Business owners describing the solution they want", "See keyword", "Varies"),
 "ind": ("Industry Keywords", "H - Industry-specific", "Ecommerce / B2B fulfillment", "Brands in a specific vertical", "Needs a 3PL that handles its product type", "Industry page (proposed) or blog"),
 "geo": ("Geographic Keywords", "K - Geographic", "3PL / warehousing", "Buyers needing regional coverage", "Needs a warehouse in a specific state or city", "Location page (only for verified facilities)"),
 "cost": ("Cost and Pricing Keywords", "L - Cost and pricing", "Pricing", "Evaluators comparing costs", "Wants to know what a 3PL will cost", "/3pl-pricing/ (proposed)"),
 "info": ("Informational Keywords", "M - Informational", "Education", "Researchers early in the buying journey", "Needs to understand a logistics concept", "Blog"),
 "cmp": ("Comparison Keywords", "N - Comparison", "Decision support", "Buyers choosing between models", "Unsure which fulfillment model fits", "Blog / comparison page"),
 "comp": ("Competitor Seed Keywords", "J - Competitor-related", "Competitor brands", "Buyers researching or switching from a named provider", "Evaluating or leaving a competitor", "Comparison / alternatives page (proposed)"),
 "soft": ("Software and Technology Keywords", "O - Software and technology", "Software (kept separate)", "Brands researching fulfillment technology", "Wants inventory visibility and order sync", "Not a service page - support content only"),
}

SEEDS = {
"core": """
3pl|Head term|C|High|9|KP|Broad; mixed intent
third party logistics|Head term|C|High|9|KP|
3pl services|Service modifier|C|High|10|KP|
3pl company|Provider modifier|C|High|10|KP|
3pl companies|Provider modifier|C|High|10|SERP|PAA 'Who are the top 10 3PL companies?'
3pl provider|Provider modifier|C|High|10|KP|
3pl providers|Provider modifier|C|High|10|KP|
third party logistics company|Provider modifier|C|High|10|KP|
third party logistics companies|Provider modifier|C|High|10|KP|
third party logistics provider|Provider modifier|C|High|10|KP|
third party logistics services|Service modifier|C|High|10||
3pl logistics|Head term|C|Medium|8|KP|
3pl logistics company|Provider modifier|C|High|10|KP|
3pl fulfillment|Service modifier|C|High|10|FLOW|Flowspace title '3PL Fulfillment Services'
3pl fulfillment services|Service modifier|T|High|10|FLOW|
3pl fulfillment company|Provider modifier|T|High|10|RS|Red Stag title 'A 3PL Ecommerce Fulfillment Company'
3pl fulfillment center|Facility modifier|C|High|10||
3pl warehouse|Facility modifier|C|High|10|KP|
3pl warehousing|Facility modifier|C|High|10|KP|
fulfillment company|Provider modifier|C|High|10|SB|ShipBob 'Best Fulfillment Company'
fulfillment companies|Provider modifier|C|High|10||
fulfillment services|Service modifier|C|High|10||
fulfillment service provider|Provider modifier|C|High|10|SERP|
fulfillment center|Facility modifier|C|Medium|8|KP|Also job-seeker intent - check
fulfillment centers|Facility modifier|C|Medium|8||
fulfillment warehouse|Facility modifier|C|High|9|KP|
order fulfillment company|Provider modifier|T|High|10|KP|
order fulfillment services|Service modifier|T|High|10|FLOW|
outsourced fulfillment|Outsourcing modifier|C|High|10|SB-PRICE|ShipBob 'outsourced fulfillment service'
outsourced order fulfillment|Outsourcing modifier|C|High|10|SB-PRICE|
outsource fulfillment|Outsourcing modifier|C|High|10||
third party fulfillment|Service modifier|C|High|10|KP|
third party fulfillment services|Service modifier|T|High|10||
3rd party logistics|Spelling variant|C|Medium|9|KP|
3rd party fulfillment|Spelling variant|C|Medium|9|KP|
logistics and fulfillment services|Service modifier|C|Medium|8||
warehousing and fulfillment|Service modifier|C|High|10|KP|
warehouse and fulfillment services|Service modifier|C|High|10||
fulfillment partner|Partner modifier|C|Medium|9|FLOW|Flowspace 'fulfillment partner'
3pl partner|Partner modifier|C|Medium|9||
logistics partner for ecommerce|Partner modifier|C|Medium|8||
omnichannel 3pl|Model modifier|C|Medium|9||
""",
"home": """
omnichannel fulfillment|Positioning|C|High|10|OFC|Homepage H2 'Omni-channel fulfillment'
omnichannel fulfillment services|Positioning|T|High|10|SC|Saddle Creek 'Omnichannel Fulfillment'
omnichannel fulfillment company|Positioning|T|High|10||
multichannel fulfillment|Positioning|C|High|9|KP|
multi channel fulfillment services|Positioning|T|Medium|9||
b2b and b2c fulfillment|Positioning|C|High|10|OFC|Homepage 'B2B and B2C orders'
b2c and b2b fulfillment services|Positioning|T|High|10|STORD|Stord 'Order Fulfillment Services - B2B, B2C, Ecommerce'
distributed fulfillment network|Network|C|Medium|8|OFC|Homepage 'distributed warehouse network'
distributed warehouse network|Network|C|Medium|8|OFC|
nationwide fulfillment network|Network|C|Medium|8|OFC|Homepage 'Nationwide Logistics Network'
nationwide 3pl|Network|C|Medium|9||
us fulfillment center|Geography|C|High|9||
fulfillment center usa|Geography|C|High|9|KP|
3pl usa|Geography|C|High|10||
3pl company usa|Geography|T|High|10||
us 3pl|Geography|C|High|10||
us warehouse for ecommerce|Geography|C|High|9||
2 day shipping fulfillment|Delivery promise|C|Medium|7|OFC|Only if the 1-2 day claim is verified
fulfillment for brands and retailers|Positioning|C|Medium|8|OFC|Homepage 'Brands & Retailers'
end to end fulfillment|Positioning|C|Medium|8||
one stop fulfillment|Positioning|C|Low|7|OFC|Homepage 'one-stop fulfillment hub'
next generation fulfillment|Positioning|N|Low|4|OFC|Current homepage H1 - low search meaning
""",
"ecom": """
ecommerce fulfillment|Head term|C|High|10|KP|
ecommerce fulfillment services|Service modifier|T|High|10|DCL|DCL title 'Ecommerce Fulfillment Services'
ecommerce fulfillment company|Provider modifier|T|High|10||
ecommerce fulfillment companies|Provider modifier|T|High|10|KP|
ecommerce fulfillment center|Facility modifier|C|High|10|KP|
ecommerce fulfillment provider|Provider modifier|T|High|10|KP|
ecommerce fulfillment solutions|Solution modifier|C|High|9|RYDER|Ryder 'E-commerce Fulfillment Solutions'
ecommerce order fulfillment|Process|C|High|10|KP|
ecommerce order fulfillment services|Process|T|High|10||
ecommerce 3pl|Provider modifier|C|High|10|KP|
3pl ecommerce fulfillment|Provider modifier|T|High|10|KP|
ecommerce logistics|Head term|C|Medium|8||
ecommerce logistics company|Provider modifier|C|Medium|9||
ecommerce warehousing|Storage|C|High|9|RS|Red Stag 'Ecommerce Warehousing Services'
ecommerce warehouse|Storage|C|High|9|KP|
online store fulfillment|Customer language|C|Medium|9||
online order fulfillment|Customer language|C|Medium|9||
dtc fulfillment|DTC|C|High|10|KP|
d2c fulfillment|DTC|C|High|10|KP|
direct to consumer fulfillment|DTC|C|High|10||
direct to consumer logistics|DTC|C|Medium|9||
dtc 3pl|DTC|C|Medium|10|SM|ShipMonk '3PL for D2C ecommerce brands'
d2c 3pl|DTC|C|Medium|10|SM|
shopify fulfillment|Platform|C|High|9|KP|Confirm Shopify integration
shopify fulfillment service|Platform|T|High|9|KP|
shopify 3pl|Platform|C|High|9|RS|Red Stag 'Shopify 3PL & Fulfillment Services'
woocommerce fulfillment|Platform|C|Medium|8||Confirm integration
bigcommerce fulfillment|Platform|C|Medium|8||Confirm integration
etsy fulfillment service|Platform|C|Low|7|OFC|Etsy listed in homepage apps - confirm
tiktok shop fulfillment|Platform|C|Medium|8||Confirm integration
walmart marketplace fulfillment|Marketplace|C|Medium|9|PP-WFS|
ebay fulfillment service|Marketplace|C|Low|7|OFC|eBay listed in homepage apps - confirm
marketplace fulfillment|Marketplace|C|Medium|9|SM-FBA|ShipMonk 'marketplace fulfillment'
ecommerce order processing|Process|C|Medium|8||
order processing services|Process|T|Medium|9||
fulfillment for online sellers|Customer language|C|Medium|9|RS|Red Stag '#1 Fulfillment Company For Online Sellers'
fbm fulfillment|Amazon merchant-fulfilled|C|Medium|9|PP|Prep Prime 'FBM & Ecommerce Order Fulfillment'
fulfilled by merchant 3pl|Amazon merchant-fulfilled|C|Low|8||
2 step dropshipping|Model|C|Low|6|PP-2STEP|Prep Prime offers it - not an OFC service; check before using
""",
"b2b": """
b2b fulfillment|Head term|C|High|10|KP|
b2b fulfillment services|Service modifier|T|High|10|SM|ShipMonk 'B2B Fulfillment Services'
b2b fulfillment company|Provider modifier|T|High|10||
b2b order fulfillment|Process|C|High|10|KP|
b2b warehouse|Facility|C|Medium|9|KP|
b2b warehousing|Facility|C|Medium|9||
b2b logistics|Head term|C|Medium|8||
b2b 3pl|Provider modifier|C|High|10||
wholesale fulfillment|Wholesale|C|High|10|RYDER-WHOLE|Ryder 'Wholesale Fulfillment'
wholesale fulfillment services|Wholesale|T|High|10||
wholesale order fulfillment|Wholesale|C|High|10||
wholesale 3pl|Wholesale|C|High|10||
wholesale distribution services|Wholesale|T|Medium|9||Distributor-intent risk
wholesale warehousing|Wholesale|C|Medium|9||
bulk order fulfillment|Order type|C|Medium|9||
case pick fulfillment|Order type|C|Medium|8|OFC-B2B|Service page 'case picks'
case picking services|Order type|C|Medium|8||
pallet fulfillment|Order type|C|Medium|8|OFC-B2B|
pallet picking services|Order type|C|Low|8||
mixed pallet building|Order type|C|Low|7|OFC-B2B|'Mixed SKU pallets'
pallet build services|Order type|C|Low|7|AMZ-B2B|AMZ Prep 'Pallet Builds'
ltl fulfillment|Shipping|C|Low|7|OFC-B2B|
b2b shipping services|Shipping|C|Medium|8||
distributor fulfillment|Customer type|C|Low|8||
manufacturer fulfillment services|Customer type|C|Medium|9||
fulfillment for manufacturers|Customer type|C|Medium|9||
fulfillment for wholesalers|Customer type|C|Medium|9||
b2b ecommerce fulfillment|Channel|C|Medium|9||
warehouse and distribution services|Service modifier|C|Medium|9|KP|
distribution center services|Service modifier|C|Medium|8||
asn fulfillment|Compliance|C|Low|7|OFC-B2B|'ASN support'
""",
"fba": """
amazon fba prep|Head term|C|High|10|KP|
fba prep|Head term|C|High|10|KP|
fba prep services|Service modifier|T|High|10|SM-FBA|ShipMonk 'FBA Prep Services'
amazon fba prep services|Service modifier|T|High|10|RS|Red Stag 'Amazon FBA Prep Services'
fba prep center|Facility|T|High|10|KP|
amazon prep center|Facility|T|High|10|KP|
amazon fba prep center|Facility|T|High|10|AMZ|AMZ Prep 'Amazon FBA Prep Center'
prep center for amazon fba|Facility|T|High|10|KP|
fba prep company|Provider modifier|T|High|10||
fba prep warehouse|Facility|T|High|10|KP|
amazon prep service|Service modifier|T|High|10|KP|
fba prep and ship|Process|T|High|10|KP|
fba prep center usa|Geography|T|High|10|KP|
fba labeling service|Labeling|T|High|10|OFC-FBA|Service page 'FNSKU labels'
fnsku labeling|Labeling|C|High|9|KP|Mixed DIY intent
fnsku labeling service|Labeling|T|High|10||
fba polybagging service|Packaging|T|Medium|9|OFC-FBA|'Polybagging'
fba bundling service|Packaging|T|Medium|9|OFC-FBA|'Bundles and kits'
amazon bundling service|Packaging|T|Medium|9||
fba packaging requirements|Packaging|I|Medium|8||Informational - blog support
fba shipment preparation|Shipment|C|Medium|9||
fba inbound shipment service|Shipment|T|Medium|9|OFC-FBA|'Inbound shipment support'
amazon fba inbound|Shipment|C|Low|7||
fba inventory storage|Storage|C|High|10|KP|Core value proposition
amazon inventory storage|Storage|C|High|10||
fba replenishment|Replenishment|C|High|10|KP|Core value proposition
amazon fba replenishment|Replenishment|C|High|10|KP|
amazon inventory replenishment|Replenishment|C|High|10||
fba replenishment service|Replenishment|T|High|10||
fba forwarding|Forwarding|C|Medium|8||Confirm OFC forwards to FBA from its warehouse
fba freight forwarding|Forwarding|C|Low|7||Only if offered
amazon fba warehouse|Facility|C|Medium|8||Mixed with Amazon's own warehouses
fba 3pl|Provider modifier|C|High|10||
amazon 3pl|Provider modifier|C|High|10|KP|
3pl for amazon sellers|Customer type|C|High|10||
amazon seller logistics|Customer language|C|Medium|9||
amazon seller warehouse|Customer language|C|Medium|9||
amazon wholesale prep|Wholesale|T|Medium|9|AMZ-WHOLE|AMZ Prep 'Wholesale Prep Services'
amazon bulk prep|Wholesale|T|Low|8|AMZ-WHOLE|'Amazon Bulk FBA Preparation'
fba prep for wholesale|Wholesale|T|Low|8||
walmart wfs prep|Marketplace|T|Medium|8|PP-WFS|Prep Prime 'Walmart WFS Prep Center' - confirm OFC offers
amazon removal order processing|Returns|C|Low|7||Supports returns pages
""",
"wh": """
warehousing services|Head term|C|High|10|KP|
warehouse services|Head term|C|High|9|RS|Red Stag 'Warehouse Services'
3pl warehousing services|Provider modifier|T|High|10||
third party warehousing|Provider modifier|C|High|10||
third party warehousing companies|Provider modifier|T|High|10|KP|
third party warehouse|Provider modifier|C|High|10||
outsourced warehousing|Outsourcing|C|High|10|KP|
outsourced warehouse services|Outsourcing|T|High|10||
contract warehousing|Model|C|Medium|9|KP|
public warehousing|Model|C|Medium|8||
public warehouse|Model|C|Medium|8|KP|
shared warehousing|Model|C|Medium|8|RYDER-SHARED|Ryder 'Shared Warehousing'
multi client warehouse|Model|C|Low|7|RYDER-SHARED|
commercial warehousing|Model|C|Medium|8||
distribution warehousing|Model|C|Medium|8||
warehousing and distribution|Model|C|High|9|KP|
warehousing and distribution services|Model|T|High|9|SC|Saddle Creek 'Warehousing & Distribution Services'
warehousing solutions|Solution modifier|C|Medium|9|RYDER|Ryder 'Warehousing Solutions'
warehousing company|Provider modifier|T|High|9|KP|
warehousing companies|Provider modifier|T|High|9||
warehouse provider|Provider modifier|C|Medium|9||
warehouse space for ecommerce|Customer language|C|Medium|9||
warehouse for small business|Customer language|C|Medium|9||
warehouse receiving services|Process|C|Low|8|OFC-WH|'Receiving and putaway'
receiving and putaway|Process|I|Low|6|OFC-WH|
bonded warehouse|Specialty|C|Low|5|SM-BOND|ShipMonk bonded warehouse - only if OFC is bonded
""",
"kit": """
kitting services|Head term|T|High|10|RYDER|Ryder 'Kitting Services'
kitting and assembly services|Service modifier|T|High|10|DCL-KIT|DCL 'Kitting & Assembly'
kitting and assembly|Service modifier|C|High|10|KP|
kitting fulfillment|Service modifier|C|High|10|KP|
kitting fulfillment services|Service modifier|T|High|10|KP|
kitting company|Provider modifier|T|High|10|KP|
kitting companies|Provider modifier|T|High|10||
kitting warehouse|Facility|C|High|9|KP|
product kitting|Head term|C|High|10|SB-KIT|ShipBob 'Product Kitting Services'
product kitting services|Head term|T|High|10|SB-KIT|
ecommerce kitting|Channel|C|Medium|10||
kitting for ecommerce|Channel|C|Medium|10|AMZ|AMZ Prep 'Kitting and Assembly Services for Ecommerce'
amazon kitting services|Channel|T|Medium|9||
product bundling services|Bundling|T|High|10|KP|
product bundling|Bundling|C|Medium|9||
gift set assembly|Bundling|C|Low|8|OFC-KIT|
light assembly services|Assembly|T|Medium|8|KP|
product assembly services|Assembly|T|Medium|8|KP|
assembly and packaging services|Assembly|T|Medium|8||
custom packaging fulfillment|Packaging|C|Medium|8||Confirm custom packaging offered
value added warehouse services|Umbrella|C|Medium|8|RYDER|Ryder 'Value-Added Services'
value added services 3pl|Umbrella|C|Medium|8||
sample kit fulfillment|Kit type|C|Low|8||
promotional kit fulfillment|Kit type|C|Low|8||
""",
"pp": """
pick and pack services|Head term|T|High|10|RYDER|Ryder 'Pick and Pack Fulfillment Services'
pick and pack fulfillment|Head term|C|High|10|AMZ|AMZ Prep 'Pick and Pack Fulfillment Services'
pick and pack fulfillment services|Service modifier|T|High|10||
pick and pack warehouse|Facility|C|High|10|KP|
pick and pack company|Provider modifier|T|High|10||
pick and pack companies|Provider modifier|T|High|10|KP|
pick pack ship|Process|C|High|9|KP|
pick pack and ship services|Process|T|High|10||
pick and ship services|Process|T|Medium|9|SB|ShipBob 'Pick and Ship Services'
3pl pick and pack|Provider modifier|T|High|10|KP|
ecommerce pick and pack|Channel|C|Medium|10||
outsourced pick and pack|Outsourcing|C|Medium|10||
order picking services|Process|T|Medium|9|RYDER|Ryder 'Order Picking'
order packing services|Process|T|Medium|9||
order picking and packing|Process|C|Medium|8||
warehouse picking and packing|Process|C|Medium|8|KP|
pick and pack|Head term|C|Medium|8|KP|Mixed with job/definition intent
""",
"rl": """
reverse logistics|Head term|C|High|9|KP|Mixed informational
reverse logistics services|Service modifier|T|High|10|DCL-RL|DCL 'Reverse Logistics Services'
reverse logistics company|Provider modifier|T|High|10|KP|
reverse logistics companies|Provider modifier|T|High|10|KP|
reverse logistics solutions|Solution modifier|C|High|9|DCL-RL|DCL 'Reverse Logistics Solutions'
reverse logistics 3pl|Provider modifier|T|High|10|KP|
reverse logistics warehouse|Facility|C|High|10|KP|
reverse logistics fulfillment|Service modifier|C|Medium|10|SM-RL|ShipMonk 'Reverse Logistics Fulfillment'
reverse supply chain|Head term|I|Low|6||Mostly academic
reverse supply chain management|Head term|I|Low|6||
product returns logistics|Customer language|C|Medium|9||
returned inventory recovery|Recovery|C|Medium|8|SM-RL|ShipMonk 'Recover inventory from returns'
inventory recovery services|Recovery|C|Low|7||
product inspection services|Inspection|C|Medium|7||Also manufacturing QC intent
returns inspection and grading|Inspection|C|Low|8||
product refurbishment services|Refurbishment|C|Low|5||Only if OFC refurbishes
return to vendor services|B2B returns|C|Low|8|OFC-RL|'vendor returns'
repair and return logistics|Repairs|C|Low|7|OFC-RL|'repair routing'
""",
"rm": """
returns management|Head term|C|High|9|KP|SERP is software-led
returns management services|Service modifier|T|High|10|SB|ShipBob 'Returns Management Services'
returns management 3pl|Provider modifier|T|High|10|RS|Red Stag 'Returns Management 3PL'
3pl returns management|Provider modifier|T|High|10|KP|
ecommerce returns management|Channel|C|High|10|KP|
returns processing|Process|C|High|10|KP|
returns processing services|Process|T|High|10|KP|
returns processing center|Facility|C|Medium|9|KP|
returns warehouse|Facility|C|Medium|9|KP|
returns fulfillment|Service modifier|C|Medium|10|KP|
third party returns processing|Outsourcing|T|Medium|10||
outsourced returns processing|Outsourcing|T|Medium|10||
ecommerce returns processing|Channel|C|Medium|10||
returns handling services|Process|T|Medium|9||
rma management|Process|C|Low|8|KP|
returns and restocking|Process|C|Low|8|OFC-RM|'Restock'
reverse fulfillment|Synonym|C|Low|8||
customer returns processing|Customer language|C|Low|9||
""",
"xd": """
cross docking|Head term|C|High|8|KP|Mostly definitional
cross docking services|Service modifier|T|High|10|KP|
cross dock services|Service modifier|T|High|10||
cross docking warehouse|Facility|C|High|10|KP|
cross dock warehouse|Facility|C|High|10|KP|
cross dock facility|Facility|C|High|10|KP|
cross docking company|Provider modifier|T|High|10||
cross docking companies|Provider modifier|T|High|10|KP|
cross docking logistics|Head term|C|Medium|9|KP|
cross dock 3pl|Provider modifier|T|Medium|10||
pallet cross docking|Freight type|C|Medium|9||
cross docking and transloading|Related service|C|Medium|8||Only if transloading offered
transloading services|Related service|T|Medium|7|KP|Only if offered
container unloading services|Related service|T|Medium|7|KP|Only if offered
container devanning services|Related service|T|Low|7||Only if offered
freight consolidation services|Related service|C|Low|7||Only if offered
warehouse transfer services|Related service|C|Low|7||
""",
"is": """
inventory storage|Head term|C|High|9|KP|Self-storage intent risk
inventory storage services|Service modifier|T|High|10||
inventory storage solutions|Solution modifier|C|Medium|9|SB-STORE|ShipBob 'Inventory Storage Solutions'
business inventory storage|Customer language|C|High|10|KP|
ecommerce inventory storage|Channel|C|High|10|KP|
ecommerce storage warehouse|Channel|C|Medium|10||
product storage warehouse|Facility|C|Medium|9|KP|
bulk inventory storage|Volume|C|Medium|10||
bulk storage warehouse|Volume|C|Medium|9|KP|
pallet storage warehouse|Pallet|C|High|10|RS-PALLET|Red Stag 'Pallet Storage Warehouse'
pallet storage services|Pallet|T|High|10||
short term pallet storage|Duration|C|Medium|10|RS-PALLET|Red Stag 'Short-Term Pallet Storage'
short term warehouse storage|Duration|C|Medium|10|KP|
long term warehouse storage|Duration|C|Medium|9||
overflow storage|Overflow|C|High|10|KP|
overflow warehouse|Overflow|C|High|10||
overflow warehouse space|Overflow|C|Medium|10||
seasonal inventory storage|Overflow|C|Low|9||
commercial storage warehouse|Customer language|C|Medium|8||
warehouse storage space|Customer language|C|Medium|8||Self-storage/lease intent risk
inventory warehousing|Head term|C|Medium|9||
amazon overflow storage|Amazon|C|Medium|10||Core value proposition
store inventory before sending to amazon|Amazon|C|Medium|10||Customer-language seed for FBA buffer
""",
"sub": """
subscription fulfillment|Head term|C|High|10|KP|
subscription box fulfillment|Head term|C|High|10|KP|
subscription box fulfillment services|Service modifier|T|High|10|AMZ|AMZ Prep 'Subscription Box Fulfillment Services'
subscription fulfillment services|Service modifier|T|High|10|KP|
subscription box fulfillment companies|Provider modifier|T|High|10|KP|
subscription fulfillment companies|Provider modifier|T|High|10|KP|
subscription box fulfillment center|Facility|T|High|10|KP|
subscription box warehouse|Facility|C|Medium|10||
subscription box 3pl|Provider modifier|T|High|10|KP|
subscription box packing service|Process|T|Medium|10|KP|
subscription box assembly|Process|C|Medium|10||
subscription kitting|Process|C|Medium|10||
monthly subscription box fulfillment|Cadence|C|Medium|10||
subscription order fulfillment|Process|C|Medium|10||
recurring order fulfillment|Process|C|Low|9||
outsource subscription box fulfillment|Outsourcing|T|Medium|10|KP|
""",
"ret": """
retail fulfillment|Head term|C|High|10|KP|
retail fulfillment services|Service modifier|T|High|10|RS|Red Stag 'Retail 3PL & Fulfillment Services'
retail 3pl|Provider modifier|T|High|10|RS|
retail distribution|Head term|C|Medium|8|KP|
retail distribution services|Service modifier|T|Medium|9|SB-RET|ShipBob 'Retail Distribution'
retail logistics|Head term|C|Medium|8|KP|
retail warehousing|Facility|C|Medium|9|KP|
retail warehouse services|Facility|T|Medium|9||
retail replenishment|Process|C|Medium|9|KP|
store replenishment services|Process|T|Medium|9|OFC-RET|'Store replenishment'
retail compliance fulfillment|Compliance|C|Medium|10||
retailer compliance 3pl|Compliance|C|Medium|10||
edi fulfillment|EDI|C|High|10|SB-EDI|ShipBob 'EDI Fulfillment'
edi 3pl|EDI|C|High|10|KP|
3pl edi|EDI|C|High|10|KP|
edi order fulfillment|EDI|C|Medium|10||
retail edi compliance|EDI|C|Medium|9||
routing guide compliance|Compliance|C|Low|9|AMZ-B2B|AMZ Prep 'Routing Guides'
chargeback prevention retail|Compliance|C|Low|8|OFC-RET|
big box retail fulfillment|Retailer type|C|Medium|9||
omnichannel retail fulfillment|Channel|C|Medium|9|SC|
""",
"prob": """
running out of warehouse space|Space|I|High|10|||Inventory Storage
need warehouse space for inventory|Space|C|High|10|||Inventory Storage
where to store inventory for ecommerce|Space|I|High|10|||Inventory Storage
amazon storage limits|Amazon|I|High|10|||Amazon FBA Replenishment (proposed)
amazon fba capacity limits|Amazon|I|High|10|||Amazon FBA Replenishment (proposed)
amazon long term storage fees|Amazon|I|High|9|||Inventory Storage
amazon inbound placement fee|Amazon|I|Medium|8|||Amazon FBA Prep
fba shipment rejected|Amazon|I|Medium|9|||Amazon FBA Prep
amazon prep requirements|Amazon|I|High|9|||Amazon FBA Prep
too many orders to ship|Fulfillment|I|Medium|9|||Ecommerce Fulfillment
shipping costs too high ecommerce|Cost|I|Medium|8|||Ecommerce Fulfillment
order fulfillment errors|Fulfillment|I|Medium|8|||Pick & Pack
how to handle ecommerce returns|Returns|I|Medium|9|||Returns Management
retail chargebacks|Retail|I|Medium|8|||Retail Fulfillment
walmart chargebacks|Retail|I|Low|7|||Retail Fulfillment
where to store imported products in usa|Import|I|Medium|10|||Inventory Storage
warehouse for imported goods|Import|C|Medium|10|||Warehousing
importing products to amazon fba|Import|I|Medium|9|||Amazon FBA Prep
inventory spread across warehouses|Inventory|I|Low|8|||Warehousing
overselling inventory across channels|Inventory|I|Low|8|||Ecommerce Fulfillment
""",
"sol": """
outsource ecommerce fulfillment|Outsourcing|C|High|10|||Ecommerce Fulfillment
outsource warehousing|Outsourcing|C|High|10|||Warehousing
outsource order fulfillment|Outsourcing|C|High|10|||Ecommerce Fulfillment
outsource amazon fba prep|Outsourcing|C|High|10|||Amazon FBA Prep
hire a 3pl|Outsourcing|C|High|10|||Homepage
find a 3pl|Outsourcing|C|High|10|||Homepage
3pl for small business|Customer fit|C|High|10|||3PL for Small Business (proposed)
3pl for startups|Customer fit|C|Medium|9|||3PL for Small Business (proposed)
3pl for amazon sellers|Customer fit|C|High|10|||Amazon FBA Replenishment (proposed)
3pl for shopify|Customer fit|C|High|9|||Shopify Fulfillment (proposed)
3pl for wholesalers|Customer fit|C|Medium|9|||B2B Fulfillment
3pl for manufacturers|Customer fit|C|Medium|9|||B2B Fulfillment
3pl for importers|Customer fit|C|Medium|9|||Warehousing
us warehouse for international sellers|Customer fit|C|High|10|||Warehousing
us fulfillment for foreign companies|Customer fit|C|Medium|9|||Warehousing
store inventory and ship to amazon|Model|C|High|10|||Amazon FBA Replenishment (proposed)
send inventory to amazon from warehouse|Model|C|High|10|||Amazon FBA Replenishment (proposed)
fulfill amazon and shopify orders from one warehouse|Model|C|Medium|9|||Multichannel (proposed)
one warehouse for all sales channels|Model|C|Medium|9|||Homepage
scalable fulfillment solution|Model|C|Low|7|||Homepage
switch 3pl providers|Switching|C|Medium|9|||Comparison (proposed)
""",
"ind": """
apparel fulfillment|Apparel|C|High|9|OFC|Homepage industry 'Apparel'
clothing fulfillment services|Apparel|T|High|9||
fashion fulfillment|Apparel|C|Medium|9||
apparel 3pl|Apparel|C|High|9|SM|ShipMonk industries 'Apparel'
beauty fulfillment|Beauty|C|High|9|OFC|Homepage 'Beauty, Cosmetics'
cosmetics fulfillment|Beauty|C|High|9||
beauty product fulfillment|Beauty|C|Medium|9|DCL|DCL 'Fulfillment for Beauty Brands'
skincare fulfillment|Beauty|C|Medium|9||
health and beauty 3pl|Beauty|C|Medium|9||
supplement fulfillment|Health and wellness|C|High|8|SM|ShipMonk industries 'Supplements' - confirm OFC handles supplements
nutraceutical fulfillment|Health and wellness|C|Low|7||Confirm
auto parts fulfillment|Automotive|C|High|9|OFC|Homepage 'Auto Spare Parts & Car Accessories'
automotive parts warehousing|Automotive|C|Medium|9||
car accessories fulfillment|Automotive|C|Low|8|OFC|
consumer goods fulfillment|CPG|C|Medium|8|OFC|Homepage 'Consumer Goods'
cpg fulfillment|CPG|C|Medium|8|STORD|Stord 'Fulfillment for CPG Brands'
cpg 3pl|CPG|C|Medium|8||
outdoor gear fulfillment|Outdoor|C|Low|8|OFC|Homepage 'Camping Outdoor & Hunting'
sporting goods fulfillment|Outdoor|C|Low|8||
medical supply fulfillment|Medical|C|Medium|7|OFC|Homepage 'Dental Equipment & Medical Supplies' - check regulatory scope
dental supply fulfillment|Medical|C|Low|7|OFC|
building materials warehousing|Building supplies|C|Low|7|OFC|Homepage 'Building Supplies'
arts and crafts fulfillment|Arts and crafts|C|Low|7|OFC|Homepage 'Arts & Crafts Supply'
home goods fulfillment|Home and lifestyle|C|Medium|8||Not listed on site - confirm
electronics fulfillment|Electronics|C|Medium|7||Not listed on site - confirm
big and bulky fulfillment|Product size|C|Low|6|RS-BIG|Red Stag niche - only if OFC handles oversized
""",
"geo": """
3pl california|State|L|Medium|8||Verify facility before a page
3pl los angeles|City|L|High|8||Site map lists LA superhub - verify
fulfillment center los angeles|City|L|Medium|8||
3pl texas|State|L|Medium|8||
3pl dallas|City|L|High|8|RS|Red Stag city page 'Dallas 3PL' (template); OFC map lists DFW superhub - verify
fulfillment center dallas|City|L|Medium|8||
3pl houston|City|L|Medium|7|PP|Prep Prime HQ Houston
3pl florida|State|L|High|9|OFC|Kissimmee FL is the only schema address
3pl orlando|City|L|High|9|OFC|Kissimmee is in the Orlando area
fulfillment center florida|State|L|Medium|9||
fba prep center florida|State|L|Medium|9||
warehouse orlando|City|L|Medium|8||Lease intent risk
3pl miami|City|L|Low|7||
3pl new jersey|State|L|High|8||OFC map lists Newark superhub - verify
3pl new york|State|L|Medium|7||
fulfillment center new jersey|State|L|Medium|8||
3pl chicago|City|L|High|8||OFC map lists Chicago superhub - verify
fulfillment center chicago|City|L|Medium|8||
3pl illinois|State|L|Low|7||
3pl atlanta|City|L|High|8|PP|Prep Prime Atlanta page; OFC map lists Atlanta superhub - verify
fulfillment center atlanta|City|L|Medium|8||
3pl georgia|State|L|Low|7||
3pl east coast|Region|L|Low|7||
3pl west coast|Region|L|Low|7||
3pl near me|Proximity|L|High|8|KP|Needs a Google Business Profile at a verified address
fulfillment center near me|Proximity|L|Medium|7|KP|Job-seeker intent risk
fba prep center near me|Proximity|L|Medium|8||
warehouse near me for business|Proximity|L|Low|7||
""",
"cost": """
3pl pricing|Pricing|C|High|10|KP|
3pl cost|Pricing|C|High|10||
3pl costs|Pricing|C|High|10|KP|
3pl fees|Pricing|C|High|10||
3pl rates|Pricing|C|Medium|10||
3pl pricing model|Pricing|I|Medium|9||
how much does a 3pl cost|Pricing|I|High|10|SERP|PAA 'How much does a 3PL cost?'
3pl fulfillment cost|Pricing|C|High|10|SERP|PAA 'How much does 3PL fulfillment cost?'
fulfillment pricing|Pricing|C|High|10|SM-PRICE|ShipMonk '3PL Fulfillment Pricing'
fulfillment fees|Pricing|C|Medium|9||
order fulfillment cost|Pricing|C|High|10|SERP|PAA 'How much does order fulfillment cost?'
ecommerce fulfillment cost|Pricing|C|High|10||
fulfillment cost per order|Pricing|C|Medium|10||
warehouse storage cost|Storage|C|High|10|PP-STORE|Prep Prime 'Warehouse Storage Cost Calculator'
warehouse storage cost per pallet|Storage|C|High|10||
pallet storage cost|Storage|C|High|10||
pallet storage rates|Storage|C|Medium|10||
cost per pallet per month|Storage|C|Medium|10||
warehouse cost per square foot|Storage|I|Low|6||Lease intent risk
pick and pack fees|Fees|C|High|10|SERP|PAA 'What is a pick and pack fee?'
pick and pack cost|Fees|C|Medium|10||
kitting fee|Fees|C|Medium|10|SERP|PAA 'What is a kitting fee?'
fba prep cost|FBA|C|High|10||
fba prep pricing|FBA|C|High|10|AMZ|AMZ Prep pricing page
fba prep center pricing|FBA|C|High|10||
cost of fba prep per unit|FBA|C|Medium|10||
returns processing cost|Returns|C|Low|9||
3pl cost calculator|Tools|C|Medium|9|AMZ-CALC|AMZ Prep '3PL Cost Calculator'
fulfillment cost calculator|Tools|C|Medium|9||
cheap 3pl|Modifier|C|Low|7||Price-shopper intent
affordable 3pl|Modifier|C|Medium|8||
affordable fulfillment services|Modifier|C|Medium|8||
""",
"info": """
what is a 3pl|Definition|I|High|9|KP|
what is third party logistics|Definition|I|High|9||
what is a 3pl warehouse|Definition|I|High|9|KP|
what does a 3pl do|Definition|I|High|9||
how does a 3pl work|Process|I|High|9||
what is a fulfillment center|Definition|I|Medium|8||
what is order fulfillment|Definition|I|Medium|8||
order fulfillment process|Process|I|Medium|8||
what is ecommerce fulfillment|Definition|I|Medium|8||
what is b2b fulfillment|Definition|I|Medium|9|SERP|SERP glossary-heavy
what is wholesale fulfillment|Definition|I|Medium|9||
what is fba prep|Definition|I|High|9||
what is an fba prep center|Definition|I|High|9||
how to prepare products for amazon fba|Process|I|High|9||
how to send inventory to amazon fba|Process|I|High|9|KP|
what is fnsku|Definition|I|High|8||
fnsku label|Definition|I|High|8|KP|
how to print fnsku labels|Process|I|Medium|7||
what is kitting|Definition|I|Medium|8|SERP|PAA 'What does kitting mean?'
what is pick and pack|Definition|I|Medium|8|SERP|PAA 'What is pick and pack fulfillment?'
what is cross docking|Definition|I|High|8|KP|
what is reverse logistics|Definition|I|High|8|KP|
5 rs of reverse logistics|Definition|I|Low|6|SERP|PAA
what is returns management|Definition|I|Medium|8||
what is retail fulfillment|Definition|I|Medium|8|SERP|PAA 'What is retail fulfilment?'
what is edi compliance|Definition|I|Medium|8||
edi compliance|Definition|I|Medium|8|KP|
what is omnichannel fulfillment|Definition|I|Medium|8||
what is subscription box fulfillment|Definition|I|Medium|8||
how to choose a 3pl|Selection|I|High|10|KP|
questions to ask a 3pl|Selection|I|High|10||
when to use a 3pl|Selection|I|High|10||
benefits of 3pl|Selection|I|Medium|9||
how to reduce fulfillment costs|Cost|I|Medium|9||
how to manage inventory across multiple warehouses|Inventory|I|Medium|8||
what is amazon awd|Amazon|I|Medium|9||
amazon fba storage limits explained|Amazon|I|Medium|9||
""",
"cmp": """
fba vs fbm|Amazon models|P|High|9|KP|
fba vs 3pl|Amazon models|P|High|10|DCL|DCL 'FBA vs. 3PL'
amazon fba vs 3pl|Amazon models|P|High|10||
amazon awd vs 3pl|Amazon models|P|High|10||Requested comparison
amazon fba alternatives|Amazon models|P|High|10|FLOW|Flowspace 'Amazon FBA Alternatives'
3pl vs in house fulfillment|Operating model|P|High|10||
in house vs outsourced fulfillment|Operating model|P|High|10||
outsourced vs in house warehousing|Operating model|P|Medium|10||
fulfillment center vs warehouse|Facility|P|Medium|9||
3pl vs 4pl|Provider type|P|Medium|8||
3pl vs freight forwarder|Provider type|P|Low|7||
b2b vs b2c fulfillment|Order type|P|Medium|9|SB|ShipBob 'B2B Fulfillment vs. B2C Fulfillment'
cross docking vs warehousing|Facility|P|Low|8||
returns management vs reverse logistics|Returns|P|Low|8||
dropshipping vs 3pl|Operating model|P|Low|7||
best 3pl companies|Listicle|P|High|9|KP|
best fulfillment companies|Listicle|P|High|9|KP|
best ecommerce fulfillment companies|Listicle|P|High|9|KP|
top 3pl companies|Listicle|P|High|9|KP|
best fba prep center|Listicle|P|High|10|KP|
best 3pl for small business|Listicle|P|High|10|KP|
best 3pl for amazon sellers|Listicle|P|High|10|KP|
best 3pl for shopify|Listicle|P|Medium|9||
""",
"comp": """
flowspace|Brand|N|Low|4|FLOW|
flowspace pricing|Brand + pricing|C|Medium|6|FLOW|
flowspace alternatives|Alternatives|P|High|9||
flowspace reviews|Reviews|P|Medium|6||
stord|Brand|N|Low|4|STORD|
stord pricing|Brand + pricing|C|Medium|6|STORD-PRICE|
stord alternatives|Alternatives|P|High|9||
stord vs 3pl|Comparison|P|Medium|7|STORD|Stord '/getstord/stord_vs_3PL'
shipbob|Brand|N|Low|4|SB|
shipbob pricing|Brand + pricing|C|Medium|7|SB-PRICE|
shipbob alternatives|Alternatives|P|High|10|RS|Red Stag '5 ShipBob Alternatives'; KP bid ceiling $142.81
shipbob competitors|Alternatives|P|High|10|AMZ|AMZ Prep 'ShipBob Competitors and Alternatives'
shipbob reviews|Reviews|P|Medium|7||
shipbob vs shipmonk|Comparison|P|Medium|8|FLOW|Flowspace comparison post
shipmonk|Brand|N|Low|4|SM|
shipmonk pricing|Brand + pricing|C|Medium|7|SM-PRICE|
shipmonk alternatives|Alternatives|P|High|10|KP|
shipmonk reviews|Reviews|P|Medium|7||
dcl logistics|Brand|N|Low|4|DCL|
dcl logistics alternatives|Alternatives|P|Medium|8||
ryder ecommerce fulfillment|Brand + service|N|Low|5|RYDER|
ryder 3pl|Brand|N|Low|5|KP|
saddle creek logistics|Brand|N|Low|4|SC|
saddle creek alternatives|Alternatives|P|Medium|7||
red stag fulfillment|Brand|N|Low|4|RS|
red stag fulfillment alternatives|Alternatives|P|Medium|8||
red stag fulfillment pricing|Brand + pricing|C|Low|6|RS|
amz prep|Brand|N|Low|4|AMZ|
amz prep alternatives|Alternatives|P|Medium|9||
amz prep reviews|Reviews|P|Medium|7|SERP|PAA 'Is amz prep legit?'
prep prime|Brand|N|Low|4|PP|
prep prime alternatives|Alternatives|P|Medium|8||
deliverr alternatives|Alternatives|P|Low|7||Other competitor seen in SERP research
efulfillment service|Brand|N|Low|4|SERP|Ranked #1 for 'ecommerce fulfillment services'
efulfillment service alternatives|Alternatives|P|Low|7||
fbaprep4u|Brand|N|Low|4|KP|Prep-center brand in KP ideas
""",
"soft": """
warehouse management system|WMS|C|Low|3||Software intent - do not target with service pages
3pl warehouse management software|WMS|C|Low|3||Software buyers are other 3PLs
inventory management for ecommerce|Inventory|C|Medium|6|RYDER|Ryder 'E-commerce Inventory Management'
3pl inventory management|Inventory|C|Medium|7|SM|ShipMonk '3PL Inventory Management'
real time inventory visibility|Inventory|C|Medium|6|RS|Red Stag 'Real-Time Inventory Visibility'
multichannel inventory management|Inventory|C|Medium|6||
inventory sync across channels|Inventory|C|Low|6||
order management system|OMS|C|Low|3||Software intent
3pl integrations|Integrations|C|Medium|7|SM|ShipMonk '3PL Integrations: Shopify, Amazon & 100+ Apps'
shopify 3pl integration|Integrations|C|Medium|7||
amazon 3pl integration|Integrations|C|Low|6||
edi integration for 3pl|Integrations|C|Medium|7|FLOW-EDI|Flowspace 'EDI Integration for Retail Fulfillment'
3pl client portal|Platform|C|Low|5||
fulfillment software|Platform|C|Low|4||Software intent
fulfillment technology|Platform|I|Low|5||
dimensional weight calculator|Tools|I|Low|5|SM|ShipMonk tool - linkable-asset idea
""",
}

# Customer search-behaviour scenarios (deliverable 4)
SCENARIOS = [
 ("Starting an Amazon business", "Doesn't know how to get products prepped and into FBA", "A partner that receives, preps and ships to Amazon", "how to start amazon fba with a prep center; amazon fba prep for beginners", "fba prep center; amazon prep service", "what is fba prep; how to send inventory to amazon fba", "Amazon FBA Prep", "/amazon-fba-prep/"),
 ("Looking for an Amazon FBA prep center", "Needs labeling, polybagging and bundling done right", "A US prep center with fast turnaround", "fba prep center usa; amazon prep center near me", "fba prep services; amazon fba prep center; fba prep company", "fba packaging requirements; amazon prep requirements", "Amazon FBA Prep", "/amazon-fba-prep/"),
 ("Needing additional warehouse space", "Garage/office/warehouse is full", "Overflow or pallet storage without a lease", "need warehouse space for inventory; running out of warehouse space", "overflow warehouse; pallet storage warehouse; inventory storage services", "short term warehouse storage", "Inventory Storage", "/inventory-storage/"),
 ("Storing bulk inventory in the USA", "Large inbound shipments with nowhere to store them", "Bulk/pallet storage with tracking", "bulk inventory storage; where to store inventory for ecommerce", "bulk storage warehouse; pallet storage services", "warehouse storage cost per pallet", "Inventory Storage", "/inventory-storage/"),
 ("Replenishing Amazon FBA stock", "Amazon capacity limits and storage fees", "Store at a 3PL and replenish FBA on demand", "store inventory before sending to amazon; amazon fba capacity limits", "amazon fba replenishment; fba inventory storage; fba replenishment service", "amazon long term storage fees; what is amazon awd", "Amazon FBA Prep + Inventory Storage", "/amazon-fba-replenishment/ (proposed)"),
 ("Expanding to multiple marketplaces", "Separate inventory per channel causes stockouts", "One inventory pool for Amazon, Shopify, Walmart and B2B", "fulfill amazon and shopify orders from one warehouse", "omnichannel fulfillment services; multichannel fulfillment; marketplace fulfillment", "what is omnichannel fulfillment", "Ecommerce Fulfillment / Homepage", "/ (homepage), /multichannel-fulfillment/ (proposed)"),
 ("Outsourcing ecommerce fulfillment", "Packing orders in-house no longer scales", "A 3PL that picks, packs and ships every order", "outsource ecommerce fulfillment; outsource order fulfillment", "ecommerce fulfillment services; ecommerce fulfillment company; shopify fulfillment service", "how does a 3pl work; 3pl vs in house fulfillment", "Ecommerce Fulfillment", "/ecommerce-fulfillment/"),
 ("Reducing warehouse operating costs", "Lease, staff and equipment costs are rising", "Variable-cost outsourced warehousing", "how to reduce fulfillment costs; outsourced vs in house warehousing", "outsourced warehousing; 3pl warehousing services; 3pl pricing", "3pl cost; warehouse storage cost", "Warehousing", "/warehousing/, /3pl-pricing/ (proposed)"),
 ("Handling wholesale orders", "Retailers need cases, pallets, ASNs and compliant labels", "A B2B-capable 3PL", "wholesale order fulfillment; how to ship wholesale orders", "b2b fulfillment services; wholesale fulfillment; edi 3pl", "what is b2b fulfillment; edi compliance", "B2B Fulfillment / Retail Fulfillment", "/b2b-fulfillment/, /retail-fulfillment/"),
 ("Finding a US warehouse for imported products", "Containers arrive with no US facility to receive them", "A US warehouse that receives, stores and distributes imports", "warehouse for imported goods; where to store imported products in usa", "us warehouse for international sellers; 3pl for importers; cross docking services", "importing products to amazon fba", "Warehousing / Cross Docking", "/warehousing/, /cross-docking/"),
 ("Outsourcing product returns", "Returns pile up and stock isn't restocked", "A 3PL that processes, inspects and restocks returns", "how to handle ecommerce returns", "returns processing services; 3pl returns management; outsourced returns processing", "what is reverse logistics; returns management vs reverse logistics", "Returns Management / Reverse Logistics", "/returns-management/, /reverse-logistics/"),
 ("Searching for a reliable 3PL partner", "Unhappy with current provider or first-time buyer", "A trustworthy, transparent 3PL", "find a 3pl; switch 3pl providers; questions to ask a 3pl", "3pl company usa; best 3pl companies; shipbob alternatives", "how to choose a 3pl; benefits of 3pl", "Homepage / comparison", "/ (homepage), /compare/shipbob-alternatives/ (proposed)"),
]
