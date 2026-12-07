import OfcServicePage, { type OfcServiceContent } from "@/components/ofc/OfcServicePage";
import { relatedServices, servicePath, type ServiceLanding } from "@/data/serviceLandings";
import { visualsForService } from "@/data/serviceVisuals";
import { NEW_HERO_PHOTOS, NEW_QUOTE_SERVICE } from "@/data/serviceLandingsNew";
import { servicePageSchema } from "@/lib/seo/pageSchema";
import { company } from "@/data/brandArchitecture";

const TRUST = [
  "Live inventory sync",
  "B2B + B2C + marketplaces",
  "WMS, shipping & returns",
  "Rate shopping · parcel / LTL / FTL",
];

const BENEFITS = [
  { title: "Faster handoff", copy: "Shorter time from order to carrier." },
  { title: "Less ops overhead", copy: "No warehouse staffing to run yourself." },
  { title: "Accurate stock", copy: "Know what is available and where." },
  { title: "Smarter shipping", copy: "Compare services before you print a label." },
  { title: "Room to scale", copy: "Add SKUs and channels without a rebuild." },
  { title: "Better CX", copy: "Correct orders, tracking, and returns." },
];

const TECH = [
  { title: "Connected inventory", copy: "Stock across warehouses, stores, 3PLs, and channels." },
  { title: "Order management", copy: "Storefront, marketplace, and wholesale orders in one queue." },
  { title: "Warehouse WMS", copy: "Receive, putaway, pick, pack, count, and ship." },
  { title: "Demand planning", copy: "Forecast and replenish before stockouts." },
  { title: "Shipping automation", copy: "Rate shop parcel, LTL, and FTL; track to the door." },
  { title: "Returns / RMA", copy: "Authorize, inspect, restock, or disposition." },
];

const INTEGRATIONS = [
  { title: "Storefronts", items: ["Shopify", "Shopify Plus", "WooCommerce", "BigCommerce", "Magento"] },
  { title: "Marketplaces", items: ["Amazon", "Walmart", "eBay", "TikTok Shop", "Etsy"] },
  { title: "ERP & POS", items: ["OneChannelAdmin", "NetSuite", "QuickBooks", "Xero"] },
  { title: "Carriers", items: ["UPS", "FedEx", "USPS", "DHL"] },
];

const AUDIENCES = [
  { title: "Ecommerce brands", copy: "DTC volume that outgrew in-house packing." },
  { title: "B2B companies", copy: "Wholesale, dealers, and pallet orders." },
  { title: "Marketplace sellers", copy: "Amazon, Walmart, eBay, TikTok." },
  { title: "Retail brands", copy: "Store replenishment and retail DCs." },
  { title: "Manufacturers", copy: "Finished-goods storage and outbound." },
  { title: "Multi-channel ops", copy: "Several channels, one inventory truth." },
];

const INDUSTRIES = [
  "Apparel",
  "Beauty",
  "Electronics",
  "Auto parts",
  "Health",
  "Home",
  "Jewelry",
  "Toys",
  "Sporting goods",
  "Pet",
  "Medical",
  "CPG",
];

const WHY = [
  { title: "One connected stack", copy: "Listings, inventory, WMS, shipping, and returns on OneChannelAdmin." },
  { title: "B2B + B2C + retail", copy: "Wholesale, DTC, marketplace, and store replenishment share stock." },
  { title: "Multi-warehouse view", copy: "Alerts, kits, and forecasting across sites." },
  { title: "Carrier rate shopping", copy: "Parcel, LTL, and FTL compared per order." },
  { title: "WMS-grade floor", copy: "ASN, directed pick, scan-to-pack, RFID, cycle counts." },
  { title: "Returns that recover stock", copy: "RMA back into available-to-sell inventory." },
];

const COMPARISON = [
  ["Inventory management", "Connected, real-time", "Often siloed"],
  ["B2B + B2C + marketplaces", "One operation", "Usually split"],
  ["WMS + shipping + RMA", "Built in", "Add-on or missing"],
  ["Rate shopping", "Parcel, LTL, FTL", "Limited"],
  ["Client / 3PL visibility", "Portals & SLAs", "Varies"],
  ["Technology", "OneChannelAdmin", "Disconnected tools"],
];

