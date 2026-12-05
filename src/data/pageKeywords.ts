/**
 * Keyword targets per page, from the 2026-12-05 Google Keyword Planner research
 * (seo-research/page-keywords/). Each keyword belongs to exactly one page so pages don't compete.
 * `keywords` feeds the meta keywords; the title, description, H1, hero copy and FAQs carry the primary
 * and the strongest secondary / long-tail terms in readable sentences.
 */
export type KeywordOverride = {
  primaryKeyword: string;
  keywords: string[];
  seoTitle: string;
  metaDescription: string;
  h1?: string;
  heroCopy?: string;
  extraFaqs?: { q: string; a: string }[];
  addRelated?: string[];
};

export const SERVICE_KEYWORDS: Record<string, KeywordOverride> = {
  "ecommerce-fulfillment": {
    primaryKeyword: "ecommerce fulfillment",
    keywords: ["ecommerce fulfillment", "ecommerce fulfillment services", "ecommerce fulfillment center", "ecommerce 3pl", "ecommerce logistics", "ecommerce fulfillment company", "fulfillment companies for ecommerce", "ecommerce fulfillment solutions", "ecommerce order fulfillment services", "online order fulfillment", "3pl ecommerce fulfillment", "ecommerce fulfillment provider"],
    seoTitle: "Ecommerce Fulfillment Services | Ecommerce 3PL | OneFulfillCenter",
    metaDescription: "Ecommerce fulfillment services from a 3PL ecommerce fulfillment center: real-time inventory, pick and pack, 1–2 day ground shipping and returns for online brands. Get a free quote.",
    heroCopy: "OneFulfillCenter is an ecommerce fulfillment company that stores your inventory, processes online orders from every storefront and ships them from one connected 3PL network. Growing brands get accurate orders, live inventory and faster delivery without running a warehouse.",
    extraFaqs: [
      { q: "What does an ecommerce fulfillment company do?", a: "An ecommerce fulfillment company (an ecommerce 3PL) receives and stores your products, picks and packs each online order, ships it with the best carrier and handles returns, so your team can focus on selling." },
      { q: "Is there an ecommerce fulfillment center near me?", a: "OneFulfillCenter ships from a nationwide warehouse network, reaching 99% of US customers in 1–2 days by ground, so your customers get fast delivery wherever your business is based." },
    ],
    addRelated: ["shopify-fulfillment", "multichannel-fulfillment"],
  },
  "b2b-fulfillment": {
    primaryKeyword: "b2b fulfillment",
    keywords: ["b2b fulfillment", "b2b fulfillment services", "b2b logistics", "b2b warehouse", "b2b warehousing", "b2b 3pl", "b2b order fulfillment", "b2b ecommerce fulfillment", "b2b order fulfillment services", "b2b fulfillment center", "b2b fulfillment company", "outsourced b2b order fulfillment"],
    seoTitle: "B2B Fulfillment Services | B2B Logistics & Warehousing | OneFulfillCenter",
    metaDescription: "B2B fulfillment services for wholesale, dealer and retail orders: B2B warehousing, case pick, pallet builds, labeling and LTL/FTL freight from one B2B 3PL. Request a quote.",
    extraFaqs: [
      { q: "What is a B2B 3PL?", a: "A B2B 3PL stores inventory and fulfills business orders such as wholesale, dealer, distributor and retail replenishment, including case picks, pallet builds, labeling and freight shipping." },
      { q: "Can I outsource B2B order fulfillment?", a: "Yes. Outsourced B2B order fulfillment lets OneFulfillCenter receive your stock, process wholesale purchase orders and ship by parcel, LTL or FTL while your team manages the accounts." },
    ],
    addRelated: ["multichannel-fulfillment"],
  },
  "amazon-fba-prep": {
    primaryKeyword: "amazon fba prep",
    keywords: ["amazon fba prep", "amazon fba prep services", "amazon prep center", "fba prep center", "fba prep services", "fnsku label", "fnsku labeling", "amazon fnsku barcode", "amazon fulfillment services", "amazon fba prep center", "fba prep logistics", "amazon fba warehouse"],
    seoTitle: "Amazon FBA Prep Center | FBA Prep & FNSKU Labeling | OneFulfillCenter",
    metaDescription: "Amazon FBA prep services from a US Amazon prep center: FNSKU labeling, polybagging, bundling, carton builds and shipments to Amazon fulfillment centers. Get an FBA prep quote.",
    extraFaqs: [
      { q: "What is an FNSKU label?", a: "An FNSKU is Amazon's fulfillment barcode that ties each unit to your seller account. As an Amazon prep center, OneFulfillCenter prints and applies FNSKU labels before inventory ships to FBA." },
      { q: "How do I send inventory to Amazon FBA through a prep center?", a: "Ship your products to OneFulfillCenter, create the shipment plan in Seller Central, and we inspect, label, prep and build cartons, then send them to the fulfillment centers Amazon assigns." },
    ],
    addRelated: ["amazon-fbm-fulfillment"],
  },
  warehousing: {
    primaryKeyword: "warehousing services",
    keywords: ["warehousing services", "warehousing", "warehouse company", "warehousing company", "warehouse logistics", "third party warehousing companies", "warehousing and logistics", "3pl warehouse", "warehouse and fulfillment", "third party warehouse", "3rd party warehousing", "product fulfillment warehouse"],
    seoTitle: "Warehousing Services | 3PL Warehouse & Fulfillment | OneFulfillCenter",
    metaDescription: "Third party warehousing services for ecommerce and B2B brands: receiving, storage, pick and pack and shipping from a 3PL warehouse network with live inventory visibility.",
    h1: "Warehousing Services Built to Store Inventory and Move Orders Faster",
    extraFaqs: [
      { q: "What is a 3PL warehouse?", a: "A 3PL warehouse is a third party warehouse that stores a brand's inventory and handles the work around it, such as receiving, storage, pick and pack, shipping and returns." },
      { q: "What is third party warehousing?", a: "Third party warehousing means outsourcing storage and warehouse logistics to a warehousing company instead of leasing and staffing your own building." },
    ],
  },
  kitting: {
    primaryKeyword: "kitting services",
    keywords: ["kitting services", "kitting", "kitting and assembly", "kitting assembly", "product bundling", "kitting warehouse", "kitting fulfillment", "contract packaging", "co packing", "kitting fulfillment services", "kitting and assembly services", "3pl kitting services"],
    seoTitle: "Kitting Services | Kitting & Assembly, Product Bundling | OneFulfillCenter",
    metaDescription: "Kitting services and kitting and assembly for bundles, gift sets, subscription boxes and retail packs. Product bundling and kitting fulfillment from one 3PL warehouse.",
    h1: "Kitting Services Built to Assemble Bundles Before the Order Ships",
  },
  "pick-and-pack": {
    primaryKeyword: "pick and pack services",
    keywords: ["pick and pack services", "pick and pack", "pick and pack fulfillment", "order picking", "pick pack ship", "pick and pack warehouse", "picking and packing services", "pick and pack logistics", "pick and pack fulfillment services", "ecommerce pick and pack", "pick and pack company"],
    seoTitle: "Pick and Pack Services | Pick, Pack & Ship Fulfillment | OneFulfillCenter",
    metaDescription: "Pick and pack services with scan-verified order picking, packing to spec and same-day shipping. Pick and pack fulfillment for ecommerce, Amazon and wholesale orders.",
    h1: "Pick and Pack Services Built for Speed Without Sacrificing Accuracy",
  },
  "reverse-logistics": {
    primaryKeyword: "reverse logistics services",
    keywords: ["reverse logistics services", "reverse logistics", "reverse logistics company", "reverse logistics solutions", "returns liquidation", "refurbishment services", "reverse logistics process", "reverse logistics center", "retail reverse logistics", "repair reverse logistics"],
    seoTitle: "Reverse Logistics Services | Reverse Logistics Company | OneFulfillCenter",
    metaDescription: "Reverse logistics services that turn returns back into sellable stock: inspection, grading, repair, return-to-vendor, liquidation and recycling from one reverse logistics company.",
    h1: "Reverse Logistics Services Built to Recover Inventory Without Slowing Outbound",
  },
  "returns-management": {
    primaryKeyword: "returns management",
    keywords: ["returns management", "returns processing", "ecommerce returns", "return logistics", "returns warehouse", "returns processing center", "process rma", "rma return management", "return order management", "customer return process"],
    seoTitle: "Returns Management Services | Ecommerce Returns Processing | OneFulfillCenter",
    metaDescription: "Returns management for ecommerce: RMA intake, returns processing, inspection, restocking and exchanges at a returns warehouse that never slows outbound orders.",
    extraFaqs: [
      { q: "How should an ecommerce brand handle returns?", a: "Use a clear RMA process, inspect every returned unit, restock good items quickly and track return reasons. OneFulfillCenter runs that returns process for you and updates inventory as items are graded." },
    ],
  },
  "cross-docking": {
    primaryKeyword: "cross docking services",
    keywords: ["cross docking services", "cross docking", "cross dock warehouse", "cross docking warehouse", "transloading", "transload facility", "cross dock facility", "cross docking logistics", "cross dock and warehousing"],
    seoTitle: "Cross Docking Services | Cross Dock Warehouse | OneFulfillCenter",
    metaDescription: "Cross docking services that move inbound freight straight to outbound lanes. Cross dock warehouse and transloading for retail, B2B and ecommerce replenishment.",
    h1: "Cross Docking Services Built to Move Freight Through, Not Into Long Storage",
    extraFaqs: [
      { q: "What is a cross dock facility?", a: "A cross dock facility is a warehouse where inbound freight is unloaded, sorted and reloaded onto outbound trucks with little or no time in storage." },
    ],
  },
  "inventory-storage": {
    primaryKeyword: "inventory storage",
    keywords: ["inventory storage", "inventory storage services", "pallet storage", "pallet storage warehouse", "overflow warehouse", "inventory warehouse", "business inventory storage", "warehouse storage solutions", "warehouse storage services", "ecommerce inventory storage", "inventory storage solutions"],
    seoTitle: "Inventory Storage Services | Pallet & Overflow Warehouse Storage | OneFulfillCenter",
    metaDescription: "Inventory storage for ecommerce and B2B: pallet storage, bin storage and overflow warehouse space with live inventory tracking and fulfillment from the same shelves.",
    extraFaqs: [
      { q: "What is overflow warehouse storage?", a: "Overflow warehouse storage is extra space for inventory that no longer fits in your own building, often used before peak season or after a large inbound shipment." },
    ],
  },
  "subscription-fulfillment": {
    primaryKeyword: "subscription box fulfillment",
    keywords: ["subscription box fulfillment", "subscription fulfillment", "subscription fulfillment services", "subscription box fulfillment services", "subscription fulfillment center", "subscription box logistics", "subscription packaging", "subscription box 3pl", "outsource subscription box"],
    seoTitle: "Subscription Box Fulfillment Services | OneFulfillCenter",
    metaDescription: "Subscription box fulfillment services: recurring kit assembly, subscription packaging, batch shipping on your release calendar and skip, pause and swap handling.",
    h1: "Subscription Box Fulfillment Built for Recurring Kits, Not One-Off Orders",
  },
  "retail-fulfillment": {
    primaryKeyword: "retail fulfillment",
    keywords: ["retail fulfillment", "retail fulfillment services", "retail logistics", "retail warehousing", "retail distribution", "retail distribution warehouse", "retail replenishment", "retail store fulfillment", "retail logistics provider"],
    seoTitle: "Retail Fulfillment & Distribution | Store Replenishment | OneFulfillCenter",
    metaDescription: "Retail fulfillment services for store replenishment, retail distribution and DC orders, sharing one inventory with your ecommerce and marketplace channels.",
  },
};
