/**
 * Old WordPress URLs reported by Google Search Console (Page indexing report, 2026-12-12).
 * CommonJS so next.config.js can require it; src/proxy.ts imports GONE_PATHS too.
 */

/** Blog posts used to live at the site root; they now live at /blog/<slug>/. 301 each one. */
const LEGACY_BLOG_SLUGS = [
  "efficient-fulfillment-solutions-for-auto-parts-and-car-accessories",
  "ensuring-timely-delivery-for-dental-equipment-and-medical-supplies",
  "fulfillment-strategies-for-small-businesses",
  "fulfillment-tips-for-consumer-goods-with-short-shelf-lives",
  "how-important-effective-order-fulfillment-is-to-e-commerce-success",
  "how-to-choose-the-right-fulfilment-service-provider",
  "how-to-handle-fulfillment-of-arts-crafts-supplies-with-eco-friendly-practices",
  "how-to-handle-returns-and-refunds-efficiently",
  "how-to-have-a-seamless-checkout-experience-for-your-customers",
  "how-to-provide-excellent-customer-service-in-e-commerce",
  "how-to-reduce-cart-abandonment-rates-in-your-online-store",
  "optimizing-fulfillment-for-building-supplies-with-advanced-inventory-management-solutions",
  "overcome-fulfillment-challenges-in-beauty-and-cosmetics-with-advanced-inventory-management-solutions",
  "role-of-technology-in-new-age-fulfillment-services",
  "successful-fulfillment-strategies-from-leading-e-commerce-brands",
  "the-future-of-e-commerce-fulfillment-what-to-anticipate-by-2025",
  "the-importance-of-fast-shipping-for-customer-satisfaction",
  "the-importance-of-mobile-optimization-for-e-commerce-sites",
  "tips-for-personalizing-the-e-commerce-shopping-experience",
  "top-10-benefits-of-using-a-third-party-logistics-provider",
  "top-apparel-fulfillment-solutions-best-practices-leverage-advanced-software-solutions",
  "understanding-the-various-types-of-fulfillment-services",
];

/** Old pages with a clear new home: 301. */
const LEGACY_PAGE_REDIRECTS = [
  ["/book-now", "/request-demo/"],
  ["/page/contact-us", "/#newsletter"],
  ["/general-terms", "/terms-of-service/"],
  ["/off-pricing", "/3pl-pricing/"],
  ["/off-industries", "/industries/"],
  ["/off-features", "/fulfillment-software/"],
  ["/off-features/:path*", "/fulfillment-software/"],
  ["/off-integrations", "/fulfillment-software/"],
  ["/multichannel-management", "/multichannel-fulfillment/"],
  ["/multichannel-listing", "/multichannel-fulfillment/"],
  ["/order-management", "/fulfillment-software/"],
  ["/order-management-2", "/fulfillment-software/"],
  ["/demand-planning-and-forecasting", "/fulfillment-software/"],
  ["/analytics", "/fulfillment-software/"],
  ["/reporting", "/fulfillment-software/"],
  ["/inventory-management1", "/warehousing/"],
];

/**
 * Old OneChannelAdmin software pages and WordPress internals with no equivalent on the fulfillment site:
 * 410 Gone, so Google drops them faster than a 404.
 */
const GONE_PATHS = [
  "/accounting-and-tax-integration",
  "/business-and-pricing-rules",
  "/catalog-management",
  "/client-relation-management",
  "/digital-marketing",
  "/digital-marketing-2",
  "/digital-shelf-intelligence",
  "/ecrm",
  "/feed-management",
  "/feed-management-2",
  "/map-monitoring-and-enforcement",
  "/map-rules-and-template",
  "/off-solutions",
  "/pim-catalog",
  "/product-data-by-ai",
  "/purchase-management",
  "/purchase-management-2",
  "/repricer",
  "/store-front",
  "/website-managemen",
  "/where-to-buy",
  // stale WordPress sitemaps still submitted in Search Console
  "/category-sitemap.xml",
  "/elementor-hf-sitemap.xml",
  "/elementskit_template-sitemap.xml",
];
/** Path prefixes that are always gone (WordPress / Elementor internals). */
const GONE_PREFIXES = ["/elementor-hf/", "/wp-content/", "/wp-includes/", "/wp-json/", "/wp-admin/", "/elementskit_template/"];

module.exports = { LEGACY_BLOG_SLUGS, LEGACY_PAGE_REDIRECTS, GONE_PATHS, GONE_PREFIXES };
