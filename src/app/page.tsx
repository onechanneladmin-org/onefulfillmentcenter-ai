import type { Metadata } from "next";
import Wrapper from "../layout/Wrapper";
import OfcHome from "@/components/ofc/OfcHome";
import { createWebsiteMetadata, SeoStructuredData } from "@/lib/seo";

export const revalidate = 60;

const HOME_TITLE = "Fulfillment Center & 3PL Logistics Services | OneFulfillCenter";
const HOME_DESCRIPTION =
  "OneFulfillCenter is a 3PL fulfillment center and third party logistics provider: ecommerce and B2B fulfillment, Amazon FBA prep, warehousing and returns.";
const HOME_KEYWORDS =
  "fulfillment center, 3pl, third party logistics, 3pl logistics, 3pl companies, 3pl fulfillment, 3pl provider, third party logistics provider, 3pl logistics services, third party logistics company, 3pl near me, fulfillment center near me";

export async function generateMetadata(): Promise<Metadata> {
  return createWebsiteMetadata({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    keywords: HOME_KEYWORDS,
  });
}

const MainHome = async () => {
  return (
    <Wrapper>
      <SeoStructuredData mode="website" fallbackTitle={HOME_TITLE} />
      <OfcHome />
    </Wrapper>
  );
};

export default MainHome;