const ONBOARDING = [
  { title: "Assess", copy: "Volume, SKUs, channels, shipping, returns." },
  { title: "Connect", copy: "Store, marketplace, or ERP." },
  { title: "Inbound", copy: "Receive and put away inventory." },
  { title: "Test", copy: "Run sample orders end to end." },
  { title: "Go live", copy: "Production fulfillment starts." },
];

const PRICING_FACTORS = [
  "Monthly order volume",
  "SKU count",
  "Dimensions and weight",
  "Storage needs",
  "Lines per order",
  "Packaging",
  "Destinations",
  "Returns volume",
  "Kitting",
];

const COST_CATEGORIES = [
  "Receiving",
  "Storage",
  "Pick and pack",
  "Packaging",
  "Shipping",
  "Kitting",
  "Returns",
  "Projects",
];


/** Quote-form service checkbox each service page preselects. */
const QUOTE_SERVICE: Record<string, string> = {
  "ecommerce-fulfillment": "Ecommerce (D2C)",
  "pick-and-pack": "Ecommerce (D2C)",
  "subscription-fulfillment": "Ecommerce (D2C),Kitting",
  "b2b-fulfillment": "B2B / Wholesale",
  "retail-fulfillment": "B2B / Wholesale",
  "amazon-fba-prep": "Amazon FBA Prep",
  kitting: "Kitting",
  "returns-management": "Returns",
  "reverse-logistics": "Returns",
  warehousing: "Storage only",
  "inventory-storage": "Storage only",
  "cross-docking": "Storage only",
};

/** Hero photos per page: [foreground photo, faded backdrop]. Every page has its own foreground; the home page keeps the cut-out. */
const HERO_PHOTOS: Record<string, [string, string]> = {
  "ecommerce-fulfillment": ["svc-ecommerce-hero.jpg", "svc-ecommerce-floor.jpg"],
  "b2b-fulfillment": ["svc-b2b-hero.jpg", "svc-b2b-floor.jpg"],
  "amazon-fba-prep": ["svc-fba-process.jpg", "svc-fba-floor.jpg"],
  warehousing: ["svc-warehousing-process.jpg", "svc-warehousing-floor.jpg"],
  kitting: ["svc-kitting-process.jpg", "svc-kitting-floor.jpg"],
  "pick-and-pack": ["svc-pickpack-process.jpg", "svc-pickpack-floor.jpg"],
  "reverse-logistics": ["svc-reverse-hero.jpg", "svc-reverse-floor.jpg"],
  "returns-management": ["svc-returns-hero.jpg", "svc-returns-floor.jpg"],
  "cross-docking": ["svc-crossdock-hero.jpg", "svc-crossdock-floor.jpg"],
  "inventory-storage": ["svc-inventory-hero.jpg", "svc-inventory-floor.jpg"],
  "subscription-fulfillment": ["svc-subscription-process.jpg", "svc-subscription-floor.jpg"],
  "retail-fulfillment": ["svc-retail-process.jpg", "svc-retail-floor.jpg"],
};

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Mark the service name (or failing that, the last few words) for the word-highlight statement. */
function statementText(page: ServiceLanding) {
  const text = page.definition.answer.replace(/\*/g, "");
  const re = new RegExp(escapeRe(page.name), "i");
  if (re.test(text)) return text.replace(re, (m) => `*${m}*`);
  const words = text.split(" ");
  return `${words.slice(0, -5).join(" ")} *${words.slice(-5).join(" ")}*`;
}

/** Accent the primary keyword in the H1 when it appears there, else the page name. */
function heading(page: ServiceLanding) {
  for (const phrase of [page.primaryKeyword, page.name]) {
    const i = page.h1.toLowerCase().indexOf(phrase.toLowerCase());
    if (i >= 0) {
      return (
        <>
          {page.h1.slice(0, i)}
          <span className="accent">{page.h1.slice(i, i + phrase.length)}</span>
          {page.h1.slice(i + phrase.length)}
        </>
      );
    }
  }
  return page.h1;
}

