export type ServiceVisual = {
  src: string;
  alt: string;
  caption: string;
};

const img = (file: string) => `/assets/img/services/${file}`;

const trio = (
  slugFiles: [string, string, string],
  alts: [string, string, string],
  captions: [string, string, string],
): [ServiceVisual, ServiceVisual, ServiceVisual] =>
  slugFiles.map((file, index) => ({
    src: img(file),
    alt: alts[index],
    caption: captions[index],
  })) as [ServiceVisual, ServiceVisual, ServiceVisual];

const BY_SLUG: Record<string, [ServiceVisual, ServiceVisual, ServiceVisual]> = {
  "ecommerce-fulfillment": trio(
    ["svc-ecommerce-hero.jpg", "svc-ecommerce-process.jpg", "svc-ecommerce-floor.jpg"],
    [
      "Worker packing a consumer ecommerce order at a fulfillment bench",
      "Picker pulling mixed SKUs from carton-flow shelves",
      "Packed ecommerce parcels moving toward shipping",
    ],
    [
      "DTC orders packed at the station",
      "Pick paths built for small-parcel ecommerce",
      "Outbound bags and cartons headed to carriers",
    ],
  ),
  "b2b-fulfillment": trio(
    ["svc-b2b-hero.jpg", "svc-b2b-process.jpg", "svc-b2b-floor.jpg"],
    [
      "Wholesale cartons and pallets being labeled for B2B shipment",
      "Team building mixed wholesale cartons",
      "Palletized freight staged at an LTL loading dock",
    ],
    [
      "Wholesale cartons and pallet orders",
      "B2B packing with carton control",
      "LTL and dock staging for bulk outbound",
    ],
  ),
  "amazon-fba-prep": trio(
    ["svc-fba-hero.jpg", "svc-fba-process.jpg", "svc-fba-floor.jpg"],
    [
      "Units being labeled and polybagged for marketplace inbound prep",
      "Master cartons sealed for inbound shipment",
      "Pallets of prepped cartons waiting for the inbound truck",
    ],
    [
      "Unit labeling and polybag prep",
      "Carton build for inbound shipments",
      "Prepped inventory staged for the truck",
    ],
  ),
  warehousing: trio(
    ["svc-warehousing-hero.jpg", "svc-warehousing-process.jpg", "svc-warehousing-floor.jpg"],
    [
      "Long aisle of pallet racking in a fulfillment warehouse",
      "Inbound pallet received at the dock against expected freight",
      "Secure warehouse interior with reserve pallet storage",
    ],
    [
      "Racking built for storage and pick",
      "Receiving and putaway at the dock",
      "Secure reserve and bulk locations",
    ],
  ),
  kitting: trio(
    ["svc-kitting-hero.jpg", "svc-kitting-process.jpg", "svc-kitting-floor.jpg"],
    [
      "Worker assembling a multi-SKU kit on a warehouse bench",
      "Kit contents placed into boxes from component trays",
      "Finished kits palletized next to component shelves",
    ],
    [
      "Components assembled into one kit SKU",
      "Bundle and box assembly on the line",
      "Finished kits stored ready to ship",
    ],
  ),
  "pick-and-pack": trio(
    ["svc-pickpack-hero.jpg", "svc-pickpack-process.jpg", "svc-pickpack-floor.jpg"],
    [
      "Item scanned into a mailer at a packing station",
      "Picker with a cart scanning a bin location",
      "Multiple packing stations with scales and printers",
    ],
    [
      "Scan-to-pack at the station",
      "Directed picking down the aisle",
      "Pack wall built for daily order volume",
    ],
  ),
  "reverse-logistics": trio(
    ["svc-reverse-hero.jpg", "svc-reverse-process.jpg", "svc-reverse-floor.jpg"],
    [
      "Returned parcels unloaded from a gaylord for inspection",
      "Returned units sorted into restock and salvage totes",
      "Inbound returns dock with gaylords of returned mailers",
    ],
    [
      "Returns arriving back into the building",
      "Sort, restock, recycle, or salvage",
      "Reverse flow kept off the outbound floor",
    ],
  ),
  "returns-management": trio(
    ["svc-returns-hero.jpg", "svc-returns-process.jpg", "svc-returns-floor.jpg"],
    [
      "Returned product inspected at an RMA station",
      "Graded-good inventory put back into a shelf location",
      "Returns processing room with inspection tables and restock carts",
    ],
    [
      "RMA inspection before restock",
      "Recovered units back in location",
      "Returns processed without stopping outbound",
    ],
  ),
  "cross-docking": trio(
    ["svc-crossdock-hero.jpg", "svc-crossdock-process.jpg", "svc-crossdock-floor.jpg"],
    [
      "Inbound pallet moved across the floor toward an outbound dock",
      "Short-term staging lanes for freight that will not be put away",
      "Two trailers transferring freight across a cross-dock",
    ],
    [
      "Inbound freight moving straight to outbound",
      "Short-term lanes instead of long putaway",
      "Dock-to-dock transfer the same day",
    ],
  ),
  "inventory-storage": trio(
    ["svc-inventory-hero.jpg", "svc-inventory-process.jpg", "svc-inventory-floor.jpg"],
    [
      "Bin locations counted with a handheld scanner",
      "Cycle count in reserve pallet racking",
      "Mezzanine of organized small-SKU bin storage",
    ],
    [
      "SKU and location-level storage",
      "Cycle counts in reserve",
      "Bin capacity for growing catalogs",
    ],
  ),
  "subscription-fulfillment": trio(
    ["svc-subscription-hero.jpg", "svc-subscription-process.jpg", "svc-subscription-floor.jpg"],
    [
      "Identical subscription boxes packed in a repeating batch",
      "Mailers packed on a timed subscription line",
      "Finished subscription boxes on a conveyor to shipping",
    ],
    [
      "Recurring kits packed on a release calendar",
      "Batch packing for the next cycle",
      "Subscription shipments leaving together",
    ],
  ),
  "retail-fulfillment": trio(
    ["svc-retail-hero.jpg", "svc-retail-process.jpg", "svc-retail-floor.jpg"],
    [
      "Retail replenishment cartons packed for store allocation",
      "Case-pick from pallet racking for store delivery",
      "Retail cartons staged by destination at the dock",
    ],
    [
      "Store replenishment carton work",
      "Case pick for retail DCs and stores",
      "Outbound staged by store destination",
    ],
  ),
};

