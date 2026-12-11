/**
 * Blog post helpers for SEO and internal linking (audit 2026-12-10):
 * - postShareImage: a 1200x630 share image when the CMS only has a small WordPress thumbnail.
 * - relatedServiceLinks / relatedPosts: internal links from every post to services and other posts.
 * - normalizeBlogHeadings / sizeBlogImages: post HTML without heading-level skips, and with
 *   image dimensions (no layout shift) where the file name or attributes give them.
 */
import type { BlogItem } from "@/services/blogService";
import { getCategoryName, stripHtml } from "@/services/blogService";
import { company } from "@/data/brandArchitecture";

const SHARE_DIR = "/assets/img/og";

type Topic = { key: string; words: RegExp; image: string; services: { href: string; label: string }[] };

/** First matching topic wins; the last one is the default. */
const TOPICS: Topic[] = [
  {
    key: "returns",
    words: /\breturns?\b|refund|reverse logistics|rma\b/i,
    image: "ofc-share-returns.jpg",
    services: [
      { href: "/returns-management/", label: "Returns management" },
      { href: "/reverse-logistics/", label: "Reverse logistics" },
    ],
  },
  {
    key: "b2b",
    words: /\bb2b\b|wholesale|building supplies|retail|distribution/i,
    image: "ofc-share-b2b.jpg",
    services: [
      { href: "/b2b-fulfillment/", label: "B2B & wholesale fulfillment" },
      { href: "/retail-fulfillment/", label: "Retail fulfillment" },
    ],
  },
  {
    key: "technology",
    words: /technolog|software|automation|inventory management|\bai\b|trends|future/i,
    image: "ofc-share-technology.jpg",
    services: [
      { href: "/fulfillment-software/", label: "Fulfillment software (OneChannelAdmin)" },
      { href: "/inventory-storage/", label: "Inventory storage" },
    ],
  },
  {
    key: "shipping",
    words: /shipping|delivery|timely|fast|carrier|shelf li(fe|ves)/i,
    image: "ofc-share-shipping.jpg",
    services: [
      { href: "/shipping-and-freight/", label: "Shipping & freight" },
      { href: "/ecommerce-fulfillment/", label: "Ecommerce fulfillment" },
    ],
  },
  {
    key: "small-business",
    words: /small business|benefits|third[- ]party|3pl|choose|provider|cost/i,
    image: "ofc-share-small-business.jpg",
    services: [
      { href: "/3pl-for-small-business/", label: "3PL for small business" },
      { href: "/3pl-pricing/", label: "3PL pricing" },
    ],
  },
  {
    key: "packing",
    words: /apparel|beauty|cosmetic|arts|crafts|auto parts|packag|unboxing/i,
    image: "ofc-share-packing.jpg",
    services: [
      { href: "/pick-and-pack/", label: "Pick and pack" },
      { href: "/custom-packaging/", label: "Custom packaging" },
    ],
  },
  {
    key: "fulfillment",
    words: /./,
    image: "ofc-share-fulfillment.jpg",
    services: [
      { href: "/ecommerce-fulfillment/", label: "Ecommerce fulfillment" },
      { href: "/warehousing/", label: "Warehousing" },
    ],
  },
];

/** Industry pages a post names get linked too. */
const INDUSTRY_LINKS: { words: RegExp; href: string; label: string }[] = [
  { words: /apparel|clothing/i, href: "/apparel-fulfillment/", label: "Apparel fulfillment" },
  { words: /beauty|cosmetic/i, href: "/beauty-cosmetics-fulfillment/", label: "Beauty & cosmetics fulfillment" },
  { words: /auto parts|car accessor/i, href: "/auto-parts-fulfillment/", label: "Auto parts fulfillment" },
  { words: /supplement|nutraceutical/i, href: "/supplement-fulfillment/", label: "Supplement fulfillment" },
];

function postText(post: BlogItem): string {
  const cats = (post.categories || []).map((c) => getCategoryName(c)).join(" ");
  return `${post.title} ${cats}`;
}

function topicFor(post: BlogItem): Topic {
  const text = postText(post);
  return TOPICS.find((t) => t.words.test(text)) ?? TOPICS[TOPICS.length - 1];
}

/** WordPress thumbnails carry their size in the file name: "photo-300x169-123.png". */
function thumbSize(url: string | undefined): { w: number; h: number } | null {
  const m = /-(\d{2,4})x(\d{2,4})(?=[-.])/.exec(url || "");
  return m ? { w: Number(m[1]), h: Number(m[2]) } : null;
}

/** Share image (og:image / twitter:image): the post's own when it is large enough, else a 1200x630 topic image. */
export function postShareImage(post: BlogItem): { url: string; width?: number; height?: number } {
  const own = post.seo?.openGraphImageUrl || post.featuredImage;
  const size = thumbSize(own);
  if (own && (!size || size.w >= 1000)) return { url: own, ...(size ? { width: size.w, height: size.h } : {}) };
  return { url: `${company.url}${SHARE_DIR}/${topicFor(post).image}`, width: 1200, height: 630 };
}

/** 2–3 service/industry pages that match the post's topic. */
export function relatedServiceLinks(post: BlogItem): { href: string; label: string }[] {
  const text = postText(post);
  const links = [...INDUSTRY_LINKS.filter((l) => l.words.test(text)), ...topicFor(post).services];
  const seen = new Set<string>();
  return links.filter((l) => !seen.has(l.href) && seen.add(l.href)).slice(0, 3);
}

const STOP = new Set(
  "a an the and or of to for in on with your you how what why is are be by from its it vs top tips guide using".split(" ")
);
const words = (s: string) =>
  new Set(stripHtml(s).toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));

/** Up to `limit` other posts: same topic first, then shared title words, then newest. */
export function relatedPosts(post: BlogItem, all: BlogItem[], limit = 3): BlogItem[] {
  const mine = words(post.title);
  const myTopic = topicFor(post).key;
  return all
    .filter((p) => p.slug && p.slug !== post.slug)
    .map((p, i) => {
      let score = topicFor(p).key === myTopic ? 3 : 0;
      for (const w of words(p.title)) if (mine.has(w)) score += 1;
      return { p, score, i };
    })
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, limit)
    .map((x) => x.p);
}

/**
 * Post content headings start at h2 (the page h1 is the title) and never skip a level:
 * each heading is at most one level deeper than the one before it.
 */
export function normalizeBlogHeadings(html: string): string {
  let prev = 1;
  return String(html || "").replace(
    /<h([1-6])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_m, lvl: string, attrs: string, inner: string) => {
      const level = Math.max(2, Math.min(Number(lvl), prev + 1));
      prev = level;
      return `<h${level}${attrs}>${inner}</h${level}>`;
    }
  );
}

/** Content images: width/height from the file name when missing, lazy loading, async decoding. */
export function sizeBlogImages(html: string): string {
  return String(html || "").replace(/<img\b([^>]*?)\/?>/gi, (tag, attrs: string) => {
    let a = attrs;
    if (!/\bwidth\s*=/.test(a) || !/\bheight\s*=/.test(a)) {
      const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(a)?.[1];
      const size = thumbSize(src);
      if (size) {
        a = a.replace(/\s(width|height)\s*=\s*["'][^"']*["']/gi, "");
        a += ` width="${size.w}" height="${size.h}"`;
      }
    }
    if (!/\bloading\s*=/.test(a)) a += ` loading="lazy"`;
    if (!/\bdecoding\s*=/.test(a)) a += ` decoding="async"`;
    return `<img${a.replace(/\s+$/, "")} />`;
  });
}
