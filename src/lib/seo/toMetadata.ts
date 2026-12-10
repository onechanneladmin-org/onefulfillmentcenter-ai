import type { Metadata } from "next";
import { company } from "@/data/brandArchitecture";
import { PUBLIC_SITE_ORIGIN } from "./config";
import { hasCmsSeoFields } from "./fetchSeo";
import { fitDescription, fitTitle } from "./fitMeta";
import type { SeoApiData, SeoFallback, SeoFetchResult } from "./types";

const DEFAULT_OG_IMAGE = `${PUBLIC_SITE_ORIGIN}/assets/img/logo/onefulfillcenter-logo-black-text-1200.png`;

function sanitizeOgImage(imageUrl?: string | null, fallbackUrl: string = DEFAULT_OG_IMAGE): string {
  if (!imageUrl || typeof imageUrl !== "string") return fallbackUrl;
  const trimmed = imageUrl.trim();
  if (
    !trimmed ||
    trimmed.includes("example.com") ||
    trimmed.includes("placeholder") ||
    !trimmed.startsWith("http")
  ) {
    return fallbackUrl;
  }
  return trimmed;
}

function asKeywords(value?: string | string[]) {
  if (!value) return undefined;
  if (Array.isArray(value)) return value.filter(Boolean);
  const parts = value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length ? parts : undefined;
}

function sanitizeCanonical(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const rawClean = url
      .replace(/https?:\/\/test\.onefulfillcenter\.com/g, PUBLIC_SITE_ORIGIN)
      .replace(/https?:\/\/onechanneladmin\.info/g, PUBLIC_SITE_ORIGIN);
    const parsed = new URL(rawClean.startsWith("http") ? rawClean : `${PUBLIC_SITE_ORIGIN}${rawClean.startsWith("/") ? "" : "/"}${rawClean}`);
    parsed.search = "";
    parsed.hash = "";
    parsed.hostname = new URL(PUBLIC_SITE_ORIGIN).hostname;
    parsed.protocol = new URL(PUBLIC_SITE_ORIGIN).protocol;
    parsed.port = "";
    const clean = parsed.toString().replace(/\/+$/, "");
    return clean ? `${clean}/` : `${PUBLIC_SITE_ORIGIN}/`;
  } catch {
    return undefined;
  }
}

function stripHtml(input?: string): string {
  if (!input) return "";
  return input
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function robotsFromSeo(seo?: SeoApiData["seo"]): Metadata["robots"] {
  if (!seo) return undefined;

  if (seo.robotsMeta) {
    return seo.robotsMeta;
  }

  if (seo.noindex || seo.nofollow) {
    return {
      index: !seo.noindex,
      follow: !seo.nofollow,
    };
  }

  return undefined;
}

/**
 * Map oneauto SEO API payload → Next.js Metadata.
 * Prefer CMS fields when present; otherwise keep local page fallbacks
 * (API returns path-as-title when a page SEO row is missing).
 */
export function seoResultToMetadata(
  result: SeoFetchResult,
  fallback: SeoFallback = {}
): Metadata {
  const seo = result.seoData?.seo || {};
  const fromCms = hasCmsSeoFields(result.seoData);
  const baseTitle = fromCms
    ? seo.metaTitle || result.seoData?.title || fallback.title || company.shortName
    : fallback.title || seo.metaTitle || result.seoData?.title || company.shortName;
  // Add the brand here (not via the layout's title template) so the length
  // check covers the full title Google shows.
  const rawTitle = fitTitle(
    /OneFulfillCenter|1CA|OneChannelAdmin/i.test(baseTitle)
      ? baseTitle
      : `${baseTitle} | ${company.shortName}`
  );
  const rawDescription = fromCms
    ? seo.metaDescription || result.seoData?.description || fallback.description || ""
    : fallback.description || seo.metaDescription || result.seoData?.description || "";

  const cleanDescription = fitDescription(stripHtml(rawDescription));

  const title = { absolute: rawTitle };

  const keywords =
    asKeywords(fromCms ? seo.metaKeywords : undefined) ||
    asKeywords(fromCms ? result.seoData?.keywords : undefined) ||
    asKeywords(fallback.keywords) ||
    asKeywords(seo.metaKeywords) ||
    asKeywords(result.seoData?.keywords);
  const canonicalUrl = sanitizeCanonical(result.canonicalUrl || seo.canonicalUrl || undefined);
  const og = seo.openGraph || {};
  const twitter = seo.twitter || {};
  const rawOgImage = fromCms ? og.imageUrl || result.seoData?.images?.[0] : undefined;
  const ogImage = sanitizeOgImage(rawOgImage);
  const rawTwitterImage = fromCms
    ? twitter.imageUrl || rawOgImage
    : undefined;
  const twitterImage = sanitizeOgImage(rawTwitterImage, ogImage);

  return {
    title,
    description: cleanDescription || undefined,
    keywords,
    robots: fromCms ? robotsFromSeo(seo) : undefined,
    alternates: canonicalUrl
      ? {
          canonical: canonicalUrl,
        }
      : undefined,
    openGraph: {
      title: fitTitle((fromCms && og.title) || rawTitle),
      description: fitDescription((fromCms && stripHtml(og.description)) || cleanDescription) || undefined,
      url: canonicalUrl,
      siteName: company.name,
      type: ((fromCms && og.type) as "website") || "website",
      images: [
        {
          url: ogImage,
          width: 900,
          height: 194,
          alt: rawTitle,
        },
      ],
    },
    twitter: {
      card:
        ((fromCms && twitter.cardType) as "summary_large_image") ||
        "summary_large_image",
      title: fitTitle((fromCms && twitter.title) || rawTitle),
      description: fitDescription((fromCms && stripHtml(twitter.description)) || cleanDescription) || undefined,
      images: [twitterImage],
    },
  };
}

export function getStructuredData(result: SeoFetchResult, fallbackTitle?: string) {
  if (result.seoData?.structuredData && hasCmsSeoFields(result.seoData)) {
    return result.seoData.structuredData;
  }

  const seo = result.seoData?.seo || {};
  const fromCms = hasCmsSeoFields(result.seoData);
  const title = fromCms
    ? seo.metaTitle || result.seoData?.title || fallbackTitle || company.shortName
    : fallbackTitle || seo.metaTitle || result.seoData?.title || company.shortName;
  const description = fromCms
    ? seo.metaDescription || result.seoData?.description || undefined
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: stripHtml(description),
    url: sanitizeCanonical(result.canonicalUrl),
    isPartOf: {
      "@type": "WebSite",
      name: company.name,
      url: company.url,
    },
  };
}
