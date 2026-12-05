import type { Metadata } from "next";
import { createPageMetadata } from "./createMetadata";

const SOLUTION_SEO: Record<string, { name: string; description: string; keywords: string }> = {
  "warehousing-and-inventory-storage": {
    name: "Warehousing & Distribution Services | Inventory Storage | OneFulfillCenter",
    description:
      "Warehousing and distribution services for inventory storage: distributed warehouses, real-time tracking, freight consolidation and 3PL distribution for B2B and B2C orders.",
    keywords:
      "distribution services, warehouse distribution services, warehousing distribution services, distribution logistics, logistics distribution center, 3pl distribution companies, warehouse distribution companies, logistics and distribution services, 3pl distribution center, 3pl warehousing and distribution, warehousing and distribution solutions",
  },
  "b2c-b2b-wholesale-fulfillment": {
    name: "Wholesale Fulfillment | B2C & B2B Fulfillment Services | OneFulfillCenter",
    description:
      "Wholesale fulfillment and B2C fulfillment from one inventory: wholesale warehousing, distributor and retail orders, D2C parcels, returns and analytics in one network.",
    keywords:
      "wholesale fulfillment, wholesale fulfillment services, wholesale warehousing, b2c fulfillment, b2b and b2c fulfillment, distributor fulfillment, wholesale order fulfillment, b2c order fulfillment, wholesale fulfillment companies, wholesale distribution warehouse",
  },
};

export async function generateSolutionMetadata(
  slug: string
): Promise<Metadata> {
  const solution = SOLUTION_SEO[slug];
  if (!solution) {
    return { title: "Solutions | OneFulfillCenter" };
  }

  return createPageMetadata(`/solutions/${slug}/`, {
    title: solution.name,
    description: solution.description,
    keywords: solution.keywords,
  });
}