const ServiceLandingPage = ({ page }: { page: ServiceLanding }) => {
  const related = relatedServices(page);
  const [hero, process, floor] = visualsForService(page.slug);
  const relatedVisuals = related.map((r) => visualsForService(r.slug));
  const processImages = [
    ...[process, floor, hero].map((v) => ({ src: v.src, alt: v.alt, caption: v.caption })),
    ...[...relatedVisuals.map((v) => v[1]), ...relatedVisuals.map((v) => v[2])].map((v) => ({ src: v.src, alt: v.alt })),
  ];

  const content: OfcServiceContent = {
    name: page.name,
    badge: page.name,
    h1: heading(page),
    lead: page.heroCopy,
    heroChips: TRUST,
    heroLinks: [{ label: "Talk to a specialist", href: `mailto:${company.investorEmail}` }],
    heroImage: HERO_PHOTOS[page.slug] ? `/assets/img/services/${HERO_PHOTOS[page.slug][1]}` : NEW_HERO_PHOTOS[page.slug] ? `/assets/img/${NEW_HERO_PHOTOS[page.slug][1]}` : floor.src,
    heroPhoto: (() => {
      const src = HERO_PHOTOS[page.slug] ? `/assets/img/services/${HERO_PHOTOS[page.slug][0]}` : NEW_HERO_PHOTOS[page.slug] ? `/assets/img/${NEW_HERO_PHOTOS[page.slug][0]}` : hero.src;
      return { src, alt: [hero, process, floor].find((v) => v.src === src)?.alt ?? page.name };
    })(),
    quoteService: QUOTE_SERVICE[page.slug] ?? NEW_QUOTE_SERVICE[page.slug],
    problems: {
      title: page.problemsTitle,
      intro: "These issues usually show up together. OneFulfillCenter treats warehousing, inventory, fulfillment, shipping, and returns as one space—not five vendors.",
      groups: page.problems,
    },
    statementKicker: "In one sentence",
    statementQuestion: page.definition.question,
    statement: statementText(page),
    process: { title: page.processTitle, intro: page.howItWorksAnswer, steps: page.process, images: processImages, link: { label: "Start fulfillment with 1FC", href: `mailto:${company.investorEmail}` } },
    features: {
      title: page.featuresTitle,
      intro: `Every ${page.name.toLowerCase()} capability runs on the same inventory count and shows up in the same OneChannelAdmin dashboard.`,
      items: page.features,
      images: [hero.src, process.src, floor.src, ...relatedVisuals.map((v) => v[0].src)],
    },
    blocks: [
      { type: "cards", kicker: "Benefits", title: "What your operation gains", items: BENEFITS },
      {
        type: "cards", id: "platform", kicker: "OneChannelAdmin", title: "Fulfillment on a connected commerce platform",
        intro: "Listings, inventory, warehouse work, shipping, and returns share the same system OneFulfillCenter runs in the building.",
        items: TECH, groupsLabel: "Connect what you already sell on", groups: INTEGRATIONS,
      },
      { type: "cards", kicker: "Who it's for", title: "Built for growing commerce teams", intro: page.whoNeedsAnswer, items: AUDIENCES, chips: INDUSTRIES },
      {
        type: "why", kicker: "Why 1FC", title: "A fulfillment floor, not a disconnected warehouse", items: WHY,
        table: { head: ["Capability", "OneFulfillCenter", "Typical warehouse"], rows: COMPARISON },
      },
      { type: "steps", kicker: "Onboarding", title: "Onboard without stopping sales", items: ONBOARDING },
    ],
    whoIntro: page.whoNeedsAnswer,
    pricing: page.costAnswer,
    pricingTitle: "Pricing around your operation",
    pricingLists: [{ title: "What we quote against", items: PRICING_FACTORS }, { title: "Cost categories", items: COST_CATEGORIES }],
    faqTitle: "Questions teams ask first",
    relatedTitle: "Nearby services",
    faqs: page.faqs,
    related: related.map((r, i) => ({ name: r.name, href: servicePath(r.slug), image: relatedVisuals[i][0].src, copy: r.heroCopy })),
  };

  const faqSchema = servicePageSchema({
    path: servicePath(page.slug),
    name: page.name,
    description: page.metaDescription,
    serviceType: page.primaryKeyword,
    faqs: page.faqs,
    localBusiness: page.slug === "fulfillment-center-orlando-florida",
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <OfcServicePage c={content} />
    </>
  );
};

export default ServiceLandingPage;
