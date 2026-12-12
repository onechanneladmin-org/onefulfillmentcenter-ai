const path = require("path");
const { LEGACY_BLOG_SLUGS, LEGACY_PAGE_REDIRECTS } = require("./src/data/legacyUrls");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // SSR/ISR required so admin SEO API changes appear without a full static rebuild.
  // (Nexus uses getServerSideProps for the same reason.)
  output: "standalone",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Prevent Turbopack from mis-detecting the workspace root when multiple
  // lockfiles exist (e.g. package-lock.json + pnpm-lock.yaml).
  turbopack: {
    root: path.resolve(__dirname),
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Duplicate pages: the /solutions/ versions competed with the main
      // service pages for the same keywords. One page per topic.
      {
        source: "/solutions/warehousing-and-inventory-storage",
        destination: "/warehousing/",
        permanent: true,
      },
      {
        source: "/solutions/b2c-b2b-wholesale-fulfillment",
        destination: "/b2b-fulfillment/",
        permanent: true,
      },
      // Legacy WordPress demo & contact paths
      {
        source: "/requestdemo",
        destination: "/request-demo/",
        permanent: true,
      },
      {
        source: "/contact-us",
        destination: "/#newsletter",
        permanent: true,
      },
      {
        source: "/contact",
        destination: "/#newsletter",
        permanent: true,
      },
      // Legacy WordPress solutions paths -> React paths
      {
        source: "/b2c-b2b-wholesale-fulfillment",
        destination: "/b2b-fulfillment/",
        permanent: true,
      },
      {
        source: "/off-solutions/b2c-b2b-wholesale-fulfillment",
        destination: "/b2b-fulfillment/",
        permanent: true,
      },
      {
        source: "/off-solutions/warehouse-and-inventory-storage",
        destination: "/warehousing/",
        permanent: true,
      },
      {
        source: "/warehouse-and-inventory-storage",
        destination: "/warehousing/",
        permanent: true,
      },
      {
        source: "/fulfillment-new/onefulfillcenter/warehouse-and-inventory-storage",
        destination: "/warehousing/",
        permanent: true,
      },
      {
        source: "/amazon-fba-prep-services",
        destination: "/amazon-fba-prep/",
        permanent: true,
      },
      {
        source: "/off-solutions/amazon-fba-prep-services",
        destination: "/amazon-fba-prep/",
        permanent: true,
      },
      {
        source: "/off-solutions/kitting-packaging-amp-assembly",
        destination: "/kitting/",
        permanent: true,
      },
      {
        source: "/off-solutions/returns-repairs-amp-warranty",
        destination: "/returns-management/",
        permanent: true,
      },
      {
        source: "/receiving-amp-reverse-logistics",
        destination: "/reverse-logistics/",
        permanent: true,
      },
      {
        source: "/subscription-box-fulfillment",
        destination: "/subscription-fulfillment/",
        permanent: true,
      },
      {
        source: "/shipping-and-last-mile-delivery",
        destination: "/ecommerce-fulfillment/",
        permanent: true,
      },
      {
        source: "/inventory-management",
        destination: "/warehousing/",
        permanent: true,
      },
      {
        source: "/inventory-management-2",
        destination: "/warehousing/",
        permanent: true,
      },
      {
        source: "/inventory-management-landing",
        destination: "/warehousing/",
        permanent: true,
      },
      // Old WordPress blog URLs (site root) -> /blog/<slug>/ (Search Console, 2026-12-12)
      ...LEGACY_BLOG_SLUGS.map((slug) => ({ source: `/${slug}`, destination: `/blog/${slug}/`, permanent: true })),
      // Old pages with a clear new home
      ...LEGACY_PAGE_REDIRECTS.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
};

module.exports = nextConfig;