/** New pages (2026-12-05 keyword research): photos picked from the existing library, three per page. */
const v = (src: string, alt: string, caption: string): ServiceVisual => ({ src: `/assets/img/${src}`, alt, caption });
const NEW_PAGES: Record<string, [ServiceVisual, ServiceVisual, ServiceVisual]> = {
  "amazon-fbm-fulfillment": [
    v("services/svc-pickpack-hero.jpg", "Packing an Amazon FBM order into a mailer", "FBM orders packed the same day"),
    v("services/svc-fba-process.jpg", "Sealing a carton for Amazon", "FBA replenishment from the same stock"),
    v("services/svc-ecommerce-floor.jpg", "Packed parcels moving to carriers", "Tracking synced back to Amazon"),
  ],
  "walmart-fulfillment": [
    v("services/svc-retail-hero.jpg", "Cartons packed for marketplace orders", "Walmart orders packed to spec"),
    v("services/svc-pickpack-process.jpg", "Picker pulling items from shelving", "Scan-verified picks"),
    v("services/svc-ecommerce-floor.jpg", "Parcels moving toward shipping", "Fast delivery for Walmart customers"),
  ],
  "shopify-fulfillment": [
    v("services/svc-ecommerce-process.jpg", "Picker pulling Shopify order items", "Shopify orders synced automatically"),
    v("services/svc-subscription-process.jpg", "Branded boxes packed at a station", "Branded unboxing"),
    v("services/svc-ecommerce-floor.jpg", "Packed Shopify parcels on the conveyor", "Tracking posted to Shopify"),
  ],
  "multichannel-fulfillment": [
    v("services/svc-b2b-process.jpg", "Team packing orders for several channels", "Every channel from one inventory"),
    v("services/svc-pickpack-floor.jpg", "Pack stations handling mixed orders", "One order queue"),
    v("ofc/ofc-fulfillment-analytics.jpg", "Dashboards showing channel orders", "One dashboard for every channel"),
  ],
  "tiktok-shop-fulfillment": [
    v("ofc/ofc-b2c-delivery-handoff.jpg", "Courier handing a parcel to a customer", "Fast delivery after a viral video"),
    v("services/svc-pickpack-process.jpg", "Picker filling a cart of orders", "Same-day picking"),
    v("services/svc-subscription-floor.jpg", "Boxes moving down a conveyor", "Capacity for order spikes"),
  ],
  "shipbob-alternatives": [
    v("ofc/ofc-b2b-ops-planning.jpg", "Team comparing fulfillment plans", "Compare 3PLs line by line"),
    v("services/svc-fba-process.jpg", "Sealing an FBA carton", "FBA prep and FBM in one place"),
    v("services/svc-b2b-floor.jpg", "Pallets staged for freight", "D2C and wholesale together"),
  ],
  "3pl-pricing": [
    v("ofc/ofc-cost-savings.jpg", "Coins stacked next to a parcel", "You only pay for the work we do"),
    v("services/svc-inventory-hero.jpg", "Scanning a bin location", "Storage priced by space used"),
    v("services/svc-pickpack-floor.jpg", "Pack stations on the warehouse floor", "Pick and pack per order and item"),
  ],
  "3pl-for-small-business": [
    v("services/svc-returns-process.jpg", "Associate placing a product on a shelf", "Storage sized to your volume"),
    v("services/svc-ecommerce-hero.jpg", "Packing a small business order", "Orders shipped for you"),
    v("ofc/ofc-b2c-delivery-handoff.jpg", "Parcel delivered to a customer", "Faster delivery, lower rates"),
  ],
  "shipping-and-freight": [
    v("services/svc-crossdock-process.jpg", "Freight staged in shipping lanes", "Freight consolidated into fuller loads"),
    v("services/svc-b2b-floor.jpg", "Pallets at an LTL loading dock", "LTL and FTL freight"),
    v("services/svc-ecommerce-floor.jpg", "Parcels moving to carriers", "Parcel rates compared per order"),
  ],
  "fulfillment-center-orlando-florida": [
    v("services/svc-warehousing-hero.jpg", "Racking aisle in the fulfillment center", "Warehousing in the Orlando area"),
    v("services/svc-fba-hero.jpg", "Labeling products for Amazon FBA", "Florida FBA prep"),
    v("ofc/ofc-b2b-bulk-warehouse.jpg", "Forklift moving pallets", "B2B and freight from Florida"),
  ],
  "apparel-fulfillment": [
    v("services/svc-fba-hero.jpg", "Bagging and labeling apparel items", "Every size and color tracked"),
    v("services/svc-returns-hero.jpg", "Inspecting a returned order", "Fast apparel returns"),
    v("services/svc-subscription-process.jpg", "Branded boxes being packed", "Branded mailers and inserts"),
  ],
  "beauty-cosmetics-fulfillment": [
    v("services/svc-kitting-hero.jpg", "Assembling a beauty gift set", "Gift sets and kitting"),
    v("services/svc-kitting-process.jpg", "Products placed into kit boxes", "Protective packing"),
    v("services/svc-inventory-hero.jpg", "Scanning stock with dated lots", "Expiry dates tracked"),
  ],
  "auto-parts-fulfillment": [
    v("services/svc-b2b-floor.jpg", "Pallets of parts at the dock", "Heavy parts by freight"),
    v("services/svc-inventory-process.jpg", "Picking a part from racking", "Part-number tracking"),
    v("services/svc-warehousing-floor.jpg", "Secure reserve storage", "Large catalogs stored"),
  ],
  "supplement-fulfillment": [
    v("ofc/ofc-returns-scan.jpg", "Scanning a carton barcode", "Lot and expiration tracking"),
    v("services/svc-subscription-hero.jpg", "Recurring boxes packed for shipment", "Subscription orders on schedule"),
    v("services/svc-fba-process.jpg", "Sealing an FBA carton", "Amazon FBA prep"),
  ],
  industries: [
    v("services/svc-inventory-process.jpg", "Associate working in storage racking", "Storage set up for your products"),
    v("services/svc-retail-process.jpg", "Cartons staged for retail", "Retail-ready cartons"),
    v("services/svc-kitting-floor.jpg", "Finished kits on pallets", "Seasonal and gift capacity"),
  ],
  "custom-packaging": [
    v("services/svc-subscription-hero.jpg", "Branded boxes with paper fill", "Your branded packaging"),
    v("services/svc-kitting-process.jpg", "Kit contents placed into boxes", "Kitting and contract packaging"),
    v("services/svc-fba-hero.jpg", "Polybagging products for FBA", "FBA repackaging"),
  ],
  "fulfillment-software": [
    v("ofc/ofc-fulfillment-analytics.jpg", "Operations dashboards on screens", "OneChannelAdmin dashboards"),
    v("ofc/ofc-automation-robot.jpg", "Warehouse automation robot", "Warehouse automation"),
    v("services/svc-inventory-hero.jpg", "Scanning inventory into a bin", "Scan-verified warehouse work"),
  ],
};
Object.assign(BY_SLUG, NEW_PAGES);

const DEFAULT = BY_SLUG["ecommerce-fulfillment"];

export const visualsForService = (slug: string) => BY_SLUG[slug] ?? DEFAULT;
