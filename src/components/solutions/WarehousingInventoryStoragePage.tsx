import OfcServicePage, { type OfcServiceContent } from "@/components/ofc/OfcServicePage";
import { servicePageSchema } from "@/lib/seo/pageSchema";
import { OFC_B2B_FULFILLMENT_PATH } from "@/data/ofcNav";
import { servicePath } from "@/data/serviceLandings";

const content: OfcServiceContent = {
  name: "Warehousing and Inventory Storage",
  badge: "Solutions",
  h1: <>Warehousing and <span className="accent">Distribution Services</span> for Inventory Storage</>,
  lead: "Scale warehousing for brands and retailers with distributed storage, live inventory control, and fulfillment-ready operations across B2B and B2C channels.",
  heroChips: ["Amazon", "Shopify", "eBay", "Medicine", "Long Term", "Short Term", "POSM", "Multiple Warehouses", "B2B / B2C", "Retail"],
  heroImage: "/assets/img/services/svc-inventory-process.jpg",
  heroPhoto: { src: "/assets/img/about/oca/about-warehouse-hero.jpg", alt: "Warehouse team scanning and handing off inventory" },
  quoteService: "Storage only",
  stories: {
    kicker: "Distributed network",
    title: <>Inventory that sits <span className="accent">closer to demand</span></>,
    intro: "Distributed storage for Amazon, Shopify, eBay, retail, B2B and B2C, short-term or long-term.",
    items: [
      { badge: "Network", title: "Distributed warehouse for B2B and B2C Order fulfillment", copy: "Strategically located warehouses reduce shipping times and costs for both B2B and B2C models, so inventory sits closer to demand and orders leave the network faster.", image: "/assets/img/about/oca/about-warehouse-hero.jpg", alt: "Warehouse team scanning and handing off inventory" },
      { badge: "Freight", title: "Freight consolidation and optimization", copy: "Consolidating smaller shipments into larger, optimized loads lowers overall logistics cost while improving delivery reliability across the fulfillment network.", image: "/src/assets/images/warehouse-fulfillment-overview-hero.png", alt: "Forklift operator moving inventory through warehouse aisles" },
    ],
  },
  statement: "Distributed storage, *live inventory control* and fulfillment-ready operations across *B2B and B2C* channels.",
  features: {
    title: <>Storage that is <span className="accent">ready to ship</span></>,
    intro: "Every storage location runs on the same inventory count and shows up in the same OneChannelAdmin dashboard.",
    items: [
      { title: "Secure and organized storage", copy: "Protect products from damage and theft with clearly zoned racking, controlled access, and disciplined putaway processes." },
      { title: "Effective inventory management", copy: "Optimize stock levels with cycle counts, audits, and replenishment routines that keep availability aligned to demand." },
      { title: "Efficient order fulfillment", copy: "Position inventory for fast pick paths so B2B and B2C orders move quickly from shelf to pack station to carrier." },
      { title: "Real-time inventory tracking", copy: "Use warehouse management systems to maintain live visibility into on-hand, reserved, and in-transit inventory." },
      { title: "Automated picking and packing", copy: "Support speed and accuracy with guided workflows, conveyors, and automation where volume justifies it." },
      { title: "Cross-docking", copy: "Unload inbound freight and move product directly to outbound lanes when storage dwell time is not required." },
    ],
    images: [
      "/assets/img/services/svc-warehousing-floor.jpg",
      "/assets/img/services/svc-inventory-hero.jpg",
      "/assets/img/services/svc-pickpack-hero.jpg",
      "/src/assets/images/inventory-visibility-overview-hero.png",
      "/assets/img/services/svc-ecommerce-process.jpg",
      "/assets/img/services/svc-crossdock-hero.jpg",
    ],
  },
  highlights: {
    kicker: "Value-added services",
    title: "More than square footage",
    intro: "Distributed storage network, real-time inventory control, B2B and B2C fulfillment readiness, and secure facility operations.",
    items: [
      { title: "Kitting and assembly", copy: "Assemble kits, bundles, and display-ready packs before shipment so brands save time and reduce last-mile complexity." },
      { title: "Returns management", copy: "Inspect, restock, repair, or disposition returned products with clear reverse-logistics workflows that protect the customer experience." },
      { title: "Security measures", copy: "Safeguard inventory with CCTV coverage, access controls, and fire-suppression systems designed for warehouse environments." },
    ],
  },
  blocks: [
    {
      type: "cards", kicker: "Why our storage", title: "Built for brands and retailers",
      items: [{ title: "Distributed storage network" }, { title: "Real-time inventory control" }, { title: "B2B & B2C fulfillment ready" }, { title: "Secure facility operations" }],
    },
  ],
  faqs: [
    { q: "What are warehousing and distribution services?", a: "Warehousing and distribution services store your inventory and move it out to customers, stores and distributors, combining storage, order fulfillment and freight in one operation." },
    { q: "What is a 3PL distribution center?", a: "A 3PL distribution center is a warehouse run by a third party logistics provider that stores inventory for several brands and ships their B2B and B2C orders." },
    { q: "Why use distributed warehousing?", a: "Placing inventory in more than one warehouse puts it closer to customers, which shortens delivery times and lowers shipping costs." },
    { q: "How does freight consolidation lower costs?", a: "Combining smaller shipments into larger, fuller loads lowers the cost per unit and improves delivery reliability." },
  ],
  related: [
    { name: "B2C & B2B Wholesale Fulfillment", href: OFC_B2B_FULFILLMENT_PATH, image: "/assets/img/services/svc-b2b-hero.jpg", copy: "Consumer and wholesale orders through one fulfillment network." },
    { name: "Warehousing", href: servicePath("warehousing"), image: "/assets/img/services/svc-warehousing-process.jpg", copy: "Receiving, putaway and storage built to move orders faster." },
    { name: "Cross Docking", href: servicePath("cross-docking"), image: "/assets/img/services/svc-crossdock-hero.jpg", copy: "Freight moved through the dock instead of into long storage." },
  ],
};

const schema = servicePageSchema({
  path: "/solutions/warehousing-and-inventory-storage/",
  name: "Warehousing and Inventory Storage",
  description: "Warehousing and distribution services for inventory storage: distributed warehouses, real-time tracking, freight consolidation and 3PL distribution for B2B and B2C orders.",
  serviceType: "distribution services",
  faqs: content.faqs,
  crumbParent: { name: "Solutions", path: "/#features" },
});

const WarehousingInventoryStoragePage = () => (
  <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <OfcServicePage c={content} />
  </>
);

export default WarehousingInventoryStoragePage;
