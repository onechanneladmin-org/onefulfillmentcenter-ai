import OfcServicePage, { type OfcServiceContent } from "@/components/ofc/OfcServicePage";
import { servicePageSchema } from "@/lib/seo/pageSchema";
import { OFC_WAREHOUSE_PATH } from "@/data/ofcNav";
import { servicePath } from "@/data/serviceLandings";
import { company } from "@/data/brandArchitecture";

const content: OfcServiceContent = {
  name: "B2C & B2B Wholesale Fulfillment",
  badge: "Solutions",
  h1: <><span className="accent">B2C &amp; B2B</span> Wholesale Fulfillment</>,
  lead: "Run consumer and wholesale orders through one fulfillment network — from multi-channel intake to bulk shipping, tracking, returns, and analytics.",
  heroLinks: [{ label: "Request a Demo", href: company.demoUrl }, { label: "Inventory Storage", href: OFC_WAREHOUSE_PATH }],
  heroChips: ["E-commerce store", "Bulk Orders", "Warehouse locations", "Returns management", "Multi-channel orders", "Real-time inventory"],
  heroImage: "/assets/img/ofc/ofc-b2b-bulk-warehouse.jpg",
  heroPhoto: { src: "/assets/img/ofc/ofc-b2b-fulfillment-pack.jpg", alt: "Packing stations preparing ecommerce and wholesale orders" },
  quoteService: "B2B / Wholesale,Ecommerce (D2C)",
  stories: {
    kicker: "One network",
    title: <>Consumer and wholesale orders, <span className="accent">one operation</span></>,
    intro: "Every part of the operation below shares the same inventory, the same team and the same OneChannelAdmin dashboard.",
    items: [
      { badge: "Operations", subtitle: "Handle Diverse Product Requirements", title: "Streamline Your B2C and B2B Fulfillment Operations", copy: "Support varied SKUs, pack rules, and wholesale case packs from one fulfillment network without slowing down consumer order speed.", image: "/assets/img/ofc/ofc-b2b-fulfillment-pack.jpg", alt: "Packing stations preparing ecommerce and wholesale orders" },
      { badge: "Growth", subtitle: "Enhance B2C Order Fulfillment Efficiency", title: "Scale to Meet Your Growing Business Needs", copy: "Move direct-to-consumer orders through guided pick, pack, and ship workflows so customers get faster delivery and fewer misses.", image: "/assets/img/ofc/ofc-b2c-delivery-handoff.jpg", alt: "Courier delivering a package to a customer" },
      { badge: "Wholesale", subtitle: "Leverage Real-Time Inventory Tracking", title: "Optimize B2B Fulfillment for Bulk Orders", copy: "Keep wholesale and retail inventory visible in real time so bulk allocations, channel reservations, and replenishment stay accurate.", image: "/assets/img/ofc/ofc-b2b-bulk-warehouse.jpg", alt: "Bulk pallets staged in a wholesale warehouse aisle" },
      { badge: "Automation", subtitle: "Provide Comprehensive Order Tracking", title: "Implement Automated Order Processing", copy: "Automate routing and status updates so every B2B and B2C shipment stays visible from release to final delivery confirmation.", image: "/assets/img/ofc/ofc-automation-robot.jpg", alt: "Warehouse automation robot moving inventory" },
      { badge: "Returns", subtitle: "Focus on Your Business Competencies", title: "Manage Returns Efficiently", copy: "Let reverse logistics handle inspection, restock, and disposition while your team stays focused on selling and brand growth.", image: "/assets/img/ofc/ofc-returns-scan.jpg", alt: "Worker scanning a returned package in the warehouse" },
      { badge: "Intelligence", subtitle: "Enhanced Analytics", title: "Multi-channel Order Management", copy: "Unify channel orders and performance signals so operations teams can spot bottlenecks, improve fill rates, and plan capacity.", image: "/assets/img/ofc/ofc-fulfillment-analytics.jpg", alt: "Operations analytics dashboards for fulfillment performance" },
    ],
  },
  statement: "Run consumer and wholesale orders through *one fulfillment network,* from multi-channel intake to *bulk shipping,* tracking, returns and analytics.",
  highlights: {
    kicker: "Economics",
    title: "Cost Savings Built for Wholesale Growth",
    intro: "Consolidate consumer and wholesale fulfillment into one distributed operating model.",
    items: [
      { title: "Cost Savings", copy: "Reduce fragmented shipping and idle inventory cost by consolidating fulfillment into one distributed operating model." },
      { title: "Tiered Pricing and Bulk Ordering", copy: "Support wholesale economics with tiered handling, case-pack workflows, and volume-ready outbound processes." },
      { title: "Distributed Warehouses for B2B Delivery", copy: "Place inventory closer to regional buyers so B2B deliveries move faster with lower freight friction." },
    ],
    images: [
      { src: "/assets/img/ofc/ofc-cost-savings.jpg", alt: "Cost savings metaphor for fulfillment economics" },
      { src: "/assets/img/ofc/ofc-b2b-ops-planning.jpg", alt: "Operations team planning wholesale fulfillment" },
    ],
  },
  faqs: [
    { q: "What is wholesale fulfillment?", a: "Wholesale fulfillment is storing inventory and shipping case and pallet orders to retailers, distributors and dealers, often alongside D2C ecommerce orders from the same stock." },
    { q: "Can B2C and B2B orders share one inventory?", a: "Yes. Consumer and wholesale orders ship from one inventory, each packed and shipped the way that channel needs." },
    { q: "What is wholesale warehousing?", a: "Wholesale warehousing is pallet and case storage set up for bulk orders, with inventory reserved by channel so wholesale allocations stay accurate." },
    { q: "Do you handle distributor and dealer orders?", a: "Yes. Distributor and dealer orders ship by parcel, LTL or FTL from the same network as your D2C orders." },
  ],
  related: [
    { name: "Warehousing and Inventory Storage", href: OFC_WAREHOUSE_PATH, image: "/assets/img/services/svc-warehousing-hero.jpg", copy: "Distributed storage, live inventory control and fulfillment-ready operations." },
    { name: "B2B Fulfillment", href: servicePath("b2b-fulfillment"), image: "/assets/img/services/svc-b2b-floor.jpg", copy: "Case and pallet orders to retailers, dealers and distributors, by parcel, LTL or FTL." },
    { name: "Ecommerce Fulfillment", href: servicePath("ecommerce-fulfillment"), image: "/assets/img/services/svc-ecommerce-hero.jpg", copy: "D2C orders picked, packed in your branded boxes and shipped in 1–2 days." },
  ],
  closing: {
    title: "Ready to unify B2C and B2B fulfillment?",
    copy: "See how Onefulfillcenter runs wholesale and consumer orders through one distributed warehouse network.",
    link: { label: "Talk to sales", href: company.demoUrl },
  },
};

const schema = servicePageSchema({
  path: "/solutions/b2c-b2b-wholesale-fulfillment/",
  name: "B2C & B2B Wholesale Fulfillment",
  description: "Wholesale fulfillment and B2C fulfillment from one inventory: wholesale warehousing, distributor and retail orders, D2C parcels, returns and analytics.",
  serviceType: "wholesale fulfillment",
  faqs: content.faqs,
  crumbParent: { name: "Solutions", path: "/#features" },
});

const B2bWholesaleFulfillmentPage = () => (
  <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <OfcServicePage c={content} />
  </>
);

export default B2bWholesaleFulfillmentPage;
