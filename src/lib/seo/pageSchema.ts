import { company } from "@/data/brandArchitecture";

/**
 * JSON-LD for service and solution pages: BreadcrumbList (matches the visible breadcrumb), Service, FAQPage,
 * and LocalBusiness for the Orlando page. Business details mirror the site-wide Organization schema in layout.tsx.
 */
const ORG_ID = `${company.url}/#organization`;
const ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "8 W Darlington Ave",
  addressLocality: "Kissimmee",
  addressRegion: "FL",
  postalCode: "34746",
  addressCountry: "US",
};

export function servicePageSchema(opts: {
  path: string;
  name: string;
  description: string;
  serviceType: string;
  faqs?: { q: string; a: string }[];
  crumbParent?: { name: string; path: string };
  localBusiness?: boolean;
}) {
  const url = `${company.url}${opts.path}`;
  const parent = opts.crumbParent ?? { name: "Services", path: "/#features" };
  const graph: Record<string, unknown>[] = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${company.url}/` },
        { "@type": "ListItem", position: 2, name: parent.name, item: `${company.url}${parent.path}` },
        { "@type": "ListItem", position: 3, name: opts.name, item: url },
      ],
    },
    {
      "@type": "Service",
      name: opts.name,
      serviceType: opts.serviceType,
      description: opts.description,
      url,
      areaServed: { "@type": "Country", name: "United States" },
      provider: { "@type": "Organization", "@id": ORG_ID, name: company.name, url: company.url },
    },
  ];
  if (opts.faqs?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: opts.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }
  if (opts.localBusiness) {
    graph.push({
      "@type": "LocalBusiness",
      name: company.name,
      url,
      telephone: "+1-888-815-0306",
      email: "marketing@onefulfillcenter.com",
      address: ADDRESS,
      areaServed: [{ "@type": "State", name: "Florida" }, { "@type": "Country", name: "United States" }],
      parentOrganization: { "@type": "Organization", name: company.name, url: company.url },
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
