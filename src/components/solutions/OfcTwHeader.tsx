import SiteHeader from "@/components/ofc/SiteHeader";

type Props = {
  /** Kept for existing callers; the reference header has no active-link state. */
  activeHref?: string;
};

/** Site-wide header: the One Fulfillment Center design reference header (src/components/ofc/SiteHeader.tsx). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const OfcTwHeader = (_props: Props) => <SiteHeader />;

export default OfcTwHeader;
